// The map of a planet in the HUD (game/chart.js): a small globe with its real ground, the ship in the middle and what lies there as dots in the colour of the ore. What is behind the edge of the globe waits at its rim
import { GAUGES, GREEN } from './look.js';
import { wareOf } from '../data/wares.js';

const TAU = Math.PI * 2, FRAGMENT = '#5ad1ff', DARK = '#05090b';

export function drawChart(g, b, el, c) {
  const o = c.data.chart;
  if (!o) return;
  const R = Math.min(b.w, b.h) / 2 - 1, whole = R * 2, alpha = g.globalAlpha, circle = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  g.save();
  g.translate(b.x + b.w / 2, b.y + b.h / 2);
  circle(0, 0, R); g.fillStyle = DARK; g.fill();
  g.save();
  g.clip();
  if (o.picture) {
    g.imageSmoothingEnabled = false;
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const x = (i - o.x) * whole, y = (j - o.y) * whole; if (x < R && x + whole > -R && y < R && y + whole > -R) g.drawImage(o.picture, x, y, whole + 0.3, whole + 0.3); }
  }
  // Round like the planet: light from the upper left, dark at the edge
  const shade = g.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.2, 0, 0, R);
  shade.addColorStop(0, '#ffffff14'); shade.addColorStop(0.6, '#00000022'); shade.addColorStop(1, '#000000b0');
  g.fillStyle = shade; g.fillRect(-R, -R, whole, whole);
  g.restore();
  circle(0, 0, R); g.strokeStyle = GAUGES.dim; g.lineWidth = 0.8; g.globalAlpha = alpha * 0.7; g.stroke();

  // Mined out ones stay as empty rings, so that the player knows where they have been
  for (const { x, y, r, id, left } of o.marks) {
    const d = Math.hypot(x, y) * whole, k = d > R - 3 ? (R - 3) / d : 1, X = x * whole * k, Y = y * whole * k, fragment = id === 'fragment', color = fragment ? FRAGMENT : wareOf(id)?.color ?? GAUGES.ink, size = Math.max(1.9, Math.min(3, r * whole));
    g.globalAlpha = alpha;
    if (!left) { circle(X, Y, size * 0.8); g.globalAlpha = alpha * 0.6; g.strokeStyle = GAUGES.dim; g.lineWidth = 0.7; g.stroke(); continue; }
    if (id === 'landmark') {   // a square with a hole
      g.strokeStyle = DARK; g.lineWidth = 3.2; g.strokeRect(X - 2.4, Y - 2.4, 4.8, 4.8); g.strokeStyle = GAUGES.ink; g.lineWidth = 1.4; g.strokeRect(X - 2.4, Y - 2.4, 4.8, 4.8);
      continue;
    }
    if (fragment) {   // a diamond that blinks slowly
      const s = 3 + (c.live ? 0.7 * Math.sin(c.time * 4) : 0);
      g.beginPath(); g.moveTo(X, Y - s); g.lineTo(X + s, Y); g.lineTo(X, Y + s); g.lineTo(X - s, Y); g.closePath();
    } else circle(X, Y, size);
    g.lineWidth = 1.6; g.strokeStyle = DARK; g.stroke(); g.fillStyle = color; g.fill();
  }

  if (o.hint !== null) {   // something is out there: a blinking arrow at the rim
    g.save();
    g.globalAlpha = alpha * (c.live ? 0.7 + 0.3 * Math.sin(c.time * 5) : 1);
    g.rotate(o.hint);
    g.beginPath(); g.moveTo(R, 0); g.lineTo(R - 11, -6); g.lineTo(R - 8, 0); g.lineTo(R - 11, 6); g.closePath();
    g.lineWidth = 2; g.strokeStyle = DARK; g.stroke(); g.fillStyle = '#ffffff'; g.fill();
    g.restore();
  }

  g.globalAlpha = alpha;
  g.rotate(c.data.heading ?? 0);
  g.beginPath(); g.moveTo(0, -4.6); g.lineTo(3.1, 3.4); g.lineTo(0, 1.8); g.lineTo(-3.1, 3.4); g.closePath();
  g.lineWidth = 1.6; g.strokeStyle = DARK; g.stroke(); g.fillStyle = GREEN.ink; g.fill();
  g.restore();
}
