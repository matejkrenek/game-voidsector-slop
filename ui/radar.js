// A radar with a turning beam, a decoration
import { skinOf } from 'engine';

const TAU = Math.PI * 2, TURN = 4;   // seconds per turn of the beam
export function drawRadar(g, b, el, c) {
  const s = skinOf(c.skin), R = Math.min(b.w, b.h) / 2 - 1, x = b.x + b.w / 2, y = b.y + b.h / 2, beam = c.time / TURN % 1 * TAU - Math.PI / 2;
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
  g.restore();
}
