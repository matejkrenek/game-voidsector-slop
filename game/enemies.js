// Enemies: numbers (KINDS) and behavior (AI). A new kind is one row, its picture is in art/sprites.js under the same id
// cost = price for the wave budget, from = first sector, xp = experience, drop = [material, chance]
import { TAU, turnTo } from './rules.js';

export const FACTIONS = { vanguard: { name: 'Vanguard', color: '#ff5252' }, verdant: { name: 'Verdant', color: '#8fe04a' }, axiom: { name: 'Axiom', color: '#6d7dff' } };
export const KINDS = {
  drone: { name: 'Drone', hp: 13, r: 8, speed: 92, touch: 8, cost: 1, from: 1, xp: 1, mass: 1 },
  gunner: { name: 'Gunner', hp: 30, r: 10, speed: 78, touch: 8, cost: 2.4, from: 1, xp: 2, mass: 1.5, bolt: 8 },
  lancer: { name: 'Lancer', hp: 42, r: 10, speed: 88, touch: 18, cost: 3, from: 2, xp: 3, mass: 2 },
  magpie: { name: 'Magpie', hp: 36, r: 9, speed: 128, touch: 4, cost: 2, from: 2, xp: 3, mass: 1 },
  sower: { name: 'Sower', hp: 55, r: 11, speed: 70, touch: 10, cost: 3.4, from: 3, xp: 3, mass: 2, bolt: 14 },
  sniper: { name: 'Sniper', hp: 34, r: 10, speed: 66, touch: 6, cost: 3.6, from: 3, xp: 4, mass: 1.5, bolt: 20 },
  cluster: { name: 'Cluster', hp: 70, r: 14, speed: 56, touch: 14, cost: 4, from: 4, xp: 2, mass: 3 },
  mender: { name: 'Mender', hp: 60, r: 11, speed: 74, touch: 6, cost: 4, from: 5, xp: 5, mass: 2 },
  carrier: { name: 'Carrier', hp: 230, r: 20, speed: 34, touch: 22, cost: 10, from: 5, xp: 12, mass: 8 },
  nest: { name: 'Nest', hp: 300, r: 24, speed: 0, touch: 14, cost: 0, from: 99, xp: 14, mass: 99, bolt: 9 }
};
const aim = (f, to) => Math.atan2(to.y - f.y, to.x - f.x), far = (f, to) => Math.hypot(to.x - f.x, to.y - f.y);
export function steer(f, a, speed, dt, grip = 4) {
  const k = Math.min(1, dt * grip);
  f.vx += (Math.cos(a) * speed - f.vx) * k;
  f.vy += (Math.sin(a) * speed - f.vy) * k;
}
// Keeps a distance and circles the target
function circle(f, to, want, dt) {
  const a = aim(f, to), d = far(f, to), off = Math.max(-1, Math.min(1, (want - d) / 50));
  steer(f, a + f.side * (Math.PI / 2 + off * Math.PI / 2 * 0.95), f.speed, dt, 3);
  f.a = turnTo(f.a, a, dt * 6);
  return d;
}
export const shoot = (run, f, a, speed, more) => run.bolts.push({ x: f.x + Math.cos(a) * f.r, y: f.y + Math.sin(a) * f.r, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, a, life: 3.2, r: 4, dmg: f.bolt, team: f.team, color: f.color, ...more });
const pew = (run, f, id = 'enemy-shot') => run.emit('sound', { id, x: f.x, y: f.y, vol: 0.7 });

