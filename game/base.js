// The player's base, the first goal of the game: its core and rooms are put down in the build mode (builder.js), paid with materials and built by robots, one after another. Without robots (robots.js) what is put down is only an outline: the ship brings materials to it, from near enough they fly over by themselves, and it grows with them until it is full. What is in the storage of the base goes there by itself too, wherever the ship is. Then the ship can fly in and dock (dock.js).
// The base is a plan of a building (engine/2d/building.js) with the block Home core (art/blocks.js), rooms and corridors are more blocks of the same plan (plan.js). Their prices are in the Database, table Building blocks.
// Docking: the ship flies into the bay from below, the base takes it over, turns it to the way out and closes the roof, leave() lets it out again. Without fuel the ship can be brought back, but not its cargo.
// The HUD reads data.goal: { cost: [{ id, have, need }], ready, home: null | { angle, far }, tow: null | { way: 'tow' = robots come | 'blow' = self-destruct | 'glide' = near enough to get home on the reserve, cargo, left: seconds of its countdown or 0, far: robots do not reach so far, over: there is no base to wake up in } }
import { cellsOf, composeBuilding, makeSprite, rowOf, rowsOf, spriteOf } from 'engine';
import { BAYS } from '../art/blocks.js';
import { isGood, wareOf, waresOf } from '../data/wares.js';
import { sizeOf } from '../ships/sizes.js';
import { heldOf } from '../ships/supplies.js';
import { anyWay, createCrew } from './crew.js';
import { FRAMES, growth, workDone } from './growth.js';
import { again, atLevel, highest } from './levels.js';
import { added, blockOn, canPass, cellOf, cutOff, isAt, isTile, newJoints, placeCorridor, placeRoom, REACH, stretch, tileOf, without } from './plan.js';
import { canPay, costFrom, costOf, pay } from './price.js';
import { filled, hands, loadOf, missing, take } from './robots.js';
import { bump } from './walls.js';
import { tr } from '../lang/index.js';

const CORE = 'block-home', HALF = 56;   // half of the block, in pixels
const wallsAt = ({ half, top }) => [[-51, -53, 51, top - 1], [-53, -40, -half - 1, 50], [half + 1, -40, 53, 50]];   // what the ship bumps into: left, top, right, bottom
const ROOM = 74, NEAR = 150;   // how much free space the core needs, from how far the roof opens
const CARRY = 0.45;   // the part of building in which materials fly over
const TUBE = 'tube', LINK = 'block-link';   // the row with the price of a square of a corridor, the joint between two blocks
const RUIN = 0.6;   // demolishing takes this part of the time of building
const REST = 0.3;   // seconds before the ship turns
const PIT = 1.7, WELCOME = 2.6;   // seconds of a pit stop, of new robots flying around the core
const CREW = { level: 1, count: 8, speed: 1, tow: Infinity };   // robots in films
const film = id => rowOf('films', id);   // docking and leaving: how long the roof, landing and turning take, the speed on the way out
const UP = -Math.PI / 2, DOWN = Math.PI / 2;
const GREEN = '#3fdc78', LIGHT = '#7af0a4', BLOCKED = '#ff4d40', DOOMED = '#ffb84d';
const CELL = 16, FIRST = { part: CORE, x: -3, y: -3, turn: 0 }, planOf = blocks => ({ id: 'home', name: 'Home', blocks });
const middle = b => { const [w, h] = cellsOf(spriteOf(b.part), b.turn); return { x: (b.x + w / 2) * CELL - 8, y: (b.y + h / 2) * CELL - 8, w: w * CELL, h: h * CELL }; };   // of a block, from the middle of the core
const ease = t => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), near = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const IDLE = { fingers: [], move: { x: 0, y: 0 }, aim: null, way: 'mouse', down: action => action === 'down', hit: () => false };
const AWAY = { ...IDLE, down: action => action === 'up' };

