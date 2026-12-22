// Weapons that fire by themselves and ship abilities. fire(run, level) returns the time until the next shot
import { TAU } from './rules.js';
import { FUSED } from './modules.js';

const missile = (run, a, dmg) => run.shots.push({ kind: 'missile', x: run.ship.x, y: run.ship.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, a, life: 2.6, size: 4, dmg, blast: 26 * run.stat.blast, pierce: 0, color: '#ffb35c', hits: [] });
export const WEAPONS = {
  missiles(run, n) {
    const fused = n >= FUSED;
    if (!run.nearest(run.ship, 330)) return 0.3;
    for (let i = 0; i < (fused ? 3 : 1 + Math.ceil(n / 2)); i++) missile(run, run.ship.a + Math.PI + run.rnd.in(-0.9, 0.9), 13 + n * 4);
    run.emit('sound', { id: 'missile', x: run.ship.x, y: run.ship.y });
    return fused ? 0.55 : 2.5 - n * 0.12;
  },
  drones(run, n) {
    let shot = false;
    for (const d of run.wing) {
      const bolt = n >= FUSED && run.bolts.find(b => Math.hypot(b.x - d.x, b.y - d.y) < 90);
      if (bolt) { bolt.life = 0; run.emit('zap', { points: [[d.x, d.y], [bolt.x, bolt.y]], color: '#a8ff7a' }); continue; }
      const to = run.nearest(d, 190);
      if (!to) continue;
      const a = Math.atan2(to.y - d.y, to.x - d.x);
      run.shots.push({ kind: 'bullet', x: d.x, y: d.y, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, a, life: 0.6, size: 2, dmg: 5 + n * 1.6, pierce: 0, color: '#a8ff7a', hits: [] });
      shot = true;
    }
    if (shot) run.emit('sound', { id: 'needle', x: run.ship.x, y: run.ship.y, vol: 0.5 });
    return n >= FUSED ? 0.38 : 0.75;
  },
  arc(run, n) {
    const fused = n >= FUSED, points = [[run.ship.x, run.ship.y]], hit = [];
    let from = run.ship;
    for (let i = 0; i < (fused ? 14 : 2 + n); i++) {
      const to = run.nearest(from, i ? 110 : 170, hit);
      if (!to) break;
      hit.push(to);
      points.push([to.x, to.y]);
      from = { x: to.x, y: to.y };
      run.hurt(to, 9 + n * 3.5);
      if (fused) run.blast(to.x, to.y, 24 * run.stat.blast, 14, '#9ad0ff');
    }
    if (!hit.length) return 0.25;
    run.emit('zap', { points, color: '#9ad0ff' });
    run.emit('sound', { id: 'arc', x: from.x, y: from.y });
    return 1.7 - n * 0.08;
  },
  mines(run, n) {
    if (!run.nearest(run.ship, 420)) return 0.4;
    const s = run.ship;
    run.shots.push({ kind: 'mine', x: s.x - Math.cos(s.a) * 14, y: s.y - Math.sin(s.a) * 14, vx: 0, vy: 0, a: 0, life: 9, arm: 0.35, size: 9, dmg: 24 + n * 8, blast: (38 + n * 3) * run.stat.blast, split: n >= FUSED ? 3 : 0, pierce: 0, color: '#ff6b5c', hits: [] });
    return 1.9 - n * 0.16;
  },
  rail(run, n) {
    const to = run.nearest(run.ship, 300);
    if (!to) return 0.3;
    const a = Math.atan2(to.y - run.ship.y, to.x - run.ship.x), fused = n >= FUSED;
    for (const b of fused ? [a, a + Math.PI] : [a]) {
      const x = run.ship.x, y = run.ship.y, u = Math.cos(b), v = Math.sin(b), len = 400;
      for (const f of run.near(x + u * len / 2, y + v * len / 2, len / 2 + 40)) {
        const d = (f.x - x) * u + (f.y - y) * v;
        if (d > 0 && d < len && Math.abs((f.x - x) * v - (f.y - y) * u) < f.r + 7) run.hurt(f, 28 + n * 11, { crit: fused });
      }
      run.emit('rail', { x, y, a: b, len, color: '#d3a2ff' });
    }
    run.emit('shake', { power: 1.5 });
    run.emit('sound', { id: 'rail', x: run.ship.x, y: run.ship.y });
    return 3 - n * 0.2;
  },
  field(run, n) {
    const r = run.fieldRadius(), fused = n >= FUSED;
    for (const f of run.near(run.ship.x, run.ship.y, r)) run.hurt(f, 3.5 + n * 1.6, { quiet: true });
    if (fused) for (const f of run.near(run.ship.x, run.ship.y, r * 2.4)) if (!f.boss) { const d = Math.hypot(f.x - run.ship.x, f.y - run.ship.y) || 1; f.vx -= (f.x - run.ship.x) / d * 60; f.vy -= (f.y - run.ship.y) / d * 60; }
    return 0.35;
  }
};
// Abilities on E. wait = recharge in seconds
export const ABILITIES = {
  nova: { name: 'Nova', wait: 14, use(run) { const { x, y } = run.ship; run.clear(x, y, 170); run.blast(x, y, 150 * run.stat.blast, 60 * run.stat.power, '#7df0ff', 260); run.emit('sound', { id: 'nova', x, y }); } },
  blades: { name: 'Blade storm', wait: 12, use(run) { for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; run.shots.push({ kind: 'bullet', x: run.ship.x, y: run.ship.y, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, a, life: 0.8, size: 4, dmg: 18 * run.stat.power, pierce: 5, color: '#ff9de0', hits: [] }); } run.emit('sound', { id: 'scatter', x: run.ship.x, y: run.ship.y }); } },
  fortress: { name: 'Fortress', wait: 18, use(run) { run.ship.safe = Math.max(run.ship.safe, 3.5); run.ship.fortress = 3.5; run.ship.shield = run.stat.shield; run.emit('sound', { id: 'shield-up', x: run.ship.x, y: run.ship.y }); } },
  swarm: { name: 'Swarm', wait: 13, use(run) { for (let i = 0; i < 12; i++) missile(run, i / 12 * TAU, 20 * run.stat.power); run.emit('sound', { id: 'missile', x: run.ship.x, y: run.ship.y }); } }
};
