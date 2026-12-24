// What lies in space around the player and can be mined: asteroids and planets, scattered at random by a seed, new in every game.
// Space is cut into cells and what is in a cell is given by its place and the seed. What the player has changed is remembered, so on the way back it is as they left it.
// An asteroid is mined stone by stone (space/asteroid.js), without its largest stone it falls apart. A planet has places with ore on it. Both give pieces of ore that the ship draws in.
// Where planets, belts and biomes lie is given by suns and their orbits (cosmos.js). Patches of space are biomes (the table Biomes, biomes.js), such as a field crowded with asteroids. Moving asteroids push others out of their way.
// How often things are met, what is in them and how hard it is, is in the tables: Asteroids and Planets in the Sprites view, Zones, Materials and Tools in the Database (chances.js)
import { collide, createGrid, createPool, createScatter, effectOf, frameCount, makeSprite, onTable, random, rayCircle, rowOf, rowsOf, spriteOf } from 'engine';
import { asteroidShape, asteroidShaped, asteroidSprite, oreFrame } from '../space/asteroid.js';
import { atOnce } from '../space/pixels.js';
import { planetDrawn } from '../space/planet.js';
import { heldOf } from '../ships/supplies.js';
import { chances } from './chances.js';
import { share, zoneAt } from './zones.js';
import { createCosmos } from './cosmos.js';
import { massOf } from './crash.js';
import { wareOf, waresOf } from '../data/wares.js';
import { nameOf } from '../data/names.js';
import { NUMERALS, TOP, tuned } from '../ships/levels.js';

export const CELL = 480;   // size of a cell (px)
const REGION = 3, REACH = 3;   // how many cells wide a region is, how many cells around the ship are known
const REGIONS = [['void', 0.5], ['loose', 0.32], ['belt', 0.18]], ROCKS = { void: [0, 0, 0, 1], loose: [0, 1, 1, 2], belt: [2, 3, 4, 5] }, PLANETS = 0.05, LOST = 0.004, OUTER = [['void', 0.6], ['loose', 0.4]], CLEAR = 130;   // kinds of regions, how many asteroids are in a cell of each, how often a cell has a planet: before there were suns, and without a sun around. Regions between orbits, free space around a planet on an orbit
const AT_ONCE = 1, SPEND = 1.5;   // cells this near to the ship are made at once, those farther away as long as it takes less than so many ms in a step
const LOOKS = 8, SCALE = 1.5, NEAR = 160, GLIDE = 4;   // shapes of each kind, planets against their size in the table, how far outside of the picture things are drawn ahead, pixels in a step by which asteroids are pushed out of a place
const MOVING = 2, BOUNCE = 0.35, SOFT = 0.25, TIGHT = 0.88;   // asteroids slower than this (px/s) push nobody, how much they bounce off each other, the part of an overlap that goes away in a step, their size when they touch: they are not quite round
const FREE = 30;   // room around a ship that is put into a biome (px)
const EDGE = 7;   // the higher, the thinner is the sparse edge of a crowded biome
const MIST = 11, THICK = 0.22;   // glows in the mist of a biome, how strong the strongest one is
const ALLY = 260;   // farther than this an ally loses the ore they have mined
const RANGE = 750, SHOT = 0.004;   // range of the compass, how many seconds of the beam one point of damage is worth
const PLAIN = { hard: 0.7, color: '#6a7a74', hit: 'rock-hit', breaks: 'rock-break', hitEffect: 'rock-hit', breakEffect: 'rock-dust' };   // stone without ore
const TOUGH = 90, SPEAKS = 3.5, WIDER = [1, 1, 1.35, 1.8];   // what the beam cannot cut is mined the last, seconds between two messages about it, how wide the beam of a level is
const TAU = Math.PI * 2, between = (a, b) => a + Math.random() * (b - a), known = id => id && effectOf(id) ? id : null;
const materialOf = id => (id && rowOf('materials', id)) || PLAIN;
const toughness = (r, id) => (0.35 + r * 0.07) * materialOf(id).hard;   // seconds of the beam

