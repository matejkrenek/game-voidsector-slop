// Outposts and bases of the enemy. Space is cut into large parts and most of them have a main base with a few outposts around, all given by the seed of the game. How they look is in architect.js, numbers are in the Database, table Enemy bases. Who lives there, how strong they are and which ore they have is given by the zone of space (the table Zones), at home there are none.
// Ships live around both: new ones fly out of them until there are enough, they mine around and bring the ore there (roam.js). What an outpost has collected goes to its base on a ship, which can be robbed on the way. The base adds a block for every load of materials, so it slowly grows.
// Buildings far from the player are only counted: outposts send what they mine by themselves. Near ones wake up: they get a picture, a crew and turrets.
// Every block has its own health. What loses its way to the core goes with the block between them, with the core goes everything. What is left of a building is its ore and that of the builders.
// site: { id, kind: 'outpost' | 'base', seed, x, y, blocks: [plan of a building and `hp`], step: of the architect, stock: { material: n }, of: id of the base, set: has its final place, hit: something of it was destroyed, dead }
// site.awake: { slot, heads, marks, walls, r, next: seconds to a new ship, job: a block that grows, ... }, only near the player
import { blockPicture, cellsOf, composeBuilding, makeSprite, random, rowOf, rowsOf, spriteOf } from 'engine';
import { ENEMY } from '../buildings/outposts.js';
import { shootFrom } from '../ships/craft.js';
import { atOnce } from '../space/pixels.js';
import { coreOf, designing, nextBlocks } from './architect.js';
import { FRAMES, growth } from './growth.js';
import { meets } from './hits.js';
import { cutOff } from './plan.js';
import { bump } from './walls.js';
import { zoneAt, zones } from './zones.js';
import { tr } from '../lang/index.js';

const CROWDED = 20;   // asteroids in a cell of a biome that leave no room for a building
const PART = 4400, CLEAR = 1300, FAR = [950, 1500], KNOWN = 1;   // size of a part of space, how far behind the first zone nothing stands, so that nobody chases the player home, how far outposts are from their base (px), how many parts around are known
const SKETCH = 2500, WAKE = 1250, CLOSE = 750, SLEEP = 1700, OWN = 520;   // from how near everything of them is drawn ahead, from how near they wake up, from how near even when it is not drawn yet, from how far they fall asleep, how near the player's buildings they do not stand (px)
const CELL = 16, TURN = 3.2, AIM = 0.12, KICK = 2.5, UP = Math.PI / 2;   // rad/s of a turret, how exactly it aims
const CALM = 1.2, ANGRY = 8, BLAST = 0.09, PIECE = 5;   // seconds before turrets of a building that woke up shoot, how long it is angry after a shot, seconds between explosions of its blocks, ore in one piece
const HOT = [255, 190, 170], RED = '#ff4d40', INK = '#ffe0d8';
const total = load => Object.values(load).reduce((n, v) => n + v, 0), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), between = (a, b) => a + Math.random() * (b - a), turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const middle = b => { const [w, h] = cellsOf(spriteOf(b.part), b.turn); return { x: (b.x + w / 2) * CELL - 8, y: (b.y + h / 2) * CELL - 8, w: w * CELL, h: h * CELL }; };
const rowFor = part => rowsOf('blocks').find(r => r.part === part), known = (table, mix) => Object.entries(mix ?? {}).filter(([id, n]) => n > 0 && rowOf(table, id));

