// The ore of planets. In space there is none on them, all of it lies on the ground: a few large deposits, each a hollow of bare rock (space/ground.js) full of stones with ore of one material, and sometimes a fragment of a blueprint (finds.js).
// How many there are and of what is given by the row of the planet (`deposits`, `materials`), next to them there can be the most valuable ore of the zone (the table Zones). They are mined stone by stone in the low flight and do not grow again, which stones are gone is saved with the game.
// From high the deposits are only seen. The HUD shows the way to the nearest one like that of the sensor (data.sensor) and to the fragment like a trail (data.trail).
import { makeSprite, onTable, random, rowOf } from 'engine';
import { asteroidSprite } from '../space/asteroid.js';
import { LOW, PITS, sizeOf } from '../space/ground.js';
import { blueprintName } from './blueprints.js';
import { zoneAt } from './zones.js';

const RADIUS = [60, 105], APART = 0.13;   // of a deposit (px of the low map), how far from each other they lie, in parts of the map
const STONES = [22, 30, 46], LOOKS = 3, FILLED = 0.5, TIGHT = 0.92;   // sizes of stones with ore, the largest one lies in the middle. How many shapes each has, how much of a deposit they cover, how near to each other they lie
const RINGS = 3, TRENCH = 45;   // no deposit lies where mining rings dig: how many there can be, how far a trench reaches (px of the high map)
const RARE = 2, SHARE = 0.18;   // how many of the most valuable materials of the zone can be there as well, how often one is against everything the planet has itself
const SMALL = 0.45, FALLS = [3, 5];   // stones seen from high are not smaller than this, where their shadow lies
const between = ([a, b], k) => a + (b - a) * k, keyOf = o => Math.round(o.x) + ',' + Math.round(o.y), wrap = (v, n) => (v % n + n) % n;
const oreIn = (r, id) => Math.max(1, Math.round(r * 0.5 * rowOf('materials', id).amount));   // as field.js drops it

