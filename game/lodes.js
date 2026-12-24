// What makes it worth to fly over a planet: a few deposits of the rarest ore of its zone (the table Zones) and sometimes a fragment of a blueprint (finds.js). They lie on the low map, from high only their light is seen. The HUD shows the way to the nearest one like that of the sensor (data.sensor) and to the fragment like a trail (data.trail).
// Deposits are given by the planet and do not grow again, which of them are gone is saved with the game
import { random, rowOf } from 'engine';
import { blueprintName } from './blueprints.js';
import { LOW } from '../space/ground.js';
import { zoneAt } from './zones.js';

const COUNT = [5, 8], SIZE = [15, 21], KINDS = 2, RARER = 2;   // how many there are, their radius (px of the low map), how many kinds of ore: the most valuable ones of the zone, how many times more often the second one is
const APART = 0.13, SEEN = 60;   // how far from each other they lie, in parts of the map. How near one is, so that nothing points to it
const between = ([a, b], k) => a + (b - a) * k, keyOf = o => Math.round(o.x) + ',' + Math.round(o.y);

export function createLodes(stage, pilot, field, finds, visiting) {
  const { data } = stage, ship = pilot.body;
  let gone = {}, key = '', spots = [], size = 0;   // gone: numbers of deposits that were mined, by the place of the planet. spots: { x, y on the low map, r, material, turn, health, full, i }
  const soil = { x: 0, y: 0, r: Infinity, row: { id: 'soil' }, sprite: 'soil', spots: [] };
  const near = (v, to) => v + Math.round((to - v) / size) * size;   // the map goes round, this is the copy next to a place
  const unit = () => visiting.low ? 1 : 1 / LOW, away = (o, k) => Math.hypot(near(o.x, ship.x / k) - ship.x / k, near(o.y, ship.y / k) - ship.y / k) * k;
  function hint(o, k) { return { angle: Math.atan2(near(o.y, ship.y / k) - ship.y / k, near(o.x, ship.x / k) - ship.x / k), far: away(o, k) }; }
  return {
    get on() { return !!key; },
    // Deposits on the low map: { x, y, r, material, left: 0 to 1, 0 = mined out }, for the map in the HUD (chart.js)
    get list() { return spots.map(({ x, y, r, material, health, full }) => ({ x, y, r, material, left: Math.max(0, health / full) })); },
    // The ship is on its way to a planet
    begin(planet) {
      key = keyOf(planet); size = visiting.size * LOW; spots = [];
      const rnd = random('lodes', field.state.seed, key), zone = zoneAt(Math.hypot(planet.x, planet.y), true), ores = Object.entries(zone.ores ?? {}).filter(([id, n]) => n > 0 && rowOf('materials', id)).map(([id]) => rowOf('materials', id)).sort((a, b) => b.worth - a.worth).slice(0, KINDS).map((m, i) => [m.id, i ? RARER : 1]);
      const n = Math.round(between(COUNT, rnd()));
      for (let tries = 0; ores.length && spots.length < n && tries < 300; tries++) {
        const x = rnd() * size, y = rnd() * size, r = between(SIZE, rnd()), material = rnd.weighted(ores), turn = rnd() * 6.3;
        if (spots.some(o => Math.hypot(near(o.x, x) - x, near(o.y, y) - y) < size * APART)) continue;
        const full = field.toughness(r, material), i = spots.length;
        spots.push({ x, y, r, material, turn, full, i, health: gone[key]?.includes(i) ? 0 : full });
      }
      finds.land(planet, size);
    },
    end() { key = ''; spots = soil.spots = []; finds.land(null); data.sensor = data.trail = null; },
    // After the ship has moved over the ground
    update(dt) {
      const k = unit(), left = spots.filter(o => o.health > 0), piece = finds.pieces()[0];
      if (visiting.low) for (const o of spots) { o.x = near(o.x, ship.x); o.y = near(o.y, ship.y); }
      soil.spots = visiting.low ? spots : [];
      field.ground(dt, soil);
      for (const o of left) if (o.health <= 0) (gone[key] ??= []).push(o.i);
      const next = left.sort((a, b) => away(a, k) - away(b, k))[0];
      data.sensor = next && away(next, k) > SEEN ? { material: next.material, found: true, ...hint(next, k) } : null;
      data.trail = piece && away(piece, k) > SEEN ? { name: blueprintName(rowOf('blueprints', piece.id)), ...hint(piece, k) } : null;
    },
    draw(g) {
      const k = unit(), { camera } = g, { time } = stage, zoom = visiting.low ? 1 : 0.75;
      g.layer('lodes', { z: -300 });
      for (const o of spots) {
        const x = near(o.x, camera.x / k) * k, y = near(o.y, camera.y / k) * k, r = o.r * Math.max(k, 0.45);
        if (!camera.sees(x, y, 60)) continue;
        g.disc(x, y, r, '#05090b', { alpha: o.health > 0 ? 0.4 : 0.55 });
        if (o.health <= 0) continue;
        const { color } = rowOf('materials', o.material), beat = Math.max(0, Math.sin(time * 1.7 + o.turn)) ** 4;
        g.glow(x, y, r * 2.4, color, { alpha: 0.22 + 0.4 * beat });
        for (let i = 0; i < 6; i++) { const id = field.piece(o.material, i % 2 ? '-small' : ''), a = o.turn + i * 1.26, d = i ? r * 0.62 : 0; if (id) g.sprite(id, Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), { t: time + i, scale: zoom }); }
      }
      if (!visiting.low) for (const p of finds.pieces()) { const x = near(p.x, camera.x / k) * k, y = near(p.y, camera.y / k) * k; g.glow(x, y, 26, '#5ad1ff', { alpha: 0.35 + 0.4 * Math.max(0, Math.sin(time * 2.2)) ** 4 }); g.disc(x, y, 2, '#c8f0ff'); }
    },
    get state() { return gone; },
    reset(was) { gone = { ...was }; key = ''; spots = []; }
  };
}
