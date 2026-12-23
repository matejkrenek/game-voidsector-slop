// A rock that stands in an arena on a planet, seen from above: terraces up to its top in the colours of the planet, lit like the ground (ground.js). worn = 0 to 2, how cracked it is
import { noise } from 'engine';
import { LIGHT, blend } from './pixels.js';

const DARK = '#05090b', STEPS = [1, 0.74, 0.5, 0.27], CRACK = [0, 0.022, 0.05];
export function spireSprite(row, seed, r, worn = 0) {
  const R = Math.ceil(r * 1.12), w = R * 2 + 1, n = noise('spire', row.id, seed), crack = noise('spire-crack', row.id, seed);
  const tone = [0.5, 0.36, 0.22, 0.06].map(k => blend(row.color, DARK, k)), dark = blend(row.color, DARK, 0.72), light = [0.18, 0.05, 0, 0].map(k => blend(row.color, '#fff0d8', 0.28 - k)), vein = row.second;
  // How high it is there: 0 = outside, 1 to 4
  const high = (x, y) => { const u = x - R, v = y - R, a = Math.atan2(v, u), q = Math.hypot(u, v) / (r * (0.84 + 0.3 * n(Math.cos(a) * 1.4 + 3, Math.sin(a) * 1.4 + 3, 0.5))); return STEPS.reduce((h, s, i) => q < s * (1 + (i ? 0.25 * (n(x / 7 + i * 9, y / 7, 0.4) - 0.5) : 0)) ? i + 1 : h, 0); };
  return { id: `spire-${row.id}-${seed}-${r}-${worn}`, name: 'Spire', w, h: w, hidden: true, draw(g) {
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      const h = high(x, y);
      if (!h) continue;
      const to = high(Math.round(x + LIGHT[0] * 1.6), Math.round(y + LIGHT[1] * 1.6)), back = high(Math.round(x - LIGHT[0] * 1.6), Math.round(y - LIGHT[1] * 1.6)), split = Math.abs(crack(x / 11, y / 11, 0.4) - 0.5);
      g.fillStyle = split < CRACK[worn] ? split < CRACK[worn] * 0.5 && worn > 1 ? vein : DARK : to < h ? light[h - 1] : back < h ? dark : tone[h - 1];
      g.fillRect(x, y, 1, 1);
    }
  } };
}
