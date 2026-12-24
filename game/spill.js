// Cargo of a destroyed ship: it is not lost, it flies out of the explosion and floats there until the player comes back for it. Near the ship the pieces are drawn in, as many as the hold can take, the rest waits on.
// What was lost over the ground of a planet floats in space beside it, and nothing stays in the heat of a sun. Every destroyed ship leaves a heap of its own, all are saved with the game
// The HUD reads data.spill: null | { angle, far, n: pieces of cargo in it }, the nearest heap, drawn by ui/goal.js and ui/ways.js
import { rowOf } from 'engine';
import { heldOf } from '../ships/supplies.js';
import { wareOf, waresOf } from '../data/wares.js';

const PIECES = 5, SPREAD = [10, 46], SETTLES = 2.4;   // into how many pieces one kind of cargo falls at most, how far they fly (px), how fast they come to rest (1/s)
const NEAR = 130, PULL = 210, TAKE = 6;   // from how far they fly to the ship, how fast (px/s), how near they are taken (px)
const ROOM = 60, SEEN = 80, STEP = 45;   // free space among asteroids, how far outside of the picture it is drawn, how far apart places out of the heat are tried (px)
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), between = ([a, b]) => a + Math.random() * (b - a);

export function createSpill(stage, pilot, field) {
  const { data, camera, particles, sfx } = stage, ship = pilot.body;
  let heaps = [], fresh = false;   // heaps: { x, y, pieces: [{ id, n, x, y, to: [x, y] where it comes to rest, turn }] }, fresh: one was left since the last look
  // burst = the pieces are only now flying out of the ship
  function heap(x, y, hold, burst) {
    const pieces = [];
    for (const [id, n] of Object.entries(hold)) {
      if (!(n > 0) || !wareOf(id)) continue;
      const count = Math.min(PIECES, n);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2, d = between(SPREAD), to = [x + Math.cos(a) * d, y + Math.sin(a) * d];
        pieces.push({ id, n: Math.floor(n / count) + (i < n % count ? 1 : 0), x: burst ? x : to[0], y: burst ? y : to[1], to, turn: Math.random() * 6.3 });
      }
    }
    if (pieces.length) heaps.push({ x, y, pieces });
    return pieces.length > 0;
  }
  // The nearest place where the ship does not burn
  function cool(x, y) {
    for (let i = 0; i < 4000; i++) { const a = i * 2.4, d = STEP * Math.sqrt(i) * 2, u = x + Math.cos(a) * d, v = y + Math.sin(a) * d; if (!field.cosmos?.hot(u, v, ship.r)) return [u, v]; }
    return [x, y];
  }
  const holdOf = h => { const all = {}; for (const p of h.pieces) all[p.id] = (all[p.id] ?? 0) + p.n; return all; };
  return {
    // Everything in the hold flies out at a place in space
    leave({ x, y }) {
      const hold = Object.fromEntries(waresOf().map(w => [w.id, Math.round(data[w.id] ?? 0)]));
      if (heap(...cool(x, y), hold, true)) fresh = true;
      for (const id of Object.keys(hold)) data[id] = 0;
      data.cargo = 0;
    },
    // Was something left since the last time this was asked?
    get news() { const was = fresh; fresh = false; return was; },
    get state() { return heaps.map(h => [Math.round(h.x), Math.round(h.y), holdOf(h)]); },
    reset(was) { heaps = []; fresh = false; data.spill = null; for (const [x, y, hold] of was ?? []) heap(x, y, hold, false); },
    // After the ship has moved. free = it can take something now
    update(dt, free) {
      let room = data.max_cargo - heldOf(data);
      const settle = 1 - Math.exp(-SETTLES * dt);
      for (const h of heaps) {
        if (far(h, ship) > 1500) continue;
        field.keepOut(h.x, h.y, ROOM);
        for (const p of h.pieces) {
          const d = far(p, ship);
          if (!free || room <= 0 || d > NEAR + ship.r) { p.x += (p.to[0] - p.x) * settle; p.y += (p.to[1] - p.y) * settle; continue; }
          if (d > ship.r * 0.7 + TAKE) { const step = Math.min(d, (PULL + Math.hypot(ship.vx, ship.vy)) * dt); p.x += (ship.x - p.x) / d * step; p.y += (ship.y - p.y) / d * step; continue; }
          const n = Math.min(p.n, room), pickup = rowOf('materials', p.id)?.pickup;
          room -= n; p.n -= n; data[p.id] = (data[p.id] ?? 0) + n;
          if (pickup) sfx.play(pickup, { x: p.x, y: p.y });
          particles.say('+' + n, p.x, p.y - 8, { color: wareOf(p.id).color, font: 'tiny', rise: 18 });
        }
        h.pieces = h.pieces.filter(p => p.n > 0);
      }
      heaps = heaps.filter(h => h.pieces.length);
      const next = heaps.reduce((best, h) => !best || far(h, ship) < far(best, ship) ? h : best, null);
      data.spill = next ? { angle: Math.atan2(next.y - ship.y, next.x - ship.x), far: far(next, ship), n: next.pieces.reduce((n, p) => n + p.n, 0) } : null;
    },
    draw(g) {
      if (pilot.light.blind) return;
      const { time } = stage;
      g.layer('spill', { z: -295 });
      for (const h of heaps) {
        if (!camera.sees(h.x, h.y, SEEN)) continue;
        for (const p of h.pieces) {
          const x = p.x + Math.cos(time * 0.8 + p.turn) * 2, y = p.y + Math.sin(time * 1.1 + p.turn) * 2, sprite = field.piece(p.id, '');
          g.glow(x, y, 9, wareOf(p.id).color, { alpha: 0.4 + 0.2 * Math.sin(time * 2.4 + p.turn) });
          if (sprite) g.sprite(sprite, x, y, { t: time + p.turn });
        }
      }
    }
  };
}
