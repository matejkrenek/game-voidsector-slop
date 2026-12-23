// The player's base, the first goal of the game: its core is paid with materials, shown as a hologram in front of the ship, put down and built. Then the ship can fly in and dock, and rooms are built to it from there (dock.js).
// The base is a plan of a building (engine/2d/building.js) with the block Home core (art/blocks.js), rooms are more blocks of the same plan. Their prices are in the Database, table Building blocks.
// Docking: the ship flies into the bay from below, the base takes it over, turns it to the way out and closes the roof, leave() lets it out again. Without fuel the ship can be brought back, but not its cargo.
// The HUD reads data.goal: { cost: [{ id, have, need }], ready, placing, blocked, home: null | { angle, far }, tow: null | { cargo } }
import { blocksOf, cellsOf, composeBuilding, linksOf, makeSprite, random, rowOf, rowsOf, spriteOf } from 'engine';
import { heldOf } from '../ships/supplies.js';
import { WAYS, anyWay, createCrew } from './crew.js';
import { canPay, costOf, pay } from './price.js';

const CORE = 'block-home', LEAF = 'home-roof';
const BAY = { half: 30, top: -26, bottom: 46 }, PAD = 8, HALF = 56;   // of the block, in pixels from its middle. PAD = where the ship stands
const WALLS = [[-51, -53, 51, -27], [-53, -40, -31, 50], [31, -40, 53, 50]];   // what the ship bumps into: left, top, right, bottom
const AHEAD = 125, ROOM = 74, NEAR = 150;   // how far in front of the ship the hologram is, how much free space it needs, from how far the roof opens
const PLATE = 14;   // pixels of a plate that robots carry
const CARRY = 0.45, FRAMES = 40, REACH = 14;   // the part of building in which materials fly over, pictures of a growing block, how many squares from the core rooms can be
const OUT = 18, APART = 48;   // places offered for rooms: how far from the wall and from each other
const REST = 0.3;   // seconds before the ship turns
const BUILDERS = 8, FITTERS = 8, PIT = 1.7;   // robots on a block and on the ship, seconds of a pit stop
const film = id => rowOf('films', id);   // docking and leaving: how long the roof, landing and turning take, the speed on the way out
const UP = -Math.PI / 2, DOWN = Math.PI / 2;
const GREEN = '#3fdc78', LIGHT = '#7af0a4', BLOCKED = '#ff4d40';
const CELL = 16, FIRST = { part: CORE, x: -3, y: -3, turn: 0 }, planOf = blocks => ({ id: 'home', name: 'Home', blocks });
const middle = b => { const [w, h] = cellsOf(spriteOf(b.part), b.turn); return { x: (b.x + w / 2) * CELL - 8, y: (b.y + h / 2) * CELL - 8, w: w * CELL, h: h * CELL }; };   // of a block, from the middle of the core
const ease = t => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), near = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const IDLE = { fingers: [], move: { x: 0, y: 0 }, aim: null, way: 'mouse', down: action => action === 'down', hit: () => false };
const AWAY = { ...IDLE, down: action => action === 'up' };

