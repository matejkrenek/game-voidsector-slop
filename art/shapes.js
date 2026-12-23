// Large drawings put together from shapes, for what is too big to type letter by letter. The result is a drawing like any other (letters are in colors.js).
// Everything is mirrored: u = distance from the middle column, 0 is next to the middle. v = the same downwards from the middle row, negative above it.
// A side of a box that lies on 0 has no cut corners, it goes on in the mirrored half. With `round` it is the same from all four sides: u is then the longer distance from the middle and v the shorter one
import { drawing } from './colors.js';

export const box = (u0, v0, u1, v1, cut = 0) => (u, v) => u >= u0 && u <= u1 && v >= v0 && v <= v1 && Math.min(u1 - u, u0 > 0 ? u - u0 : cut) + Math.min(v0 ? v - v0 : cut, v1 - v) >= cut;
export const disc = (u0, v0, r) => (u, v) => Math.hypot(u - u0, v - v0) <= r + 0.3;
export const ring = (u0, v0, a, b) => (u, v) => { const d = Math.hypot(u - u0, v - v0); return d >= a - 0.3 && d <= b + 0.3; };
export const octagon = (r, k = 1.42) => (u, v) => Math.max(u, Math.abs(v)) <= r && u + Math.abs(v) <= r * k;
export const beam = (u0, v0, u1, v1, half) => (u, v) => { const a = u1 - u0, b = v1 - v0, k = Math.max(0, Math.min(1, ((u - u0) * a + (v - v0) * b) / (a * a + b * b))); return Math.hypot(u - u0 - a * k, v - v0 - b * k) <= half; };
export const any = (...shapes) => (u, v) => shapes.some(s => s(u, v));
export const every = (n, at = 0) => v => ((v - at) % n + n) % n === 0;

export function shaped(w, h, round, paint) {
  const rows = Array.from({ length: h }, () => Array(w).fill('.')), far = (n, size) => Math.floor(Math.abs(n - (size - 1) / 2));
  const place = (x, y) => { const u = far(x, w), v = far(y, h); return round ? [Math.max(u, v), Math.min(u, v)] : [u, y * 2 < h - 1 ? -v : v]; };
  const each = fn => rows.forEach((r, y) => r.forEach((_, x) => { const c = fn(...place(x, y), x, y); if (c) r[x] = c; }));
  paint({
    // A piece with its own edge. tones = letters from the edge inwards, the last one fills the rest. detail(u, v, depth) may put another letter inside
    piece(shape, tones, detail) {
      const last = tones.length - 1, m = last + 1, wide = w + m * 2, map = new Uint8Array(wide * (h + m * 2));   // with a margin, so that depth() needs no limits
      for (let y = -m; y < h + m; y++) for (let x = -m; x < w + m; x++) if (shape(...place(x, y))) map[(y + m) * wide + x + m] = 1;
      const on = (x, y) => map[(y + m) * wide + x + m] === 1;
      const depth = (x, y) => { for (let d = 1; d <= last; d++) for (let a = -d; a <= d; a++) { const b = d - Math.abs(a); if (!on(x + a, y + b) || !on(x + a, y - b)) return d - 1; } return last; };
      each((u, v, x, y) => { if (!on(x, y)) return; const d = depth(x, y); return d && detail?.(u, v, d) || (!d && tones[0] === '#' && !on(x, y + 1) && on(x, y - 1) ? 'F' : tones[d]); });
    },
    fill(letter, ...shapes) { each((u, v) => shapes.some(s => s(u, v)) && letter); },
    dot(letter, ...at) { each((u, v) => at.some(([a, b]) => a === u && b === v) && letter); }
  });
  return drawing(rows.map(r => r.join('')));
}
