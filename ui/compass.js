// The compass: a small oscilloscope tube in the look of a J-scope, the radar display with a circular trace. The beam draws
// a circle around the ship and a contact kicks it outwards in its direction, the nearer the higher. The phosphor fades until the beam returns
import { skinOf } from 'engine';
import { GREEN } from './look.js';

const TAU = Math.PI * 2, TURN = 2.4, STEPS = 240, SHADES = 12;   // TURN = seconds per turn of the beam
const LEFT = { trace: 0.16, echo: 0.55, enemy: 0.8 };   // light left just before the beam returns, contacts must stay readable
// Echoes: half width in radians, height, and the shape over -1 to 1
const ECHO = {
  rock: { wide: 0.12, high: 0.45, shape: t => (1 + Math.cos(t * Math.PI)) / 2 },
  enemy: { wide: 0.11, high: 1, shape: t => (1 - Math.abs(t)) ** 1.4 },
  station: { wide: 0.15, high: 0.7, shape: t => Math.min(1, (1 - Math.abs(t)) * 6) }
};
const around = a => a - Math.round(a / TAU) * TAU;   // to -PI to PI

export function drawCompass(g, b, el, c) {
  const s = skinOf(c.skin), R = Math.min(b.w, b.h) / 2 - 1, base = R * 0.54, room = R * 0.38, time = c.live ? c.time : 0;
  const beam = time / TURN % 1 * TAU, circle = r => { g.beginPath(); g.arc(0, 0, r, 0, TAU); };
  const echoes = (c.data.contacts ?? []).map(o => {
    const e = ECHO[o.kind] ?? ECHO.rock, near = 1 - Math.min(1, Math.hypot(o.x, o.y));
    return { ...e, a: Math.atan2(o.y, o.x), high: e.high * (0.55 + 0.45 * near), enemy: o.kind === 'enemy' };
  });
  g.save();
  g.translate(b.x + b.w / 2, b.y + b.h / 2);

  // Glass, lit from inside by the trace
  const glass = g.createRadialGradient(0, 0, 0, 0, 0, R);
  glass.addColorStop(0, '#07190c'); glass.addColorStop(0.6, '#0d2b15'); glass.addColorStop(1, s.dark);
  circle(R); g.fillStyle = glass; g.fill();
  g.strokeStyle = s.trim[1]; g.lineWidth = 0.7; g.stroke();
  // Scale etched into the glass
  g.beginPath();
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = R - (i % 6 ? 1.8 : 3.6); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); }
  g.lineWidth = 0.6; g.stroke();

  // The trace, sorted into shades by how long ago the beam was there
  const point = i => {
    const a = i / STEPS * TAU;
    let r = Math.sin(a * 61 + time * 31) * Math.sin(a * 17 - time * 13) * 0.22, left = LEFT.trace, warn = false, top = 0;
    for (const e of echoes) {
      const t = around(a - e.a) / e.wide;
      if (Math.abs(t) >= 1) continue;
      const h = e.high * e.shape(t);
      if (h > top) { top = h; warn = e.enemy; left = warn ? LEFT.enemy : LEFT.echo; }
    }
    r += base + top * room;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, warn, left };
  };
  const paths = {};
  for (let i = 0, p = point(0); i < STEPS; i++) {
    const q = point(i + 1), warn = p.warn || q.warn, left = Math.max(p.left, q.left), age = ((beam - i / STEPS * TAU) % TAU + TAU) % TAU / TAU;
    const shade = Math.round((left + (1 - left) * Math.exp(-age * 4)) * SHADES), path = paths[(warn ? 'w' : 'g') + shade] ??= { warn, light: shade / SHADES, line: new Path2D() };
    path.line.moveTo(p.x, p.y); path.line.lineTo(q.x, q.y);
    p = q;
  }
  const alpha = g.globalAlpha;
  g.lineCap = 'round';
  for (const { warn, light, line } of Object.values(paths)) {
    g.strokeStyle = warn ? GREEN.warn : s.accent;
    g.globalCompositeOperation = warn ? 'source-over' : 'lighter';   // added light would turn amber into yellow
    for (const [wide, power] of [[4.6, 0.07], [2.4, 0.16], [0.95, 1]]) { g.globalAlpha = alpha * light * power; g.lineWidth = wide; g.stroke(line); }
  }
  // The spot where the beam is right now
  const spot = point(beam / TAU * STEPS);
  g.fillStyle = s.ink; g.globalCompositeOperation = 'lighter';
  for (const [r, light] of [[3, 0.1], [2, 0.25], [1.1, 1]]) { g.globalAlpha = alpha * light; g.beginPath(); g.arc(spot.x, spot.y, r, 0, TAU); g.fill(); }

  // The ship
  g.globalAlpha = alpha;
  g.rotate(c.data.heading ?? 0);
  g.beginPath(); g.moveTo(0, -3.8); g.lineTo(2.5, 3); g.lineTo(0, 1.5); g.lineTo(-2.5, 3); g.closePath();
  g.strokeStyle = s.accent; g.lineWidth = 0.9; g.lineJoin = 'round'; g.stroke();
  g.restore();
}
