// The minimap: a radar with a turning beam and a compass around it. North is up, the ship in the middle turns
import { skinOf } from 'engine';
import { GREEN } from './look.js';

const TAU = Math.PI * 2, TURN = 4;   // seconds per turn of the beam
export function drawRadar(g, b, el, c) {
  const s = skinOf(c.skin), ring = el.compass ? 15 : 0, R = Math.min(b.w, b.h) / 2 - ring - 1, x = b.x + b.w / 2, y = b.y + b.h / 2, beam = c.time / TURN % 1 * TAU - Math.PI / 2;
  const circle = r => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, ray = (a, from, to) => { g.beginPath(); g.moveTo(x + Math.cos(a) * from, y + Math.sin(a) * from); g.lineTo(x + Math.cos(a) * to, y + Math.sin(a) * to); g.stroke(); };
  g.save();
  g.globalAlpha *= el.power ?? 1;
  g.lineWidth = 1;
  circle(R); g.fillStyle = s.dark + 'd8'; g.fill();
  // The trail behind the beam fades out
  const trail = g.createConicGradient(beam, x, y);
  trail.addColorStop(0, s.accent + '00'); trail.addColorStop(0.72, s.accent + '00'); trail.addColorStop(1, s.accent + '66');
  g.fillStyle = trail; g.fill();
  g.strokeStyle = s.trim[1];
  for (const k of [1 / 3, 2 / 3]) { circle(R * k); g.stroke(); }
  g.beginPath(); g.moveTo(x - R, y); g.lineTo(x + R, y); g.moveTo(x, y - R); g.lineTo(x, y + R); g.stroke();
  g.strokeStyle = s.dim; circle(R); g.stroke();
  g.strokeStyle = s.accent; ray(beam, 0, R);

  if (el.contacts) {
    for (const o of c.data.contacts ?? []) {
      if (Math.hypot(o.x, o.y) > 1) continue;
      // A contact lights up when the beam passes
      const behind = ((beam - Math.atan2(o.y, o.x)) % TAU + TAU) % TAU / TAU, px = x + o.x * R, py = y + o.y * R, old = g.globalAlpha;
      g.globalAlpha = old * (1 - behind * 0.35);
      g.fillStyle = g.strokeStyle = o.kind === 'enemy' ? GREEN.warn : s.ink;
      g.beginPath();
      if (o.kind === 'enemy') { g.moveTo(px, py - 3); g.lineTo(px + 3, py + 2.5); g.lineTo(px - 3, py + 2.5); g.closePath(); g.fill(); }
      else if (o.kind === 'station') { g.rect(px - 2.5, py - 2.5, 5, 5); g.stroke(); }
      else { g.arc(px, py, 1.9, 0, TAU); g.fill(); }
      g.globalAlpha = old;
    }
    g.translate(x, y); g.rotate(c.data.heading ?? 0);
    g.beginPath(); g.moveTo(0, -5); g.lineTo(3.5, 4); g.lineTo(0, 2); g.lineTo(-3.5, 4); g.closePath(); g.fillStyle = '#ffffff'; g.fill();
    g.setTransform(g.getTransform().multiply(new DOMMatrix().rotate(-(c.data.heading ?? 0) * 180 / Math.PI).translate(-x, -y)));
  }
  if (el.compass) {
    g.strokeStyle = s.dim;
    for (let i = 0; i < 36; i++) if (i % 9) ray(i / 36 * TAU, R + 3, R + (i % 3 ? 5 : 8));
    g.font = '11px "Share Tech Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    ['N', 'E', 'S', 'W'].forEach((t, i) => { const a = i / 4 * TAU - Math.PI / 2; g.fillStyle = i ? s.dim : s.ink; g.fillText(t, x + Math.cos(a) * (R + 9), y + Math.sin(a) * (R + 9) + 0.5); });
    const a = (c.data.heading ?? 0) - Math.PI / 2;
    g.beginPath(); g.moveTo(x + Math.cos(a) * (R + 2), y + Math.sin(a) * (R + 2));
    for (const side of [-0.07, 0.07]) g.lineTo(x + Math.cos(a + side) * (R + 9), y + Math.sin(a + side) * (R + 9));
    g.closePath(); g.fillStyle = s.accent; g.fill();
  }
  g.restore();
}
