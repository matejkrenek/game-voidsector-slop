// The player's base, the first goal of the game: its core is paid with materials, shown as a hologram in front of the ship, put down and built. Then the ship can fly in and dock.
// The base is a plan of a building (engine/2d/building.js) with the block Home core (art/blocks.js), so that more blocks can be joined to it later. Its price is in the Database, table Building blocks.
// Docking: the ship flies into the bay from below, the base takes it over, turns it to the way out and closes the roof. Up lets it out again.
// The HUD reads data.goal: { cost: [{ id, have, need }], ready, placing, blocked, building, docked, home: null | { angle, far } }
import { composeBuilding, makeSprite, random, rowOf, rowsOf, spriteOf } from 'engine';

const CORE = 'block-home', LEAF = 'home-roof';
const BAY = { half: 30, top: -26, bottom: 46 }, PAD = 8, HALF = 56;   // of the block, in pixels from its middle. PAD = where the ship stands
const WALLS = [[-51, -53, 51, -27], [-53, -40, -31, 50], [31, -40, 53, 50]];   // what the ship bumps into: left, top, right, bottom
const AHEAD = 125, ROOM = 74, NEAR = 150;   // how far in front of the ship the hologram is, how much free space it needs, from how far the roof opens
const BUILD = 6, CARRY = 0.45, FRAMES = 40;   // seconds of building, the part of it in which materials fly over, pictures of a growing base
const OPEN = 0.7, LAND = 1.1, TURN = 1.3, OUT = 95;   // seconds: the roof, landing, turning; speed on the way out
const UP = -Math.PI / 2, DOWN = Math.PI / 2;
const GREEN = '#3fdc78', LIGHT = '#7af0a4', BLOCKED = '#ff4d40';
const PLAN = { id: 'home', name: 'Home', blocks: [{ part: CORE, x: -3, y: -3, turn: 0 }] };
const ease = t => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), near = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const IDLE = { fingers: [], move: { x: 0, y: 0 }, aim: null, way: 'mouse', down: action => action === 'down', hit: () => false };
const AWAY = { ...IDLE, down: action => action === 'up' };

