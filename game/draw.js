// Draws a sector from the state of the run. Nothing here changes the game
import { frameOf } from '../art/shapes.js';
import { rockId } from '../art/sprites.js';
import { ORE } from '../art/things.js';
import { GRID } from './station.js';
import { RULES, TAU } from './rules.js';

const STEP = 1 / 60;
export function drawSector(g, alpha, stage, run, { backdrop, planet, station }) {
  const cam = g.camera, t = stage.time, late = (1 - alpha) * STEP, x = o => o.x - (o.vx ?? 0) * late, y = o => o.y - (o.vy ?? 0) * late, sees = (o, r = o.r) => cam.sees(o.x, o.y, r + 10), blink = Math.sin(t * 9) > 0;
  backdrop.draw(g, t);
  g.layer('planets', { parallax: 0.09, z: -500 });
  for (const p of planet) g.sprite(p.id, p.x, p.y, { tint: '#a8a8b8' });
  // Edge of the sector
  g.layer('floor');
  g.ring(0, 0, run.R, '#ff5252', { width: 2, alpha: run.outside ? 0.9 : 0.35 });
  for (let i = 0; i < 90; i++) { const a = i / 90 * TAU + t * 0.01, px = Math.cos(a) * (run.R + 9), py = Math.sin(a) * (run.R + 9); if (cam.sees(px, py, 8)) g.rect(px - 1, py - 1, 3, 3, '#ff5252', { alpha: 0.7 }); }
  // Station
  const st = run.station;
  if (cam.sees(0, 0, RULES.dock + 20)) {
    for (let i = 0; i < 36; i++) { const a = i / 36 * TAU + t * 0.08; g.rect(Math.cos(a) * RULES.dock - 1, Math.sin(a) * RULES.dock - 1, 2, 2, '#41ff7a', { alpha: run.docked ? 0.9 : 0.4 }); }
    if (run.phase !== 'gather') { const k = st.charge; g.glow(0, 0, 50 + k * 60 + Math.sin(t * 8) * 6, '#41ff7a', { alpha: 0.25 + k * 0.4 }); g.ring(0, 0, RULES.dock - 8, '#7dffb0', { width: 3, alpha: 0.8, from: -Math.PI / 2, sweep: Math.min(6.28, k * TAU), add: 1 }); }
    for (const p of station) g.sprite('part-' + p.id, (p.x - GRID.core[0]) * 14, (p.y - GRID.core[1]) * 14, { flash: st.hit > 0 ? 0.6 : 0 });
    if (blink) g.glow(0, 0, 12, '#41ff7a', { alpha: 0.6 });
  }
  for (const w of run.wrecks) if (sees(w, 30)) {
    g.sprite('wreck-' + w.look, w.x, w.y, { tint: w.open ? '#77778a' : '#ffffff' });
    if (!w.open) { if (blink) g.glow(w.x, w.y, 9, '#ffd76a', { alpha: 0.7 }); g.ring(w.x, w.y, 58, '#ffd76a', { alpha: w.near ? 0.7 : 0.18 }); if (w.done > 0) g.ring(w.x, w.y, 34, '#ffd76a', { width: 3, from: -Math.PI / 2, sweep: w.done * TAU, add: 1 }); }
  }
  g.layer('rocks');
  for (const o of run.rocks) if (sees(o)) { g.sprite(rockId(o), x(o), y(o), { flash: o.hit > 0 ? 0.35 : 0, flashColor: ORE[o.ore][1] }); if (o.ore === 'flux') g.glow(x(o), y(o), o.r * 1.9 + Math.sin(t * 3) * 4, '#41ff7a', { alpha: 0.35 }); }
  g.layer('pickups');
  for (const o of run.gems) if (sees(o, 6)) { const bob = Math.sin(t * 5 + o.seed * 9) * 1.5; g.sprite('pick-' + o.kind, x(o), y(o) + bob); if (o.kind === 'flux' || o.kind === 'module') g.glow(o.x, o.y, 20 + bob * 2, o.kind === 'flux' ? '#41ff7a' : '#ffd76a', { alpha: 0.7 }); }
  // Warnings lie under the ships
  g.layer('warnings');
  for (const z of run.zones) { const k = z.t / z.wait; g.disc(z.x, z.y, z.r, z.color, { alpha: 0.1 + k * 0.16 }); g.ring(z.x, z.y, z.r, z.color, { alpha: 0.9 }); g.ring(z.x, z.y, z.r * k, z.color, { alpha: 0.6, width: 2 }); }
  for (const f of run.foes) {
    if (f.warn) { const { len, k, wide = 1 } = f.warn, u = Math.cos(f.a), v = Math.sin(f.a), ox = x(f), oy = y(f); g.line(ox + u * f.r, oy + v * f.r, ox + u * len, oy + v * len, f.color, { width: wide > 1 ? wide * 1.6 : 1 + k * 2, alpha: wide > 1 ? 0.12 + k * 0.25 : 0.25 + k * 0.6 }); }
    if (f.link) g.line(x(f), y(f), x(f.link), y(f.link), '#d8ffe4', { width: 2, alpha: 0.5, add: 1 });
    if (f.pull) { g.ring(f.x, f.y, 420 * (1 - (t * 0.9) % 1), f.color, { alpha: 0.5 }); g.ring(f.x, f.y, 420 * (1 - (t * 0.9 + 0.5) % 1), f.color, { alpha: 0.5 }); }
  }
  const s = run.ship, sx = x(s), sy = y(s);
  if (run.own.field) { const r = run.fieldRadius(); g.disc(sx, sy, r, '#ffe06a', { alpha: 0.05 }); g.ring(sx, sy, r + Math.sin(t * 12), '#ffe06a', { alpha: 0.5 }); for (let i = 0; i < 5; i++) { const a = t * 2.2 + i / 5 * TAU; g.rect(sx + Math.cos(a) * r - 1, sy + Math.sin(a) * r - 1, 3, 3, '#fff6c8', { add: 1 }); } }
  g.layer('ships');
  for (const f of run.foes) {
    if (f.dead || !sees(f, f.r * 2)) continue;
    const giant = f.size > 1 ? '-giant' : '', team = f.kind === 'maw' ? 'vanguard' : f.team;
    if (f.elite) g.glow(x(f), y(f), f.r * 2.6 + Math.sin(t * 7) * 2, { swift: '#7df0ff', giant: '#ff5c6e', volatile: '#ffaa3c' }[f.elite], { alpha: 0.55 });
    g.sprite(`${f.kind}-${team}${giant}`, x(f), y(f), { frame: frameOf(f.a), flash: f.hit > 0 ? f.r > 20 ? 0.3 : 0.85 : 0 });
    if (f.guard > 0) g.ring(x(f), y(f), f.r + 5, '#d8ffe4', { alpha: 0.7 });
    if (!f.boss && f.hp < f.max && f.max > 40) { const w = Math.round(f.r * 1.8), u = Math.round(x(f) - w / 2), v = Math.round(y(f) - f.r - 7); g.rect(u - 1, v - 1, w + 2, 4, '#120b10'); g.rect(u, v, Math.max(1, w * f.hp / f.max), 2, f.color); }
  }
  for (const d of run.wing) g.sprite('wingman', d.x, d.y, { frame: frameOf(d.a ?? 0) });
  if (!run.over || run.over.won) {
    if (s.dash > 0) for (let i = 1; i < 4; i++) g.sprite('ship-' + run.shipId, s.x - s.vx * i * 0.022, s.y - s.vy * i * 0.022, { frame: frameOf(s.a), alpha: 0.4 - i * 0.1, tint: '#41ff7a', add: 1 });
    g.sprite('ship-' + run.shipId, sx, sy, { frame: frameOf(s.a), flash: s.safe > 0.3 && s.wait > RULES.shieldWait - 0.12 ? 1 : 0, alpha: s.safe > 0 && s.wait > RULES.shieldWait - 0.5 && Math.sin(t * 40) > 0 ? 0.4 : 1 });
    if (s.shield > 1) g.ring(sx, sy, 17, '#80e0ff', { alpha: 0.15 + 0.35 * s.shield / run.stat.shield });
    if (s.fortress > 0) { g.disc(sx, sy, 24, '#ffd76a', { alpha: 0.16, add: 1 }); g.ring(sx, sy, 24 + Math.sin(t * 20), '#ffd76a', { width: 2, add: 1 }); }
  }
  // Everything that shines
  g.layer('light');
  if (s.beam && !run.over) {
    const u = Math.cos(s.a), v = Math.sin(s.a), c = run.kind.burn ? '#ffb35c' : '#7dffb0', ex = sx + u * s.beam.len, ey = sy + v * s.beam.len;
    g.line(sx + u * 11, sy + v * 11, ex, ey, c, { width: 4 + Math.sin(t * 50), alpha: 0.35, add: 1 });
    g.line(sx + u * 11, sy + v * 11, ex, ey, '#ffffff', { width: 1, add: 1 });
    if (s.beam.hit) g.glow(ex, ey, 15 + Math.sin(t * 40) * 3, c, { alpha: 0.9 });
  }
  for (const b of run.shots) {
    if (!sees(b, 12)) continue;
    const u = x(b), v = y(b);
    if (b.kind === 'mine') { g.rect(u - 3, v - 3, 6, 6, '#120b10'); g.rect(u - 2, v - 2, 4, 4, b.arm > 0 || Math.sin(t * 14) > 0 ? '#ff6b5c' : '#6a2a2a'); g.glow(u, v, 9, b.color, { alpha: 0.4 }); continue; }
    const c = Math.cos(b.a), d = Math.sin(b.a), l = b.kind === 'missile' ? 5 : 4 + b.size * 1.6;
    g.line(u - c * l, v - d * l, u + c * 2, v + d * 2, b.color, { width: b.size + 1, alpha: 0.75, add: 1 });
    g.line(u - c * l * 0.5, v - d * l * 0.5, u + c * 2, v + d * 2, '#ffffff', { width: Math.max(1, b.size - 1), add: 0.5 });
  }
  for (const b of run.bolts) {
    if (!sees(b, 14)) continue;
    const u = x(b), v = y(b);
    if (b.kind === 'mine') { g.disc(u, v, 6, '#120b10'); g.disc(u, v, 4, b.color); g.disc(u, v, 2, blink ? '#ffffff' : '#120b10'); g.ring(u, v, b.blast, b.color, { alpha: 0.15 }); continue; }
    if (b.long) { g.line(u - Math.cos(b.a) * 26, v - Math.sin(b.a) * 26, u, v, b.color, { width: 4, add: 0.6 }); g.line(u - Math.cos(b.a) * 20, v - Math.sin(b.a) * 20, u, v, '#ffffff', { width: 2 }); continue; }
    g.glow(u, v, 9, b.color, { alpha: 0.6 }); g.disc(u, v, 4, '#120b10'); g.disc(u, v, 3, b.color); g.rect(u - 1, v - 1, 2, 2, '#ffffff');
  }
  for (const b of run.beams) {
    const u = Math.cos(b.a), v = Math.sin(b.a), ox = b.owner.x + u * b.owner.r * 0.8, oy = b.owner.y + v * b.owner.r * 0.8, ex = b.owner.x + u * b.len, ey = b.owner.y + v * b.len, on = b.t > b.warn;
    g.line(ox, oy, ex, ey, b.color, { width: on ? b.w + 4 + Math.sin(t * 40) * 2 : 1, alpha: on ? 0.6 : 0.5, add: 1 });
    if (on) g.line(ox, oy, ex, ey, '#ffffff', { width: b.w * 0.45, add: 1 });
  }
  for (const f of stage.flashes) {
    const k = 1 - f.t / f.life;
    if (f.points) for (let i = 1; i < f.points.length; i++) {   // lightning: a broken line between two points
      const [ax, ay] = f.points[i - 1], [bx, by] = f.points[i], n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 14)), nx = -(by - ay) / n * 0.5, ny = (bx - ax) / n * 0.5;
      let px = ax, py = ay;
      for (let j = 1; j <= n; j++) { const w = j === n ? 0 : Math.sin(j * 12.9 + f.seed * 78 + Math.floor(f.t * 30) * 5) * 1.3, qx = ax + (bx - ax) * j / n + nx * w, qy = ay + (by - ay) * j / n + ny * w; g.line(px, py, qx, qy, f.color, { width: 3, alpha: k * 0.6, add: 1 }); g.line(px, py, qx, qy, '#ffffff', { alpha: k, add: 1 }); px = qx; py = qy; }
    } else if (f.len) { const ex = f.x + Math.cos(f.a) * f.len, ey = f.y + Math.sin(f.a) * f.len; g.line(f.x, f.y, ex, ey, f.color, { width: 9 * k, alpha: 0.7 * k, add: 1 }); g.line(f.x, f.y, ex, ey, '#ffffff', { width: 3 * k, alpha: k, add: 1 }); } else {
      const r = f.r * (0.55 + 0.45 * Math.sqrt(1 - k));
      g.glow(f.x, f.y, r * 1.2, f.color, { alpha: k * 0.7 }); g.ring(f.x, f.y, r, '#ffffff', { width: 1 + 4 * k, alpha: k, add: 1 }); g.disc(f.x, f.y, r * k, f.color, { alpha: k * 0.5, add: 1 });
      if (f.strike) g.line(f.x + Math.sin(f.seed * 50) * 40, f.y - 260, f.x, f.y, '#d8fff4', { width: 1 + 4 * k, alpha: k, add: 1 });
    }
  }
  stage.particles.draw(g);
  g.layer('text');
  stage.particles.drawText(g);
}
