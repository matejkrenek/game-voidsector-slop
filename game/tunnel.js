// The inside of a jump for films (opening.js, ending.js): walls of light, streaks that fly by and a tear between two realities, green above and red below
import { random } from 'engine';
import { mix } from './films.js';

const GREEN = '#5dffb0', RED = '#ff4a3c';
const STREAKS = (() => { const rnd = random('tunnel'); return Array.from({ length: 130 }, () => ({ x: rnd(), y: rnd() * 2 - 1, v: 0.7 + rnd() * 1.3, long: 24 + rnd() * 110, alpha: 0.2 + rnd() * 0.6 })); })();

// Lightning between two points, another one 22 times a second
export function bolt(g, t, x0, y0, x1, y1, color, seed, alpha) {
  const n = 7, rnd = random('bolt', seed, Math.floor(t * 22));
  let a = [x0, y0];
  for (let i = 1; i <= n; i++) { const q = i / n, off = i < n ? (rnd() - 0.5) * 16 : 0, l = Math.hypot(x1 - x0, y1 - y0) || 1, b = [mix(x0, x1, q) - (y1 - y0) / l * off, mix(y0, y1, q) + (x1 - x0) / l * off]; g.line(...a, ...b, color, { width: 3, alpha: 0.25 * alpha, add: 1 }); g.line(...a, ...b, '#ffffff', { alpha: 0.8 * alpha, add: 1 }); a = b; }
}
// t = seconds, apart = 0 to 1, how far the realities are from each other
export function drawTunnel(g, camera, t, apart) {
  const w = camera.w / camera.zoom / 2 + 60, h = camera.h / camera.zoom / 2 + 10, open = h * 0.72, { x: cx, y: cy } = camera, low = apart > 0 ? RED : GREEN;
  g.layer('tunnel', { z: -300 });
  g.rect(cx - w, cy - h, w * 2, h * 2, '#02050c');
  for (const side of [-1, 1]) for (let u = -w; u < w; u += 14) {
    const wave = Math.sin(u * 0.021 + t * 9) * 7 + Math.sin(u * 0.05 + t * 14 + side) * 4, v = side * (open + wave - 12 * apart), color = side > 0 ? low : GREEN;
    g.glow(cx + u, cy + v, 34, color, { alpha: 0.2 + 0.08 * Math.sin(u * 0.1 + t * 20) }); g.glow(cx + u, cy + v + side * 20, 40, side > 0 && apart ? '#7a1a3a' : '#1a5aa8', { alpha: 0.3 });
  }
  for (const s of STREAKS) {
    const x = cx + w - ((s.x * w * 2 + t * 760 * s.v) % (w * 2 + s.long)), edge = Math.abs(s.y), y = cy + s.y * h, long = s.long * (0.6 + edge);
    g.line(x, y, x + long, y, s.y > 0 && apart > s.alpha * 0.9 ? '#ff8a78' : edge > 0.5 ? '#8affd0' : '#d8f4ff', { alpha: s.alpha * (0.25 + 0.75 * edge), add: 1 });
  }
  if (apart) bolt(g, t, cx - w, cy + 2, cx + w, cy + 2, '#c88aff', 0, apart * 0.7);
}