// onFall(site row, x, y, r, site) = one was destroyed.
// foes() = whom they shoot at, as in targets.js. own(x, y, r) = is something of the player so near.
export function createStrongholds(stage, pilot, field, targets, { foes, own, onFall = () => {}, crash = () => null }) {
  const { fx, sfx, particles, camera } = stage, ship = pilot.body, girth = () => Math.min(24, ship.r * 0.75);   // girth: its size against walls
  let seed = 1, age = 0, sites = new Map(), parts = new Set(), slots = [], blasts = [], beat = 0, made = 0, words = [];
  const rowAt = s => rowOf('strongholds', s.kind), living = () => [...sites.values()].filter(s => !s.dead), awake = () => living().filter(s => s.awake), baseOf = s => { const b = sites.get(s.of); return b && !b.dead ? b : null; };

  // The zone of a building. Those from before there were zones, or from the debug menu, can stand at home, then they are like in the next one
  const zoneOf = s => { const all = zones(), z = zoneAt(Math.hypot(s.x, s.y), true); return z === all[0] ? all[1] ?? z : z; }, calm = () => (zones()[1]?.from ?? 0) + CLEAR;

  // --- Where they are
  const site = (id, kind, x, y, more) => { const s = { id, kind, seed: seed + '/' + id, x: Math.round(x), y: Math.round(y), blocks: null, step: 0, stock: {}, of: null, set: false, hit: false, dead: false, awake: null, ...more }; sites.set(id, s); return s; };
  function family(id, x, y, rnd, start = calm()) {
    const row = rowOf('strongholds', 'base'), n = Math.round(row.fewest + rnd() * Math.max(0, row.most - row.fewest)), turn = rnd() * Math.PI * 2;
    const base = site(id, 'base', x, y);
    for (let i = 0; i < n; i++) { const a = turn + (i + (rnd() - 0.5) * 0.5) / n * Math.PI * 2, d = FAR[0] + rnd() * (FAR[1] - FAR[0]), u = x + Math.cos(a) * d, v = y + Math.sin(a) * d; if (Math.hypot(u, v) >= start) site(`${id}:${i}`, 'outpost', u, v, { of: id }); }
    return base;
  }
  // The main base of a zone, the one with its shard (shards.js). It is there from the beginning, on another side of space in every zone
  function main(zone) {
    const id = 'main-' + zone.id, rnd = random('main', seed, id);
    if (sites.has(id)) return sites.get(id);
    let x = 0, y = 0;
    for (let i = 0; i < 12; i++) {
      const a = rnd() * Math.PI * 2, d = Math.max(calm() + 300, zone.from + (0.4 + 0.5 * rnd()) * Math.max(0, zone.till - zone.from));
      x = Math.cos(a) * d; y = Math.sin(a) * d;
      if (far({ x, y }, ship) > SLEEP * 1.5 && !own(x, y, SLEEP)) break;
    }
    return family(id, x, y, rnd);
  }
  function explore() {
    const px = Math.round(ship.x / PART), py = Math.round(ship.y / PART);
    for (let cy = py - KNOWN; cy <= py + KNOWN; cy++) for (let cx = px - KNOWN; cx <= px + KNOWN; cx++) {
      const id = cx + ',' + cy, rnd = random('stronghold', seed, id);
      if (parts.has(id)) continue;
      parts.add(id);
      if (!cx && !cy || sites.has(id) || rnd() > rowOf('strongholds', 'base').common) continue;
      const x = (cx + (rnd() - 0.5) * 0.5) * PART, y = (cy + (rnd() - 0.5) * 0.5) * PART;
      if (Math.hypot(x, y) > calm()) family(id, x, y, rnd);
    }
  }
  // The blocks, when they are needed for the first time. A base that nobody has seen has been growing too
  function* build(s) {
    const row = rowAt(s), rnd = random(s.seed, 'size'), more = s.kind === 'base' ? Math.floor(age / 60 * 3 * rowOf('strongholds', 'outpost').rate / row.price) : 0;
    const size = s.step ? Infinity : Math.min(row.full ?? Infinity, Math.round(row.least + rnd() * Math.max(0, row.start - row.least)) + more);
    if (!s.blocks) if (s.step) { let blocks = [coreOf(s.kind, s.seed)]; for (let i = 0; i < s.step; i++) { blocks = [...blocks, ...nextBlocks(blocks, s.kind, s.seed, i)]; yield; } s.blocks = blocks; } else Object.assign(s, yield* designing(s.kind, s.seed, size));
    s.blocks = s.blocks.filter(b => spriteOf(b.part));
    for (const b of s.blocks) b.hp ??= healthOf(s, b);
  }
  const healthOf = (s, b) => Math.max(1, (rowFor(b.part)?.health ?? 300) * rowAt(s).health * zoneOf(s).tough);
  // Not near home, over a planet, a crowded biome, in the heat of a sun or a building of the player
  function* settle(s) {
    const r = reach(s), found = () => s.set = true, bad = (x, y) => Math.hypot(x, y) < calm() || field.crowded(x, y, r) || own(x, y, r + OWN) || field.cosmos.near(x, y, r).some(p => p.row.crowd > CROWDED) || field.cosmos.hot(x, y, r) || living().some(o => o !== s && o.set && far(o, { x, y }) < r + 300);
    if (!bad(s.x, s.y)) return found();
    for (let i = 1; i < 500; i++) { yield; const a = i * 2.4, d = 90 * Math.sqrt(i) + 60, x = Math.round(s.x + Math.cos(a) * d), y = Math.round(s.y + Math.sin(a) * d); if (far({ x, y }, ship) > r + 420 && !bad(x, y)) { s.x = x; s.y = y; return found(); } }
    s.set = true;
    return false;
  }
  const reach = s => Math.max(...s.blocks.map(middle).map(m => Math.hypot(Math.abs(m.x) + m.w / 2, Math.abs(m.y) + m.h / 2)));

  // --- Awake: pictures, turrets, crew
  // Heads of turrets in the colour of the enemy
  function headOf(id) {
    const red = 'foe-' + id, s = spriteOf(id);
    if (!s) return null;
    if (!spriteOf(red)) { const c = blockPicture(s, 0, ENEMY); makeSprite({ id: red, name: s.name, hidden: true, w: c.width, h: c.height, turns: 64, draw: g => g.drawImage(c, 0, 0) }); }
    return red;
  }
  // All that waking up needs, done before in the spare time of the stage: the plan, the place, pictures of the blocks and of the crew
  const sketching = s => 'site ' + seed + '/' + s.id, planOf = s => ({ id: s.id, name: s.kind, blocks: s.blocks, color: ENEMY });
  function sketch(s) {
    stage.chores.add(function* () {
      if (!s.blocks) yield* build(s);
      if (!s.set && !(yield* settle(s))) { s.dead = true; return; }
      yield;
      for (const b of s.blocks) { blockPicture(spriteOf(b.part), b.turn, ENEMY); yield; }
      s.made = { ...composeBuilding(planOf(s)), of: s.blocks, count: s.blocks.length };
      yield;
      const heads = new Set(s.blocks.flatMap(b => { const row = rowFor(b.part); return row?.head && rowOf('weapons', row.weapon) ? [headOf(row.head)] : []; }).filter(Boolean));
      for (const id of heads) stage.warm([id]);
      const zone = zoneOf(s);
      for (const [id] of known('enemies', s.kind === 'base' ? zone.guards : zone.crew)) if (targets.known().some(e => e.id === id)) { targets.expect(id); yield; }
    }, { key: sketching(s) });
    s.sketched = true;
  }
  function wake(s) {
    if (!s.blocks || !s.set) { sketch(s); stage.chores.finish(sketching(s)); if (s.dead) return; }
    let slot = slots.indexOf(null);
    if (slot < 0) slot = slots.push(null) - 1;
    slots[slot] = s;
    s.awake = { slot, heads: new Map(), marks: new Map(), next: between(2, 6), job: null, calm: stage.time + CALM, angry: 0, seen: 0 };
    draw(s);
    for (let i = 0; i < rowAt(s).ships; i++) launch(s, true);
  }
  function sleep(s) {
    for (const t of targets.pool) if (t.home === s && !t.errand) { store(s, t.hold); targets.pool.remove(t); }
    if (s.awake.job) finish(s);
    slots[s.awake.slot] = null; s.awake = null; s.sketched = false;
  }
  // The picture and all that is known from the blocks
  function draw(s) {
    const a = s.awake, id = 'foe-site-' + a.slot, { canvas, x, y } = s.made?.of === s.blocks && s.made.count === s.blocks.length ? s.made : composeBuilding(planOf(s));
    s.made = null;
    makeSprite({ id, name: rowAt(s).name, hidden: true, w: canvas.width, h: canvas.height, draw: g => g.drawImage(canvas, 0, 0) });
    stage.gfx.prepare([id]);
    Object.assign(a, { sprite: id, dx: canvas.width / 2 - x - 8, dy: canvas.height / 2 - y - 8, size: Math.hypot(canvas.width, canvas.height) / 2, r: reach(s) });
    a.at = s.blocks.map(middle);
    a.walls = a.at.map(m => [m.x - m.w / 2 + 2, m.y - m.h / 2 + 2, m.x + m.w / 2 - 2, m.y + m.h / 2 - 2]);
    a.doors = s.blocks.flatMap((b, i) => /hangar|dock/.test(b.part) ? [a.at[i]] : []);
    if (!a.doors.length) a.doors = [a.at[0]];
    for (const b of a.heads.keys()) if (!s.blocks.includes(b)) a.heads.delete(b);
    s.blocks.forEach((b, i) => {
      const row = rowFor(b.part), m = a.at[i];
      if (!row?.head || !rowOf('weapons', row.weapon) || a.heads.has(b)) return;
      const rest = Math.atan2(m.y, m.x);
      a.heads.set(b, { x: m.x, y: m.y, row, head: headOf(row.head), rot: rest, prot: rest, rest, kick: 0, ready: 0, next: 0, foe: null });
    });
    // What allies of the player attack: turrets first, then the core
    for (const [b, m] of a.marks) if (!s.blocks.includes(b)) { m.dead = true; a.marks.delete(b); }
    for (const b of [...a.heads.keys(), s.blocks[0]]) if (!a.marks.has(b)) { const m = a.at[s.blocks.indexOf(b)]; a.marks.set(b, { x: s.x + m.x, y: s.y + m.y, px: s.x + m.x, py: s.y + m.y, vx: 0, vy: 0, rot: 0, r: m.w / 2, dead: false, boss: false }); }
  }
  // A new ship flies out. all = the building has just woken up, the crew is already around
  function launch(s, all) {
    const zone = zoneOf(s), mix = known('enemies', s.kind === 'base' ? zone.guards : zone.crew).filter(([id]) => targets.known().some(e => e.id === id));
    if (!mix.length) return;
    const a = s.awake, id = random(Math.random()).weighted(mix), door = a.doors[Math.floor(Math.random() * a.doors.length)], angle = all ? between(0, 7) : Math.atan2(door.y, door.x), d = a.r + between(30, 220);
    const t = targets.add(id, ship, { x: s.x + (all ? Math.cos(angle) * d : door.x), y: s.y + (all ? Math.sin(angle) * d : door.y), rot: angle, den: { x: s.x, y: s.y }, home: s, tough: zone.tough, fierce: zone.fierce });
    if (all) return;
    t.lit = 1; t.bx = t.vx = Math.cos(angle) * 60; t.by = t.vy = Math.sin(angle) * 60;
    if (camera.sees(t.x, t.y, 40)) particles.play('power-up', t.x, t.y, { scale: 0.7 });
  }

  // --- Ore
  function store(s, load) {
    if (!s || s.dead) return;
    const room = Math.max(0, rowAt(s).hold - total(s.stock)), k = Math.min(1, room / (total(load) || 1));
    for (const [id, n] of Object.entries(load)) s.stock[id] = (s.stock[id] ?? 0) + n * k;
  }
  function take(s, n) {   // of everything in the same part
    const all = total(s.stock), k = Math.min(1, n / (all || 1)), out = {};
    for (const [id, v] of Object.entries(s.stock)) { out[id] = v * k; s.stock[id] = v - out[id]; }
    return out;
  }
  // Whole pieces of ore for a ship, the rest stays
  function pack(s, n) { const out = {}; for (const [id, v] of Object.entries(take(s, n))) { const whole = Math.floor(v); if (whole) out[id] = whole; s.stock[id] += v - whole; } return out; }
  // Once in a second. dt = seconds since the last time
  function count(dt) {
    age += dt;
    for (const s of living()) {
      const row = rowAt(s), base = s.kind === 'outpost' && baseOf(s);
      if (s.kind === 'outpost') {
        const mix = known('materials', zoneOf(s).ores), sum = mix.reduce((n, [, v]) => n + v, 0);
        store(s, Object.fromEntries(mix.map(([id, v]) => [id, row.rate * dt / 60 * v / sum])));
        if (base && total(s.stock) >= row.load) if (s.awake) send(s, base, row); else store(base, take(s, Infinity));
      } else grow(s, row);
    }
  }
  // A ship with ore for the base. Its crew does not go with it
  function send(s, base, row) {
    if (!targets.known().some(e => e.id === row.carrier) || targets.pool.list.some(t => !t.dead && t.errand && t.from === s)) return;
    const door = s.awake.doors[0], angle = Math.atan2(base.y - s.y, base.x - s.x), hold = pack(s, row.load);
    Object.assign(targets.add(row.carrier, ship, { x: s.x + door.x, y: s.y + door.y, rot: angle, den: { x: base.x, y: base.y }, home: base, tough: zoneOf(s).tough, fierce: zoneOf(s).fierce }), { hold, errand: true, from: s, lit: 1 });
  }
  // A ship is over its building with ore, called from roam.js
  function deliver(t) {
    const s = t.home;
    store(s, t.hold); t.hold = {};
    if (camera.sees(t.x, t.y, 30)) { particles.play('base-weld', t.x, t.y); sfx.play('pickup-iron', { x: t.x, y: t.y, vol: 0.25 }); }
    if (!t.errand) return;
    if (t.from?.dead || s.kind === 'outpost') { t.errand = false; t.from = null; if (s.awake && crewOf(s) > rowAt(s).ships) targets.pool.remove(t); return; }   // it stays, or lands for good
    t.home = t.from; t.den = { x: t.from.x, y: t.from.y };   // back for more
  }
  const crewOf = s => targets.pool.list.filter(t => !t.dead && t.home === s && !t.errand).length;

  // --- Growing
  function grow(s, row) {
    if (s.awake?.job || total(s.stock) < row.price || (s.blocks?.length ?? 0) >= row.full) return;
    if (!s.blocks) atOnce(build(s));
    const more = nextBlocks(s.blocks, s.kind, s.seed, s.step++);
    if (!more.length) return;
    take(s, row.price);
    for (const b of more) b.hp = healthOf(s, b);
    if (!s.awake) { s.blocks.push(...more); return; }
    const [b] = more, id = 'foe-grows-' + s.awake.slot, m = middle(b), { canvas, x, y } = composeBuilding({ id, name: '', blocks: [b], color: ENEMY });
    growth(stage, id, canvas, 'ring', s.seed + s.step, HOT);
    s.awake.job = { block: b, id, t: 0, x: m.x, y: m.y, w: m.w, h: m.h, dx: canvas.width / 2 - x - 8, dy: canvas.height / 2 - y - 8, tick: 0 };
  }
  function work(s, dt) {
    const { job } = s.awake;
    if ((job.t += dt / Math.max(0.5, rowAt(s).time)) >= 1) return finish(s);
    if ((job.tick -= dt) > 0) return;
    job.tick = between(0.05, 0.18);
    const x = s.x + job.x + between(-0.5, 0.5) * job.w, y = s.y + job.y + between(-0.5, 0.5) * job.h;
    if (camera.sees(x, y, 10)) particles.play('base-weld', x, y);
  }
  function finish(s) { const { block } = s.awake.job; s.awake.job = null; s.blocks.push(block); draw(s); }

  // --- Damage
  // The block at a point of the world, the nearest one, because drawings reach over their squares
  function blockAt(s, x, y) {
    let best = 0, least = Infinity;
    s.awake.at.forEach((m, i) => { const d = Math.hypot(Math.max(0, Math.abs(x - s.x - m.x) - m.w / 2), Math.max(0, Math.abs(y - s.y - m.y) - m.h / 2)); if (d < least) { least = d; best = i; } });
    return best;
  }
  function hurt(s, i, damage, x, y) {
    const b = s.blocks[i], a = s.awake;
    if (!b || !a || !(damage > 0)) return;
    a.angry = stage.time + ANGRY;
    for (const t of targets.pool) if (t.home === s && !t.errand && stage.time > t.hit + 1) { t.hit = stage.time; t.think = 0; }   // the crew comes to help
    b.hp -= damage; b.lit = 0.6; b.shown = stage.time + 3;
    targets.number(damage, x, y, INK);
    fx.play('hit', x, y);
    if (b.hp > 0) return;
    if (i === 0) return fall(s);
    s.hit = true;
    const gone = [i, ...cutOff(s.blocks, [i])], load = {};
    gone.forEach((j, n) => { const m = a.at[j]; blast(s.x + m.x, s.y + m.y, m.w, n * BLAST); });
    const mix = known('materials', zoneOf(s).ores), scrap = rowAt(s).scrap * gone.length;
    for (let n = 0; n < scrap && mix.length; n++) { const id = random(Math.random()).weighted(mix); load[id] = (load[id] ?? 0) + 1; }
    spill(load, s.x + a.at[i].x, s.y + a.at[i].y, a.at[i].w / 2);
    if (a.job && !joins(s.blocks.filter((_, j) => !gone.includes(j)), a.job.block)) a.job = null;
    s.blocks = s.blocks.filter((_, j) => !gone.includes(j));
    draw(s);
  }
  const joins = (blocks, b) => blocks.map(middle).some(m => { const o = middle(b); return Math.abs(m.x - o.x) <= (m.w + o.w) / 2 && Math.abs(m.y - o.y) <= (m.h + o.h) / 2; });
  // The core is gone and everything with it
  function fall(s) {
    const a = s.awake, row = rowAt(s), mix = known('materials', zoneOf(s).ores), sum = mix.reduce((n, [, v]) => n + v, 0), load = {}, n = row.amount + row.scrap * (s.blocks.length - 1);
    for (const [id, v] of Object.entries(s.stock)) load[id] = Math.round(v);
    for (const [id, v] of mix) load[id] = (load[id] ?? 0) + Math.round(n * v / sum);
    s.blocks.map((b, i) => a.at[i]).sort((p, q) => Math.hypot(q.x, q.y) - Math.hypot(p.x, p.y)).forEach((m, i, all) => blast(s.x + m.x, s.y + m.y, m.w, Math.min(1.6, i * BLAST) * (all.length > 1 ? 1 : 0), i === all.length - 1));
    spill(load, s.x, s.y, a.r * 0.5);
    onFall(row, s.x, s.y, a.r * 0.5, s);
    for (const t of targets.pool) if (t.home === s) { t.home = null; t.errand = false; }   // they live on without a home
    for (const m of a.marks.values()) m.dead = true;
    slots[a.slot] = null;
    Object.assign(s, { dead: true, awake: null, blocks: null, stock: {} });
    words.push({ text: s.kind === 'base' ? tr('BÁZE ZNIČENA') : tr('OUTPOST ZNIČEN'), x: s.x, y: s.y - 20, wait: 0.5 });
  }
  const blast = (x, y, w, wait, big) => blasts.push({ x, y, w, wait, big });
  function explode(dt) {
    for (const b of blasts) {
      if ((b.wait -= dt) > 0) continue;
      const scale = Math.max(0.8, b.w / 34);
      if (b.big) { particles.play('explosion', b.x, b.y, { scale: scale * 1.3 }); sfx.play('explosion-large', { x: b.x, y: b.y }); } else fx.play('explosion', b.x, b.y, { scale });
      if (camera.sees(b.x, b.y, 200)) camera.shake(b.big ? 0.8 : 0.25);
    }
    blasts = blasts.filter(b => b.wait > 0);
    for (const w of words) if ((w.wait -= dt) <= 0) particles.say(w.text, w.x, w.y, { color: '#ffb52e', font: 'small', rise: 14, life: 2.4 });
    words = words.filter(w => w.wait > 0);
  }
  // Pieces of ore around a place
  function spill(load, x, y, r) {
    for (const [id, n] of Object.entries(load)) for (let left = Math.floor(n); left > 0; left -= PIECE) {
      const a = between(0, 7), from = { x: x + Math.cos(a) * r * Math.random(), y: y + Math.sin(a) * r * Math.random(), vx: 0, vy: 0, r: 4 };
      field.toss(id, Math.min(PIECE, left), from, { x: from.x + Math.cos(a), y: from.y + Math.sin(a) });
    }
  }

  // --- Turrets
  function aim(s, h, dt, near) {
    const at = { x: s.x + h.x, y: s.y + h.y }, w = rowOf('weapons', h.row.weapon), sees = o => !o.dead && !o.hidden && far(o.body, at) < h.row.reach + o.body.r;
    h.prot = h.rot; h.kick = Math.max(0, h.kick - dt * 7);
    const foe = h.foe = near.filter(sees).sort((p, q) => far(p.body, at) - far(q.body, at))[0] ?? null, most = TURN * dt;
    if (!foe) { h.rot += Math.max(-most / 4, Math.min(most / 4, turnTo(h.rot, h.rest + Math.sin(stage.time * 0.4 + h.x) * 0.5))); return; }
    s.awake.angry = Math.max(s.awake.angry, stage.time + 1);
    const { body } = foe, soon = far(body, at) / Math.max(1, w.speed), to = turnTo(h.rot, Math.atan2(body.y + body.vy * soon - at.y, body.x + body.vx * soon - at.x));
    h.rot += Math.max(-most, Math.min(most, to));
    if (Math.abs(to) > AIM || stage.time < Math.max(h.ready, s.awake.calm) || foe.evades) return;
    const top = spriteOf(h.row.head), muzzles = (top.marks ?? []).filter(m => m.name === 'muzzle'), m = muzzles[h.next++ % Math.max(1, muzzles.length)]?.at ?? [top.w / 2, 0];
    h.ready = stage.time + w.every * between(0.95, 1.2); h.kick = 1;
    shootFrom({ ...at, vx: 0, vy: 0, rot: h.rot }, { name: 'muzzle', part: h.row.head, effect: w.effect, x: top.h / 2 - m[1] - 0.5, y: m[0] + 0.5 - top.w / 2 }, w, targets.fire, fx.play, { damage: w.damage * rowAt(s).damage * zoneOf(s).fierce, after: foe, life: h.row.reach * 1.5 / Math.max(1, w.speed) + (w.push ? 1 : 0) });
  }
  // Shots into buildings: they stop there
  function hits(shots) {
    for (const shot of shots) for (const s of awake()) {
      if (shot.dead || Math.hypot(shot.x - s.x, shot.y - s.y) > s.awake.r + 60) continue;
      const a = s.awake, at = meets({ sprite: a.sprite, x: s.x + a.dx, y: s.y + a.dy, rot: 0 }, shot);
      if (at) { shots.remove(shot); hurt(s, blockAt(s, ...at), shot.damage ?? shot.kind.damage ?? 10, ...at); }
    }
  }
  const nearest = () => living().filter(s => s.kind === 'base').sort((a, b) => far(a, ship) - far(b, ship))[0];

  return {
    deliver,
    main, site: id => { const s = sites.get(id); return s && !s.dead ? s : null; },
    // Those near the player
    get around() { return awake(); },
    // Marks for allies who attack: only of buildings that already fight
    get marks() { return awake().filter(s => s.awake.angry > stage.time).flatMap(s => [...s.awake.marks.values()]); },
    // Buildings whose turrets aim at somebody, for the music
    get threats() { return awake().flatMap(s => [...s.awake.heads.values()].filter(h => h.foe).map(h => ({ x: s.x + h.x, y: s.y + h.y, r: 0 }))); },
    // What the ship can crash into, for ahead.js
    get barriers() { return awake().map(s => ({ x: s.x, y: s.y, walls: s.awake.walls, r: girth() })); },
    near: (x, y, r) => living().some(s => s.set && far(s, { x, y }) < r + (s.awake?.r ?? 260)),
    wave(x, y, { radius, damage }) { for (const s of awake()) if (Math.hypot(s.x - x, s.y - y) < radius + s.awake.r) { const all = s.blocks.filter((_, i) => { const m = s.awake.at[i]; return Math.hypot(s.x + m.x - x, s.y + m.y - y) < radius + m.w / 2; }); for (const b of all) { const i = s.awake ? s.blocks.indexOf(b) : -1; if (i >= 0) hurt(s, i, damage, s.x + s.awake.at[i].x, s.y + s.awake.at[i].y); } } },
    // --- For the debug menu
    // An outpost or a base with its outposts in front of the ship
    add(kind) {
      const id = 'debug' + made++, r = kind === 'base' ? 620 : 380, base = nearest();
      let x, y;
      for (let i = 0; i < 40; i++) { const a = ship.rot + Math.ceil(i % 9 / 2) * (i % 2 ? 1 : -1) * 0.7, d = r + Math.floor(i / 9) * 160; x = ship.x + Math.cos(a) * d; y = ship.y + Math.sin(a) * d; if (!field.crowded(x, y, r * 0.4) && !own(x, y, r * 0.7) && !living().some(o => far(o, { x, y }) < r)) break; }   // in front, then to the sides, then farther
      const s = kind === 'base' ? family(id, x, y, random(seed, id, stage.time), 0) : site(id, kind, x, y, { of: base && far(base, { x, y }) < 3500 ? base.id : null });
      s.seed += '/' + Math.random();
      s.set = true;
      wake(s);
    },
    feed() { const s = nearest(); if (s) { const row = rowAt(s); store(s, { iron: row.price * 2 }); } },
    // Where to stand to see the nearest base, null = there is none
    get visit() { const s = nearest(); if (!s) return null; if (!s.blocks) atOnce(build(s)); const r = reach(s) + 380, a = Math.atan2(ship.y - s.y, ship.x - s.x); return { x: s.x + Math.cos(a) * r, y: s.y + Math.sin(a) * r }; },
    // The buildings around, dead: they do not come back in this game
    clear() { for (const s of awake()) { sleep(s); Object.assign(s, { dead: true, blocks: null, stock: {} }); } blasts = []; },
    // --- The saved game. Blocks only of those that were damaged, others are put together again from their seed
    get state() {
      const n = v => Math.round(v * 10) / 10;
      return { age: Math.round(age), made, parts: [...parts], sites: living().map(s => ({ ...Object.fromEntries(['id', 'kind', 'seed', 'x', 'y', 'of', 'set', 'step', 'hit'].map(k => [k, s[k]])), stock: Object.fromEntries(Object.entries(s.stock).map(([k, v]) => [k, n(v)])), ...(s.hit && { blocks: s.blocks.map(b => [b.part, b.x, b.y, b.turn, n(b.hp)]) }) })) };
    },
    reset(was) {
      for (const one of sites.values()) stage.chores.remove(sketching(one));   // what was being drawn belongs to the world before, the new one has the same names
      seed = field.state.seed; age = was?.age ?? 0; made = was?.made ?? 0; sites = new Map(); parts = new Set(was?.parts); slots = []; blasts = []; words = []; beat = 0;
      for (const s of was?.sites ?? []) site(s.id, s.kind, s.x, s.y, { ...s, blocks: s.blocks?.map(([part, x, y, turn, hp]) => ({ part, x, y, turn, hp })) ?? null });
      sfx.prepare(['explosion-large', 'pickup-iron']);
    },
    // After the player's ship, before targets.update(). shots = pools
    update(dt, ...shots) {
      explore();
      if ((beat += dt) >= 1) { count(beat); beat = 0; }
      let woke = false;
      for (const s of living()) {
        const d = far(s, ship);
        if (!s.sketched && !s.awake && d < SKETCH) sketch(s);
        if (!s.awake && d < (stage.chores.has(sketching(s)) ? CLOSE : WAKE) + (s.kind === 'base' ? 250 : 0) && !woke) { wake(s); woke = true; } else if (s.awake && d > SLEEP + (s.kind === 'base' ? 250 : 0)) sleep(s);
      }
      for (const t of targets.pool) if (t.errand && !t.dead && far(t, ship) > SLEEP) { store(t.home, t.hold); targets.pool.remove(t); }
      const near = foes();
      for (const s of awake()) {
        const a = s.awake, solid = pilot.move !== 'loop' && pilot.move !== 'light';
        field.keepOut(s.x, s.y, a.r + 6);
        if (a.job) work(s, dt);
        if (targets.armed) for (const h of a.heads.values()) aim(s, h, dt, near);
        if ((a.next -= dt) <= 0) { a.next = rowAt(s).every; if (crewOf(s) < rowAt(s).ships) launch(s); }
        for (const b of s.blocks) if (b.lit > 0) b.lit = Math.max(0, b.lit - dt * 5);
        if (solid && far(s, ship) < a.r + ship.r + 20) bump(ship, s, a.walls, girth(), (...blow) => { const [speed, x, y, nx, ny] = blow; crash()?.hit('base', speed, Infinity, x, y, nx, ny); });
      }
      for (const pool of shots) hits(pool);
      for (const s of targets.fire) if (s.after && s.kind.seek && !s.after.dead) { const most = s.kind.seek * dt * 0.5; s.rot += Math.max(-most, Math.min(most, turnTo(s.rot, Math.atan2(s.after.body.y - s.y, s.after.body.x - s.x)))); }
      explode(dt);
    },
    draw(g, alpha) {
      if (pilot.light.blind) return;
      const { time } = stage;
      for (const s of awake()) {
        const a = s.awake;
        if (!camera.sees(s.x, s.y, a.size + 40)) continue;
        g.layer('foe-sites', { z: -260 });
        if (a.job) g.sprite(a.job.id, s.x + a.job.dx, s.y + a.job.dy, { frame: Math.floor(a.job.t * (FRAMES - 1)) });
        g.sprite(a.sprite, s.x + a.dx, s.y + a.dy);
        g.glow(s.x, s.y, 26, RED, { alpha: 0.28 + 0.12 * Math.sin(time * 2) });
        s.blocks.forEach((b, i) => {
          if (!(b.lit > 0)) return;
          const m = a.at[i], x = s.x + m.x, y = s.y + m.y;
          g.rect(x - m.w / 2 + 2, y - m.h / 2 + 2, m.w - 4, m.h - 4, '#ff8a70', { alpha: b.lit * 0.5, add: 1 });
        });
        g.layer('foe-heads', { z: -255 });
        for (const h of a.heads.values()) if (h.head) { const rot = h.prot + turnTo(h.prot, h.rot) * alpha, k = h.kick * KICK; g.sprite(h.head, s.x + h.x - Math.cos(rot) * k, s.y + h.y - Math.sin(rot) * k, { rot: rot + UP }); }
        g.layer('target-marks', { z: 1000 });
        s.blocks.forEach((b, i) => {
          if (!(b.shown > time)) return;
          const m = a.at[i], w = Math.max(20, m.w * 0.7), x = s.x + m.x - w / 2, y = s.y + m.y + m.h / 2 - 3;
          g.rect(x, y, w, 2, RED, { alpha: 0.3 }); g.rect(x, y, w * b.hp / healthOf(s, b), 2, RED);
        });
      }
    }
  };
}