// onDock(yes) = the roof has closed over the ship, or it is leaving
export function createBase(stage, pilot, field, { onDock }) {
  const { data, fx, sfx, particles, camera, input } = stage, ship = pilot.body;
  let home = null, placing = false, ghost = { x: 0, y: 0, blocked: true }, dock = null, roof = 0, opening = false, loads = [], size = { w: 0, h: 0, x: 0, y: 0 }, tick = 0, asked = false, look = { x: 0, y: 0, k: 0 };
  // home: { x, y, t: 0 to 1 how much of it is built }. dock: { step: 'land' | 'turn' | 'in' | 'open' | 'out', t, from }

  // --- Pictures, made again in every new game, because the block may have been changed in the Sprites view
  function prepare() {
    const all = composeBuilding(PLAN), { canvas } = all, { width: w, height: h } = canvas, pad = [all.x + 8, all.y + 8 + PAD];
    size = { w, h, x: w / 2 - all.x - 8, y: h / 2 - all.y - 8 };
    makeSprite({ id: 'home', name: 'Base', hidden: true, w, h, draw: g => g.drawImage(canvas, 0, 0) });
    // Everything but the bay, for what is under the roof
    makeSprite({ id: 'home-over', name: 'Base, over the ship', hidden: true, w, h, draw(g) { g.drawImage(canvas, 0, 0); g.clearRect(all.x + 8 - BAY.half, all.y + 8 + BAY.top, BAY.half * 2, HALF - BAY.top); } });
    // Growing: first the frame, then the plating, both from the bay outwards. What has just been added shines
    const from = canvas.getContext('2d').getImageData(0, 0, w, h).data, when = new Float32Array(w * h), rnd = random('home'), far = Math.hypot(w, h) / 2;
    const full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && from[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const frame = (x + y) % 14 === 0 || (x - y + 280) % 14 === 0 || !full(x - 1, y) || !full(x + 1, y) || !full(x, y - 1) || !full(x, y + 1), d = Math.min(1, Math.hypot(x - pad[0], y - pad[1]) / far);
      when[y * w + x] = frame ? 0.02 + d * 0.4 + rnd() * 0.05 : 0.3 + d * 0.5 + rnd() * 0.14;
    }
    makeSprite({ id: 'home-grows', name: 'Base being built', hidden: true, w, h, frames: FRAMES, draw(g, _w, _h, f) {
      const img = g.createImageData(w, h), t = f / (FRAMES - 1);
      for (let i = 0; i < when.length; i++) if (from[i * 4 + 3] && when[i] <= t) { const hot = Math.max(0, 1 - (t - when[i]) * 14); for (let c = 0; c < 3; c++) img.data[i * 4 + c] = from[i * 4 + c] + ([190, 255, 210][c] - from[i * 4 + c]) * hot; img.data[i * 4 + 3] = 255; }
      g.putImageData(img, 0, 0);
    } });
    stage.gfx.prepare(['home', 'home-over', 'home-grows', LEAF]);
    sfx.prepare(['gate-open', 'gate-close', 'base-place', 'base-weld', 'base-done', 'turntable', 'dock', 'undock', 'error']);
  }
  const price = () => { const row = rowsOf('blocks').find(r => r.part === CORE) ?? {}; return rowsOf('materials').map(m => ({ id: m.id, have: Math.floor(data[m.id] ?? 0), need: Math.round(row['cost_' + m.id] ?? 0) })).filter(c => c.need > 0); };
  const paid = () => price().every(c => c.have >= c.need);

  // --- Putting it down
  function aim(dt, now) {
    const x = ship.x + Math.cos(ship.rot) * AHEAD, y = ship.y + Math.sin(ship.rot) * AHEAD, k = now ? 1 : 1 - Math.exp(-dt * 9);
    ghost.x += (x - ghost.x) * k; ghost.y += (y - ghost.y) * k;
    ghost.blocked = field.crowded(ghost.x, ghost.y, ROOM);
  }
  function put() {
    if (ghost.blocked || !paid()) { sfx.play('error'); return; }
    home = { x: Math.round(ghost.x), y: Math.round(ghost.y), t: 0 };
    placing = false; tick = 0;
    for (const { id, need } of price()) {
      data[id] -= need;
      for (let i = 0, n = Math.min(12, Math.ceil(need / 3)); i < n; i++) loads.push({ sprite: field.piece(id, i % 2 ? '-small' : ''), color: rowOf('materials', id).color, wait: Math.random() * BUILD * CARRY * 0.7, t: 0, x: ship.x, y: ship.y, to: [(Math.random() - 0.5) * 80, (Math.random() - 0.5) * 80], bend: (Math.random() - 0.5) * 60 });
    }
    sfx.play('base-place', { x: home.x, y: home.y });
  }
  function build(dt) {
    const before = home.t;
    home.t = Math.min(1, home.t + dt / BUILD);
    if ((tick -= dt) <= 0) {   // welding at the edge of what is done
      tick = 0.07;
      const a = Math.random() * Math.PI * 2, d = (home.t < 0.5 ? home.t * 2 : home.t) * 70, x = home.x + clamp(Math.cos(a) * d, -50, 50), y = home.y + clamp(PAD + Math.sin(a) * d, -50, 48);
      particles.play('base-weld', x, y, { angle: a });
      if (Math.random() < 0.3) sfx.play('base-weld', { x, y, vol: 0.5, rate: 0.85 + Math.random() * 0.3 });
    }
    if (before < 1 && home.t >= 1) { fx.play('base-done', home.x, home.y); camera.shake(0.35); }
  }
  function carry(dt) {
    for (const l of loads) {
      if ((l.wait -= dt) > 0) { l.x = ship.x; l.y = ship.y; continue; }
      l.t += dt / 0.9;
      if (l.t >= 1) particles.play('base-weld', home.x + l.to[0], home.y + l.to[1]);
    }
    loads = loads.filter(l => l.t < 1);
  }

  // While the base is being put down and built, the camera looks between it and the ship, if the ship is not far
  function show(dt) {
    const at = placing ? ghost : home?.t < 1 && Math.hypot(home.x - ship.x, home.y - ship.y) < 220 ? home : null;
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
    for (const [l, t, right, b] of WALLS) {
      const x = ship.x - home.x, y = ship.y - home.y, cx = clamp(x, l, right), cy = clamp(y, t, b);
      let nx = x - cx, ny = y - cy, d = Math.hypot(nx, ny), deep = r - d;
      if (deep <= 0) continue;
      if (!d) { const [least, u, v] = [[x - l, -1, 0], [right - x, 1, 0], [y - t, 0, -1], [b - y, 0, 1]].sort((p, q) => p[0] - q[0])[0]; nx = u; ny = v; deep = r + least; } else { nx /= d; ny /= d; }
      ship.x += nx * deep; ship.y += ny * deep;
      const into = ship.vx * nx + ship.vy * ny;
      if (into >= 0) continue;
      for (const [a, b] of [['vx', 'vy'], ['bx', 'by']]) { const v = Math.min(0, ship[a] * nx + ship[b] * ny) * 1.3; ship[a] -= nx * v; ship[b] -= ny * v; }
      if (into < -40) { sfx.play('collision', { x: ship.x, y: ship.y, vol: Math.min(0.7, -into / 350) }); camera.shake(Math.min(0.35, -into / 700)); }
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
      const k = ease(clamp(dock.t / LAND));
      hold(from.x + (px - from.x) * k, from.y + (py - from.y) * k, from.rot + near(from.rot, UP) * k);
      if (dock.t >= LAND) { next('turn'); sfx.play('dock', { x: px, y: py }); sfx.play('turntable', { x: px, y: py, vol: 0.7 }); }
    } else if (dock.step === 'turn') {
      hold(px, py, UP + Math.PI * ease(clamp((dock.t - 0.3) / TURN)));
      if (dock.t >= TURN + 0.3) { next('in'); onDock(true); }
    } else if (dock.step === 'in') {
      hold(px, py, DOWN);
      // Whoever still holds the key from flying in has to press it again. Without a key it is a finger
      const finger = input.fingers.some(f => f.stick === 'move');
      if (!finger) dock.calm = true;
      if (input.hit('up') || input.hit('move') || finger && dock.calm) { next('open'); onDock(false); sfx.play('undock', { x: px, y: py }); }
    } else if (dock.step === 'open') {
      hold(px, py, DOWN);
      if (dock.t >= OPEN) next('out');
    } else {   // it is pushed out, so that it gets away without fuel too
      ship.x = px; ship.vx = ship.bx = 0; ship.rot = DOWN;
      ship.by = Math.max(ship.by, Math.min(OUT, dock.t * OUT * 1.6));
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
    // Everything needed for the core, for the debug menu
    grant() { for (const c of price()) data[c.id] = Math.max(c.have, c.need); },
    reset() { home = dock = null; placing = asked = false; roof = 0; opening = false; loads = []; look.at = null; data.goal = null; prepare(); },
    // After the ship has moved. free = it can dock and build now
    update(dt, free) {
      const press = input.hit('build') || asked, ready = !home && paid();
      asked = false;
      if (!free || home || !ready) placing = false;
      if (!home && free) {
        if (placing) { aim(dt); if (input.hit('fire') || press && input.way === 'touch') put(); else if (press) placing = false; }
        else if (press) { if (ready) { placing = true; aim(0, true); sfx.play('upgrade-offer', { vol: 0.6 }); } else sfx.play('error'); }
      }
      if (home) {
        if (home.t < 1) build(dt);
        carry(dt);
        field.keepOut(home.x, home.y, ROOM);
        if (dock) guide(dt);
        else if (pilot.move !== 'loop') {
          if (home.t >= 1 && free && inBay()) { dock = {}; next('land'); }
          else bump();
        }
        const want = dock ? dock.step !== 'in' && !(dock.step === 'turn' && dock.t > 0.7) : home.t >= 1 && Math.hypot(ship.x - home.x, ship.y - home.y - BAY.bottom) < NEAR;
        if (want !== opening) { opening = want; sfx.play(want ? 'gate-open' : 'gate-close', { x: home.x, y: home.y }); }
        roof = clamp(roof + (opening ? dt : -dt) / OPEN);
      }
      show(dt);
      data.goal = { cost: home ? [] : price(), ready, placing, blocked: ghost.blocked, building: !!home && home.t < 1, docked: dock?.step === 'in', home: home && !camera.sees(home.x, home.y, 20) ? { angle: Math.atan2(home.y - ship.y, home.x - ship.x), far: Math.hypot(home.x - ship.x, home.y - ship.y) } : null };
    },
    draw(g, alpha) {
      const { time } = stage;
      if (placing) {
        const color = ghost.blocked ? BLOCKED : GREEN, x = Math.round(ghost.x), y = Math.round(ghost.y), k = 0.5 + 0.1 * Math.sin(time * 5);
        g.layer('base', { z: -250 });
        g.sprite('home', x + size.x, y + size.y, { alpha: k, flash: 0.55, flashColor: color });
        for (const u of [-1, 1]) for (const v of [-1, 1]) { g.line(x + u * 62, y + v * 62, x + u * 48, y + v * 62, color); g.line(x + u * 62, y + v * 62, x + u * 62, y + v * 48, color); }
        const sweep = y - HALF + (time * 0.6 % 1) * HALF * 2;
        g.line(x - HALF, sweep, x + HALF, sweep, color, { alpha: 0.6, add: 1 });
      }
      if (!home) return;
      const { x, y } = home;
      if (camera.sees(x, y, Math.max(size.w, size.h))) {
        g.layer('base', { z: -250 });
        if (home.t < 1) g.sprite('home-grows', x + size.x, y + size.y, { frame: Math.floor(home.t * (FRAMES - 1)) });
        else {
          g.sprite('home', x + size.x, y + size.y);
          // Lights that lead the ship in, or out
          const out = dock && ['open', 'out'].includes(dock.step);
          if (roof > 0) for (let i = 0; i < 4; i++) { const on = Math.max(0, 1 - ((time * 1.6 + (out ? i : 3 - i) / 4) % 1) * 1.6) * roof, v = y + 22 + i * 9; for (const s of [-1, 1]) { g.rect(x + s * 25 - 1, v, 2, 3, LIGHT, { alpha: 0.25 + 0.75 * on }); g.glow(x + s * 25, v + 1, 7, GREEN, { alpha: 0.5 * on }); } }
          if (dock) g.glow(x, y + PAD, 38, LIGHT, { alpha: 0.45 });   // the pad shines, so that the ship is seen through the glass
          // The roof lies under the ship while it flies in and over it once it stands
          const covers = dock && dock.step !== 'land' && dock.step !== 'out';
          g.layer(covers ? 'base-roof' : 'base', { z: 500 });
          if (roof < 1) for (const s of [-1, 1]) for (const [at, far] of [[7.5, 30], [22.5, 15]]) g.sprite(LEAF, x + s * (at + ease(roof) * far), y + (BAY.top + BAY.bottom) / 2, { flip: s < 0 });
          g.sprite('home-over', x + size.x, y + size.y);
          const blink = time % 1.6 < 0.16 ? 1 : 0.15;
          for (const s of [-1, 1]) g.glow(x + s * 42, y + 47, 9, opening ? LIGHT : GREEN, { alpha: opening ? 0.8 : blink });
          g.glow(x, y - 40, 20, GREEN, { alpha: 0.25 + 0.1 * Math.sin(time * 2) });
        }
      }
      g.layer('base-loads', { z: -190 });
      for (const l of loads) if (l.wait <= 0 && l.sprite) {
        const k = ease(l.t), dx = x + l.to[0] - l.x, dy = y + l.to[1] - l.y, d = Math.hypot(dx, dy) || 1, b = Math.sin(k * Math.PI) * l.bend, u = l.x + dx * k - dy / d * b, v = l.y + dy * k + dx / d * b;
        g.glow(u, v, 8, l.color, { alpha: 0.5 }); g.sprite(l.sprite, u, v, { t: time });
      }
    }
  };
}
