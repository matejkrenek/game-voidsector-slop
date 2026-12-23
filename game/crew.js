// Small robots of the base (robot.js, the same that tow a ship): they fly out, weld and bolt around whatever is being built or fitted (base.js, dock.js) and go home again.
// They work over boxes in the world, { x, y, w, h: middle and size }. Several boxes are shared among them
import { ROBOT, drawRobot } from './robot.js';

const LIGHT = '#7af0a4';
const FAST = 220, NEAR = 5, NOSE = 6;   // px/s, from how far a robot begins to work, from its middle to its tool
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Ways they work, each new job gets another one: around the edge of what is done, in a row that sweeps over it, from the corners inwards, everyone turning in a quarter of its own, or carrying plates from the door.
// A block of the base grows the same way: far(u, v) = when a place is done, 0 to 1. u, v = -1 to 1 from the middle, plate = its own chance 0 to 1
export const WAYS = {
  ring: { far: (u, v) => Math.min(1, Math.hypot(u, v) / 1.3) },
  row: { far: u => (u + 1) / 2 },
  corners: { far: (u, v) => 1 - Math.max(Math.abs(u), Math.abs(v)) },
  quarters: { far: (u, v) => Math.min(1, Math.hypot(Math.abs(u) - 0.5, Math.abs(v) - 0.5) / 0.71) },
  plates: { far: (u, v, plate) => plate }
};
let last = '';
export function anyWay() { const ids = Object.keys(WAYS).filter(id => id !== last); return last = ids[Math.floor(Math.random() * ids.length)]; }

