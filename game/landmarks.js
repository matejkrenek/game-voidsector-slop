// Places on planets worth finding (the table Landmarks): each is only once in the whole world. A part of all planets can have one. When the ship comes near such a planet for the first time, one of the places that nobody has found yet is given to it, rather of a kind the player has seen less, and it stays there for good.
// Nothing in space shows it. The scanner says that something is on the ground (readings.js), then it has to be found from above, the map of the planet points the way (chart.js) and the pilot mentions it. When it is, the pilot says something about it, it gets into the archive and on the map of the planet.
// Pictures are made as chores while the ship is coming down. Bases of the enemy have ships (garrison.js), how many of them are destroyed is saved with the game.
import { linesOf, makeSprite, onTable, random, rowOf, rowsOf } from 'engine';
import { LANDMARKS } from '../art/landmarks/index.js';
import { LOW, PITS, sizeOf } from '../space/ground.js';
import { sayingOf, tr } from '../lang/index.js';
import { groundTones, relief } from '../space/relief.js';
import { createGarrison } from './garrison.js';
import { NAMES, PITCH } from './opening.js';
import { zoneAt } from './zones.js';

const CHANCE = 0.33, SEEN = 900;   // how many planets can have a place, from how near one gets it (px)
const FOUND = 190;   // from how near its edge a place is found (px of the low map)
const AGAIN = 11;   // seconds between lines of the player there
const HINTS = [4, 24, 40];   // seconds until the player says that something is out there: after the start, after the last time
const SIDES = ['vpravo', 'vpravo dole', 'dole', 'vlevo dole', 'vlevo', 'vlevo nahoře', 'nahoře', 'vpravo nahoře'];
const RINGS = 3, TRENCH = 45, TRIES = 260;   // no place lies where mining rings dig (as in lodes.js), how many spots are tried
const SHADOW = [22, 32], SMALL = 1 / LOW, THUMB = 40;   // where the shadow of what is over the ship lies, scale on the high map, size of the picture in the archive
const keyOf = o => Math.round(o.x) + ',' + Math.round(o.y);

