// The compass: a small round radar tube with the ship in the middle and contacts as dots where they really are.
// The turning beam lights a dot up, then its phosphor fades, but never so much that the dot could not be read
import { skinOf } from 'engine';
import { GREEN } from './look.js';

const TAU = Math.PI * 2, TURN = 3;   // seconds per turn of the beam
const DOT = { rock: { size: 1.1, left: 0.45 }, enemy: { size: 1.7, left: 0.8 }, station: { size: 1.8, left: 0.7 }, planet: { size: 2.6, left: 0.6 } };   // left = light just before the beam returns
const GRAIN = Array.from({ length: 150 }, (_, i) => [i * 0.61803 % 1 * TAU, Math.sqrt((i + 0.5) / 150), i * 0.7548 % 1]);   // specks of the phosphor: angle, distance, light

export function drawCompass(g, b, el, c) {
  const s = skinOf(c.skin), R = Math.min(b.w, b.h) / 2 - 1.5, time = c.live ? c.time : 0, alpha = g.globalAlpha;
  const beam = (time / TURN % 1) * TAU - Math.PI / 2, since = a => (((beam - a) % TAU + TAU) % TAU) / TAU;   // part of a turn since the beam was at the angle
  const circle = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  g.save();
  g.translate(b.x + b.w / 2, b.y + b.h / 2);

  // Bulging glass: brighter in the middle, dark at the edge
  const glass = g.createRadialGradient(0, 0, 0, 0, 0, R);
  glass.addColorStop(0, '#12381c'); glass.addColorStop(0.65, '#0b2613'); glass.addColorStop(1, '#030a05');
  circle(0, 0, R); g.fillStyle = glass; g.fill();

  g.save();
  g.clip();
  g.globalCompositeOperation = 'lighter';
  const trail = g.createConicGradient(beam, 0, 0);
  for (const [at, light] of [[0, '00'], [0.45, '00'], [0.75, '10'], [0.92, '30'], [1, '68']]) trail.addColorStop(at, s.accent + light);
  g.fillStyle = trail; g.fillRect(-R, -R, R * 2, R * 2);
  g.fillStyle = s.accent;
  for (const [a, r, light] of GRAIN) { g.globalAlpha = alpha * light * (0.08 + 0.5 * Math.exp(-since(a) * 7)); g.fillRect(Math.cos(a) * r * R, Math.sin(a) * r * R, 0.6, 0.6); }
  g.globalAlpha = alpha * 0.55;
  g.strokeStyle = s.trim[1]; g.lineWidth = 0.6;
  for (const k of [1 / 3, 2 / 3]) { circle(0, 0, R * k); g.stroke(); }
  g.beginPath(); g.moveTo(-R, 0); g.lineTo(R, 0); g.moveTo(0, -R); g.lineTo(0, R); g.stroke();
  g.globalAlpha = alpha * 0.9;
  g.strokeStyle = s.accent; g.lineWidth = 0.9;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(beam) * R, Math.sin(beam) * R); g.stroke();
  g.restore();

  // Rim of the tube
  circle(0, 0, R); g.strokeStyle = s.dim; g.lineWidth = 1.2; g.stroke();

  // Contacts. The ones out of range wait at the rim
  for (const o of c.data.contacts ?? []) {
    const kind = DOT[o.kind] ?? DOT.rock, a = Math.atan2(o.y, o.x), r = Math.min(1, Math.hypot(o.x, o.y)) * (R - 3), x = Math.cos(a) * r, y = Math.sin(a) * r;
    const fresh = Math.exp(-since(a) * 5), size = kind.size * (1 + fresh * 0.25), color = o.kind === 'enemy' ? GREEN.warn : fresh > 0.6 ? s.ink : s.accent;
    const halo = g.createRadialGradient(x, y, 0, x, y, size * 3.2);
    halo.addColorStop(0, color + 'a0'); halo.addColorStop(1, color + '00');
    g.globalAlpha = alpha * (0.35 + 0.65 * fresh);
    g.fillStyle = halo; circle(x, y, size * 3.2); g.fill();
    g.globalAlpha = alpha * (kind.left + (1 - kind.left) * fresh);
    g.fillStyle = color;
    if (o.kind === 'station') g.fillRect(x - size, y - size, size * 2, size * 2);
    else { circle(x, y, size); g.fill(); }
  }

  // The ship
  g.globalAlpha = alpha;
  g.rotate(c.data.heading ?? 0);
  g.beginPath(); g.moveTo(0, -3.8); g.lineTo(2.6, 3); g.lineTo(0, 1.6); g.lineTo(-2.6, 3); g.closePath();
  g.fillStyle = s.ink; g.fill();
  g.restore();
}
