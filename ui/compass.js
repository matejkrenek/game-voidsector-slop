// The compass: a plain ring with the ship in the middle. Contacts are marks on the ring, they only say which way to go
import { skinOf } from 'engine';
import { GREEN } from './look.js';

const TAU = Math.PI * 2;
export function drawCompass(g, b, el, c) {
  const s = skinOf(c.skin), R = Math.min(b.w, b.h) / 2 - 5, dot = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  g.save();
  g.translate(b.x + b.w / 2, b.y + b.h / 2);
  g.beginPath(); g.arc(0, 0, R, 0, TAU);
  g.fillStyle = s.dark + 'b0'; g.fill();
  g.strokeStyle = s.dim; g.lineWidth = 1; g.stroke();
  g.beginPath();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.moveTo(...dot(a, R - (i % 3 ? 3 : 6))); g.lineTo(...dot(a, R)); }
  g.stroke();
  for (const o of c.data.contacts ?? []) {
    const [x, y] = dot(Math.atan2(o.y, o.x), R), enemy = o.kind === 'enemy', size = enemy || o.kind === 'station' ? 3 : 1.8;
    g.fillStyle = enemy ? GREEN.warn : s.ink;
    if (o.kind === 'station') g.fillRect(x - size, y - size, size * 2, size * 2);
    else { g.beginPath(); g.arc(x, y, size, 0, TAU); g.fill(); }
  }
  g.rotate(c.data.heading ?? 0);
  g.beginPath(); g.moveTo(0, -10); g.lineTo(6.5, 8); g.lineTo(0, 4.5); g.lineTo(-6.5, 8); g.closePath();
  g.fillStyle = s.accent; g.fill();
  g.restore();
}
