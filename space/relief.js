// Pictures of large places on planets (art/landmarks/), seen from above like the ground (space/ground.js).
// A place is built as a map of heights: every piece has a shape, a height and five tones from the shade to the light. Edges towards the light are lit and everything throws a real shadow to the lower right, on the ground and on what is lower.
import { noise, random } from 'engine';
import { blend } from './pixels.js';

const DARK = '#05090b', SLOPE = 1, FAR = 90, SHADE = 0.5;   // how fast a shadow falls (height per pixel), its longest reach, how dark it is on the ground
export const PAL = {
  steel: ['#1b2125', '#29333a', '#3a474e', '#506068', '#74878d'], rust: ['#25160f', '#3f2519', '#5a3422', '#78492b', '#9c683c'], white: ['#30383b', '#4d595b', '#6f7c7b', '#94a29d', '#c2cec5'],
  concrete: ['#1d2224', '#2a3133', '#373f41', '#465050', '#5c6967'], red: ['#1d1112', '#2f1c1d', '#432728', '#593435', '#7c4a47'], stone: ['#0a1215', '#122026', '#1c3038', '#2a464e', '#4a747a'],
  bone: ['#3b3627', '#5b553f', '#7f785c', '#a39b7a', '#cdc5a2'], glass: ['#0f2a24', '#184035', '#235d49', '#378363', '#86d8ac'], dark: ['#05090b', '#0a1013', '#11191d', '#1a252a', '#26343a'],
  yellow: ['#3a2a0c', '#5e4513', '#8a661b', '#b58a28', '#e0b445'], blue: ['#0e1a30', '#172a4c', '#21406e', '#2f5a92', '#5f92c8'], leaf: ['#0e2418', '#163a24', '#205233', '#2f7045', '#4f9a5c']
};
export const groundTones = color => [0.72, 0.6, 0.48, 0.37, 0.22].map(k => blend(color, DARK, k));

// Shapes: [box around it, is the place inside]
export const box = (x0, y0, x1, y1, cut = 0) => [[x0, y0, x1, y1], (u, v) => u >= x0 && u < x1 && v >= y0 && v < y1 && (!cut || Math.min(u - x0, x1 - u) + Math.min(v - y0, y1 - v) >= cut)];
export const disc = (x, y, r) => [[x - r, y - r, x + r, y + r], (u, v) => (u - x) ** 2 + (v - y) ** 2 < r * r];
export const ring = (x, y, a, b) => [[x - b, y - b, x + b, y + b], (u, v) => { const d = (u - x) ** 2 + (v - y) ** 2; return d >= a * a && d < b * b; }];
export const poly = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [[Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], (u, v) => { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; if (ay > v !== by > v && u < (bx - ax) * (v - ay) / (by - ay) + ax) on = !on; } return on; }]; };
export const octagon = (x, y, r, n = 8, turn = Math.PI / 8) => poly(Array.from({ length: n }, (_, i) => [x + Math.cos(turn + i / n * 6.2832) * r, y + Math.sin(turn + i / n * 6.2832) * r]));
export const bar = (x0, y0, x1, y1, half) => { const a = x1 - x0, b = y1 - y0, l = a * a + b * b || 1; return [[Math.min(x0, x1) - half, Math.min(y0, y1) - half, Math.max(x0, x1) + half, Math.max(y0, y1) + half], (u, v) => { const k = Math.max(0, Math.min(1, ((u - x0) * a + (v - y0) * b) / l)); return (u - x0 - a * k) ** 2 + (v - y0 - b * k) ** 2 < half * half; }]; };
export const but = (a, ...rest) => [a[0], (u, v) => a[1](u, v) && !rest.some(b => b[1](u, v))];
export const both = (a, b) => [a[0], (u, v) => a[1](u, v) && b[1](u, v)];