// onDock(yes) = the roof has closed over the ship, or it is leaving. onTow() = the player wants back without fuel
// crash = from crash.js, what a blow into a wall does to the ship
// decor = from decor.js, what hangs on it
// name = of its pictures, two bases at once need different ones
export function createBase(stage, pilot, field, { onDock, onTow, crash = () => null, decor = null, name = 'home' }) {
  const { data, fx, sfx, particles, camera, input } = stage, ship = pilot.body;
  const crew = createCrew(stage);
  let home = null, job = null, walls = WALLS, room = null, places = new Map(), peek = false, placing = false, ghost = { x: 0, y: 0, blocked: true }, dock = null, roof = 0, opening = false, loads = [], size = { w: 0, h: 0, x: 0, y: 0 }, asked = false, look = { x: 0, y: 0, k: 0 };
  // home: { x, y, done: the core is built, blocks: those of its plan }. job, what is being built: { block, row, t: 0 to 1, x, y, w, h: its middle from the middle of the core and size, at: picture against its middle }.
  // room, shown in the dock where it would stand: { row, block, x, y, w, h }. places: where each block can be, by its part. dock: { step: 'land' | 'turn' | 'in' | 'open' | 'out', t, from }

  // --- Pictures, made again in every new game, because the block may have been changed in the Sprites view
  function prepare() {
    draw([FIRST]);
    grow(FIRST);
    stage.gfx.prepare([LEAF]);
    crew.prepare();
    sfx.prepare(['gate-open', 'gate-close', 'base-place', 'base-weld', 'base-done', 'turntable', 'dock', 'undock', 'error']);
  }
  function draw(blocks) {
    const all = composeBuilding(planOf(blocks)), { canvas } = all, { width: w, height: h } = canvas;
    size = { w, h, x: w / 2 - all.x - 8, y: h / 2 - all.y - 8 };
    makeSprite({ id: name, name: 'Base', hidden: true, w, h, draw: g => g.drawImage(canvas, 0, 0) });
    // Everything but the bay, for what is under the roof
    makeSprite({ id: name + '-over', name: 'Base, over the ship', hidden: true, w, h, draw(g) { g.drawImage(canvas, 0, 0); g.clearRect(all.x + 8 - BAY.half, all.y + 8 + BAY.top, BAY.half * 2, HALF - BAY.top); } });
    stage.gfx.prepare([name, name + '-over']);
  }
  // Growing: first the frame, then the plating, both the way the robots work (crew.js). What has just been added shines. Returns { x, y: where the picture is against the middle of the core, plates: [{ x, y, far: when it is done }] }
  function grow(block, way = 'ring') {
    const all = composeBuilding(planOf([block])), { canvas } = all, { width: w, height: h } = canvas, { far } = WAYS[way], cols = Math.ceil(w / PLATE), chance = Array.from({ length: cols * Math.ceil(h / PLATE) }, random(block.part + 'plates'));
    const from = canvas.getContext('2d').getImageData(0, 0, w, h).data, when = new Float32Array(w * h), rnd = random(block.part);
    const full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && from[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const frame = (x + y) % 14 === 0 || (x - y + 280) % 14 === 0 || !full(x - 1, y) || !full(x + 1, y) || !full(x, y - 1) || !full(x, y + 1), d = far(x / w * 2 - 1, y / h * 2 - 1, chance[Math.floor(y / PLATE) * cols + Math.floor(x / PLATE)]);
      when[y * w + x] = frame ? 0.02 + d * 0.4 + rnd() * 0.05 : 0.3 + d * 0.5 + rnd() * 0.14;
    }
    makeSprite({ id: name + '-grows', name: 'Base being built', hidden: true, w, h, frames: FRAMES, draw(g, _w, _h, f) {
      const img = g.createImageData(w, h), t = f / (FRAMES - 1);
      for (let i = 0; i < when.length; i++) if (from[i * 4 + 3] && when[i] <= t) { const hot = Math.max(0, 1 - (t - when[i]) * 14); for (let c = 0; c < 3; c++) img.data[i * 4 + c] = from[i * 4 + c] + ([190, 255, 210][c] - from[i * 4 + c]) * hot; img.data[i * 4 + 3] = 255; }
      g.putImageData(img, 0, 0);
    } });
    stage.gfx.prepare([name + '-grows']);
    return { x: w / 2 - all.x - 8, y: h / 2 - all.y - 8, plates: chance.map((far, i) => ({ x: (i % cols + 0.5) * PLATE - all.x - 8, y: (Math.floor(i / cols) + 0.5) * PLATE - all.y - 8, far })) };
  }
  const wallsOf = blocks => [...WALLS, ...blocks.slice(1).map(middle).map(m => [m.x - m.w / 2 + 2, m.y - m.h / 2 + 2, m.x + m.w / 2 - 2, m.y + m.h / 2 - 2])];   // the first block is the core
  const rowAt = part => rowsOf('blocks').find(r => r.part === part), price = () => costOf(rowAt(CORE), data), paid = () => canPay(price());

  // --- Putting it down
  function aim(dt, now) {
    const x = ship.x + Math.cos(ship.rot) * AHEAD, y = ship.y + Math.sin(ship.rot) * AHEAD, k = now ? 1 : 1 - Math.exp(-dt * 9);
    ghost.x += (x - ghost.x) * k; ghost.y += (y - ghost.y) * k;
    ghost.blocked = field.crowded(ghost.x, ghost.y, ROOM);
  }
  function put() {
    if (ghost.blocked || !paid()) { sfx.play('error'); return; }
    home = { x: Math.round(ghost.x), y: Math.round(ghost.y), done: false, blocks: [] };
    placing = false;
    begin(FIRST, rowAt(CORE));
  }
  // Pays for a block and starts building it
  function begin(block, row) {
    const cost = costOf(row, data);
    pay(cost, data);
    work(block, row);
    const { seconds } = job;
    for (const { id, need } of cost) {
      for (let i = 0, n = Math.min(12, Math.ceil(need / 3)); i < n; i++) loads.push({ sprite: field.piece(id, i % 2 ? '-small' : ''), color: rowOf('materials', id).color, wait: Math.random() * seconds * CARRY * 0.7, t: 0, x: ship.x, y: ship.y, to: [job.x + (Math.random() - 0.5) * job.w * 0.7, job.y + (Math.random() - 0.5) * job.h * 0.7], bend: (Math.random() - 0.5) * 60 });
    }
    sfx.play('base-place', { x: home.x + job.x, y: home.y + job.y });
  }
  function work(block, row, t = 0) {
    const way = anyWay();
    job = { block, row, t, seconds: Math.max(0.5, row?.time ?? 5), ...middle(block), at: grow(block, way) };
    // The robots live in the core, the first ones come with the ship
    crew.call(BUILDERS, home.done ? [[home.x, home.y - 40]] : [[ship.x, ship.y]], { boxes: [{ x: home.x + job.x, y: home.y + job.y, w: job.w - 12, h: job.h - 12 }], time: job.seconds * (1 - t) + 1, way, plates: job.at.plates.map(p => ({ ...p, x: p.x + home.x, y: p.y + home.y })) });
  }
  function build(dt) {
    const cx = home.x + job.x, cy = home.y + job.y, u = job.w / 2 - 6;
    job.t = Math.min(1, job.t + dt / job.seconds);
    crew.done = job.t < 0.4 ? job.t / 0.42 : (job.t - 0.33) / 0.55;   // first the frame, then the plating
    if (job.t < 1) return;
    home.blocks.push(job.block); places.clear();
    if (home.done) { draw(home.blocks); walls = wallsOf(home.blocks); }
    home.done = true; job = null; crew.stop();
    fx.play('base-done', cx, cy, { scale: u / 50 }); camera.shake(0.35);
  }
  function carry(dt) {
    for (const l of loads) {
      if ((l.wait -= dt) > 0) { l.x = ship.x; l.y = ship.y; continue; }
      l.t += dt / 0.9;
      if (l.t >= 1) particles.play('base-weld', home.x + l.to[0], home.y + l.to[1]);
    }
    loads = loads.filter(l => l.t < 1);
  }

  // --- Rooms. They have to be joined to what stands and leave the way in free
  function free(part) {
    if (places.has(part)) return places.get(part);
    const list = [], n = home.blocks.length, [w, h] = cellsOf(spriteOf(part)), stand = blocksOf(planOf(home.blocks));
    for (let y = -REACH; y <= REACH; y++) for (let x = -REACH; x <= REACH; x++) {
      const block = { part, x, y, turn: 0 }, touches = grown => stand.some(b => x < b.x + b.w + grown && b.x < x + w + grown && y < b.y + b.h + grown && b.y < y + h + grown);
      if (x <= 3 && x + w > -3 && y + h > 4 || !touches(1) || touches(0)) continue;
      if (linksOf(blocksOf(planOf([...home.blocks, block]))).some(l => l.a.i === n || l.b.i === n)) list.push({ block, ...middle(block) });
    }
    places.set(part, list);
    return list;
  }
  // Of the places that reach over a point the one closest to it, null = the block does not fit there
  const around = (part, { x, y }) => free(part).filter(p => Math.abs(p.x - x) < p.w / 2 && Math.abs(p.y - y) < p.h / 2).reduce((best, p) => !best || Math.hypot(p.x - x, p.y - y) < Math.hypot(best.x - x, best.y - y) ? p : best, null);
  // Points beside the walls where at least one of these blocks fits, from the middle of a wall to its ends
  function openings(parts) {
    const points = home.blocks.map(middle).flatMap(m => [[1, 0], [-1, 0], [0, -1], [0, 1]].flatMap(([dx, dy]) => {
      const along = dx ? m.h : m.w, out = (dx ? m.w : m.h) / 2 + OUT, n = Math.max(1, Math.round(along / CELL));
      return Array.from({ length: n }, (_, i) => { const k = (i + 0.5 - n / 2) * CELL; return { x: m.x + dx * out + (dx ? 0 : k), y: m.y + dy * out + (dx ? k : 0), k: Math.abs(k) }; });
    })).sort((a, b) => a.k - b.k), list = [];
    for (const p of points) if (list.every(o => Math.hypot(o.x - p.x, o.y - p.y) > APART) && parts.some(part => around(part, p))) list.push(p);
    return list;
  }

  // While the base is being put down and built, the camera looks between it and the ship, if the ship is not far
  function show(dt) {
    const at = placing ? ghost : home && !home.done && Math.hypot(home.x - ship.x, home.y - ship.y) < 220 ? home : null;
    if (!at && !look.at) return;
    if (at && !look.at) { look.k = 0; camera.follow(look, { smooth: 7, now: false }); }
    if (at) look.at = at;
    look.k += ((at ? 0.55 : 0) - look.k) * (1 - Math.exp(-dt * 4));
    look.x = ship.x + (look.at.x - ship.x) * look.k; look.y = ship.y + (look.at.y - ship.y) * look.k;
    if (!at && look.k < 0.02) { look.at = null; pilot.watch(false); }
  }

  // --- Flying in and out
  function bump() {
    const r = Math.min(BAY.half - 6, ship.r * 0.75);
    for (const [l, t, right, b] of walls) {
      const x = ship.x - home.x, y = ship.y - home.y, cx = clamp(x, l, right), cy = clamp(y, t, b);
      let nx = x - cx, ny = y - cy, d = Math.hypot(nx, ny), deep = r - d;
      if (deep <= 0) continue;
      if (!d) { const [least, u, v] = [[x - l, -1, 0], [right - x, 1, 0], [y - t, 0, -1], [b - y, 0, 1]].sort((p, q) => p[0] - q[0])[0]; nx = u; ny = v; deep = r + least; } else { nx /= d; ny /= d; }
      ship.x += nx * deep; ship.y += ny * deep;
      const into = ship.vx * nx + ship.vy * ny;
      if (into >= 0) continue;
      for (const [a, b] of [['vx', 'vy'], ['bx', 'by']]) { const v = Math.min(0, ship[a] * nx + ship[b] * ny) * 1.3; ship[a] -= nx * v; ship[b] -= ny * v; }
      crash()?.hit('base', -into, Infinity, ship.x - nx * r, ship.y - ny * r, nx, ny);
    }
  }
  const inBay = () => Math.abs(ship.x - home.x) < BAY.half - 4 && ship.y - home.y > BAY.top && ship.y - home.y < BAY.bottom - 6;
  function next(step) { dock.step = step; dock.t = 0; dock.from = { x: ship.x, y: ship.y, rot: ship.rot }; }
  function hold(x, y, rot) { Object.assign(ship, { x, y, rot, vx: 0, vy: 0, bx: 0, by: 0 }); }
  // What the base does with the ship, after it has moved by itself
  function guide(dt) {
    const px = home.x, py = home.y + PAD, { from } = dock;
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
  return {
    // Is the ship in its hands? Nothing hurts it then
    get busy() { return !!dock; },
    // Controls of the ship by now, null = the usual ones
    get input() {
      if (dock) return dock.step === 'out' ? AWAY : IDLE;
      return placing ? Object.create(input, { down: { value: action => action !== 'fire' && input.down(action) } }) : null;
    },
    // The button on the screen, does the same as the key
    ask() { asked = true; },
    // Everything needed for the core, once it stands a full storage. For the debug menu
    grant() { if (home) for (const m of rowsOf('materials')) data.store[m.id] = Math.max(100, data.store[m.id] ?? 0); else for (const c of price()) data[c.id] = Math.max(c.have, c.need); },
    // For a film: the hologram is put down as by a key, or the core stands there at once
    put,
    stand(x, y) { home = { x, y, done: true, blocks: [FIRST] }; },
    // Does it stand? Then a lost ship can come back to it
    get built() { return !!home?.done; },
    // Rows of the blocks it has, and { row, t } of the one being built
    get blocks() { return home?.done ? home.blocks.map(b => rowAt(b.part)).filter(Boolean) : []; },
    get job() { return job; },
    get at() { return home; },
    // Robots fit a new part on the docked ship, as in a pit stop. boxes: the part, in the world
    fitted(boxes, way) { crew.call(FITTERS, [[-1, -12], [1, -12], [-1, 26], [1, 26]].map(([s, v]) => [home.x + s * (BAY.half + 8), home.y + v]), { boxes, time: PIT, stay: 0.45, way }); sfx.play('pit-drop', { x: ship.x, y: ship.y }); },
    // The roof opens over a docked ship that is being worked on
    peek(yes) { peek = yes; },
    leave() { if (dock?.step !== 'in') return; peek = false; room = null; next('open'); onDock(false); sfx.play('undock', { x: ship.x, y: ship.y }); },
    // Plain data of the base, null = there is none. After reset() load() puts it back
    get state() { return home && { x: home.x, y: home.y, done: home.done, blocks: home.blocks, job: job && { block: job.block, t: job.t }, docked: !!dock && dock.step !== 'out' }; },
    load({ x, y, done, blocks, job: was }) {
      places.clear();
      const known = blocks.filter(b => spriteOf(b.part));   // a block that is gone from the Sprites view is left out
      home = { x, y, done, blocks: known };
      if (done) { draw(known); walls = wallsOf(known); }
      if (was && spriteOf(was.block.part)) work(was.block, rowAt(was.block.part), was.t); else if (!done) home = null;
    },
    // Takes a ship that somebody has brought into the bay, as if it had flown in (rescue.js)
    receive() { if (dock || !home?.done) return; dock = {}; next('land'); },
    // The ship stands in the dock at once. quiet = without onDock
    recall(quiet) { pilot.enter(home.x, home.y + PAD); dock = {}; next('in'); hold(home.x, home.y + PAD, DOWN); roof = 0; opening = peek = false; if (!quiet) onDock(true); },
    // What stands in it: { row, x, y, w, h: middle from the middle of the core and size }
    get modules() { return home?.done ? home.blocks.map(b => ({ row: rowAt(b.part), ...middle(b) })).filter(m => m.row) : []; },
    // Adding a room from the dock
    rooms: {
      spots: openings,
      at: around,
      show(place, row) { room = place && { ...place, row }; },   // the hologram, null = none
      put(row, { block }) { if (job || !canPay(costOf(row, data))) return false; room = null; begin(block, row); return true; }
    },
    reset() { home = dock = job = room = null; places.clear(); crew.clear(); walls = WALLS; peek = false; placing = asked = false; roof = 0; opening = false; loads = []; look.at = null; data.goal = null; prepare(); },
    // After the ship has moved. free = it can dock and build now
    update(dt, free) {
      const press = input.hit('build') || asked, ready = !home && paid(), stuck = home?.done && !dock && data.fuel <= 0;
      asked = false;
      if (!free || home || !ready) placing = false;
      if (!home && free) {
        if (placing) { aim(dt); if (input.hit('fire') || press && input.way === 'touch') put(); else if (press) placing = false; }
        else if (press) { if (ready) { placing = true; aim(0, true); sfx.play('upgrade-offer', { vol: 0.6 }); } else sfx.play('error'); }
      }
      if (stuck && free && press) onTow();
      if (home) {
        if (job) build(dt);
        carry(dt);
        field.keepOut(home.x, home.y, ROOM);
        for (const b of [...home.blocks.slice(1), ...(home.done && job ? [job.block] : [])]) { const m = middle(b); field.keepOut(home.x + m.x, home.y + m.y, Math.max(m.w, m.h) * 0.65); }
        if (dock) guide(dt);
        else if (pilot.move !== 'loop' && pilot.move !== 'light') {
          if (home.done && free && inBay()) { dock = {}; next('land'); }
          else bump();
        }
        const want = dock ? dock.step === 'in' ? peek : !(dock.step === 'turn' && dock.t > 0.7) : home.done && Math.hypot(ship.x - home.x, ship.y - home.y - BAY.bottom) < NEAR;
        if (want !== opening) { opening = want; sfx.play(want ? 'gate-open' : 'gate-close', { x: home.x, y: home.y }); }
        roof = clamp(roof + (opening ? dt : -dt) / film('undock').open);
      }
      crew.update(dt);
      ship.parked = !!dock;
      show(dt);
      data.goal = { cost: home ? [] : price(), ready, placing, blocked: ghost.blocked, tow: stuck ? { cargo: heldOf(data) } : null, home: home && !camera.sees(home.x, home.y, 20) ? { angle: Math.atan2(home.y - ship.y, home.x - ship.x), far: Math.hypot(home.x - ship.x, home.y - ship.y) } : null };
    },
    draw(g, alpha) {
      const { time } = stage;
      if (placing) {
        const color = ghost.blocked ? BLOCKED : GREEN, x = Math.round(ghost.x), y = Math.round(ghost.y), k = 0.5 + 0.1 * Math.sin(time * 5);
        g.layer('base', { z: -250 });
        g.sprite(name, x + size.x, y + size.y, { alpha: k, flash: 0.55, flashColor: color });
        for (const u of [-1, 1]) for (const v of [-1, 1]) { g.line(x + u * 62, y + v * 62, x + u * 48, y + v * 62, color); g.line(x + u * 62, y + v * 62, x + u * 62, y + v * 48, color); }
        const sweep = y - HALF + (time * 0.6 % 1) * HALF * 2;
        g.line(x - HALF, sweep, x + HALF, sweep, color, { alpha: 0.6, add: 1 });
      }
      if (!home) return;
      const { x, y } = home;
      if (camera.sees(x, y, Math.max(size.w, size.h))) {
        g.layer('base', { z: -250 });
        if (job) g.sprite(name + '-grows', x + job.at.x, y + job.at.y, { frame: Math.floor(job.t * (FRAMES - 1)) });
        if (home.done) {
          g.sprite(name, x + size.x, y + size.y);
          // Lights that lead the ship in, or out
          const out = dock && ['open', 'out'].includes(dock.step);
          if (roof > 0) for (let i = 0; i < 4; i++) { const on = Math.max(0, 1 - ((time * 1.6 + (out ? i : 3 - i) / 4) % 1) * 1.6) * roof, v = y + 22 + i * 9; for (const s of [-1, 1]) { g.rect(x + s * 25 - 1, v, 2, 3, LIGHT, { alpha: 0.25 + 0.75 * on }); g.glow(x + s * 25, v + 1, 7, GREEN, { alpha: 0.5 * on }); } }
          if (dock) g.glow(x, y + PAD, 38, LIGHT, { alpha: 0.45 });   // the pad shines, so that the ship is seen through the glass
          // The roof lies under the ship while it flies in and over it once it stands
          const covers = dock && dock.step !== 'land' && dock.step !== 'out' && !peek;
          g.layer(covers ? 'base-roof' : 'base', { z: 500 });
          if (roof < 1) for (const s of [-1, 1]) for (const [at, far] of [[7.5, 30], [22.5, 15]]) g.sprite(LEAF, x + s * (at + ease(roof) * far), y + (BAY.top + BAY.bottom) / 2, { flip: s < 0 });
          g.sprite(name + '-over', x + size.x, y + size.y);
          const blink = time % 1.6 < 0.16 ? 1 : 0.15;
          for (const s of [-1, 1]) g.glow(x + s * 42, y + 47, 9, opening ? LIGHT : GREEN, { alpha: opening ? 0.8 : blink });
          g.glow(x, y - 40, 20, GREEN, { alpha: 0.25 + 0.1 * Math.sin(time * 2) });
          if (decor) { g.layer(covers ? 'base-decor-over' : 'base-decor', { z: covers ? 505 : -240 }); decor.base(g, { x, y, modules: home.blocks.map(b => middle(b)), sprite: name, px: x + size.x, py: y + size.y, bay: [-BAY.half - size.x, BAY.top - size.y, BAY.half * 2, HALF - BAY.top], time }); }
        }
        if (room) {
          const color = canPay(costOf(room.row, data)) ? GREEN : BLOCKED, u = x + room.x, v = y + room.y, w = room.w / 2, h = room.h / 2;
          g.layer('base-room', { z: 510 });
          g.sprite(room.block.part, u, v, { alpha: 0.75 + 0.15 * Math.sin(time * 5), flash: 0.4, flashColor: color });
          for (const a of [-1, 1]) for (const b of [-1, 1]) { g.line(u + a * w, v + b * h, u + a * (w - 9), v + b * h, color); g.line(u + a * w, v + b * h, u + a * w, v + b * (h - 9), color); }
        }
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