export function createLodes(stage, pilot, field, finds, visiting) {
  const { data } = stage, ship = pilot.body, plans = new Map(), sprites = new Map();   // plans: what lies on a planet, by its place
  // A deposit: { x, y on the low map, r, material, turn, stones: [{ dx, dy from its middle, r, size, look, i }] }. The number i of a stone is that of the deposit from 1 times 100 and its own, so it never changes
  let gone = {}, key = '', lodes = [], size = 0;   // gone: numbers of stones that were mined, by the place of the planet. lodes: deposits under the ship, their stones have x, y, health and full as well
  const soil = { x: 0, y: 0, r: Infinity, row: { id: 'soil' }, sprite: 'soil', spots: [] };
  onTable(() => { plans.clear(); sprites.clear(); });
  const near = (v, to) => v + Math.round((to - v) / size) * size;   // the map goes round, this is the copy next to a place
  const unit = () => visiting.low ? 1 : 1 / LOW, away = (o, k) => Math.hypot(near(o.x, ship.x / k) - ship.x / k, near(o.y, ship.y / k) - ship.y / k) * k;
  const hint = (o, k) => ({ angle: Math.atan2(near(o.y, ship.y / k) - ship.y / k, near(o.x, ship.x / k) - ship.x / k), far: away(o, k) });

  // --- What lies where
  function mixOf(planet) {
    const list = Object.entries(planet.row.materials ?? {}).filter(([id, n]) => n > 0 && rowOf('materials', id)), sum = list.reduce((n, [, v]) => n + v, 0), own = list.map(([id, n]) => [id, n / sum]);
    const best = Object.entries(zoneAt(Math.hypot(planet.x, planet.y), true)?.ores ?? {}).filter(([id, n]) => n > 0 && rowOf('materials', id)).map(([id]) => rowOf('materials', id)).sort((a, b) => b.worth - a.worth).slice(0, RARE);
    return { own, all: [...own, ...best.filter(m => !own.some(([id]) => id === m.id)).map(m => [m.id, SHARE])] };
  }
  function heap(rnd, r, n) {
    const stones = [], most = r * r * FILLED;
    for (let tries = 0, area = 0; tries < 160 && area < most; tries++) {
      const size = tries ? STONES[rnd() < 0.55 ? 1 : 0] : STONES.at(-1), q = size / 2, a = rnd() * 6.3, d = tries ? Math.sqrt(rnd()) * (r - q) : 0, dx = Math.round(Math.cos(a) * d), dy = Math.round(Math.sin(a) * d), look = 1 + Math.floor(rnd() * LOOKS);
      if (stones.some(o => Math.hypot(o.dx - dx, o.dy - dy) < (o.r + q) * TIGHT)) continue;
      stones.push({ dx, dy, r: q, size, look, i: n * 100 + stones.length });
      area += q * q;
    }
    return stones.sort((a, b) => a.dy - b.dy);
  }
  function plan(planet) {
    const id = keyOf(planet);
    if (plans.has(id)) return plans.get(id);
    const list = [], whole = sizeOf(planet.row) * LOW, rnd = random('deposits', field.state.seed, id), { own, all } = mixOf(planet), from = (whole / LOW / 2 - TRENCH) * LOW, till = from + ((RINGS - 1) * PITS + TRENCH * 2) * LOW;
    for (let tries = 0; all.length && list.length < planet.row.deposits && tries < 400; tries++) {
      const x = rnd() * whole, y = rnd() * whole, r = between(RADIUS, rnd()), turn = rnd() * 6.3;
      const apart = (a, b) => { const d = Math.abs(a - b); return Math.min(d, whole - d); };
      if (y > from - r && y < till + r || list.some(o => Math.hypot(apart(o.x, x), apart(o.y, y)) < Math.max(whole * APART, o.r + r + 60))) continue;
      const n = list.length, material = own[n]?.[0] ?? rnd.weighted(all);   // everything the planet has is there at least once
      list.push({ x, y, r, turn, material, stones: heap(rnd, r, n + 1) });
    }
    plans.set(id, list);
    return list;
  }
  const isLeft = (id, s) => !gone[id]?.includes(s.i);
  // Deposits of a planet in space: [{ x, y, r, material, left: the part of its stones that is there, ore: how much of it }]
  function on(planet) {
    if (planet.lair) return [];   // a guardian lives there
    const id = keyOf(planet);
    return plan(planet).map(({ x, y, r, material, stones }) => { const rest = stones.filter(s => isLeft(id, s)); return { x, y, r, material, left: rest.length / stones.length, ore: rest.reduce((n, s) => n + oreIn(s.r, material), 0) }; });
  }
  // { material: how much of it is left on a planet }
  function buried(planet) {
    const all = {};
    for (const { material, ore } of on(planet)) if (ore) all[material] = (all[material] ?? 0) + ore;
    return all;
  }

  // A stone with ore, made like an asteroid
  function stone(material, { size, look }) {
    const id = [material, size, look].join('/');
    if (!sprites.has(id)) {
      const s = asteroidSprite({ id: `lode-${material}-${size}`, name: 'Stone with ore', size, stones: size > 40 ? 3 : 1, long: 1.12, corners: 8, rough: 0.16, craters: 0, ore: 1.3, materials: { [material]: 1 } }, look);
      makeSprite(s); stage.gfx.prepare([s.id]);
      sprites.set(id, s.id);
    }
    return sprites.get(id);
  }
  const rest = o => o.stones.filter(s => s.health > 0);
  return {
    on, buried,
    get here() { return !!key; },
    // Deposits under the ship while it is over a planet: [{ x, y: 0 to visiting.size * LOW, r (px of the low map), material, left: 0 to 1, 0 = mined out }]
    get list() { return lodes.map(o => ({ x: wrap(o.x, size), y: wrap(o.y, size), r: o.r, material: o.material, left: rest(o).length / o.stones.length })); },
    // The ship is on its way to a planet
    begin(planet) {
      key = keyOf(planet); size = visiting.size * LOW;
      lodes = plan(planet).map(o => ({ ...o, stones: o.stones.map(s => { const full = field.toughness(s.r, o.material); return { ...s, x: 0, y: 0, material: o.material, full, health: isLeft(key, s) ? full : 0 }; }) }));
      // Pictures are made on the way there
      const { chores } = stage, id = key;
      for (const o of lodes) for (const s of o.stones) chores.add(function* () { if (key === id) stone(o.material, s); }, { key: ['lode', o.material, s.size, s.look].join(' '), soon: true });
      finds.land(planet, size);
    },
    end() { key = ''; lodes = []; soil.spots = []; finds.land(null); data.sensor = data.trail = null; },
    // After the ship has moved over the ground
    update(dt) {
      const k = unit(), piece = finds.pieces()[0];
      if (visiting.low) for (const o of lodes) { o.x = near(o.x, ship.x); o.y = near(o.y, ship.y); for (const s of o.stones) { s.x = o.x + s.dx; s.y = o.y + s.dy; } }
      const there = visiting.low ? lodes.flatMap(rest) : [];
      soil.spots = there;
      field.ground(dt, soil);
      for (const s of there) if (s.health <= 0) (gone[key] ??= []).push(s.i);
      const next = lodes.filter(o => rest(o).length).sort((a, b) => away(a, k) - away(b, k))[0];
      data.sensor = next && away(next, k) > next.r * k ? { material: next.material, found: true, ...hint(next, k) } : null;
      data.trail = piece && away(piece, k) > 60 ? { name: blueprintName(rowOf('blueprints', piece.id)), ...hint(piece, k) } : null;
    },
    draw(g) {
      const k = unit(), { camera } = g, { time } = stage, scale = Math.max(k, SMALL);
      g.layer('lodes', { z: -300 });
      for (const o of lodes) {
        const x = near(o.x, camera.x / k) * k, y = near(o.y, camera.y / k) * k, left = rest(o);
        if (!left.length || !camera.sees(x, y, o.r * k + 40)) continue;
        const { color } = rowOf('materials', o.material), beat = Math.max(0, Math.sin(time * 1.7 + o.turn)) ** 4;
        g.glow(x, y, o.r * k * 1.5, color, { alpha: 0.16 + 0.14 * beat });
        for (const s of left) g.sprite(stone(o.material, s), Math.round(x + s.dx * k) + FALLS[0] * scale, Math.round(y + s.dy * k) + FALLS[1] * scale, { scale, tint: '#000000', alpha: 0.4 });
        for (const s of left) g.sprite(stone(o.material, s), Math.round(x + s.dx * k), Math.round(y + s.dy * k), { t: time + s.i, scale });
      }
      if (!visiting.low) for (const p of finds.pieces()) { const x = near(p.x, camera.x / k) * k, y = near(p.y, camera.y / k) * k; g.glow(x, y, 26, '#5ad1ff', { alpha: 0.35 + 0.4 * Math.max(0, Math.sin(time * 2.2)) ** 4 }); g.disc(x, y, 2, '#c8f0ff'); }
    },
    get state() { return gone; },
    reset(was) { gone = { ...was }; plans.clear(); key = ''; lodes = []; }
  };
}
