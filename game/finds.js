// Where fragments of blueprints lie in space: in wrecks of ships, abandoned stations, inside of rare asteroids (the row Geode), on the ground of planets and in what is left of destroyed buildings of the enemy. The scanner (scanner.js) reads them, the sensor (sensor.js) hears their signals and merchants sell trails to them (trade.js).
// Every fragment of every row of the table Blueprints has one place, given by the seed of the game, its blueprint and its number: in the zone of the blueprint (the table Zones), fragments of one thing on different sides. So new rows get places also in games that have already begun, and nothing else moves.
// A place is settled once the ship comes near: it moves aside from planets, buildings and suns, and from then on it is saved. Pictures (space/ruin.js) are made only for those around the ship.
// A destroyed building of the enemy leaves fragments the player still needs, from the zone around it or from nearer ones. They float loose, and whichever copy is read first, the other is of no use any more, so nothing can be lost.
// place: { key: 'cannon/0', id: of a blueprint, i: number of its fragment, kind: 'wreck' | 'station' | 'geode' | 'planet' (x, y is then the planet, where on its ground it lies is given by its key), x, y, set, awake: null | { sprite, slot, r, ... } }
// The HUD reads data.trail: null | { name, angle, far }, the nearest place a merchant has told of
import { makeSprite, onTable, random, rowOf, rowsOf } from 'engine';
import FRAGMENTS, { GLOW } from '../art/fragments.js';
import { stationing, wrecking } from '../space/ruin.js';
import { blueprintName } from './blueprints.js';
import { meets } from './hits.js';
import { bump } from './walls.js';

const SETTLE = 2400, SKETCH = 1900, WAKE = 900, CLOSE = 620, SLEEP = 1200;   // how near a place gets settled, its picture begins to be drawn, is there, cannot wait for it any longer and is gone (px)
const ROOM = { wreck: 60, station: 150, geode: 40, planet: 60 }, GAP = 60, CLEAR = 200, CROWDED = 20;   // free space around each kind, between two of them, around the ship when one is settled, asteroids in a cell of a biome that leave no room for a station
const SPIN = 2.4, UNEVEN = 0.8;   // how far around the start fragments of one thing are from each other (rad), how unevenly
const SUITS = { room: 'station', site: 'station', robots: 'station', size: 'station' }, LIKES = 2.5;   // where fragments of a kind rather lie, others in wrecks, how many times more often
const INSIDE = 320;   // how far behind the beginning of its zone a fragment lies at least (px)
const SEEN = 500;   // what is nearer needs no trail (px)
const AHEAD = 1;   // a building of the enemy holds fragments from this many zones farther at most
const RINGS = 5, FARTHER = 500;   // a planet for a fragment is looked for in so many steps, each so much farther (px)
const LAMP = '#ffb35c', SPARKS = [2, 7];   // the last light of a station, seconds between sparks
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), between = ([a, b]) => a + Math.random() * (b - a);
export const zoneOf = blueprint => rowOf('zones', String(Number(blueprint?.zone) || 1)) ?? rowsOf('zones')[0];

