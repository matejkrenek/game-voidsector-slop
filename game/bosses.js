// Bosses. moves take turns, move(f, run, t, dt) runs for `len` seconds; under half health a boss is faster and adds the moves marked `late`
import { TAU, turnTo } from './rules.js';
import { shoot, steer } from './enemies.js';

const aim = (f, to) => Math.atan2(to.y - f.y, to.x - f.x);
const every = (f, dt, wait) => { f.tick = (f.tick ?? 0) - dt; if (f.tick > 0) return false; f.tick = wait; return true; };
const drift = (f, run, dt, want = 170) => { const a = aim(f, run.ship), d = Math.hypot(run.ship.x - f.x, run.ship.y - f.y); steer(f, d > want ? a : a + 2, f.speed, dt, 1.5); f.a = turnTo(f.a, a, dt * 1.4); };
const noise = (run, f, id, vol = 1) => run.emit('sound', { id, x: f.x, y: f.y, vol });

export const BOSSES = {
  maw: {
    name: 'Iron Maw', hp: 2300, r: 44, speed: 60, touch: 26, bolt: 10, xp: 40, team: 'vanguard',
    moves: [
      { len: 5, run(f, run, t, dt) { drift(f, run, dt); f.spin = (f.spin ?? 0) + dt * 1.7; if (every(f, dt, 0.13)) { for (const s of [0, Math.PI]) shoot(run, f, f.spin + s, 130, { life: 4 }); if (t % 0.5 < 0.14) noise(run, f, 'enemy-shot', 0.6); } } },
      { len: 2.8, run(f, run, t, dt) {   // bites through everything in a line
        if (t < 1) { steer(f, f.a, 0, dt); f.a = turnTo(f.a, aim(f, run.ship), dt * 3); f.warn = { len: 520, k: t, wide: 40 }; f.went = false; }
        else if (!f.went) { f.went = true; f.warn = null; f.vx = Math.cos(f.a) * 470; f.vy = Math.sin(f.a) * 470; noise(run, f, 'boss-roar'); } else if (t > 2) steer(f, f.a, 0, dt, 3);
      } },
      { len: 3, run(f, run, t, dt) { drift(f, run, dt, 230); if (every(f, dt, 0.7)) { for (let i = -3; i <= 3; i++) shoot(run, f, f.a + i * 0.16, 165); noise(run, f, 'scatter', 0.8); } } },
      { len: 3, run(f, run, t, dt) { drift(f, run, dt, 260); if (every(f, dt, 0.75)) { run.spawn('drone', f.x, f.y, { team: f.team, poor: true }); run.spawn('drone', f.x, f.y, { team: f.team, poor: true }); noise(run, f, 'hatch'); } } },
      { len: 4, late: true, run(f, run, t, dt) { drift(f, run, dt, 200); if (every(f, dt, 0.45)) run.zone(run.ship.x + run.ship.vx * 0.5 + run.rnd.in(-60, 60), run.ship.y + run.ship.vy * 0.5 + run.rnd.in(-60, 60), 42, 0.9, 20, '#ff5252'); } }
    ]
  },
  heart: {
    name: 'Void Heart', hp: 6200, r: 50, speed: 40, touch: 30, bolt: 11, xp: 80, team: 'void',
    moves: [
      { len: 4.5, run(f, run, t, dt) { drift(f, run, dt, 200); if (every(f, dt, 0.85)) { f.spin = (f.spin ?? 0) + 0.13; for (let i = 0; i < 24; i++) if (i % 8 > 1) shoot(run, f, f.spin + i / 24 * TAU, 120, { life: 4 }); noise(run, f, 'enemy-shot'); } } },
      { len: 6, run(f, run, t, dt) {   // rotating beams, move with them
        steer(f, f.a, 0, dt);
        if (t < dt * 1.5) { const a = aim(f, run.ship) + 0.8; for (let i = 0; i < 3; i++) run.beams.push({ owner: f, a: a + i / 3 * TAU, spin: 0.42, len: 420, w: 9, warn: 1.1, life: 5.4, dmg: 16, color: '#d08cff' }); noise(run, f, 'charge'); }
      } },
      { len: 4, run(f, run, t, dt) {   // pulls everything in and then bursts
        steer(f, f.a, 0, dt);
        const s = run.ship, a = aim(s, f), d = Math.hypot(f.x - s.x, f.y - s.y);
        if (t < 3 && d < 420) { s.vx += Math.cos(a) * 330 * dt; s.vy += Math.sin(a) * 330 * dt; f.pull = t / 3; }
        if (t >= 3 && f.pull) { f.pull = 0; run.zone(f.x, f.y, 130, 0.35, 34, '#d08cff'); for (let i = 0; i < 30; i++) shoot(run, f, i / 30 * TAU, 150, { life: 4 }); noise(run, f, 'boss-roar'); }
      } },
      { len: 3.5, run(f, run, t, dt) { drift(f, run, dt, 220); if (every(f, dt, 1.1)) { const kind = run.rnd.of(['gunner', 'lancer', 'drone', 'cluster']); for (let i = 0; i < 2; i++) run.spawn(kind, f.x + run.rnd.in(-70, 70), f.y + run.rnd.in(-70, 70), { team: 'void', poor: true }); noise(run, f, 'hatch'); } } },
      { len: 5, late: true, run(f, run, t, dt) { drift(f, run, dt, 180); f.spin = (f.spin ?? 0) - dt * 2.3; if (every(f, dt, 0.11)) for (let i = 0; i < 3; i++) shoot(run, f, f.spin + i / 3 * TAU, 140, { life: 4 }); if (Math.floor(t) !== Math.floor(t - dt)) run.zone(run.ship.x, run.ship.y, 46, 0.8, 22, '#d08cff'); } }
    ]
  }
};
export function bossAI(f, run, dt) {
  const late = f.hp < f.max / 2, list = f.moves.filter(m => late || !m.late), move = list[f.move % list.length];
  if (f.rest > 0) { f.rest -= dt; drift(f, run, dt); return; }
  move.run(f, run, f.t, dt);
  f.t += dt;
  if (f.t >= move.len) { f.t = 0; f.tick = 0; f.warn = null; f.move++; f.rest = late ? 0.45 : 1; }
}
