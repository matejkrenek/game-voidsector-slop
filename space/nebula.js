// A nebula from its row and a seed: a cloud of gas in two colours, light runs slowly through it
import { noise, random } from 'engine';
import { PIECE, clamp, glowSprite, twinkle, twinkler, wave } from './glow.js';

export const NEBULAE = { cloud: 'Cloud', threads: 'Threads', shell: 'Shell' };

export function nebulaSprite(row, seed = 1) {
  const rnd = random('nebula', row.id, seed), n = noise('nebula', row.id, seed), W = Math.round(row.size * row.long), H = Math.round(row.size), scale = 3.2 * row.detail;
  let field = null, stars = null;
  function* make() {
    field = []; stars = [];
    for (let y = 0; y < H; y++, yield) for (let x = 0; x < W; x++) {
      const u = (x / (W - 1) - 0.5) * 2, v = (y / (H - 1) - 0.5) * 2, a = u * scale * row.long / 2 + 20, b = v * scale / 2 + 20;
      const wx = n(a * 0.8 + 30, b * 0.8, 0.5) - 0.5, wy = n(a * 0.8, b * 0.8 + 30, 0.5) - 0.5, gas = n(a + wx * 2.4, b + wy * 2.4, 0.55), thread = 1 - Math.abs(n(a + wx * 1.8 + 60, b + wy * 1.8, 0.45) * 2 - 1);
      const d = Math.hypot(u, v) + (wx + wy) * 0.75;   // the edge is torn by the same noise
      const shape = row.kind === 'shell' ? Math.exp(-(((d - 0.6) / 0.17) ** 2)) + 0.16 * clamp(1 - d * 1.5) : clamp((1 - d) * 1.5), edge = clamp((1 - Math.hypot(u, v)) * 5);
      const p = shape * edge * (row.kind === 'threads' ? thread ** 7 * 0.85 + gas * 0.2 : row.kind === 'shell' ? thread ** 3 * 0.65 + gas * 0.3 : clamp(gas * 1.9 - 0.42) * 0.8 + thread ** 9 * 0.25) * row.bright;
      if (p > 0.03) field.push([x, y, p, clamp(row.kind === 'shell' ? (0.85 - d) * 2.2 : (n(a * 0.7 + 90, b * 0.7, 0.4) - 0.5) * 3 + 0.5), (wx - wy) * 9]);
    }
    for (let i = 0; i < row.stars * 24 && field.length; i++) { const [x, y] = rnd.pick(field); stars.push(twinkler(rnd, x, y, 0.35 + rnd() * 0.6, rnd())); }
  }
  return glowSprite({
    id: `nebula-${row.id}-${seed}`, name: row.name, w: W, h: H, colors: [row.color, row.second], rough: 0.45, make,
    *light(frame, put) {
      for (let i = 0; i < field.length; i++) { const [x, y, p, hue, phase] = field[i]; put(x, y, p * (1 + 0.16 * wave(frame, 1, phase)), hue); if (i % PIECE === PIECE - 1) yield; }
      twinkle(stars, frame, put);
    }
  });
}