// level() = that of the mining beam, a material may need a higher one (`beam` in Materials). Without it the beam cuts everything
// crash = from crash.js, what a blow does to the ship. Without it asteroids only stop it. onOpen(find, x, y) = an asteroid with something inside has fallen apart (plant)
export function createField(stage, pilot, { crash = () => null, onOre, onOpen = () => {}, level = () => TOP } = {}) {
  const { fx, sfx, camera, particles, data } = stage, ship = pilot.body, floating = createPool(), landed = createPool(), shapes = new Map(), pieces = new Map(), made = new Set(), whole = new Map(), globes = new Map(), grid = createGrid(96);
  let ores = floating, soil = null;   // pieces of ore that are there now: those in space wait while the ship is over the ground of a planet, see ground(). soil: what can be mined there, shaped like a planet
  let seed = 1, cells = new Map(), left = new Map(), changed = new Set(), rocks = [], planets = [], old = 0, kept = 0, beam = null, target = null, tick = 0, spoke = 0, told = false, biomes = null, scatter = null, alone = null, eye = null;   // eye: { x, y } the middle of what is known instead of the ship, alone: a biome shown on its own in the Biomes view
  const visited = new Set(), planted = new Map(), added = new Map(), guessed = new Map(), bare = new Map();   // bare: the same with nothing but planets.
  //  planted: { row, look, x, y, find } by the cell they lie in, see plant(). added: planets put into cells, see orbit(). guessed: what is in cells where nobody has been, for the sensor
  stage.track(floating, landed);
  const forget = () => { guessed.clear(); bare.clear(); };
  onTable(() => { forget(); globes.clear(); shapes.clear(); whole.clear(); pieces.clear(); made.clear(); if (biomes && !alone) lay(); });

  // --- What is where
  const rock = (cell, row, look, x, y, more) => ({ cell, row, look, x, y, px: x, py: y, vx: 0, vy: 0, rot: 0, prot: 0, spin: 0, r: row.size * 0.55, keep: null, stones: null, sprite: '', lit: 0, ...more });
  function lay() {
    biomes = createCosmos({ seed, old, kept, alone });
    let here = [];   // patches around the cell that is being filled
    scatter = createScatter({
      seed, cell: CELL, gap: t => t.row.gap,
      things: (cx, cy, rnd) => (here = biomes.near(cx * CELL, cy * CELL, CELL * 0.71)).flatMap(({ row }) => {
        const kinds = Object.entries(row.kinds ?? {}).map(([id, n]) => [rowOf('asteroids', id), n]).filter(([kind, n]) => kind && n > 0);
        return kinds.length ? Array.from({ length: row.crowd }, () => { const kind = rnd.weighted(kinds); return { row, kind, r: kind.size * 0.55, look: 1 + Math.floor(rnd() * LOOKS), rot: rnd() * TAU, spin: (rnd() - 0.5) * 0.3, edge: rnd() }; }) : [];
      }).sort((a, b) => b.r - a.r),
      ok(x, y, t) { const at = biomes.at(x, y, here); return at?.row.id === t.row.id && t.edge < at.deep * EDGE; }
    });
  }
  // Space as the seed gives it, and what was planted there, for which others make room
  // worlds = only planets are needed, which takes far less time
  function fill(cx, cy, worlds = false) {
    const list = scenery(cx, cy, worlds);
    if (!worlds) for (const p of planted.get(cx + ',' + cy) ?? []) grow(list, p);
    for (const p of added.get(cx + ',' + cy) ?? []) list.planets.push(sphere(p));
    return list;
  }
  const sphere = ({ row, look, x, y, lair }) => ({ cell: Math.round(x / CELL) + ',' + Math.round(y / CELL), row, look, x, y, r: row.size / 2 * SCALE, spots: [], sprite: '', lair });
  const seedling = ({ row, look, x, y, find }) => rock(Math.round(x / CELL) + ',' + Math.round(y / CELL), row, look, x, y, { find });
  function grow(list, p) { const o = seedling(p); list.rocks = [...list.rocks.filter(q => Math.hypot(q.x - o.x, q.y - o.y) > q.r + o.r + 4), o]; }
  // The usual space with biomes over it
  function scenery(cx, cy, worlds) {
    const list = alone ? { rocks: [], planets: [] } : usual(cx, cy, worlds);
    if (alone) { const rnd = random('worlds', seed, cx, cy); if (rnd() < worldsAt(cx, cy)) world(list, cx, cy, rnd, []); }
    if (worlds || !biomes.near(cx * CELL, cy * CELL, CELL * 0.71).length) return list;
    let crowd = scatter(cx, cy).map(t => rock(cx + ',' + cy, t.kind, t.look, t.x, t.y, { rot: t.rot, prot: t.rot, spin: t.spin }));
    // Its own planets lie well inside of their cells and keep a free place around them
    if (list.planets.some(p => biomes.at(p.x, p.y)?.row.planets?.[p.row.id])) crowd = crowd.filter(c => list.planets.every(p => Math.hypot(c.x - p.x, c.y - p.y) > c.r + p.r));
    list.rocks = [...list.rocks.filter(o => !biomes.at(o.x, o.y) && crowd.every(c => Math.hypot(c.x - o.x, c.y - o.y) > c.r + o.r)), ...crowd];
    return list;
  }
  const worldsAt = (cx, cy) => biomes.at(cx * CELL, cy * CELL)?.row.worlds ?? (biomes.sunless(cx * CELL, cy * CELL) || alone ? PLANETS : biomes.ordered(cx * CELL, cy * CELL) ? 0 : LOST);
  // A planet somewhere in a cell. A biome can have kinds of its own, the rest is chosen from worlds: [[row, weight]]
  function world(list, cx, cy, rnd, worlds) {
    let row = worlds.length ? rnd.weighted(worlds) : null;
    const x = (cx - 0.2 + rnd() * 0.4) * CELL, y = (cy - 0.2 + rnd() * 0.4) * CELL, zone = alone || biomes.isKept(x, y) ? null : zoneAt(Math.hypot(x, y)), own = Object.entries(biomes.at(x, y)?.row.planets ?? {}).map(([id, n]) => [rowOf('planets', id), n]).filter(([p, n]) => p && n > 0 && (!zone || share(zone, p.materials) > 0));
    if (own.length) row = rnd.weighted(own);
    if (row) planet(list, cx + ',' + cy, row, x, y, rnd);
  }
  function planet(list, cell, row, x, y, rnd) {
    const mix = Object.entries(row.materials ?? {}).filter(([id, n]) => n > 0 && rowOf('materials', id)), R = row.size / 2 * SCALE, spots = [];
    for (let tries = 0; mix.length && spots.length < row.deposits && tries < 200; tries++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * R * 0.78, s = { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 5 + rnd() * 3 };
      if (spots.every(o => Math.hypot(o.x - s.x, o.y - s.y) > o.r + s.r + 3)) spots.push({ ...s, material: rnd.weighted(mix), turn: rnd() * TAU });
    }
    for (const s of spots) s.health = s.full = toughness(s.r * 1.6, s.material);
    list.planets.push({ cell, row, look: 1 + Math.floor(rnd() * 3), x, y, r: R, spots, sprite: '' });
  }
  function usual(cx, cy, only) {
    const key = cx + ',' + cy, rnd = random('field', seed, cx, cy), far = Math.hypot(cx, cy) * CELL, all = only ? [] : chances('asteroids', far), worlds = chances('planets', far, biomes.isKept(cx * CELL, cy * CELL)), list = { rocks: [], planets: [] };
    const spin = () => (rnd() - 0.5) * 0.5, put = (row, x, y) => list.rocks.push(rock(key, row, 1 + Math.floor(rnd() * LOOKS), x, y, { rot: rnd() * TAU, spin: spin() }));
    if (!cx && !cy) {   // around the start there is always something the first beam can mine, and the first planet
      const kinds = ['iron', 'crystal', 'iron-crystal', 'crystal'].map(id => rowOf('asteroids', id)).filter(Boolean), turn = rnd() * TAU;
      kinds.forEach((row, i) => { const a = turn + (i + (rnd() - 0.5) * 0.4) / kinds.length * TAU, d = 110 + rnd() * 90; put(row, Math.cos(a) * d, Math.sin(a) * d); });
      if (worlds.length) { const a = rnd() * TAU, d = 330 + rnd() * 80; const row = rnd.weighted(worlds); planet(list, key, row, Math.cos(a) * d, Math.sin(a) * d, rnd); }
      return list;
    }
    const kind = random('region', seed, Math.floor(cx / REGION), Math.floor(cy / REGION)).weighted(REGIONS), x0 = (cx - 0.5) * CELL, y0 = (cy - 0.5) * CELL;
    if (worlds.length && rnd() < worldsAt(cx, cy) && Math.max(Math.abs(cx), Math.abs(cy)) > 1) world(list, cx, cy, rnd, worlds);
    const ordered = !biomes.sunless(cx * CELL, cy * CELL), orbits = ordered ? biomes.worlds(cx * CELL, cy * CELL, CELL * 0.71 + CLEAR + 60) : [], place = ordered ? biomes.kind(cx * CELL, cy * CELL) : null;
    if (worlds.length) for (const w of orbits) if (Math.round(w.x / CELL) === cx && Math.round(w.y / CELL) === cy && list.planets.every(p => Math.hypot(p.x - w.x, p.y - w.y) > p.r + CLEAR)) { const own = random('orbit-world', seed, w.key); planet(list, key, own.weighted(biomes.fit(worlds, w.warm)), w.x, w.y, own); }
    if (only || place === 'burnt') return list;
    const kinds = place ?? (ordered ? random('region', seed, Math.floor(cx / REGION), Math.floor(cy / REGION)).weighted(OUTER) : kind);
    if (all.length) for (let n = rnd.pick(ROCKS[kinds]), tries = 0; n > 0 && tries < 40; tries++) {
      const row = rnd.weighted(all), x = x0 + rnd() * CELL, y = y0 + rnd() * CELL;
      if ([...list.rocks, ...list.planets].some(o => Math.hypot(o.x - x, o.y - y) < o.r + row.size * 0.7) || orbits.some(o => Math.hypot(o.x - x, o.y - y) < CLEAR + row.size * 0.7)) continue;
      put(row, x, y); n--;
    }
    return list;
  }
  function look() {
    const reach = alone ? Math.max(REACH, Math.ceil(alone.radius * 2.6 / CELL)) : REACH;   // the Biomes view shows a whole patch at once
    const { x, y } = eye ?? ship, px = Math.round(x / CELL), py = Math.round(y / CELL), since = performance.now(), ring = (cx, cy) => Math.max(Math.abs(cx - px), Math.abs(cy - py));
    // The nearest ones first. Those farther away have time, they cannot be seen yet
    near: for (let n = 0; n <= reach; n++) for (let cy = py - n; cy <= py + n; cy++) for (let cx = px - n; cx <= px + n; cx++) {
      const key = cx + ',' + cy;
      if (ring(cx, cy) !== n || cells.has(key)) continue;
      if (n > AT_ONCE && !alone && performance.now() - since > SPEND) break near;
      const list = left.get(key) ?? fill(cx, cy);
      cells.set(key, { cx, cy });
      rocks.push(...list.rocks); planets.push(...list.planets);
      sketch(list);
    }
    const gone = new Set();
    for (const [key, { cx, cy }] of cells) if (ring(cx, cy) > reach + 1) {
      const mine = o => o.cell === key;
      if (changed.has(key)) left.set(key, { rocks: rocks.filter(mine), planets: planets.filter(mine) });
      gone.add(key); cells.delete(key);
    }
    if (gone.size) { rocks = rocks.filter(o => !gone.has(o.cell)); planets = planets.filter(o => !gone.has(o.cell)); }
  }

  // Asteroids and planets in all cells within r, also where nobody has been
  function inside(x, y, r) {
    const all = [...rocks, ...planets], c = v => Math.round(v / CELL);
    for (let cy = c(y - r); cy <= c(y + r); cy++) for (let cx = c(x - r); cx <= c(x + r); cx++) {
      const key = cx + ',' + cy;
      if (cells.has(key)) continue;
      if (!left.has(key) && !guessed.has(key)) guessed.set(key, fill(cx, cy));
      const list = left.get(key) ?? guessed.get(key);
      all.push(...list.rocks, ...list.planets);
    }
    return all;
  }

  // Only planets, the same way
  function worldsIn(x, y, r) {
    const all = [...planets], c = v => Math.round(v / CELL);
    for (let cy = c(y - r); cy <= c(y + r); cy++) for (let cx = c(x - r); cx <= c(x + r); cx++) {
      const key = cx + ',' + cy;
      if (cells.has(key)) continue;
      const known = left.get(key) ?? guessed.get(key) ?? bare.get(key) ?? fill(cx, cy, true);
      if (!left.has(key) && !guessed.has(key)) bare.set(key, known);
      all.push(...known.planets);
    }
    return all;
  }

  // --- Pictures. A large one takes a while, so they are drawn in the spare time of the stage as soon as something is made, long before it is seen. What is not done by then is made one in a step
  function sketch({ rocks, planets }) {
    const { chores, gfx } = stage;
    for (const o of planets) chores.add(function* () { const s = yield* globed(o); yield; yield* gfx.warm([s.id]); }, { key: globeKey(o), soon: true });
    for (const o of rocks) if (!o.keep && !(o.sprite && gfx.has(o.sprite))) {
      const key = o.row.id + '/' + o.look;
      if (whole.has(key) && gfx.has(whole.get(key).id)) continue;
      chores.add(function* () { if (!shapes.has(key)) { const shape = yield* asteroidShaped(o.row, o.look); if (!shapes.has(key)) shapes.set(key, shape); } yield; const s = wholeOf(o); yield; register(s); yield* gfx.warm([s.id]); }, { key: 'rock ' + key, soon: true });
    }
  }
  const globeKey = o => 'planet ' + o.row.id + '/' + o.look;
  const globe = o => atOnce(globed(o));
  function* globed(o) {
    const key = globeKey(o);
    if (globes.has(key)) return globes.get(key);
    const s = yield* planetDrawn({ ...o.row, size: Math.round(o.row.size * SCALE) }, o.look);
    if (!globes.has(key)) { globes.set(key, s); register(s); }   // meanwhile it could have been needed at once
    return globes.get(key);
  }
  function wholeOf(o) {
    const key = o.row.id + '/' + o.look;
    if (!whole.has(key)) whole.set(key, asteroidSprite(o.row, o.look, { shape: kindOf(o) }));
    return whole.get(key);
  }
  const kindOf = o => { const key = o.row.id + '/' + o.look; if (!shapes.has(key)) shapes.set(key, asteroidShape(o.row, o.look)); return shapes.get(key); };
  function register(s) { if (!made.has(s.id)) { made.add(s.id); makeSprite(s); } }
  function ready(s) { register(s); stage.gfx.prepare([s.id]); return s.id; }
  function shapeUp(o) {
    o.shape ??= kindOf(o);
    const s = o.keep ? asteroidSprite(o.row, o.look, { keep: o.keep, shape: o.shape }) : wholeOf(o);
    if (o.stones) {   // the middle has moved, the stones stay where they are
      const x = s.middle[0] - o.middle[0], y = s.middle[1] - o.middle[1], c = Math.cos(o.rot), n = Math.sin(o.rot), dx = x * c - y * n, dy = x * n + y * c;
      o.x += dx; o.y += dy; o.px += dx; o.py += dy;
    }
    const was = o.stones;
    o.stones = s.stones.map((t, i) => ({ ...t, i, health: was?.[i].health ?? o.worn?.[i] ?? toughness(t.r, t.material), full: toughness(t.r, t.material) }));
    o.middle = s.middle; o.sprite = ready(s); o.r = Math.max(s.w, s.h) / 2;
  }
  function show(o) {
    if (o.spots) o.sprite = ready(globe(o));
    else shapeUp(o);
  }
  function piece(id, small) {
    const key = id + small;
    if (!pieces.has(key)) {
      const m = wareOf(id), from = m.icon || (small ? m.oreSmall || m.ore : m.ore || m.oreSmall), s = spriteOf(from), img = s && oreFrame(from, m.color, 0);
      if (img) makeSprite({ id: `piece-${key}`, name: m.name, w: img.width, h: img.height, hidden: true, frames: frameCount(s), fps: s.fps ?? 8, draw: (g, w, h, f) => g.drawImage(oreFrame(from, m.color, f), 0, 0) });
      pieces.set(key, img ? `piece-${key}` : null);
    }
    return pieces.get(key);
  }

  // --- Mining
  const has = (o, i) => !o.keep || o.keep.includes(i);
  // Where a stone of an asteroid or a place on a planet is in the world
  const placeOf = (o, s) => { if (o.spots) return [o.x + s.x, o.y + s.y]; const c = Math.cos(o.rot), n = Math.sin(o.rot); return [o.x + s.x * c - s.y * n, o.y + s.x * n + s.y * c]; };
  const partsOf = o => o.spots ? o.spots.filter(s => s.health > 0) : o.stones?.filter(s => has(o, s.i)) ?? [];
  // Is there ore on it? What has not been seen yet is judged by its row
  const rich = o => o.stones || o.spots ? partsOf(o).some(s => s.material) : Object.values(o.row.materials ?? {}).some(n => n > 0);
  // Is a material on it? Every material of a kind has a stone, unless there are fewer stones than materials
  function holds(o, id) {
    if (!(o.row.materials?.[id] > 0)) return false;
    if (o.spots || o.stones) return partsOf(o).some(s => s.material === id);
    if (!o.keep && Math.round(o.row.stones) >= Object.values(o.row.materials).filter(n => n > 0).length) return true;
    return kindOf(o).stones.some((s, i) => has(o, i) && s.material === id);
  }
  const tool = () => tuned('beam', level()), tough = s => !!s.material && (materialOf(s.material).beam ?? 1) > level();   // too tough for the ship of the player
  const isGone = ({ o, s }) => s.health <= 0 || (o.spots ? o !== soil && !planets.includes(o) : !rocks.includes(o) || !has(o, s.i));
  // The nearest thing to mine, rather in front of the ship and rather with ore. The one being mined is held until it is out of reach
  function aim(reach) {
    const [nx, ny] = pilot.noseAt(), away = (o, s) => { const [x, y] = placeOf(o, s); return Math.hypot(x - nx, y - ny) - s.r; };
    if (beam && target && !isGone(target) && !tough(target.s)) {
      target.s = target.o.spots ? target.s : target.o.stones[target.s.i];
      if (away(target.o, target.s) < reach * 1.15) return target;
    }
    let best = null, least = Infinity;
    for (const o of soil ? [soil] : ores === landed ? [] : [...rocks, ...planets]) {
      if (!o.sprite || Math.hypot(o.x - nx, o.y - ny) > reach + o.r) continue;
      for (const s of partsOf(o)) {
        const d = away(o, s), [x, y] = placeOf(o, s), turn = Math.abs(Math.atan2(Math.sin(Math.atan2(y - ship.y, x - ship.x) - ship.rot), Math.cos(Math.atan2(y - ship.y, x - ship.x) - ship.rot)));
        const cost = Math.max(0, d) + turn * 28 + (tough(s) ? TOUGH : s.material ? 0 : 60);
        if (d < reach && cost < least) { least = cost; best = { o, s }; }
      }
    }
    return best;
  }
  function drop(o, s, x, y, by) {
    if (!s.material) return;
    const m = rowOf('materials', s.material), n = Math.max(1, Math.round(s.r * 0.5 * m.amount)), count = Math.min(n, 9);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU, v = between(15, 60);
      ores.add({ x: x + Math.cos(a) * s.r * 0.4, y: y + Math.sin(a) * s.r * 0.4, vx: Math.cos(a) * v + (o.vx ?? 0), vy: Math.sin(a) * v + (o.vy ?? 0), rot: 0, r: 4, sprite: piece(m.id, i % 3 ? '-small' : ''), material: m.id, n: Math.floor(n / count) + (i < n % count), by, wait: 0.35, t: Math.random() * 9 });
    }
  }
  // by = the ally who mines and gets the ore, nobody = the player
  function mine(o, s, power, by = null) {
    if (!by && tough(s)) return;   // neither shots nor crashes of the player get it out
    const before = s.health, m = materialOf(s.material);
    if (o !== soil) changed.add(o.cell);
    s.health -= power;
    if (s.health > 0) { if (before > s.full / 2 && s.health <= s.full / 2) { const [x, y] = placeOf(o, s); sfx.play('rock-crack', { x, y, vol: 0.6 }); } return; }
    const [x, y] = placeOf(o, s), moving = { vx: o.vx ?? 0, vy: o.vy ?? 0, scale: Math.max(0.7, s.r / 9) };
    if (known(m.breakEffect)) fx.play(m.breakEffect, x, y, { ...moving, tint: s.material ? m.color : undefined });
    if (s.material) particles.play('rock-dust', x, y, moving);
    if (m.breaks) sfx.play(m.breaks, { x, y, vol: 0.8, rate: Math.max(0.75, Math.min(1.35, 1.4 - s.r * 0.022)) });
    if (Math.hypot(x - ship.x, y - ship.y) < 200) camera.shake(Math.min(0.35, s.r * 0.012));
    drop(o, s, x, y, by);
    if (o.spots) return;
    const rest = o.stones.filter(t => t.i !== s.i && has(o, t.i)).map(t => t.i);
    if (s.i === 0 || !rest.length) {   // nothing holds the others together any more
      if (o.find) onOpen(o.find, x, y);
      rocks = rocks.filter(r => r !== o);
      for (const i of rest) {
        const t = o.stones[i], [tx, ty] = placeOf(o, t), a = Math.atan2(ty - y, tx - x), v = between(14, 34), part = { ...o, find: null, keep: [i], spin: between(-1.2, 1.2), vx: o.vx + Math.cos(a) * v, vy: o.vy + Math.sin(a) * v };
        shapeUp(part);
        rocks.push(part);
      }
    } else { o.keep = rest; o.spin += between(-0.3, 0.3); shapeUp(o); }
  }
  function cut(dt, tool, idle) {
    const wants = stage.input.down('mine') || stage.input.way === 'touch' && !stage.input.aim;   // on a touch screen it works by itself
    const before = target;
    target = idle || pilot.move === 'loop' || pilot.move === 'light' ? null : aim(tool.reach);
    const on = ship.beam = !!(wants && target);
    if (on !== !!beam) { const id = on ? tool.on : tool.off; if (id) sfx.play(id, { x: ship.x, y: ship.y, vol: 0.8 }); beam = on ? { t: 0 } : null; tick = 0; }
    if (!on) return;
    if ((tick -= dt) <= 0) { tick = 0.28; beam.sound = 0.3; }
    if (tough(target.s) || before?.o !== target.o && !target.o.spots) refuse(target);
    burn(beam, pilot.noseAt(), target.o, target.s, dt);
  }
  // Says which beam an asteroid needs, when there is something in it that this one does not cut
  function refuse({ o, s }) {
    const all = tough(s) ? [s] : partsOf(o).filter(tough);
    if (!all.length || stage.time < spoke) return;
    spoke = stage.time + SPEAKS;
    const m = materialOf(all[0].material), [x, y] = placeOf(o, all[0]);
    particles.say(`${nameOf('materials', m).toUpperCase()}: CHCE TĚŽIČKU ${NUMERALS[m.beam]}`, x, y - all[0].r - 6, { color: '#ffb52e', font: 'tiny', rise: 12, life: 2.2 });
    sfx.play('weapon-empty', { x, y, vol: 0.6 });
  }
  // One step of the beam from the nose of a ship: { t, x, y, color, sound: how loud it is heard in this step }. power = against that of the tool
  function burn(beam, [nx, ny], o, s, dt, power = 1, by) {
    const row = by ? rowOf('tools', 'beam') : tool(), m = materialOf(s.material), [x, y] = placeOf(o, s), a = Math.atan2(y - ny, x - nx), before = beam.t;
    beam.t += dt; beam.color = m.color;
    if (by && Math.floor(before / 0.4) !== Math.floor(beam.t / 0.4)) beam.sound = 0.15;
    // It burns the near side of the stone and wanders over it
    const side = Math.sin(beam.t * 5.3) * s.r * 0.35, deep = Math.min(o.spots ? 0 : s.r * 0.55, Math.hypot(x - nx, y - ny));
    beam.x = x - Math.cos(a) * deep - Math.sin(a) * side; beam.y = y - Math.sin(a) * deep + Math.cos(a) * side;
    if (known(row.effect)) fx.stream(row.effect, beam.x, beam.y, dt, { angle: a, scale: by ? 1 : WIDER[level()], tint: m.color, vx: o.vx ?? 0, vy: o.vy ?? 0, quiet: !!by });
    if (beam.sound && m.hit) sfx.play(m.hit, { x: beam.x, y: beam.y, vol: beam.sound });
    beam.sound = 0;
    mine(o, s, row.power * power * dt, by);
    return beam;
  }
  // Shots stop at asteroids and chip them, but much slower than the beam. They fly over planets
  function shot(s) {
    let at = 2, hit = null;
    for (const o of rocks) {
      if (!o.sprite || Math.hypot(o.x - s.x, o.y - s.y) > o.r + Math.hypot(s.x - s.px, s.y - s.py) + 8) continue;
      for (const t of partsOf(o)) { const [x, y] = placeOf(o, t), k = rayCircle(s.px, s.py, s.x - s.px, s.y - s.py, x, y, t.r * 0.85); if (k < at) { at = k; hit = { o, t }; } }
    }
    if (!hit) return;
    const { o, t } = hit, m = materialOf(t.material), x = s.px + (s.x - s.px) * at, y = s.py + (s.y - s.py) * at, power = (s.kind.damage ?? 10) * SHOT;
    pilot.shots.remove(s);
    if (known(m.hitEffect)) fx.play(m.hitEffect, x, y, { angle: s.rot + Math.PI, vx: o.vx, vy: o.vy, tint: t.material ? m.color : undefined });
    if (m.hit) sfx.play(m.hit, { x, y, vol: 0.6 });
    const push = Math.min(12, 900 / (o.r * o.r));
    o.vx += Math.cos(s.rot) * push; o.vy += Math.sin(s.rot) * push; o.lit = 0.5;
    mine(o, t, power);
  }
  // The ship bumps into asteroids, in a half loop it flies over them
  function touch(o) {
    if (Math.hypot(o.x - ship.x, o.y - ship.y) > o.r + ship.r) return;
    for (const t of partsOf(o)) {
      const [x, y] = placeOf(o, t), a = { x: ship.x, y: ship.y, r: ship.r * 0.75, vx: ship.vx, vy: ship.vy, m: massOf(ship) }, b = { x, y, r: t.r * 0.9, vx: o.vx, vy: o.vy, m: o.r * o.r }, speed = collide(a, b, 0.3);
      ship.x = a.x; ship.y = a.y; o.x += b.x - x; o.y += b.y - y;
      if (!speed) continue;
      ship.bx += a.vx - ship.vx; ship.by += a.vy - ship.vy; ship.vx = a.vx; ship.vy = a.vy;
      o.vx = b.vx; o.vy = b.vy; changed.add(o.cell);
      // A hard one breaks stones too
      const d = Math.hypot(ship.x - b.x, ship.y - b.y) || 1, nx = (ship.x - b.x) / d, ny = (ship.y - b.y) / d, c = crash();
      if (!c?.hit('rock', speed, o.r * o.r, b.x + nx * t.r, b.y + ny * t.r, nx, ny)) continue;
      o.spin += between(-1, 1) * Math.min(2, 60 / o.r); o.lit = 1;
      mine(o, t, c.chip(speed));
      return;
    }
  }
  // Moving asteroids bump into others and pass their speed on, so a push goes through a crowd
  function jostle() {
    const moving = rocks.filter(o => Math.hypot(o.vx, o.vy) > MOVING);
    if (!moving.length) return;
    grid.clear();
    for (const o of rocks) grid.add(o);
    const circle = o => ({ x: o.x, y: o.y, r: o.r * TIGHT, vx: o.vx, vy: o.vy });
    for (const a of moving) grid.near(a.x, a.y, a.r, b => {
      if (a === b) return;
      const p = circle(a), q = circle(b), blow = collide(p, q, BOUNCE);
      if (p.x === a.x && p.y === a.y && q.x === b.x && q.y === b.y) return;
      a.x += (p.x - a.x) * SOFT; a.y += (p.y - a.y) * SOFT; b.x += (q.x - b.x) * SOFT; b.y += (q.y - b.y) * SOFT;
      if (!blow) return;
      Object.assign(a, { vx: p.vx, vy: p.vy }); Object.assign(b, { vx: q.vx, vy: q.vy });
      b.spin += between(-1, 1) * Math.min(0.5, blow / 120);
      changed.add(a.cell); changed.add(b.cell);
    });
  }
  function collect(dt, reach) {
    let room = data.max_cargo - heldOf(data);   // a full ship leaves the ore where it is
    if (room > 0) told = false;
    for (const p of ores) {
      const dx = ship.x - p.x, dy = ship.y - p.y, d = Math.hypot(dx, dy) || 1;
      p.wait -= dt; p.t += dt;
      const slow = Math.exp(-1.6 * dt);
      p.vx *= slow; p.vy *= slow;
      if (p.by) {   // it belongs to an ally
        const a = p.by, ax = a.x - p.x, ay = a.y - p.y, l = Math.hypot(ax, ay) || 1;
        if (a.dead || a.room <= 0 || l > ALLY) { p.by = null; continue; }
        if (p.wait <= 0) { const k = 1 - Math.exp(-dt * 7); p.vx += (ax / l * 200 + a.vx - p.vx) * k; p.vy += (ay / l * 200 + a.vy - p.vy) * k; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.wait > 0 || l > a.r * 0.7 + 4) continue;
        const n = Math.min(p.n, a.room), id = rowOf('materials', p.material)?.pickup;
        a.hold[p.material] = (a.hold[p.material] ?? 0) + n; p.n -= n;
        if (!p.n) ores.remove(p);
        if (id) sfx.play(id, { x: p.x, y: p.y, vol: 0.35 });
        continue;
      }
      if (p.wait <= 0 && room <= 0 && !told && d < ship.r + 30) { told = true; sfx.play('cargo-full'); particles.say('NÁKLAD JE PLNÝ', ship.x, ship.y - ship.r - 8, { color: '#ffb52e', font: 'tiny', rise: 14, life: 1.4 }); }
      if (p.wait <= 0 && room > 0 && d < reach + ship.r) { const v = 90 + (1 - d / (reach + ship.r)) * 260, k = 1 - Math.exp(-dt * 7); p.vx += (dx / d * v + ship.vx - p.vx) * k; p.vy += (dy / d * v + ship.vy - p.vy) * k; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.wait <= 0 && room > 0 && d < ship.r * 0.7 + 4) {
        const m = rowOf('materials', p.material), n = Math.min(p.n, room);
        room -= n; p.n -= n;
        if (!p.n) ores.remove(p);
        data[p.material] = (data[p.material] ?? 0) + n;
        onOre?.(n);
        if (m?.pickup) sfx.play(m.pickup, { x: p.x, y: p.y });
        particles.say('+' + n, p.x, p.y - 8, { color: m?.color, font: 'tiny', rise: 18 });
      } else if (d > CELL * REACH) ores.remove(p);
    }
  }
  // What the player has changed, as plain data: cell: { rocks: [[row, look, x, y, vx, vy, rot, spin, stones it has or null, health of stones or null, what is inside or null]], spots: [[health of places] of every planet] }
  function changes() {
    const all = {}, short = v => Math.round(v * 100) / 100;
    for (const key of changed) {
      const list = cells.has(key) ? { rocks: rocks.filter(o => o.cell === key), planets: planets.filter(o => o.cell === key) } : left.get(key);
      if (list) all[key] = { rocks: list.rocks.map(o => [o.row.id, o.look, ...[o.x, o.y, o.vx, o.vy, o.rot, o.spin].map(short), o.keep, o.stones ? o.stones.some(s => s.health < s.full) ? o.stones.map(s => short(s.health)) : null : o.worn ?? null, o.find ?? null]), spots: list.planets.map(o => o.spots.map(s => short(s.health))) };
    }
    return all;
  }
  function change(all) {
    for (const [key, { rocks, spots }] of Object.entries(all)) {
      const { planets } = fill(...key.split(',').map(Number), true);
      planets.forEach((o, i) => o.spots.forEach((s, j) => { s.health = spots[i]?.[j] ?? s.health; }));
      changed.add(key);
      left.set(key, { planets, rocks: rocks.filter(([id]) => rowOf('asteroids', id)).map(([id, look, x, y, vx, vy, rot, spin, keep, worn, find]) => rock(key, rowOf('asteroids', id), look, x, y, { vx, vy, rot, prot: rot, spin, keep, worn, find })) });
    }
  }
  // Large soft glows over a whole patch, always in the same places
  const mists = new WeakMap();
  function mist(g) {
    const near = biomes.near(camera.x, camera.y, Math.hypot(camera.w, camera.h) / camera.zoom / 2).filter(p => p.row.mist > 0);
    if (!near.length) return;
    g.layer('field-mist', { z: -600 });
    for (const p of near) {
      if (!mists.has(p)) { const rnd = random('mist', seed, Math.round(p.x), Math.round(p.y)); mists.set(p, Array.from({ length: MIST }, (_, i) => { const a = i * 2.4 + rnd(), d = Math.sqrt(i / MIST) * p.r * 0.75; return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: p.r * (0.45 + rnd() * 0.3), k: 0.5 + rnd() * 0.5, odd: i % 2 }; })); }
      for (const m of mists.get(p)) if (camera.sees(m.x, m.y, m.r)) g.glow(m.x, m.y, m.r, m.odd ? p.row.color2 : p.row.color, { alpha: p.row.mist * THICK * m.k });
    }
  }
  // At light speed things only flash by as lines in the colours of their ore
  function streak(g) {
    const c = Math.cos(ship.rot), s = Math.sin(ship.rot);
    g.layer('field-rocks', { z: -400 });
    for (const o of [...planets, ...rocks]) {
      const [id] = Object.entries(o.row.materials ?? {}).reduce((a, b) => b[1] > a[1] ? b : a, ['', 0]), long = 90 + o.r * 3;
      if (camera.sees(o.x, o.y, long)) g.line(o.x - c * long, o.y - s * long, o.x + c * long, o.y + s * long, materialOf(id).color, { width: Math.min(4, Math.max(1, o.r * 0.25)), alpha: o.spots ? 0.16 : 0.35, add: 1 });
    }
  }
  // What comes into the picture gets its sprite
  function appear() {
    let busy = false;
    for (const o of [...planets, ...rocks]) if (!o.sprite && camera.sees(o.x, o.y, o.r + NEAR) && (!busy || camera.sees(o.x, o.y, o.r))) { show(o); busy = true; }
  }
  function drawOres(g, alpha) { for (const p of ores) if (p.sprite) { g.glow(p.px + (p.x - p.px) * alpha, p.py + (p.y - p.py) * alpha, 7, materialOf(p.material).color, { alpha: 0.35 }); g.object(p, alpha); } }
  const api = {
    // Everything needed to have the same space again: { seed, changes }
    get state() { return { seed, old, kept, changes: changes() }; },
    // only = a row of Biomes, then there is nothing but one patch of it at 0, 0.
    // old = how far from the start space was already known before it had suns, see cosmos.js. kept = how far it was known before it had zones: there planets and biomes stay. A new game: other asteroids and planets, empty hold. A saved one has its state
    enter({ seed: next = Math.floor(Math.random() * 1e9), changes = {}, old: known = 0, kept: zoneless = 0, only = null } = {}) {
      seed = next; old = known; kept = zoneless; alone = only; lay(); cells.clear(); left.clear(); changed.clear(); forget(); visited.clear(); planted.clear(); added.clear(); landed.clear(); ores = floating; soil = null; change(changes); rocks = []; planets = []; beam = target = null;
      floating.clear();
      for (const m of waresOf()) data[m.id] = 0;
      const tool = rowOf('tools', 'beam');
      sfx.prepare([...new Set(['collision', 'cargo-full', 'rock-crack', tool.on, tool.off, effectOf(tool.effect)?.sound, ...[...rowsOf('materials'), PLAIN].flatMap(m => [m.hit, m.breaks, m.pickup])])].filter(Boolean));
      look();
    },
    // The shockwave pushes asteroids away and chips them
    wave(x, y, { radius, damage, push }) {
      for (const o of rocks) {
        const dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) || 1, v = push / (o.r + 14);
        if (!o.sprite || d > radius + o.r) continue;
        o.vx += dx / d * v; o.vy += dy / d * v; o.spin += between(-0.5, 0.5); o.lit = 0.6;
        for (const t of partsOf(o)) if (rocks.includes(o)) mine(o, t, damage * SHOT);
        changed.add(o.cell);
      }
    },
    piece, placeOf, burn, stonesOf: partsOf,
    // The nearest patch of a biome: { x, y, far: how far it reaches, row }, null = there is none around. Of the modular ones another each time, because they differ
    biome(id) {
      const fits = p => p.row.id === id || p.row.of === id && !visited.has(p.x + ',' + p.y), p = [6, 18, 150, 300, 600].reduce((found, rings) => found ?? biomes.find(fits, ship.x, ship.y, rings), null);   // a rare one may lie only around another sun
      if (p?.row.of) visited.add(p.x + ',' + p.y);
      return p;
    },
    // A free place for a ship of radius r near the middle of a patch: not in the heat of a sun, nor where bad(x, y) says. The nearest one to the middle, or else that with the most room
    landing(p, r, bad = () => false) {
      const wide = p.r * 0.5, things = inside(p.x, p.y, wide + CELL), room = (x, y) => Math.min(...things.map(o => Math.hypot(o.x - x, o.y - y) - o.r), 1e4) - r;
      let best = p, most = -Infinity;
      for (let i = 0; i < 400; i++) {
        const a = i * 2.4, d = Math.sqrt(i / 400) * wide, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
        if (biomes.at(x, y)?.patch.row.id !== p.row.id || biomes.hot(x, y, r) || bad(x, y)) continue;
        const free = room(x, y);
        if (free > most) { most = free; best = { x, y }; }
        if (free > FREE) break;
      }
      return { x: best.x, y: best.y };
    },
    // Patches of biomes within r of the camera, for the background of space
    patches: r => biomes?.near(camera.x, camera.y, r) ?? [],
    // Suns, orbits and biomes, from cosmos.js
    get cosmos() { return biomes; },
    // Puts a planet of a kind next to the ship, for the debug menu. It is gone once the player flies far away
    settle(id) {
      const row = rowOf('planets', id), cell = Math.round(ship.x / CELL) + ',' + Math.round(ship.y / CELL), list = { planets: [] }, r = row.size / 2 * SCALE;
      planet(list, cell, row, ship.x + Math.cos(ship.rot) * (r + ship.r + 20), ship.y + Math.sin(ship.rot) * (r + ship.r + 20), random('settled', Math.random()));
      planets.push(...list.planets);
    },
    // Asteroids with something inside: [{ row, look, x, y, find: what the game knows it by, fresh: it has just been put there, so a place that the player has changed gets it too }]. Those that are there already stay as they are
    plant(list) {
      if (list.length) guessed.clear();
      for (const p of list) {
        const key = Math.round(p.x / CELL) + ',' + Math.round(p.y / CELL), all = planted.get(key) ?? [];
        if (all.some(o => o.find === p.find)) continue;
        planted.set(key, [...all, p]);
        if (changed.has(key) && !p.fresh) continue;   // as the player left it, perhaps broken
        if (cells.has(key)) { const here = { rocks }; grow(here, p); ({ rocks } = here); } else if (left.has(key)) grow(left.get(key), p);
      }
    },
    // Planets of their own kind at given places: [{ row, look, x, y, lair: whose they are }] (lairs.js)
    orbit(list) {
      if (list.length) forget();
      for (const p of list) {
        const o = sphere(p);
        if (added.get(o.cell)?.some(q => q.x === p.x && q.y === p.y)) continue;   // the same game is loaded again
        added.set(o.cell, [...added.get(o.cell) ?? [], p]);
        if (cells.has(o.cell)) planets.push(o); else left.get(o.cell)?.planets.push(o);
      }
    },
    // All planets within r of a place, also where nobody has been
    worlds: (x, y, r) => worldsIn(x, y, r).filter(o => Math.hypot(o.x - x, o.y - y) < r),
    // --- Over the ground of a planet (lodes.js, arena.js). There are pieces of ore of its own there, the ones in space wait
    land(yes) { ores = yes ? landed : floating; landed.clear(); soil = beam = target = null; },
    // Instead of update(): what is dug there, { x: 0, y: 0, r, sprite: true, spots: [{ x, y, r, material, health, full }] } or null
    ground(dt, lodes = null) { soil = lodes; cut(dt, tool(), !lodes); collect(dt, tool().pull); },
    drawGround(g, alpha) {
      g.layer('field-ores', { z: -45 });
      drawOres(g, alpha);
      if (beam?.x !== undefined && target) api.drawBeam(g, pilot.noseAt(), beam, WIDER[level()]);
      g.layer('field-text', { z: 900 });
      particles.drawText(g);
    },
    // How long a stone of the radius r with a material is mined, in seconds of the first beam
    toughness,
    // The asteroid around the ship with a planted thing, or null
    holder: find => rocks.find(o => o.find === find) ?? null,
    // Is there ore that the ship could mine right now and does not?
    get offers() { return !!target && !beam && !!target.s.material && !tough(target.s) && data.max_cargo > heldOf(data); },
    // Planets around the ship
    get planets() { return planets; },
    // Asteroids and pieces of ore around it, for the scanner (readings.js)
    get rocks() { return rocks; },
    get loose() { return ores.list.filter(p => !p.dead); },
    // Asteroids with ore nearer than r to a place
    ores: (x, y, r) => rocks.filter(o => Math.hypot(o.x - x, o.y - y) < r && rich(o)),
    // Places with a material within r, also where the player has not been yet, for the sensor (sensor.js): asteroids and planets
    find: (id, x, y, r) => inside(x, y, r).filter(o => Math.hypot(o.x - x, o.y - y) < r && holds(o, id)),
    // --- For allies who roam (roam.js)
    get reach() { return rowOf('tools', 'beam').reach; },
    // How much more the player's ship can carry
    room: () => data.max_cargo - heldOf(data),
    has: o => (o.spots ? planets : rocks).includes(o),
    // The nearest thing with ore for which ok(o) is true, or null
    seek(from, reach, ok) {
      let best = null, least = reach;
      for (const o of [...rocks, ...planets]) {
        const d = Math.hypot(o.x - from.x, o.y - from.y);
        if (d < least && rich(o) && ok(o)) { least = d; best = o; }
      }
      return best;
    },
    // The nearest stone or place with ore on it, or null
    ore(o, from) {
      if (!o.sprite) show(o);
      const far = s => { const [x, y] = placeOf(o, s); return Math.hypot(x - from.x, y - from.y); };
      return partsOf(o).filter(s => s.material).sort((a, b) => far(a) - far(b))[0] ?? null;
    },
    // Asteroids nearer than r to a place
    around: (x, y, r) => rocks.filter(o => Math.abs(o.x - x) < r + o.r && Math.abs(o.y - y) < r + o.r),
    // A piece of ore thrown from one ship to the player's
    toss(id, n, from, to) {
      const a = Math.atan2(to.y - from.y, to.x - from.x) + between(-0.2, 0.2), v = Math.hypot(to.x - from.x, to.y - from.y) * 1.3 + between(40, 80);
      ores.add({ x: from.x + Math.cos(a) * from.r * 0.6, y: from.y + Math.sin(a) * from.r * 0.6, vx: from.vx + Math.cos(a) * v, vy: from.vy + Math.sin(a) * v, rot: 0, r: 4, sprite: piece(id, ''), material: id, n, by: null, wait: 0.2, t: Math.random() * 9 });
    },
    // The beam from the nose of a ship
    drawBeam(g, [nx, ny], { x, y, color }, wide = 1) {
      const { time } = stage, tool = rowOf('tools', 'beam'), k = 0.75 + 0.25 * Math.sin(time * 47);
      g.layer('field-beam', { z: -200 });
      g.line(nx, ny, x, y, tool.color, { width: 5 * wide, alpha: 0.25 * k, add: 1 });
      g.line(nx, ny, x, y, tool.color, { width: 3 * wide, alpha: 0.7 * k, add: 1 });
      g.line(nx, ny, x, y, '#ffffff', { width: wide, alpha: 0.9, add: 1 });
      g.glow(nx, ny, 7 * wide, tool.color, { alpha: 0.8 * k });
      g.glow(x, y, (15 + 3 * k) * wide, color, { alpha: 0.8 * k });
    },
    // Is there a planet within r? Asteroids make room, see keepOut
    crowded: (x, y, r) => planets.some(o => Math.hypot(o.x - x, o.y - y) < r + o.r),
    // The same anywhere in space, also where nobody has been: is there no planet?
    open: (x, y, r) => !worldsIn(x, y, CELL).some(o => Math.hypot(o.x - x, o.y - y) < r + o.r),
    // Asteroids do not get closer than r, those that are there already glide away
    keepOut(x, y, r) {
      for (const o of rocks) {
        const dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) || 1, deep = r + (o.r ?? o.row.size / 2) - d;
        if (deep <= 0) continue;
        const by = Math.min(deep, GLIDE);
        o.x += dx / d * by; o.y += dy / d * by; changed.add(o.cell);
        const into = Math.min(0, o.vx * dx / d + o.vy * dy / d) * 1.4;
        o.vx -= dx / d * into; o.vy -= dy / d * into;
      }
    },
    // The camera is somewhere else than the ship and space has to be there, null = it is not
    get eye() { return eye; },
    set eye(at) { eye = at; },
    // Instead of update() behind the menu: asteroids only turn
    wait(dt) { target = null; look(); for (const o of rocks) { o.px = o.x; o.py = o.y; o.prot = o.rot; o.rot += o.spin * dt; } appear(); },
    // Instead of update() while a film plays: nothing moves, but what the film flies to is there
    rest() { target = null; look(); for (const o of rocks) { o.px = o.x; o.py = o.y; o.prot = o.rot; } appear(); },
    // idle = the ship does nothing here now, it is in the base
    update(dt, idle) {
      look();
      for (const o of rocks) {
        o.px = o.x; o.py = o.y; o.prot = o.rot;
        const slow = Math.exp(-0.5 * dt);
        o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.spin * dt; o.vx *= slow; o.vy *= slow;
        o.lit = Math.max(0, o.lit - dt * 6);
      }
      jostle();
      if (!pilot.light.blind) appear();
      if (pilot.move !== 'loop' && pilot.move !== 'light') for (const o of rocks) if (o.sprite) touch(o);
      for (const s of pilot.shots) if (!s.dead) shot(s);
      cut(dt, tool(), idle);
      collect(dt, tool().pull);
      const near = o => Math.hypot(o.x - ship.x, o.y - ship.y), dot = kind => o => ({ x: (o.x - ship.x) / RANGE, y: (o.y - ship.y) / RANGE, kind });
      // Asteroids in range and the three nearest planets, those out of range wait at its rim and show the way
      data.contacts = [...rocks.filter(o => near(o) < RANGE).map(dot('rock')), ...[...planets].sort((a, b) => near(a) - near(b)).slice(0, 3).map(dot('planet'))];
    },
    draw(g, alpha) {
      const { time } = stage;
      if (pilot.light.blind) return streak(g);
      mist(g);
      g.layer('field-planets', { z: -500 });
      for (const o of planets) {
        if (!o.sprite || !camera.sees(o.x, o.y, o.r * 1.9)) continue;
        g.sprite(o.sprite, o.x, o.y, { tint: '#d0d0d0' });
        for (const s of o.spots) {
          const x = o.x + s.x, y = o.y + s.y;
          g.disc(x, y, s.r, '#05090b', { alpha: s.health > 0 ? 0.35 : 0.6 });
          if (s.health > 0) for (let i = 0; i < 4; i++) { const id = piece(s.material, i ? '-small' : ''), a = s.turn + i / 3 * TAU, d = i ? s.r * 0.75 : 0; if (id) g.sprite(id, Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), { t: time }); }
        }
      }
      g.layer('field-rocks', { z: -400 });
      for (const o of rocks) if (o.sprite) g.object(o, alpha, { sprite: o.sprite, t: time, flash: o.lit * 0.6 });
      g.layer('field-ores', { z: -300 });
      drawOres(g, alpha);
      if (beam?.x !== undefined && target) api.drawBeam(g, pilot.noseAt(), beam, WIDER[level()]);
      g.layer('field-text', { z: 900 });
      particles.drawText(g);
    }
  };
  return api;
}
