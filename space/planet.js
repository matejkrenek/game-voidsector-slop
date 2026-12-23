// A small planet from its row in the Database and a seed: a ball lit from one side in four even tones, with a surface, craters and a ring
import { noise, random } from 'engine';
import { LIGHT, atOnce, blend, cellsOf, crater, paint } from './pixels.js';

export const SURFACES = { bare: 'Bare', land: 'Land and sea', caps: 'Polar caps', cracks: 'Cracks', bands: 'Bands', plates: 'Broken plates', swirl: 'Swirl' };
// Says where the second colour is. u, v = place on the ball from -1 to 1, k = how much of it there should be, phase = where bands start
const COVER = {
  bare: () => false,
  land: (n, u, v, k) => n(u * 1.7 + 4, v * 2 + 4, 0.4) > 1 - k,
  caps: (n, u, v, k) => Math.abs(v) + (n(u * 3 + 2, v * 3 + 7, 0.4) - 0.5) * 0.6 > 1.15 - k,
  cracks: (n, u, v, k) => Math.abs(n(u * 2.2 + 3, v * 2.2 + 3, 0.3) - 0.5) < k * 0.09,
  bands: (n, u, v, k, phase) => Math.sin(v * 9 + phase + (n(u * 1.2 + 3, v * 5 + 3, 0.3) - 0.5) * 2.5) > 1 - k * 2,
  plates: (n, u, v, k) => Math.min(Math.abs(n(u * 1.6 + 3, v * 1.6 + 3, 0.2) - 0.5), Math.abs(n(u * 1.6 + 23, v * 1.6 + 9, 0.2) - 0.5)) < k * 0.07,
  swirl: (n, u, v, k, phase) => Math.sin(Math.atan2(v, u) * 2 + Math.hypot(u, v) * 7 + phase + (n(u * 2 + 3, v * 2 + 3, 0.3) - 0.5) * 3) > 1 - k * 2
};
const DARK = '#05090b', lighter = (c, k) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
const tones = c => [blend(c, DARK, 0.62), blend(c, DARK, 0.4), c, lighter(c, 1.3), lighter(c, 1.55)];   // shade, half shade, colour, light, rim

export const planetSprite = (row, seed) => atOnce(planetDrawn(row, seed));
// The same as a chore, in pieces
export function* planetDrawn(row, seed = 1) {
  const rnd = random('planet', seed), n = noise('planet', seed), phase = rnd() * 6.3, r = Math.round(row.size / 2), W = row.ring ? Math.ceil(r * 3.7) | 1 : r * 2 + 1, H = r * 2 + 1, mx = (W - 1) / 2, q = r + 0.4;
  const tone = (x, y) => { const u = x / q, v = y / q, z = Math.sqrt(Math.max(0, 1 - u * u - v * v)), l = u * LIGHT[0] * 0.8 + v * LIGHT[1] * 0.8 + z * 0.6; return l > 0.72 ? 3 : l > 0.36 ? 2 : l > -0.02 ? 1 : 0; };
  const rows = yield* cellsOf(W, H, (x, y) => {
    const a = x - mx, b = y - r;
    if (Math.hypot(a, b) > q) return '.';
    const k = 1 / (0.55 + Math.sqrt(Math.max(0, 1 - (a * a + b * b) / (q * q))) * 0.45);   // the surface is squeezed towards the edge
    return (COVER[row.surface](n, a / r * k, b / r * k, row.cover, phase) ? 'abcd' : 'ABCD')[tone(a, b)];
  });
  const done = [];
  for (let i = 0, tries = 0; i < Math.round(row.craters) && tries < 200; tries++) {
    const a = rnd() * 6.3, d = Math.sqrt(rnd()) * 0.78 * r, x = Math.cos(a) * d, y = Math.sin(a) * d, s = Math.max(1, r * (0.06 + rnd() * rnd() * 0.16));
    if (done.some(([u, v, t]) => Math.hypot(u - x, v - y) < s + t + 2)) continue;
    const t = tone(x, y);
    crater(rows, mx + x, r + y, s, 'HABC'[t], 'BCDE'[t]);
    done.push([x, y, s]); i++;
  }
  // The ring goes behind the upper half and in front of the lower one
  if (row.ring) rows.forEach((line, y) => line.forEach((c, x) => { const a = x - mx, b = y - r + a * 0.16, d = Math.hypot(a, b * 4.2) / r; if (d > 1.32 && d < 1.8 && (c === '.' || b > 0) && !(d > 1.52 && d < 1.6)) line[x] = d < 1.52 ? 'r' : 's'; }));
  const [A, B, C, D, E] = tones(row.color), [a, b, c, d] = tones(row.second), colors = { A, B, C, D, E, a, b, c, d, H: blend(A, DARK, 0.4), r: row.ringColor, s: blend(row.ringColor, DARK, 0.4) };
  return { id: `planet-${row.id}-${seed}-${row.size}`, name: row.name, w: W, h: H, hidden: true, draw: g => paint(g, rows, k => colors[k]) };
}