// Work of a chore (engine/lib/chores.js): make(o, ground) only says what is to be drawn, that is then done a few rows at a time. Returns { canvas, lamps, w, h }. air = the colour everything takes a little of, so that the place belongs to its planet, but not the palette `ground`
const AIR = 0.2, DIM = 0.1, MANY = 6000;   // how much of it, how much darker than drawn everything is, pixels at once
export function* relief(w, h, seed, make, air, ground) {
  const z = new Float32Array(w * h), col = new Int32Array(w * h).fill(-1), tone = new Int8Array(w * h), stains = new Map(), pals = [], lamps = [], rnd = random('landmark', seed), n = noise('landmark', seed);
  let done = 0, m = [1, 0, 0, 1, w / 2, h / 2];   // from the measure of the piece to pixels
  const pal = p => { const i = pals.indexOf(p); return i < 0 ? pals.push(p) - 1 : i; };
  const jobs = [], later = work => { const own = m; jobs.push(function* () { m = own; yield* work(); }); };
  function* each([[x0, y0, x1, y1], on], fn) {
    const [a, b, c, d, e, f] = m, q = a * d - b * c, xs = [], ys = [];
    for (const [u, v] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { xs.push(a * u + c * v + e); ys.push(b * u + d * v + f); }
    const left = Math.max(0, Math.floor(Math.min(...xs))), right = Math.min(w - 1, Math.max(...xs));
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(h - 1, Math.max(...ys)); y++) {
      for (let x = left; x <= right; x++) {
        const X = x + 0.5 - e, Y = y + 0.5 - f, u = (d * X - c * Y) / q, v = (a * Y - b * X) / q;
        if (on(u, v)) fn(y * w + x, u, v, x, y);
      }
      if ((done += right - left) > MANY) { done = 0; yield; }
    }
  }
  const spot = (u, v) => [m[0] * u + m[2] * v + m[4], m[1] * u + m[3] * v + m[5]];
  const api = {
    rnd, n,
    // Everything in fn is moved and turned
    at(x, y, rot, fn, scale = 1) { const was = m, c = Math.cos(rot) * scale, s = Math.sin(rot) * scale, [a, b, d, e] = was, [X, Y] = spot(x, y); m = [a * c + d * s, b * c + e * s, -a * s + d * c, -b * s + e * c, X, Y]; fn(); m = was; },
    // How much light falls on a side that looks this way, -2 to 2
    lit(nx, ny) { const x = m[0] * nx + m[2] * ny, y = m[1] * nx + m[3] * ny; return Math.round((-x * 0.62 - y * 0.78) * 2.3); },
    // height: a number or fn(u, v), tone: fn(u, v) added to the middle one, null leaves out the place. on: over what is there already, under: only where nothing is higher
    put(shape, height, p, { tone: t, on = false, under = false } = {}) { const id = pal(p); later(() => each(shape, (i, u, v, x, y) => { const k = t ? t(u, v, x, y) : 0, high = (typeof height === 'function' ? height(u, v) : height) + (on ? z[i] : 0); if (k === null || under && z[i] > high) return; z[i] = high; col[i] = id; tone[i] = k; })); },
    // Only another colour or tone of what is there
    paint(shape, p, t) { const id = p && pal(p); later(() => each(shape, (i, u, v, x, y) => { if (col[i] < 0) return; const k = t ? t(u, v, x, y) : 0; if (k === null) return; if (p) col[i] = id; tone[i] = k + (p ? 0 : tone[i]); })); },
    clear(shape) { later(() => each(shape, i => { z[i] = 0; col[i] = -1; })); },
    // On the bare ground: a colour that is seen through
    stain(shape, color, alpha, t) { later(() => each(shape, (i, u, v, x, y) => { const k = alpha * (t ? t(u, v, x, y) : 1); if (k > 0) stains.set(i, [...(stains.get(i) ?? []), [color, k]]); })); },
    // Pixels that shine, and a glow around them while the game runs. beat: 0 = steady, else how fast it blinks
    lamp(u, v, color, { size = 1, r = 9, beat = 0, alpha = 0.6 } = {}) { const [x, y] = spot(u, v); if (size) later(function* () { for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const p = Math.floor(y + j) * w + Math.floor(x + i); if (p >= 0 && p < w * h) { col[p] = pal(color); z[p] += 0.01; } } }); lamps.push({ x: x - w / 2, y: y - h / 2, color, r, beat, alpha, at: rnd() * 6 }); },
    spot: (u, v) => { const [x, y] = spot(u, v); return [x - w / 2, y - h / 2]; },
    // --- Pieces that many places have
    dome(x, y, r, high, p, { grid = 0, tone: t } = {}) {
      api.put(disc(x, y, r), (u, v) => high * Math.sqrt(Math.max(0, 1 - ((u - x) ** 2 + (v - y) ** 2) / (r * r))) + 3, p, { tone: (u, v, X, Y) => { const a = (u - x) / r, b = (v - y) / r, d = Math.hypot(a, b), k = t?.(u, v, X, Y); if (k === null) return null; return api.lit(a, b) + (k ?? 0) + (grid && (Math.abs(((Math.atan2(b, a) / 6.2832 * grid) % 1 + 1) % 1 - 0.5) > 0.5 - grid * 0.16 / (6.28 * Math.max(0.12, d) * r) * 1.0 || Math.abs(d - 0.55) < 0.6 / r) ? -1 : 0) + (Math.hypot(a + 0.42, b + 0.5) < 0.16 ? 1 : 0); } });
    },
    // A lying cylinder from one place to another
    tube(x0, y0, x1, y1, half, high, p, { every = 0, base = 0 } = {}) { const l = Math.hypot(x1 - x0, y1 - y0), a = (x1 - x0) / l, b = (y1 - y0) / l; api.put(bar(x0, y0, x1, y1, half), (u, v) => { const q = ((u - x0) * -b + (v - y0) * a) / half; return base + high * Math.sqrt(Math.max(0, 1 - q * q * 0.8)); }, p, { under: true, tone: (u, v) => { const q = ((u - x0) * -b + (v - y0) * a) / half, s = (u - x0) * a + (v - y0) * b; return api.lit(-b * q, a * q) - (every && ((s % every) + every) % every < 1.2 ? 1 : 0); } }); },
    // A plain building with a rim on its roof
    house(x0, y0, x1, y1, high, p, { cut = 0, tone: t } = {}) { api.put(box(x0, y0, x1, y1, cut), high, p); api.put(box(x0 + 2, y0 + 2, x1 - 2, y1 - 2, cut), high - 2, p, { tone: t ?? (() => 0) }); },
    get w() { return w; }, get h() { return h; }
  };
  make(api, ground);
  for (const job of jobs) yield* job();
  // --- The light
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), list = pals.map(p => typeof p === 'string' ? rgb(p) : p.map(c => rgb(p === ground ? c : blend(blend(c, air, AIR), DARK, DIM)))), out = new Uint8ClampedArray(w * h * 4), put = (i, c, a) => { out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = a * 255; };
  let top = 0; for (const v of z) if (v > top) top = v;
  const reach = Math.min(FAR, Math.ceil(top / SLOPE));
  for (let y = 0; y < h; y++) { if (y % 4 === 0) yield; for (let x = 0; x < w; x++) {
    const i = y * w + x, own = z[i];
    let dark = false;
    for (let k = 1; k <= reach && x >= k && y >= k; k++) if (z[i - k * (w + 1)] > own + k * SLOPE + 0.8) { dark = true; break; }
    if (col[i] < 0) {   // the ground
      let c = [0, 0, 0], a = 0;
      for (const [color, k] of [...(stains.get(i) ?? []), ...(dark ? [['#000000', SHADE]] : [])]) { const s = rgb(color), o = k + a * (1 - k); c = c.map((v, j) => (s[j] * k + v * a * (1 - k)) / o); a = o; }
      if (a) put(i, c, a);
      continue;
    }
    const p = list[col[i]];
    if (typeof p[0] === 'number') { put(i, p, 1); continue; }
    const up = x && y ? z[i - w - 1] : 0, under = x < w - 1 && y < h - 1 ? z[i + w + 1] : 0, wear = n(x / 13, y / 13, 0.5), speck = Math.imul(x * 73856093 ^ y * 19349663, 0x9e3779b1) >>> 0 < 0.03 * 4294967296;
    const t = 2 + tone[i] + (own - up > 1.6 ? 1 : 0) - (own - under > 2.5 ? 1 : 0) - (dark ? 2 : 0) + (wear > 0.66 ? 1 : wear < 0.32 ? -1 : 0) - (speck ? 1 : 0);
    put(i, p[Math.max(0, Math.min(4, t))], 1);
  } }
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  canvas.getContext('2d').putImageData(new ImageData(out, w, h), 0, 0);
  return { canvas, lamps, w, h };
}