// f.to is the target (the ship, the station or a ship of another faction), f.t the time in the current state
export const AI = {
  drone(f, run, dt) {
    f.a = turnTo(f.a, aim(f, f.to) + Math.sin(run.t * 3 + f.seed * 9) * 0.5, dt * 4);
    steer(f, f.a, f.speed, dt);
  },
  gunner(f, run, dt) {
    const d = circle(f, f.to, 130, dt);
    if (d < 260 && (f.wait -= dt) <= 0) {
      if (f.burst-- > 0) { shoot(run, f, f.a + run.rnd.in(-0.07, 0.07), 175); pew(run, f); f.wait = 0.16; } else { f.burst = 3; f.wait = run.rnd.in(1.6, 2.4); }
    }
  },
  lancer(f, run, dt) {
    f.t += dt;
    if (f.state === 'aim') {
      steer(f, f.a, 0, dt, 6);
      if (f.t < 0.45) f.a = turnTo(f.a, aim(f, f.to), dt * 5);
      f.warn = { len: 210, k: f.t / 0.75 };
      if (f.t > 0.75) { f.state = 'dash'; f.t = 0; f.warn = null; f.vx = Math.cos(f.a) * 430; f.vy = Math.sin(f.a) * 430; run.emit('sound', { id: 'dash', x: f.x, y: f.y }); }
    } else if (f.state === 'dash') { if (f.t > 0.48) { f.state = ''; f.t = 0; } } else {
      f.a = turnTo(f.a, aim(f, f.to), dt * 5);
      steer(f, f.a, f.speed, dt);
      if (f.t > 1.2 && far(f, f.to) < 170) { f.state = 'aim'; f.t = 0; }
    }
  },
  // Steals what lies around and runs away with it
  magpie(f, run, dt) {
    f.t += dt;
    let goal = null;
    if ((f.loot ?? 0) < 6) goal = run.gemNear(f, 320);
    if (goal) {
      f.a = turnTo(f.a, aim(f, goal), dt * 7);
      if (far(f, goal) < 14) { goal.dead = true; f.stolen = [...(f.stolen ?? []), { kind: goal.kind, n: goal.n }]; f.loot = (f.loot ?? 0) + 1; }
    } else {
      const flee = f.loot || far(f, run.ship) < 120;
      f.a = turnTo(f.a, flee ? aim(run.ship, f) + Math.sin(f.t * 4) * 0.7 : aim(f, run.ship), dt * 5);
      if (f.loot && Math.hypot(f.x, f.y) > run.R + 120) f.gone = true;
    }
    steer(f, f.a, f.speed * (f.loot ? 0.85 : 1), dt);
  },
  sower(f, run, dt) {
    circle(f, f.to, 110, dt);
    f.a = turnTo(f.a, Math.atan2(f.vy, f.vx), dt * 4);
    if (far(f, f.to) < 260 && (f.wait -= dt) <= 0) { run.bolts.push({ kind: 'mine', x: f.x, y: f.y, vx: 0, vy: 0, a: 0, life: 7, arm: 0.6, r: 9, dmg: f.bolt, blast: 38, team: f.team, color: f.color }); f.wait = 1.7; }
  },
  sniper(f, run, dt) {
    if (f.state === 'aim') {
      f.t += dt;
      steer(f, f.a, 0, dt, 4);
      if (f.t < 0.85) f.a = turnTo(f.a, aim(f, f.to), dt * 3);
      f.warn = { len: 460, k: f.t / 1.15 };
      if (f.t > 1.15) { shoot(run, f, f.a, 560, { life: 1, long: true }); run.emit('sound', { id: 'rail', x: f.x, y: f.y, vol: 0.6 }); f.state = ''; f.warn = null; f.wait = run.rnd.in(2, 3); }
    } else { const d = circle(f, f.to, 230, dt); if ((f.wait -= dt) <= 0 && d < 320) { f.state = 'aim'; f.t = 0; } }
  },
  cluster(f, run, dt) { f.a += dt; steer(f, aim(f, f.to), f.speed, dt, 2); },
  // Heals and shields the others, the first one to shoot down
  mender(f, run, dt) {
    f.t -= dt;
    if (f.t <= 0) { f.t = 0.5; f.friend = run.foes.filter(o => o !== f && o.team === f.team && o.kind !== 'mender' && far(f, o) < 200).sort((a, b) => a.hp / a.max - b.hp / b.max)[0] ?? null; }
    const o = f.friend;
    if (o && !o.dead) { circle(f, o, 45, dt); o.hp = Math.min(o.max, o.hp + dt * o.max * 0.12); o.guard = 0.2; f.link = o; } else { f.link = null; circle(f, f.to, 200, dt); }
  },
  carrier(f, run, dt) {
    circle(f, f.to, 200, dt);
    f.a = turnTo(f.a, Math.atan2(f.vy, f.vx), dt);
    if (far(f, f.to) < 420 && (f.wait -= dt) <= 0) { for (let i = 0; i < 3; i++) run.spawn('drone', f.x + run.rnd.in(-16, 16), f.y + run.rnd.in(-16, 16), { team: f.team, poor: true }); f.wait = 5; pew(run, f, 'hatch'); }
  },
  nest(f, run, dt) {
    f.a += dt * 0.4;
    if (far(f, f.to) < 280 && (f.wait -= dt) <= 0) { for (let i = 0; i < 10; i++) shoot(run, f, f.a + i / 10 * TAU, 105, { life: 3 }); pew(run, f); f.wait = 2.3; if (run.rnd() < 0.5) run.spawn('drone', f.x, f.y, { team: f.team, poor: true }); }
  }
};
// Rare stronger versions of common enemies
export const ELITES = { swift: { name: 'Swift', speed: 1.5, hp: 2 }, giant: { name: 'Giant', size: 1.5, hp: 4, touch: 1.4 }, volatile: { name: 'Volatile', hp: 2.4, blast: 60 } };