export function createLandmarks(stage, pilot, field, visiting, { lodes, blasts, player, radio, archive, onKill }) {
  const { chores, gfx, sfx } = stage, ship = pilot.body, speaker = { name: NAMES[0], voice: PITCH[0] };
  let places = {}, found = {}, beaten = {}, taken = new Map(), here = null, wait = 0, hints = 0, hint = 0;   // places: id: { at: key of its planet, x, y: its middle on the low map once the ship was there }, found: id: how many lines were said, beaten: id: ships destroyed. taken: planet: id. hints: how many times the pilot has mentioned the place that is not found yet, hint: seconds until the next. here: { id, row, art, x, y, r, size, name of sprites } under the ship
  const thumbs = new Map(), made = new Map();
  onTable(() => { taken = new Map(Object.entries(places).map(([id, p]) => [p.at, id])); });
  const rows = () => rowsOf('landmarks').filter(r => LANDMARKS.has(r.id));
  const left = id => Math.max(0, (rowOf('landmarks', id)?.ships ?? 0) - (beaten[id] ?? 0));
  const garrison = createGarrison(stage, pilot, visiting, field, { player, blasts, left, lost(id) { beaten[id] = (beaten[id] ?? 0) + 1; onKill(); const { ships } = here.row, rest = left(id); if (!rest) say(2); else if (rest === Math.floor(ships / 2)) say(1); } });
  // The line i of the place under the ship, each only once
  function say(i) {
    const text = linesOf('place-' + here.id)[i];
    if (found[here.id] > i || !text) return;
    found[here.id] = i + 1; wait = AGAIN;
    radio().say(speaker, tr(text), 0);
  }

  // --- Which planet has which
  const give = (id, planet) => { places[id] = { at: keyOf(planet) }; taken.set(keyOf(planet), id); };
  function claim(planet) {
    const at = keyOf(planet), rnd = random('landmark', field.state.seed, at);
    if (planet.lair || taken.has(at) || rnd() > CHANCE) return;
    const zone = Number(zoneAt(Math.hypot(planet.x, planet.y), true)?.id ?? 1), many = kind => rows().filter(r => r.kind === kind && places[r.id]).length, fits = r => { const only = Object.keys(r.planets ?? {}).filter(id => r.planets[id] > 0); return !only.length || only.includes(planet.row.id); };
    const free = rows().filter(r => !places[r.id] && Number(r.zone) <= zone && fits(r)), least = Math.min(...free.map(r => many(r.kind))), list = free.filter(r => many(r.kind) === least);
    if (list.length) give(list[Math.floor(rnd() * list.length)].id, planet);
  }
  const on = planet => { const id = taken.get(keyOf(planet)); return id && !planet.lair ? rowOf('landmarks', id) ?? null : null; };
  // The spot on the ground: on land, away from deposits and from where rings dig
  function spot(planet, art) {
    const size = sizeOf(planet.row) * LOW, rnd = random('landmark-spot', field.state.seed, keyOf(planet)), ores = lodes.on(planet), from = (size / LOW / 2 - TRENCH) * LOW, till = from + ((RINGS - 1) * PITS + TRENCH * 2) * LOW, apart = (a, b) => { const d = Math.abs(a - b); return Math.min(d, size - d); };
    let best = null, most = -Infinity;
    for (let i = 0; i < TRIES; i++) {
      const x = rnd() * size, y = rnd() * size;
      let worth = -Math.max(0, Math.min(y + art.h / 2 - from, till - y + art.h / 2)) * 4;
      for (const o of ores) { const u = Math.max(0, apart(o.x, x) - art.w / 2), v = Math.max(0, apart(o.y, y) - art.h / 2); worth -= Math.max(0, o.r + 30 - Math.hypot(u, v)) * 3; }
      if (worth > most) { for (let k = 0; k < 25; k++) if (!visiting.land(x + (k % 5 - 2) * art.w * 0.2, y + (Math.floor(k / 5) - 2) * art.h * 0.2)) worth -= 12; if (worth > most) { most = worth; best = [Math.round(x), Math.round(y)]; } }
    }
    return best;
  }

  // --- Pictures
  function* draw(id, art, color, sprite) {
    if (made.has(sprite)) return;
    const ground = groundTones(color), base = yield* relief(art.w, art.h, id, art.make, color, ground), top = art.over && (yield* relief(art.w, art.h, id + '-over', art.over, color, ground)), show = (name, { canvas }) => makeSprite({ id: name, name, hidden: true, soft: true, w: art.w, h: art.h, draw(g) { g.drawImage(canvas, 0, 0); } });
    show(sprite, base); if (top) show(sprite + '-over', top);
    yield;
    gfx.prepare([sprite]); yield;
    if (top) gfx.prepare([sprite + '-over']);
    made.set(sprite, { base, top });
  }
  // The small picture of a place for the archive, null until it is made
  function thumb(id) {
    const art = LANDMARKS.get(id);
    if (!thumbs.has(id)) {
      thumbs.set(id, null);
      chores.add(function* () {
        const color = '#3a4448', tones = groundTones(color), all = [yield* relief(art.w, art.h, id, art.make, color, tones), ...art.over ? [yield* relief(art.w, art.h, id + '-over', art.over, color, tones)] : []], k = THUMB / Math.max(art.w, art.h), c = Object.assign(document.createElement('canvas'), { width: Math.round(art.w * k), height: Math.round(art.h * k) }), g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        for (const { canvas } of all) g.drawImage(canvas, 0, 0, c.width, c.height);
        thumbs.set(id, c);
      }, { key: 'landmark-thumb ' + id });
    }
    return thumbs.get(id);
  }

  const near = (v, to, size) => v + Math.round((to - v) / size) * size, seenFrom = o => { const k = visiting.low ? 1 : SMALL; return { k, x: near(here.x, o.x / k, here.size) * k, y: near(here.y, o.y / k, here.size) * k }; };
  const api = {
    garrison, on, thumb,
    get rows() { return rows(); },
    // The place under the ship if the player knows it: { x, y on the low map, r } or null
    get mark() { return here && found[here.id] ? here : null; },
    // The one under the ship that has not been found yet, as mark
    get hidden() { return here && !found[here.id] ? here : null; },
    // While the ship is in space
    look() { for (const o of field.planets) if (o.sprite && !taken.has(keyOf(o)) && Math.hypot(o.x - ship.x, o.y - ship.y) < o.r + SEEN) claim(o); },
    // The ship is on its way to a planet
    begin(planet) {
      const row = on(planet);
      if (!row) return;
      const { id } = row, art = LANDMARKS.get(id), p = places[id], sprite = `landmark-${id}-${planet.row.id}`;
      if (p.x === undefined) [p.x, p.y] = spot(planet, art);
      here = { id, row, art, x: p.x, y: p.y, w: art.w, h: art.h, r: Math.min(art.w, art.h) / 2, size: visiting.size * LOW, sprite };
      wait = AGAIN; hints = 0; hint = HINTS[0];
      chores.add(() => draw(id, art, planet.row.surface === 'land' ? planet.row.second : planet.row.color, sprite), { key: sprite, soon: true });
      if (row.kind === 'enemy') garrison.begin({ id, row, pads: art.pads, r: here.r, zone: zoneAt(Math.max(2000, Math.hypot(planet.x, planet.y)), true) });
    },
    end() { here = null; garrison.end(); },
    // After the ship has moved over the ground
    update(dt) {
      if (!here) return;
      const { x, y, k } = seenFrom(ship), d = Math.hypot(ship.x - x, ship.y - y) / k, enemy = here.row.kind === 'enemy';
      if (!found[here.id] && !player.dead && d < here.r + FOUND) { archive().discover(['places/' + here.id]); sfx.play('scan-done', { vol: 0.5 }); say(0); }
      else if (found[here.id] && !enemy && d < here.r + FOUND && !stage.data.radio && (wait -= dt) <= 0) say(found[here.id]);
      else if (!found[here.id] && !player.dead && hints < HINTS.length && !stage.data.radio && (hint -= dt) <= 0) {
        radio().say(speaker, sayingOf(hints++ ? 'place-hint-again' : 'place-hint', { where: tr(SIDES[(Math.round(Math.atan2(y - ship.y, x - ship.x) / Math.PI * 4) + 8) % 8]) }), 0);
        hint = HINTS[hints];
      }
      garrison.update(dt, x, y, visiting.low);
    },
    draw(g, alpha) {
      if (!here) return;
      const { x, y, k } = seenFrom(g.camera), { w, h, sprite, art } = here, t = stage.time;
      if (g.camera.sees(x, y, Math.max(w, h) * 0.75 * k)) {
        if (!made.has(sprite)) { if (visiting.ground) chores.finish(sprite); if (!made.has(sprite)) return; }
        const { base, top } = made.get(sprite), at = (u, v) => [x + u * k, y + v * k];
        const lights = ({ lamps }) => { for (const l of lamps) if (l.r > 1) g.glow(...at(l.x, l.y), l.r * (k < 1 ? 0.5 : 1), l.color, { alpha: l.alpha * (l.beat ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * l.beat * 3 + l.at)) : 1) }); };
        g.layer('landmark', { z: -250 }); g.sprite(sprite, x, y, { scale: k }); lights(base);
        if (visiting.low) { g.layer('landmark-live', { z: -66 }); art.live?.(g, at, t); }
        if (top && k < 1) g.sprite(sprite + '-over', x, y, { scale: k });
        else if (top) { g.layer('landmark-shade', { z: -65 }); g.sprite(sprite + '-over', x + SHADOW[0], y + SHADOW[1], { tint: '#000000', alpha: 0.3 }); g.layer('landmark-over', { z: 520 }); g.sprite(sprite + '-over', x, y); lights(top); }
      }
      garrison.draw(g, alpha);
    },
    // Puts a place on a planet next to the ship as if nobody had been there, for the debug menu
    visit(id) {
      const row = rowOf('landmarks', id), kinds = Object.keys(row?.planets ?? {}), all = rowsOf('planets').filter(p => p.common > 0);
      if (!row) return;
      const planet = field.settle(kinds[0] ?? all[Math.floor(Math.random() * all.length)].id);
      if (places[id]) taken.delete(places[id].at);
      delete found[id]; delete beaten[id];
      give(id, planet);
    },
    get state() { return { places, found, beaten }; },
    reset(was) { places = { ...was?.places }; found = { ...was?.found }; beaten = { ...was?.beaten }; taken = new Map(Object.entries(places).map(([id, p]) => [p.at, id])); here = null; garrison.end(); }
  };
  return api;
}