export function createCrew(stage) {
  const { sfx, particles, camera } = stage;
  let crew = [], work = null;   // work: { boxes, way, time, left: seconds, stay: how long at one place, plates: [{ x, y, far }] in the world, done: 0 to 1 }. robot: { x, y, vx, vy, rot, size, i, door, at: { x, y, rot, tip }, hop: chance of its place, wait, tick, load: does it carry a plate }

  // Where a robot should be now
  function place(r) {
    const { boxes, way, done } = work, b = boxes[r.i % boxes.length], many = Math.ceil(crew.length / boxes.length), n = Math.floor(r.i / boxes.length), w = b.w / 2, h = b.h / 2, by = (u, v, a) => { const tip = { x: b.x + u * w, y: b.y + v * h }; return { x: tip.x - Math.cos(a) * NOSE, y: tip.y - Math.sin(a) * NOSE, rot: a, tip }; };
    if (way === 'row') return by(done * 2 - 1, ((n + 0.5) / many * 2 - 1) * 0.9 + (r.hop - 0.5) * 0.3, Math.PI);
    if (way === 'corners') { const u = n % 2 ? 1 : -1, v = n % 4 < 2 ? -1 : 1, k = 1 - done, side = r.hop < 0.5; return by(u * k * (side ? 1 : r.hop), v * k * (side ? r.hop * 2 : 1), side ? u > 0 ? Math.PI : 0 : v > 0 ? -Math.PI / 2 : Math.PI / 2); }
    if (way === 'quarters' && many > 2) { const u = n % 2 ? 0.5 : -0.5, v = n % 4 < 2 ? -0.5 : 0.5, a = r.spin * (n % 2 ? 1 : -1); return { x: b.x + u * w, y: b.y + v * h, rot: a, tip: { x: b.x + u * w + Math.cos(a) * done * w / 2, y: b.y + v * h + Math.sin(a) * done * h / 2 } }; }
    if (way === 'plates') {
      if (!r.load) return { x: r.door[0], y: r.door[1], rot: r.rot };
      const p = r.plate ??= work.plates?.filter(p => p.far >= done).sort((p, q) => p.far - q.far)[r.i] ?? { x: b.x + (r.hop * 2 - 1) * w, y: b.y + (Math.random() * 2 - 1) * h }, a = Math.atan2(b.y - p.y, b.x - p.x);
      return { x: p.x - Math.cos(a) * NOSE, y: p.y - Math.sin(a) * NOSE, rot: a, tip: p };
    }
    // Around the edge, everybody has a part of it
    const a = (n + 0.5 + (r.hop - 0.5) * 0.7) / many * Math.PI * 2 + b.x, c = Math.cos(a), s = Math.sin(a), k = Math.min(1 / Math.max(0.01, Math.abs(c)), 1 / Math.max(0.01, Math.abs(s)), 1.3) * Math.max(0.3, done);
    return by(c * k, s * k, a + Math.PI);
  }
  const hop = r => { r.hop = Math.random(); r.wait = work.stay * (0.7 + Math.random() * 0.6); r.there = false; r.plate = null; };
  return {
    prepare() { stage.gfx.prepare([ROBOT]); sfx.prepare(['pit-gun', 'pit-drop']); },
    // n robots, doors = [[x, y]] where they come from and go back to
    call(n, doors, { boxes, time, way = anyWay(), stay = 0.8, plates = null }) {
      work = { boxes, way, time, left: time, stay, plates, done: 0 };
      for (let i = crew.length; i < n; i++) { const door = doors[i % doors.length]; crew.push({ x: door[0], y: door[1], px: door[0], py: door[1], vx: 0, vy: 0, rot: Math.random() * 7, prot: 0, i, door, tick: 0, size: 0, spin: Math.random() * 7 }); }
      for (const r of crew) { r.load = true; hop(r); }
    },
    // How far the work is, without it by time
    set done(k) { if (work) work.done = clamp(k, 0, 1); },
    stop() { work = null; },
    clear() { crew = []; work = null; },
    update(dt) {
      if (work) { work.left -= dt; if (work.left <= 0) work = null; else if (!work.plates) work.done = Math.max(work.done, 1 - work.left / work.time); }
      for (const r of crew) {
        r.px = r.x; r.py = r.y; r.prot = r.rot; r.spin += dt * 4;
        if (work) r.at = place(r);
        const to = work ? r.at : { x: r.door[0], y: r.door[1] }, dx = to.x - r.x, dy = to.y - r.y, d = Math.hypot(dx, dy), v = Math.min(FAST, d * 9), k = 1 - Math.exp(-dt * 12);
        r.vx += (dx / (d || 1) * v - r.vx) * k; r.vy += (dy / (d || 1) * v - r.vy) * k;
        r.x += r.vx * dt; r.y += r.vy * dt;
        r.rot += turnTo(r.rot, d < 16 && work ? to.rot : Math.atan2(dy, dx)) * (1 - Math.exp(-dt * 14));
        r.size = clamp(r.size + (work || d > 14 ? dt : -dt) * 5, 0, 1);   // out of the door and back in
        r.gone = !work && d < 14 && !r.size; r.beam = null;
        if (!work || d > NEAR) continue;
        if (!to.tip) { r.load = true; hop(r); continue; }   // at the door for another plate
        r.beam = work.way === 'quarters' || work.way === 'row' ? to.tip : null;
        if (!r.there) { r.there = true; if (work.way === 'plates') r.wait = 0.25; sfx.play('pit-gun', { x: r.x, y: r.y, vol: 0.5, rate: 0.9 + Math.random() * 0.25 }); }
        if ((r.tick -= dt) <= 0) { r.tick = 0.07 + Math.random() * 0.06; particles.play('base-weld', to.tip.x, to.tip.y, { angle: r.rot + Math.PI }); }
        if ((r.wait -= dt) <= 0) { r.load = work.way !== 'plates'; hop(r); }
      }
      crew = crew.filter(r => !r.gone);
    },
    draw(g, alpha) {
      if (!crew.length) return;
      g.layer('crew', { z: 520 });
      for (const r of crew) {
        const x = r.px + (r.x - r.px) * alpha, y = r.py + (r.y - r.py) * alpha, rot = r.prot + turnTo(r.prot, r.rot) * alpha, burn = Math.min(1, Math.hypot(r.vx, r.vy) / 90), c = Math.cos(rot), s = Math.sin(rot);
        if (!camera.sees(x, y, 12)) continue;
        if (r.beam) g.line(x + c * 4, y + s * 4, r.beam.x, r.beam.y, LIGHT, { alpha: 0.8, add: 1 });
        if (work?.way === 'plates' && r.load) { g.rect(x + c * 6 - 3, y + s * 6 - 3, 6, 6, '#4f7a62'); g.rect(x + c * 6 - 2, y + s * 6 - 2, 4, 4, '#24382e'); }
        if (r.size <= 0.4) continue;
        // A thin rim, so that they are seen over the base, which has the same colour
        for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.sprite(ROBOT, x + u * 0.7, y + v * 0.7, { rot: rot + Math.PI / 2, flash: 1, flashColor: '#a9ffc4' });
        drawRobot(g, { x, y, rot, burn }, stage.time, r.i);
      }
    }
  };
}