// onDock(yes) = the roof has closed over the ship, or it is leaving. onTow() = the player wants back without fuel, onBlow() = the countdown of the self-destruct is over
// robots = from robots.js
// crash = from crash.js, what a blow into a wall does to the ship
// decor = from decor.js, what hangs on it. tops(g, alpha, blocks) draws what turns on its blocks and marks of their levels (turrets.js)
// name = of its pictures, two bases at once need different ones
export function createBase(stage, pilot, field, { onDock, onTow, onBlow = () => {}, robots = CREW, crash = () => null, decor = null, tops = () => {}, name = 'home' }) {
  const { data, fx, sfx, particles, camera, input } = stage, ship = pilot.body;
  const crew = createCrew(stage), wreckers = createCrew(stage);
  let home = null, job = null, queue = [], plans = [], flow = 0, clank = 0, blow = 0, ghost = null, doomed = null, wrecks = [], fallen = 0, bay = BAYS.small, walls = wallsAt(bay), peek = false, dock = null, roof = 0, opening = false, loads = [], size = { w: 0, h: 0, x: 0, y: 0 }, asked = false;
  // home: { x, y, done: the core is built, blocks: those of its plan }. queue: what waits until it is built, entries of plan.js: { block }, { cells } or { up }. dock: { step: 'land' | 'turn' | 'in' | 'open' | 'out', t, from }
  // plans: outlines that wait for materials, { entries, need, got: see loadOf(), tube: which part of the price is its corridor, sprite, at: picture of its block that grows }. flow: pieces that can fly over now, clank: seconds before another one is heard, blow: what is left of the countdown
  // job, what is being built: { entry, row, t: 0 to 1, x, y, w, h: its middle from the middle of the core and size, at: picture of a block against its middle, box: where the robots are on a corridor }
  // ghost, a hologram: { x, y } of the core, or { entries } of rooms and corridors, with ok = can it be built
  // doomed: what is pointed at to be demolished, { entries, ok }. wrecks: what robots take apart, only pictures, it counts no more: { x, y: middle of the core, cells or sprite and at, t: 0 to 1, seconds, box }
  // bay: the one for the size of the ship (art/blocks.js), it changes with the ship
  // --- Pictures, made again in every new game, because the block may have been changed in the Sprites view
  function prepare() {
    draw([FIRST]);
    grow(FIRST);
    stage.gfx.prepare([bay.roof]);
    crew.prepare();
    wreckers.prepare();
    sfx.prepare(['gate-open', 'gate-close', 'base-place', 'base-weld', 'base-done', 'base-demolish', 'turntable', 'dock', 'undock', 'error']);
  }
  const drawn = b => b.part === CORE && spriteOf(bay.part) ? { ...b, part: bay.part } : b;
  // Another size of the ship: the core gets the bay for it. Robots sparkle when somebody can see it
  function refit() {
    const next = BAYS[sizeOf(pilot.build.hull)] ?? BAYS.small;
    if (next === bay) return;
    bay = next;
    draw(home?.blocks.length ? home.blocks : [FIRST]);
    if (job?.entry.block) job.at = grow(job.entry.block); else if (!home) grow(FIRST);
    walls = wallsOf(home?.blocks ?? []);
    stage.gfx.prepare([bay.roof]);
    if (home?.done && dock) for (const s of [-1, 1]) for (let v = bay.top; v < bay.bottom; v += 9) particles.play('base-weld', home.x + s * bay.half, home.y + v);
  }
  function draw(blocks) {
    const all = composeBuilding(planOf(blocks.map(drawn))), { canvas } = all, { width: w, height: h } = canvas;
    size = { w, h, x: w / 2 - all.x - 8, y: h / 2 - all.y - 8 };
    makeSprite({ id: name, name: 'Base', hidden: true, w, h, draw: g => g.drawImage(canvas, 0, 0) });
    // Everything but the bay, for what is under the roof
    makeSprite({ id: name + '-over', name: 'Base, over the ship', hidden: true, w, h, draw(g) { g.drawImage(canvas, 0, 0); g.clearRect(all.x + 8 - bay.half, all.y + 8 + bay.top, bay.half * 2, HALF - bay.top); } });
    stage.gfx.prepare([name, name + '-over']);
  }
  // Returns { x, y: where the picture is against the middle of the core, plates: those of growth() from there }
  function grow(block, way = 'ring', id = name + '-grows') {
    const { canvas, x, y } = composeBuilding(planOf([drawn(block)]));
    return { x: canvas.width / 2 - x - 8, y: canvas.height / 2 - y - 8, plates: growth(stage, id, canvas, way, block.part).map(p => ({ ...p, x: p.x - x - 8, y: p.y - y - 8 })) };
  }
  const wallsOf = blocks => [...wallsAt(bay), ...blocks.slice(1).map(middle).map(m => [m.x - m.w / 2 + 2, m.y - m.h / 2 + 2, m.x + m.w / 2 - 2, m.y + m.h / 2 - 2])];   // the first block is the core
  const rowAt = part => rowsOf('blocks').find(r => r.part === part) ?? (isTile({ part }) ? rowOf('blocks', TUBE) : undefined), rowFor = b => atLevel(rowAt(b.part), b.level), price = () => costOf(rowAt(CORE), data), paid = () => canPay(price());

  // --- Building
  const robotic = () => [...(job ? [job.entry] : []), ...queue], planned = () => [...robotic(), ...plans.flatMap(p => p.entries)].reduce(added, home.blocks);   // as it will be once everything ordered stands
  // Materials fly from the ship to the core, from the core to everything else
  function supply(cost, { x, y, w, h }, seconds) {
    const from = home.done || job ? [home.x, home.y] : [ship.x, ship.y];
    for (const { id, need } of cost) for (let i = 0, n = Math.min(12, Math.ceil(need / 3)); i < n; i++) loads.push({ sprite: field.piece(id, i % 2 ? '-small' : ''), color: wareOf(id).color, wait: Math.random() * seconds * CARRY * 0.7, t: 0, x: from[0], y: from[1], to: [x + (Math.random() - 0.5) * w * 0.7, y + (Math.random() - 0.5) * h * 0.7], bend: (Math.random() - 0.5) * 60 });
  }
  // Pays for entries of a plan, they are built one after another
  function order(entries, cost) {
    pay(cost, data);
    const last = entries.at(-1), at = middle(last.block ?? (last.up ? home.blocks.find(b => isAt(b, last.up)) : tileOf(entries[0].cells.at(-1))));
    supply(cost, at, rowOfEntry(entries.at(-1))?.time ?? 1);
    queue.push(...entries);
    sfx.play('base-place', { x: home.x + at.x, y: home.y + at.y });
    if (!job) start(queue.shift());
  }
  const rowOfEntry = e => e.block ? rowAt(e.block.part) : e.up ? rowAt(home.blocks.find(b => isAt(b, e.up))?.part) : rowOf('blocks', TUBE);
  const raising = b => [...robotic(), ...plans.flatMap(p => p.entries)].some(e => e.up && isAt(b, e.up));
  const start = ({ t = 0, ...entry }) => work(entry, t);
  function work(entry, t) {
    const row = rowOfEntry(entry), doors = home.done ? [[home.x, home.y - 40]] : [[ship.x, ship.y]];   // the robots live in the core, the first ones come with the ship
    if (entry.cells) {
      job = { entry, row, t, seconds: Math.max(0.6, (row?.time ?? 0.2) * entry.cells.length / robots.speed), ...bounds(entry.cells), box: { x: 0, y: 0, w: 12, h: 12 } };
      follow();
      crew.call(robots.count, doors, { boxes: [job.box], time: job.seconds * (1 - t) + 1, way: 'ring', stay: 0.3 });
      return;
    }
    if (entry.up) {   // the module goes on working meanwhile
      job = { entry, row, t, seconds: Math.max(0.5, (row?.time ?? 4) / robots.speed), ...middle(home.blocks.find(b => isAt(b, entry.up))) };
      crew.call(robots.count, doors, { boxes: [{ x: home.x + job.x, y: home.y + job.y, w: job.w - 8, h: job.h - 8 }], time: job.seconds * (1 - t) + 1, way: 'ring', stay: 0.5 });
      return;
    }
    const way = anyWay();
    job = { entry, row, t, seconds: Math.max(0.5, (row?.time ?? 5) / robots.speed), ...middle(entry.block), at: grow(entry.block, way) };
    crew.call(robots.count, doors, { boxes: [{ x: home.x + job.x, y: home.y + job.y, w: job.w - 12, h: job.h - 12 }], time: job.seconds * (1 - t) + 1, way, plates: job.at.plates.map(p => ({ ...p, x: p.x + home.x, y: p.y + home.y })) });
  }
  // The first entry of a place gets the joints of all of them, for the hologram
  function joined(blocks, { entries }) { if (entries.length) entries[0].joints = newJoints(blocks, entries.reduce(added, blocks)); }
  function bounds(cells) { const xs = cells.map(c => c.x), ys = cells.map(c => c.y), l = Math.min(...xs), t = Math.min(...ys), w = Math.max(...xs) - l + 1, h = Math.max(...ys) - t + 1; return { x: (l + w / 2) * CELL - 8, y: (t + h / 2) * CELL - 8, w: w * CELL, h: h * CELL }; }
  // The robots go along a corridor as it grows
  function follow() { const { cells } = job.entry, c = cells[Math.min(cells.length - 1, Math.floor(job.t * cells.length))]; job.box.x = home.x + c.x * CELL; job.box.y = home.y + c.y * CELL; }
  function build(dt) {
    const { entry } = job;
    job.t = Math.min(1, job.t + dt / job.seconds);
    crew.done = entry.cells ? 1 : workDone(job.t);
    if (entry.cells) follow();
    if (job.t < 1) return;
    const box = job;
    job = null; crew.stop();
    finish([entry], box);
    if (queue.length) start(queue.shift());
  }
  // Entries of a plan stand. box = where the last one is
  function finish(entries, box) {
    home.blocks = entries.reduce(added, home.blocks);
    walls = wallsOf(home.blocks);
    draw(home.blocks);
    home.done = true;
    if (!entries.at(-1).cells) { fx.play('base-done', home.x + box.x, home.y + box.y, { scale: (box.w / 2 - 6) / 50 }); camera.shake(0.35); }
  }

  // --- Building by hand: outlines and what the ship brings to them
  const boxOf = e => e.cells ? bounds(e.cells) : middle(e.block ?? home.blocks.find(b => isAt(b, e.up)) ?? FIRST);
  function outline(entries, cost, tube) {
    const plan = { entries, ...loadOf(cost), tube };
    dress(plan);
    plans.push(plan);
    const m = boxOf(entries.at(-1));
    sfx.play('base-place', { x: home.x + m.x, y: home.y + m.y });
  }
  // The picture of its block that grows, every outline needs one of its own
  function dress(plan) {
    const block = plan.entries.find(e => e.block)?.block;
    if (!block) return;
    let i = 0;
    while (plans.some(p => p.sprite === name + '-outline' + i)) i++;
    plan.sprite = name + '-outline' + i; plan.at = grow(block, 'ring', plan.sprite);
  }
  // How far each entry is, 0 to 1: the corridor first, then the room
  function parted(plan) { const k = filled(plan), { tube } = plan; return plan.entries.length < 2 ? [k] : [tube > 0 ? clamp(k / tube) : 1, tube < 1 ? clamp((k - tube) / (1 - tube)) : 1]; }
  const reaches = plan => { const near = hands().near + ship.r; return plan.entries.map(boxOf).some(m => Math.hypot(Math.max(0, Math.abs(home.x + m.x - ship.x) - m.w / 2), Math.max(0, Math.abs(home.y + m.y - ship.y) - m.h / 2)) < near); };
  // From the hold of a ship that is near, and from the storage of the base wherever the ship is
  function deliver(dt, free) {
    clank -= dt;
    flow = Math.min(3, flow + dt * hands().flow);
    for (const plan of [...plans]) {
      const near = free && !dock && reaches(plan);
      while (flow >= 1) {
        const own = near && take(plan, data, 1), piece = own || home.done && take(plan, data.store, 1);
        if (!piece) break;
        flow--;
        const times = parted(plan), m = boxOf(plan.entries[Math.max(0, times.findIndex(t => t < 1))]);
        loads.push({ hand: true, sprite: field.piece(piece.id, Math.random() < 0.5 ? '-small' : ''), color: wareOf(piece.id).color, wait: 0, t: 0, x: own ? ship.x : home.x, y: own ? ship.y : home.y, to: [m.x + (Math.random() - 0.5) * m.w * 0.7, m.y + (Math.random() - 0.5) * m.h * 0.7], bend: (Math.random() - 0.5) * 40 });
      }
      if (filled(plan) < 1) continue;
      plans = plans.filter(p => p !== plan);
      finish(plan.entries, boxOf(plan.entries.at(-1)));
    }
  }
  // Robots finish outlines from before they were bought, as soon as there is enough for the rest
  let look = 0;
  function adopt(dt) {
    if (!robots.level || !plans.length || (look -= dt) > 0) return;
    look = 0.5;
    for (const plan of [...plans]) {
      const rest = costFrom(missing(plan), data);
      if (!canPay(rest)) continue;
      const times = parted(plan);
      plans = plans.filter(p => p !== plan);
      order(plan.entries.map((e, i) => ({ ...e, t: times[i] })), rest);
    }
  }
  function carry(dt) {
    for (const l of loads) {
      if ((l.wait -= dt) > 0) { l.x = ship.x; l.y = ship.y; continue; }
      l.t += dt / 0.9;
      if (l.t < 1) continue;
      particles.play('base-weld', home.x + l.to[0], home.y + l.to[1]);
      if (l.hand && clank <= 0) { clank = 0.13; sfx.play('base-weld', { x: home.x + l.to[0], y: home.y + l.to[1] }); }
    }
    loads = loads.filter(l => l.t < 1);
  }

  const sum = (cost, squares) => { const all = squares ? costOf(rowOf('blocks', TUBE), data, squares) : []; return [...cost.map(c => ({ ...c, need: c.need + (all.find(o => o.id === c.id)?.need ?? 0) })), ...all.filter(o => !cost.some(c => c.id === o.id))]; };   // with squares of a corridor
  // Tiles of a corridor and joints, straight from their sprites
  function tiles(g, cells, joints, o, at = home) {
    for (const l of joints) g.sprite(LINK, at.x + l.x * CELL - 8, at.y + l.y * CELL - 8, { ...o, rot: l.turn * Math.PI / 2 });
    for (const c of cells) { const { part, turn } = tileOf(c); g.sprite(part, at.x + c.x * CELL, at.y + c.y * CELL, { ...o, rot: turn * Math.PI / 2 }); }
  }
  function hologram(g, e, color, alpha) {
    const o = { alpha, flash: 0.4, flashColor: color };
    tiles(g, e.cells ?? [], e.joints ?? [], o);
    if (e.block) { const m = middle(e.block), head = rowAt(e.block.part)?.head; g.sprite(e.block.part, home.x + m.x, home.y + m.y, o); if (spriteOf(head)) g.sprite(head, home.x + m.x, home.y + m.y, o); }
  }

  // --- Demolishing: robots take it apart from its edges
  const entriesOf = blocks => { const cells = blocks.filter(isTile).map(cellOf); return [...(cells.length ? [{ cells }] : []), ...blocks.filter(b => !isTile(b)).map(block => ({ block }))]; };
  function wreck(entry, door) {
    const { x, y } = home, m = entry.cells ? bounds(entry.cells) : middle(entry.block), seconds = Math.max(0.6, (rowOfEntry(entry)?.time ?? 1) * (entry.cells?.length ?? 1) * RUIN / (robots.level ? robots.speed : 1)), w = { x, y, cells: entry.cells, t: 0, seconds, box: { x: x + m.x, y: y + m.y, w: Math.max(8, m.w - 12), h: Math.max(8, m.h - 12) } };
    if (entry.block) { w.sprite = name + '-falls' + fallen++ % 4; w.at = grow(entry.block, 'ring', w.sprite); }
    wrecks.push(w);
    if (robots.level) wreckers.call(robots.count, [door], { boxes: wrecks.map(w => w.box), time: seconds, way: 'ring', stay: 0.4, plates: [] });
    sfx.play('base-demolish', { x: x + m.x, y: y + m.y });
  }
  function ruin(dt) {
    for (const w of wrecks) if ((w.t += dt / w.seconds) >= 1) { for (let i = 0; i < 6; i++) particles.play('base-weld', w.box.x + (Math.random() - 0.5) * w.box.w, w.box.y + (Math.random() - 0.5) * w.box.h); if (w.sprite) camera.shake(0.2); }
    wrecks = wrecks.filter(w => w.t < 1);
    if (wrecks.length) wreckers.done = 1 - wrecks.at(-1).t; else wreckers.stop();
    wreckers.update(dt);
  }
  function drawWrecks(g) {
    g.layer('base', { z: -250 });
    for (const w of wrecks) if (w.cells) tiles(g, w.cells.slice(0, Math.ceil((1 - w.t) * w.cells.length)), [], {}, w); else g.sprite(w.sprite, w.x + w.at.x, w.y + w.at.y, { frame: Math.floor((1 - w.t) * (FRAMES - 1)) });
  }

  // --- Flying in and out
  const spots = () => ({ gate: [Math.min(50, bay.half + 14), 38], crown: [0, (bay.top - 53) / 2 - 1] });   // for decorations
  const inBay = (x = ship.x, y = ship.y) => Math.abs(x - home.x) < bay.half - 4 && y - home.y > bay.top && y - home.y < bay.bottom - 6;
  const girth = () => Math.min(bay.half - 6, ship.r * 0.75);
  function next(step) { dock.step = step; dock.t = 0; dock.from = { x: ship.x, y: ship.y, rot: ship.rot }; }
  function hold(x, y, rot) { Object.assign(ship, { x, y, rot, vx: 0, vy: 0, bx: 0, by: 0 }); }
  // What the base does with the ship, after it has moved by itself
  function guide(dt) {
    const px = home.x, py = home.y + bay.pad, { from } = dock;
    dock.t += dt;
    if (dock.step === 'land') {
      const k = ease(clamp(dock.t / film('dock').land));
      hold(from.x + (px - from.x) * k, from.y + (py - from.y) * k, from.rot + near(from.rot, UP) * k);
      if (dock.t >= film('dock').land) { next('turn'); sfx.play('dock', { x: px, y: py }); sfx.play('turntable', { x: px, y: py, vol: 0.7 }); }
    } else if (dock.step === 'turn') {
      hold(px, py, UP + Math.PI * ease(clamp((dock.t - REST) / Math.max(0.1, film('dock').turn - REST))));
      if (dock.t >= film('dock').turn) { next('in'); onDock(true); }
    } else if (dock.step === 'in') {
      hold(px, py, DOWN);
    } else if (dock.step === 'open') {
      hold(px, py, DOWN);
      if (dock.t >= film('undock').open) next('out');
    } else {   // it is pushed out, so that it gets away without fuel too
      ship.x = px; ship.vx = ship.bx = 0; ship.rot = DOWN;
      ship.by = Math.max(ship.by, Math.min(film('undock').speed, dock.t * film('undock').speed * 1.6));
      if (ship.y - home.y > HALF + ship.r) dock = null;
    }
  }
  // The core as an outline
  const core = () => home && !home.done ? plans.find(p => p.entries[0].block?.part === CORE) : null, towed = () => !!home?.done && robots.level > 0 && Math.hypot(home.x - ship.x, home.y - ship.y) <= robots.tow;
  const gliding = () => !!home?.done && !dock && data.fuel <= 0 && Math.hypot(home.x - ship.x, home.y - ship.y) <= hands().glide;
  const needs = () => { const plan = core(); return plan ? costFrom(Object.entries(plan.need).map(([id, need]) => ({ id, need })), data).map(c => ({ ...c, have: c.have + (plan.got[c.id] ?? 0) })) : home ? [] : price(); };
  const tell = stuck => { data.goal = { cost: needs(), ready: !home && paid(), tow: stuck ? { way: gliding() ? 'glide' : towed() ? 'tow' : 'blow', cargo: heldOf(data), left: blow, far: !!home?.done && robots.level > 0, over: !home?.done } : null, home: home && !camera.sees(home.x, home.y, 20) ? { angle: Math.atan2(home.y - ship.y, home.x - ship.x), far: Math.hypot(home.x - ship.x, home.y - ship.y) } : null }; };   // the HUD
  return {
    // Is the ship in its hands? Nothing hurts it then
    get busy() { return !!dock; },
    // Without fuel, but so near that the reserve is enough to get there?
    get gliding() { return gliding(); },
    // Controls of the ship by now, null = the usual ones
    get input() {
      return dock ? dock.step === 'out' ? AWAY : IDLE : null;
    },
    // The button on the screen, does the same as the key
    ask() { asked = true; },
    // Everything needed for the core, once it stands a full storage. For the debug menu
    grant() { if (home?.done) for (const m of waresOf()) data.store[m.id] = Math.max(isGood(m.id) ? 40 : 100, data.store[m.id] ?? 0); else for (const c of price()) data[c.id] = Math.max(c.have, c.need); },
    // --- For the build mode. show(): the hologram, null = none
    show(what) { ghost = what; },
    // The core at a place: { ok, why, cost }
    core(x, y) { const near = Math.hypot(x - ship.x, y - ship.y) < ROOM + Math.max(26, ship.r + 6), close = field.crowded(x, y, ROOM), foes = field.foes?.(x, y, ROOM); return { x: Math.round(x), y: Math.round(y), ok: !near && !close && !foes, why: near ? tr('MOC BLÍZKO LODI') : foes ? tr('MOC BLÍZKO NEPŘÁTEL') : close ? tr('PŘEKÁŽÍ PLANETA') : '', cost: price() }; },
    // What stands or is ordered under a point of the world: { square: [x, y], block, box: { x, y, w, h: in the world }, free: a corridor can lead there }
    under(x, y) {
      const u = Math.round((x - home.x) / CELL), v = Math.round((y - home.y) / CELL), blocks = planned(), block = blockOn(blocks, u, v), m = middle(block ?? { part: 'block-tube', x: u, y: v, turn: 0 });
      return { square: { x: u, y: v }, block, box: { ...m, x: home.x + m.x, y: home.y + m.y }, free: !!block || canPass(blocks, u, v) };
    },
    // A room with its middle at a point, with the corridor to it, and a corridor between two squares: { ok, why, cost, entries, x, y, r: where it is in the world }
    room(row, x, y) {
      const [w, h] = cellsOf(spriteOf(row.part)), blocks = planned(), place = placeRoom(blocks, row.part, Math.round((x - home.x + 8) / CELL - w / 2), Math.round((y - home.y + 8) / CELL - h / 2)), m = middle(place.entries.at(-1).block);
      joined(blocks, place);
      return { ...place, cost: sum(costOf(row, data), place.cells), x: home.x + m.x, y: home.y + m.y, r: Math.max(m.w, m.h) / 2 };
    },
    corridor(a, b) { const blocks = planned(), place = placeCorridor(blocks, a, b); joined(blocks, place); return { ...place, cost: sum([], place.cells) }; },
    // Pays for what these three have returned and builds it
    order(place) {
      if (!place.ok || robots.level && !canPay(place.cost)) return false;
      ghost = null;
      home ??= { x: place.x, y: place.y, done: false, blocks: [] };
      const { entries = [{ block: FIRST }], cost, cells = 0 } = place, total = cost.reduce((n, c) => n + c.need, 0);
      if (robots.level) order(entries, cost); else outline(entries, cost, total ? costOf(rowOf('blocks', TUBE), data, cells).reduce((n, c) => n + c.need, 0) / total : 0);
      return true;
    },
    // What would be demolished at a point, null = nothing stands there: { row, squares: of a corridor, core, ordered: it is not finished, cut: rows of what would lose its way to the core, others: how many more blocks there are }. The rules are in demolish.js
    pick(x, y) {
      if (!home) return null;
      const u = Math.round((x - home.x) / CELL), v = Math.round((y - home.y) / CELL), blocks = planned(), hit = blockOn(blocks, u, v);
      if (!hit) return null;
      // An outline, also of a higher level of what stands there
      let known = robotic().reduce(added, home.blocks);
      const solid = known.length;
      for (const plan of plans) {
        const from = known.length, up = plan.entries.some(e => e.up && isAt(blocks[hit.i], e.up));
        known = plan.entries.reduce(added, known);
        if (!up && (hit.i < from || hit.i >= known.length)) continue;
        const gone = blocks.map((_, i) => i).filter(i => i >= from && i < known.length);
        return { plan, gone, entries: up ? [{ block: blocks[hit.i] }] : plan.entries, row: rowFor(blocks[up ? hit.i : gone.at(-1)]), core: plan === core(), others: 0, cut: cutOff(blocks, gone).map(i => rowAt(blocks[i].part)).filter(Boolean) };
      }
      const gone = stretch(blocks, u, v);
      const parts = gone.map(i => blocks[i]), waits = [...(job ? [job.entry] : []), ...queue].flatMap(e => e.cells ?? []);
      return {
        gone, entries: entriesOf(parts), row: rowFor(parts[0]), squares: parts.filter(isTile).length || 1, core: gone.includes(0), others: blocks.length - 1,
        outlined: gone.some(i => i >= solid), ordered: !home.done || gone.some(i => i >= home.blocks.length) || parts.some(raising) || parts.some(b => isTile(b) && waits.some(c => c.x === b.x && c.y === b.y)),
        cut: cutOff(blocks, gone).map(i => rowAt(blocks[i].part)).filter(Boolean)
      };
    },
    // Marks what pick() has returned, ok = it can go. null = nothing
    doom(what, ok) { doomed = what && { entries: what.entries, ok }; },
    // An outline is only given up
    cancel({ plan, core }) { doomed = null; plans = plans.filter(p => p !== plan); if (core) { home = null; loads = []; } sfx.play('base-demolish', { x: ship.x, y: ship.y }); },
    demolish({ gone, entries, core }) {
      doomed = null;
      for (const e of entries) wreck(e, core ? [ship.x, ship.y] : [home.x, home.y - 40]);
      if (core) { decor?.free(); home = null; walls = wallsAt(bay); roof = 0; opening = false; loads = []; return; }
      for (const e of entries) if (e.block) { const m = middle(e.block); decor?.free(m.x + ',' + m.y); }
      home.blocks = without(home.blocks, gone);
      draw(home.blocks); walls = wallsOf(home.blocks);
    },
    // Which rooms are there or ordered, by their own role
    // The row of a room with the price of the next one
    next(row) { return this.roles.includes(row.role) ? again(row) : row; },
    get roles() { return home ? planned().map(b => rowAt(b.part)?.role) : []; },
    // Is there anything of it within r?
    near: (x, y, r) => !!home && planned().map(middle).some(m => Math.abs(home.x + m.x - x) < m.w / 2 + r && Math.abs(home.y + m.y - y) < m.h / 2 + r),
    // Its middle and size with everything ordered, in the world
    get frame() { const all = planned().map(middle), l = Math.min(...all.map(m => m.x - m.w / 2)), t = Math.min(...all.map(m => m.y - m.h / 2)), w = Math.max(...all.map(m => m.x + m.w / 2)) - l, h = Math.max(...all.map(m => m.y + m.h / 2)) - t; return { x: home.x + l + w / 2, y: home.y + t + h / 2, w, h }; },
    // For a film: the core stands there at once
    stand(x, y) { home = { x, y, done: true, blocks: [FIRST] }; },
    // Its blocks, as they are saved
    get plan() { return home?.blocks ?? []; },
    // Does it stand? Then a lost ship can come back to it
    get built() { return !!home?.done; },
    // Rows of the blocks it has, with the numbers of their levels, and { row, t } of the one being built
    get blocks() { return home?.done ? home.blocks.map(rowFor).filter(Boolean) : []; },
    // A higher level for a block that stands: cost = its price
    raise(block, cost) { if (raising(block) || (block.level ?? 1) >= highest(rowAt(block.part)) || robots.level && !canPay(cost)) return false; const entries = [{ up: { x: block.x, y: block.y } }]; if (robots.level) order(entries, cost); else outline(entries, cost, 0); return true; },
    raising,
    get job() { return job; },
    get at() { return home; },
    // What the ship can crash into, for ahead.js
    get barriers() { return home && (home.done || job) ? [{ x: home.x, y: home.y, walls, r: girth(), open: home.done ? inBay : null }] : []; },
    // Where the ship stands, art/blocks.js
    get bay() { return bay; },
    get spots() { return spots(); },
    // Robots fit a new part on the docked ship, as in a pit stop. boxes: the part, in the world
    fitted(boxes, way) { if (robots.level) crew.call(robots.count, [[-1, -12], [1, -12], [-1, 26], [1, 26]].map(([s, v]) => [home.x + s * Math.min(53, bay.half + 8), home.y + v]), { boxes, time: PIT / robots.speed, stay: 0.45, way }); sfx.play('pit-drop', { x: ship.x, y: ship.y }); },
    // New robots fly out of the core and around it
    welcome() { sfx.play('pit-drop', { x: home.x, y: home.y }); if (!job) crew.call(robots.count, [[home.x, home.y - 40]], { boxes: [{ x: home.x, y: home.y, w: HALF * 2 - 12, h: HALF * 2 - 12 }], time: WELCOME, way: 'ring', stay: 0.5 }); },
    // Is anything only an outline yet?
    get waits() { return plans.length > 0; },
    // Does any of them need more than there is in the storage?
    get short() { return plans.some(p => missing(p).some(c => !home.done || (data.store[c.id] ?? 0) < c.need)); },
    // What outlines still need, for the element `needs`: [{ x, y: over each of them in the world, cost: [{ id, need, held: is some of it in the hold }] }]
    get needs() { return home ? plans.map(p => { const m = boxOf(p.entries.at(-1)); return { x: home.x + m.x, y: home.y + m.y - m.h / 2, cost: missing(p).map(c => ({ ...c, held: (data[c.id] ?? 0) >= 1 })) }; }) : []; },
    // The roof opens over a docked ship that is being worked on
    peek(yes) { peek = yes; },
    leave() { if (dock?.step !== 'in') return; peek = false; next('open'); onDock(false); sfx.play('undock', { x: ship.x, y: ship.y }); },
    // Plain data of the base, null = there is none. After reset() load() puts it back
    get state() { return home && { x: home.x, y: home.y, done: home.done, blocks: home.blocks, orders: [...(job ? [{ ...job.entry, t: job.t }] : []), ...queue], plans: plans.map(({ entries, need, got, tube }) => ({ entries, need, got, tube })), docked: !!dock && dock.step !== 'out' }; },
    // was = games saved before there were orders had one block being built
    load({ x, y, done, blocks, job: was, orders = was ? [{ block: was.block, t: was.t }] : [], plans: outlines = [] }) {
      const known = blocks.filter(b => spriteOf(b.part));   // a block that is gone from the Sprites view is left out
      home = { x, y, done, blocks: known };
      if (done) { draw(known); walls = wallsOf(known); }
      queue = orders.filter(o => o.cells || (o.up ? known.some(b => isAt(b, o.up)) : spriteOf(o.block.part)));
      for (const p of outlines) if (p.entries.every(e => e.cells || (e.up ? known.some(b => isAt(b, e.up)) : spriteOf(e.block.part)))) { dress(p); plans.push(p); }
      if (queue.length) start(queue.shift()); else if (!done && !plans.length) home = null;
    },
    // Takes a ship that somebody has brought into the bay, as if it had flown in (rescue.js)
    receive() { if (dock || !home?.done) return; dock = {}; next('land'); },
    // The ship stands in the dock at once. quiet = without onDock
    recall(quiet) { pilot.enter(home.x, home.y + bay.pad); dock = {}; next('in'); hold(home.x, home.y + bay.pad, DOWN); roof = 0; opening = peek = false; if (!quiet) onDock(true); },
    // What stands in it: { row: with the numbers of its level, block: of the plan, x, y, w, h: middle from the middle of the core and size }
    get modules() { return home?.done ? home.blocks.map((b, i) => ({ i, row: rowFor(b), block: b, ...middle(b) })).filter(m => m.row) : []; },
    reset() { home = dock = job = ghost = doomed = null; queue = []; plans = []; blow = flow = 0; wrecks = []; crew.clear(); wreckers.clear(); bay = BAYS[sizeOf(pilot.build.hull)] ?? BAYS.small; walls = wallsAt(bay); peek = asked = false; roof = 0; opening = false; loads = []; data.goal = null; prepare(); },
    // Behind the menu: its robots work, but nothing gets any further
    wait(dt) { crew.update(dt, true); tell(false); },
    // After the ship has moved. free = it can dock now
    update(dt, free) {
      const dry = !dock && data.fuel <= 0, stuck = dry && !gliding(), tow = stuck && towed(), press = asked || input.hit(tow ? 'build' : 'destruct');
      asked = false;
      refit();
      if (!stuck || tow) blow = 0;
      if (stuck && free && press) { if (tow) onTow(); else blow = blow ? 0 : hands().blow; }
      if (blow && free) { if (Math.ceil(blow - dt) < Math.ceil(blow) || blow === hands().blow) sfx.play('alarm-energy'); if ((blow = Math.max(0, blow - dt)) === 0) onBlow(); }
      ruin(dt);
      if (home) {
        if (job) build(dt);
        deliver(dt, free);
        adopt(dt);
        carry(dt);
        field.keepOut(home.x, home.y, ROOM);
        for (const b of [...home.blocks.slice(1), ...[...(job ? [job.entry] : []), ...plans.flatMap(p => p.entries)].map(e => e.block).filter(b => b && b.part !== CORE)]) { const m = middle(b); field.keepOut(home.x + m.x, home.y + m.y, Math.max(m.w, m.h) * 0.65); }
        if (dock) guide(dt);
        else if (pilot.move !== 'loop' && pilot.move !== 'light') {
          if (home.done && free && inBay()) { dock = {}; next('land'); }
          else if (home.done || job) bump(ship, home, walls, girth(), (speed, x, y, nx, ny) => crash()?.hit('base', speed, Infinity, x, y, nx, ny));
        }
        const want = dock ? dock.step === 'in' ? peek : !(dock.step === 'turn' && dock.t > 0.7) : home.done && Math.hypot(ship.x - home.x, ship.y - home.y - bay.bottom) < NEAR + ship.r;
        if (want !== opening) { opening = want; sfx.play(want ? 'gate-open' : 'gate-close', { x: home.x, y: home.y }); }
        roof = clamp(roof + (opening ? dt : -dt) / film('undock').open);
      }
      crew.update(dt);
      ship.parked = !!dock;
      tell(dry);
    },
    draw(g, alpha) {
      const { time } = stage;
      if (ghost && !ghost.entries) {
        const color = ghost.ok ? GREEN : BLOCKED, { x, y } = ghost, k = 0.5 + 0.1 * Math.sin(time * 5);
        g.layer('base', { z: -250 });
        g.sprite(name, x + size.x, y + size.y, { alpha: k, flash: 0.55, flashColor: color });
        const sweep = y - HALF + (time * 0.6 % 1) * HALF * 2;
        g.line(x - HALF, sweep, x + HALF, sweep, color, { alpha: 0.6, add: 1 });
      }
      if (wrecks.length) drawWrecks(g);
      wreckers.draw(g, alpha);
      if (!home) return;
      const { x, y } = home;
      if (camera.sees(x, y, Math.max(size.w, size.h, plans.length || queue.length ? REACH * CELL : 0))) {
        g.layer('base', { z: -250 });
        if (job?.entry.cells) { const { cells, joints = [] } = job.entry, now = cells.slice(0, Math.ceil(job.t * cells.length)); tiles(g, now, joints.filter(l => now.some(c => Math.abs(l.x - c.x - 0.5) + Math.abs(l.y - c.y - 0.5) < 0.6))); }
        if (job?.at) g.sprite(name + '-grows', x + job.at.x, y + job.at.y, { frame: Math.floor(job.t * (FRAMES - 1)) });
        for (const p of plans) { const times = parted(p); p.entries.forEach((e, i) => { if (e.cells) tiles(g, e.cells.slice(0, Math.floor(times[i] * e.cells.length)), []); if (e.block && times[i] > 0) g.sprite(p.sprite, x + p.at.x, y + p.at.y, { frame: Math.floor(times[i] * (FRAMES - 1)) }); }); }
        if (home.done) {
          g.sprite(name, x + size.x, y + size.y);
          // Lights that lead the ship in, or out
          const out = dock && ['open', 'out'].includes(dock.step);
          if (roof > 0) for (let i = 0; i < 4; i++) { const on = Math.max(0, 1 - ((time * 1.6 + (out ? i : 3 - i) / 4) % 1) * 1.6) * roof, v = y + 22 + i * 9; for (const s of [-1, 1]) { g.rect(x + s * (bay.half - 5) - 1, v, 2, 3, LIGHT, { alpha: 0.25 + 0.75 * on }); g.glow(x + s * (bay.half - 5), v + 1, 7, GREEN, { alpha: 0.5 * on }); } }
          if (dock) g.glow(x, y + bay.pad, bay.half + 8, LIGHT, { alpha: 0.45 });   // the pad shines, so that the ship is seen through the glass
          // The roof lies under the ship while it flies in and over it once it stands
          const covers = dock && dock.step !== 'land' && dock.step !== 'out' && !peek;
          g.layer(covers ? 'base-roof' : 'base', { z: 500 });
          if (roof < 1) for (let i = 0, w = bay.half / bay.leaves, open = Math.min(bay.half + w / 2, HALF - 1 - w / 2); i < bay.leaves; i++) for (const s of [-1, 1]) { const at = (i + 0.5) * w; g.sprite(bay.roof, x + s * (at + ease(roof) * (open - at)), y + (bay.top + bay.bottom) / 2, { flip: s < 0 }); }
          g.sprite(name + '-over', x + size.x, y + size.y);
          const blink = time % 1.6 < 0.16 ? 1 : 0.15;
          for (const s of [-1, 1]) g.glow(x + s * (bay.half + 54) / 2, y + 47, 9, opening ? LIGHT : GREEN, { alpha: opening ? 0.8 : blink });
          g.glow(x, y - 40, 20, GREEN, { alpha: 0.25 + 0.1 * Math.sin(time * 2) });
          g.layer(covers ? 'base-tops-over' : 'base-tops', { z: covers ? 503 : -245 });
          tops(g, alpha, home.blocks.map(b => ({ level: b.level ?? 1, ...middle(b) })));
          if (decor) { g.layer(covers ? 'base-decor-over' : 'base-decor', { z: covers ? 505 : -240 }); decor.base(g, { x, y, modules: home.blocks.map(b => middle(b)), sprite: name, px: x + size.x, py: y + size.y, bay: [-bay.half - size.x, bay.top - size.y, bay.half * 2, HALF - bay.top], spots: spots(), time }); }
        }
        // What waits for the robots, and the hologram over it
        g.layer('base-plans', { z: 510 });
        for (const e of queue) hologram(g, e, GREEN, 0.3);
        for (const p of plans) for (const e of p.entries) hologram(g, e.up ? { block: home.blocks.find(b => isAt(b, e.up)) } : e, GREEN, 0.26 + 0.06 * Math.sin(time * 3));
        if (ghost?.entries) for (const e of ghost.entries) hologram(g, e, ghost.ok ? GREEN : BLOCKED, 0.75 + 0.15 * Math.sin(time * 5));
        if (doomed) for (const e of doomed.entries) hologram(g, e, doomed.ok ? DOOMED : BLOCKED, 0.75 + 0.15 * Math.sin(time * 5));
      }
      crew.draw(g, alpha);
      g.layer('base-loads', { z: -190 });
      for (const l of loads) if (l.wait <= 0 && l.sprite) {
        const k = ease(l.t), dx = x + l.to[0] - l.x, dy = y + l.to[1] - l.y, d = Math.hypot(dx, dy) || 1, b = Math.sin(k * Math.PI) * l.bend, u = l.x + dx * k - dy / d * b, v = l.y + dy * k + dx / d * b;
        g.glow(u, v, 8, l.color, { alpha: 0.5 }); g.sprite(l.sprite, u, v, { t: time });
      }
    }
  };
}