// taken(x, y, r) = is something built there, by the player or the enemy? crash() = from crash.js
export function createFinds(stage, pilot, field, blueprints, { taken, crash = () => null, opened = () => false }) {
  const { data, camera, particles, fx } = stage, ship = pilot.body, girth = () => Math.min(24, ship.r * 0.75);
  let places = new Map(), loose = new Map(), trails = new Set(), slots = [], stale = false, ground = null;   // ground: { p: the place on the planet under the ship or null, x, y, size: of its map }. loose: key: { x, y } of fragments that float free, trails: keys of what a merchant has told of
  const wanted = p => blueprints.wants(p.id, p.i), all = () => [...places.values()], awake = () => slots.filter(Boolean);
  const spriteFor = key => FRAGMENTS[Math.floor(random(key)() * FRAGMENTS.length)].id, turnOf = key => random(key, 'turn')() * 6.3;
  onTable(() => { stale = true; });

  // --- Where they are
  function lay() {
    stale = false;
    const { seed } = field.state;
    for (const row of rowsOf('blueprints')) for (let i = 0; !row.start && i < row.pieces; i++) {
      const key = row.id + '/' + i, was = places.get(key);
      if (was?.set) continue;
      const rnd = random('find', seed, key), zone = zoneOf(row), a = random('find', seed, row.id)() * Math.PI * 2 + i * SPIN + (rnd() - 0.5) * UNEVEN, least = zone.from + INSIDE, d = Math.sqrt(least ** 2 + rnd() * Math.max(0, zone.till ** 2 - least ** 2)), suits = SUITS[row.opens] ?? 'wreck';
      const kind = rnd.weighted(['wreck', 'station', 'geode', 'planet'].map(k => [k, (zone[k] ?? 0) * (k === suits ? LIKES : 1)]));
      places.set(key, { key, id: row.id, i, kind, x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d), set: false, awake: null });
    }
  }
  // Moves aside in a spiral. whole = at once, otherwise asteroid fields and planets are looked at only once in a call, because space there may have to be made first
  const crowd = (x, y, r) => field.cosmos.near(x, y, r).some(b => b.row.crowd > CROWDED);
  function settle(p, whole) {
    if (p.kind === 'planet') {   // the nearest planet that has none yet, a wreck when there is none around
      do {
        p.tries = (p.tries ?? 0) + 1;
        const o = field.worlds(p.x, p.y, p.tries * FARTHER).filter(o => !o.lair && !all().some(q => q !== p && q.kind === 'planet' && q.set && far(q, o) < 5)).sort((a, b) => far(a, p) - far(b, p))[0];
        if (o) { p.x = Math.round(o.x); p.y = Math.round(o.y); p.set = true; return; }
      } while (whole && p.tries < RINGS);
      if (p.tries < RINGS) return;
      p.kind = 'wreck'; p.tries = 0;
      if (!whole) return;
    }
    const r = ROOM[p.kind], bad = (x, y) => far({ x, y }, ship) < r + CLEAR || all().some(o => o !== p && far(o, { x, y }) < r + ROOM[o.kind] + GAP) || p.kind !== 'wreck' && crowd(x, y, r) || taken(x, y, r + GAP) || field.cosmos.hot(x, y, r), from = p.from ??= { x: p.x, y: p.y };
    for (let i = p.tries ?? 0; i < 400; i++) {
      const a = i * 2.4, d = i && 70 * Math.sqrt(i) + 40, x = Math.round(from.x + Math.cos(a) * d), y = Math.round(from.y + Math.sin(a) * d);
      if (bad(x, y)) continue;
      if (field.open(x, y, r)) { p.x = x; p.y = y; break; }
      if (!whole) { p.tries = i + 1; return; }
    }
    p.set = true;
    plant([p], true);
  }
  const plant = (list, fresh) => { const row = rowOf('asteroids', 'geode'); if (row) field.plant(list.filter(p => p.kind === 'geode').map(p => ({ row, look: 1 + Math.floor(random(p.key, 'look')() * 6), x: p.x, y: p.y, find: p.key, fresh }))); };

  // --- Near the ship
  // Its picture, drawn in the spare time of the stage before it is needed
  const sketching = p => 'find ' + p.key;
  function sketch(p) {
    const seed = field.state.seed + '/' + p.key, { kind } = p, zone = Number(rowOf('blueprints', p.id)?.zone) || 1;
    stage.chores.add(function* () { p.made = yield* kind === 'wreck' ? wrecking(seed, zone) : stationing(seed); }, { key: sketching(p) });
  }
  function wake(p) {
    let slot = slots.indexOf(null);
    if (slot < 0) slot = slots.push(null) - 1;
    slots[slot] = p;
    if (!p.made) { sketch(p); stage.chores.finish(sketching(p)); }
    const id = 'find-' + slot, { made } = p, { canvas } = made;
    makeSprite({ id, name: p.kind, hidden: true, w: canvas.width, h: canvas.height, draw: g => g.drawImage(canvas, 0, 0) });
    stage.gfx.prepare([id]);
    p.awake = { x: 0, y: 0, ...made, slot, sprite: id, size: Math.hypot(canvas.width, canvas.height) / 2, next: between(SPARKS) };
  }
  function sleep(p) { slots[p.awake.slot] = null; p.awake = p.made = null; }
  // from = the ship, or where the camera is behind the menu
  function look(from) {
    if (stale) lay();
    const near = all().filter(p => !p.set && far(p, from) < SETTLE).sort((a, b) => far(a, from) - far(b, from))[0];   // one in a step, it takes a while
    if (near) settle(near);
    let woke = false;
    for (const p of all()) {
      if (p.kind === 'geode' || p.kind === 'planet' || !p.set) continue;
      const d = far(p, from);
      if (!p.awake && !p.made && d < SKETCH) sketch(p);
      if (!p.awake && d < (p.made ? WAKE : CLOSE) && !woke) { wake(p); woke = true; } else if (p.awake && d > SLEEP) sleep(p);
    }
  }
  const beside = k => ground[k] + Math.round((ship[k] - ground[k]) / ground.size) * ground.size;   // the map goes round, this is the copy next to the ship
  // Every fragment around that can be of use: { id, i, x, y, sprite, turn, inside: of an asteroid }
  function pieces() {
    if (ground) return ground.p && wanted(ground.p) ? [{ id: ground.p.id, i: ground.p.i, x: beside('x'), y: beside('y'), sprite: spriteFor(ground.p.key), turn: turnOf(ground.p.key), inside: false, ground: true }] : [];
    const list = [], add = (p, x, y, inside) => list.push({ id: p.id, i: p.i, x, y, sprite: spriteFor(p.key), turn: turnOf(p.key), inside });
    for (const [key, at] of loose) { const p = places.get(key); if (p && wanted(p)) add(p, at.x, at.y, false); }
    for (const p of awake()) if (wanted(p)) add(p, p.x + p.awake.spot[0], p.y + p.awake.spot[1], false);
    for (const p of geodes()) add(p, p.rock.x, p.rock.y, true);
    return list;
  }
  const geodes = () => all().flatMap(p => { if (p.kind !== 'geode' || !p.set || far(p, ship) > SLEEP || !wanted(p) || loose.has(p.key)) return []; const rock = field.holder(p.key); return rock ? [{ ...p, rock }] : []; });
  // Where the nearest copy of a fragment is. One whose asteroid is broken floats beside it
  const spotOf = (p, from) => { const free = loose.get(p.key); return free && (p.kind === 'geode' || far(free, from) < far(p, from)) ? free : p; };
  const signals = from => all().filter(wanted).map(p => { const { x, y } = spotOf(p, from); return { key: p.key, id: p.id, i: p.i, x, y }; });
  function spark(p, dt) {
    if ((p.awake.next -= dt) > 0) return;
    p.awake.next = between(SPARKS);
    const [x, y] = p.awake.spot, a = Math.random() * 6.3, d = 8 + Math.random() * 10;
    if (camera.sees(p.x + x, p.y + y, 10)) particles.play('base-weld', p.x + x + Math.cos(a) * d, p.y + y + Math.sin(a) * d);
  }

  return {
    pieces, signals,
    // The ship goes down to a planet, size = of its low map. null = it is in space again. Over the ground there is only the fragment that lies there
    land(planet, size) {
      if (!planet) { ground = null; return; }
      const p = all().find(p => p.kind === 'planet' && p.set && far(p, planet) < 5 && wanted(p)) ?? null, rnd = random('ground', p?.key);
      ground = { p, x: rnd() * size, y: rnd() * size, size };
    },
    // Wrecks and stations around the ship
    get ruins() { return awake(); },
    // Is something of this within r of a place? Nothing is built over it. An empty wreck is in nobody's way
    near: (x, y, r) => all().some(p => p.kind !== 'planet' && (p.kind === 'station' || wanted(p) && !(p.kind === 'geode' && loose.has(p.key))) && far(p, { x, y }) < r + (p.awake?.r ?? ROOM[p.kind])) || [...loose].some(([key, at]) => places.has(key) && wanted(places.get(key)) && far(at, { x, y }) < r + 9),
    // What the ship can crash into, for ahead.js
    get barriers() { return awake().filter(p => p.awake.walls).map(p => ({ x: p.x, y: p.y, walls: p.awake.walls, r: girth() })); },
    // The asteroid with a fragment has fallen apart
    free(key, x, y) { if (places.has(key)) loose.set(key, { x: Math.round(x), y: Math.round(y) }); },
    // n fragments for a destroyed building, a part of one = a chance of it
    drop(n, x, y, r) {
      const zones = rowsOf('zones'), d = Math.hypot(x, y), here = Math.max(1, ...zones.filter(z => z.from <= d).map(z => Number(z.id))), left = all().filter(p => wanted(p) && !loose.has(p.key)).map(p => ({ p, off: here - Number(zoneOf(rowOf('blueprints', p.id)).id) })).filter(o => o.off >= -AHEAD);
      for (let count = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0); count > 0 && left.length; count--) {
        const rank = o => o.off < 0 ? 0.5 - o.off : o.off, least = Math.min(...left.map(rank)), some = left.filter(o => rank(o) === least), one = some[Math.floor(Math.random() * some.length)], a = Math.random() * 6.3, away = r * (0.3 + Math.random() * 0.7);
        left.splice(left.indexOf(one), 1);
        loose.set(one.p.key, { x: Math.round(x + Math.cos(a) * away), y: Math.round(y + Math.sin(a) * away) });
      }
    },
    // --- Trails. What a merchant can sell now: { key, name, row: with the price, x, y } from the nearest zone and out of sight, or null
    offer(from) {
      const list = signals(from).filter(s => !trails.has(s.key) && far(s, from) > SEEN).map(s => ({ ...s, blueprint: rowOf('blueprints', s.id) })).map(s => ({ ...s, name: blueprintName(s.blueprint), row: zoneOf(s.blueprint) }));
      return list.sort((a, b) => Number(a.row.id) - Number(b.row.id) || far(a, from) - far(b, from))[0] ?? null;
    },
    trail(key) { trails.add(key); },
    // Beside the nearest one, for the debug menu
    visit() { const s = signals(ship).sort((a, b) => far(a, ship) - far(b, ship))[0]; if (!s) return null; const p = places.get(s.key); if (!p.set) settle(p, true); const at = spotOf(p, ship), a = Math.atan2(ship.y - at.y, ship.x - at.x), d = ROOM[p.kind] + 60; return { x: at.x + Math.cos(a) * d, y: at.y + Math.sin(a) * d, rot: a + Math.PI }; },
    // --- The saved game: places that were settled, the rest is given by the seed
    get state() { return { places: Object.fromEntries(all().filter(p => p.set).map(p => [p.key, [p.kind, p.x, p.y]])), loose: Object.fromEntries([...loose].filter(([key]) => places.has(key) && wanted(places.get(key))).map(([key, at]) => [key, [at.x, at.y]])), trails: [...trails] }; },
    // After the field, bases and blueprints
    reset(was) {
      for (const one of places.values()) stage.chores.remove(sketching(one));   // what was being drawn belongs to the world before, the new one has the same names
      places = new Map(Object.entries(was?.places ?? {}).map(([key, [kind, x, y]]) => { const [id, i] = key.split('/'); return [key, { key, id, i: Number(i), kind, x, y, set: true, awake: null }]; }));
      loose = new Map(Object.entries(was?.loose ?? {}).map(([key, [x, y]]) => [key, { x, y }])); trails = new Set(was?.trails); slots = []; ground = null; data.trail = null;
      plant(all(), false);
      lay();
    },
    // Behind the menu nothing happens, but they are seen
    wait() { look(camera); },
    // After the ship has moved. shots = pools, they stop at stations
    update(dt, ...shots) {
      look(ship);
      for (const p of awake()) {
        const { walls, r } = p.awake;
        field.keepOut(p.x, p.y, r);
        if (wanted(p)) spark(p, dt);
        if (!walls) continue;
        if (pilot.move !== 'loop' && pilot.move !== 'light' && far(p, ship) < r + ship.r + 20) bump(ship, p, walls, girth(), (speed, x, y, nx, ny) => { crash()?.hit('base', speed, Infinity, x, y, nx, ny); });
        for (const pool of shots) for (const s of pool) {
          if (s.dead || far(s, p) > r + 60) continue;
          const at = meets({ sprite: p.awake.sprite, x: p.x + p.awake.x, y: p.y + p.awake.y, rot: 0 }, s);
          if (at) { pool.remove(s); fx.play('hit', ...at); }
        }
      }
      for (const key of trails) if (!places.has(key) || !wanted(places.get(key))) trails.delete(key);
      const next = [...trails].map(key => { const p = places.get(key); return { p, at: spotOf(p, ship) }; }).sort((a, b) => far(a.at, ship) - far(b.at, ship))[0];
      data.trail = next ? { name: blueprintName(rowOf('blueprints', next.p.id)), angle: Math.atan2(next.at.y - ship.y, next.at.x - ship.x), far: far(next.at, ship) } : null;
    },
    draw(g) {
      if (pilot.light.blind) return;
      const { time } = stage;
      g.layer('finds', { z: -380 });
      for (const p of awake()) {
        const { sprite, x, y, size, walls, r } = p.awake;
        if (!camera.sees(p.x, p.y, size + 30)) continue;
        if (!opened(p.key)) g.sprite(sprite, p.x + x, p.y + y);
        const lit = walls && Math.sin(time * 1.7 + r) > 0.6 && Math.sin(time * 23) > -0.4;
        if (lit) { g.glow(p.x, p.y, 20, LAMP, { alpha: 0.4 }); g.rect(p.x - 1, p.y - 1, 2, 2, LAMP); }
      }
      // A planet with a fragment
      for (const p of all()) if (p.kind === 'planet' && p.set && camera.sees(p.x, p.y, 160) && wanted(p)) { const t = time * 0.4 % 1; g.glow(p.x, p.y, 110, GLOW, { alpha: 0.3 + 0.2 * Math.sin(time * 2.2) }); g.ring(p.x, p.y, 40 + t * 50, GLOW, { width: 1, alpha: 0.5 * (1 - t), add: 1 }); }
      // Light through the cracks
      for (const { rock } of geodes()) if (camera.sees(rock.x, rock.y, 60)) { const beat = 0.5 + 0.5 * Math.sin(time * 2.2 + rock.look); g.glow(rock.x, rock.y, rock.r * 1.5, GLOW, { alpha: 0.2 + 0.25 * beat }); g.glow(rock.x, rock.y, 9, '#ffffff', { alpha: 0.25 + 0.3 * beat }); }
    }
  };
}
