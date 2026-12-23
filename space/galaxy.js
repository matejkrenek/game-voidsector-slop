// A far galaxy from its row and a seed: a tilted disc with arms wound around a bright core
import { noise, random } from 'engine';
import { PIECE, TAU, clamp, glowSprite, twinkle, twinkler, wave } from './glow.js';

export const GALAXIES = { spiral: 'Spiral', barred: 'Barred spiral', ring: 'Ring', smooth: 'Smooth' };

export function galaxySprite(row, seed = 1) {
  const rnd = random('galaxy', row.id, seed), n = noise('galaxy', row.id, seed), R = row.size / 2, turn = (row.lean + (rnd() - 0.5) * 50) * Math.PI / 180, start = rnd() * TAU, side = rnd() < 0.5 ? -1 : 1, c = Math.cos(turn), s = Math.sin(turn), flat = row.tilt;
  const W = Math.ceil(2 * R * Math.max(0.3, Math.hypot(c, s * flat))) + 3, H = Math.ceil(2 * R * Math.max(0.3, Math.hypot(s, c * flat))) + 3, mx = (W - 1) / 2, my = (H - 1) / 2, arms = Math.round(row.arms);
  // Place on the disc seen from above, 1 = its edge
  const above = (x, y) => { const a = (x - mx) / R, b = (y - my) / R; return [a * c + b * s, (b * c - a * s) / flat]; };
  const arm = (r, a) => 0.5 + 0.5 * Math.cos(arms * (a * side - start - row.twist * Math.log(r + 0.08)));
  function at(x, y) {
    const [u, v] = above(x, y), r = Math.hypot(u, v), q = Math.hypot(x - mx, y - my) / R, core = 0.95 * Math.exp(-((q / (row.core * 0.32)) ** 1.3));
    if (r > 1.05) return [core, 1];
    const clump = n(u * 5 + 9, v * 5 + 9, 0.55), rim = clamp((1.02 - r) * 4), a = Math.atan2(v, u);
    let disc;
    if (row.kind === 'smooth') disc = 0.75 * Math.exp(-r * 3.1) * (0.9 + clump * 0.2);
    else if (row.kind === 'ring') disc = 0.75 * Math.exp(-(((r - 0.72) / 0.13) ** 2)) * (0.45 + clump) + 0.12 * Math.exp(-r * 2);
    else disc = (0.95 * arm(r, a) ** 2.2 * (0.35 + clump * 1.3) + 0.12) * Math.exp(-r * 1.35);
    if (row.kind === 'barred') { const k = Math.cos(a * side - start - row.twist * Math.log(0.38)), bar = Math.abs(k * r) < 0.34 ? 0.6 * Math.exp(-((r * Math.sqrt(1 - k * k) / 0.075) ** 2)) : 0; disc = Math.max(r < 0.3 ? disc * 0.25 : disc, bar); }
    // Dust: a dark lane along the inner side of the arms, on a disc seen from its edge right across it
    if (row.dust && row.kind !== 'smooth' && row.kind !== 'ring') disc *= 1 - row.dust * 0.8 * (0.5 + 0.5 * Math.cos(arms * (a * side - start - row.twist * Math.log(r + 0.08)) + 2)) ** 5;
    const lane = flat < 0.3 ? row.dust * 0.9 * Math.exp(-(((v * flat - 0.025) / 0.022) ** 2)) * (0.6 + clump * 0.6) : 0;
    return [(disc * rim + core) * (1 - clamp(lane)), clamp(1.25 - r * 2.4 + core)];
  }
  let field = null, stars = null;
  function* make() {
    field = []; stars = [];
    for (let y = 0; y < H; y++, yield) for (let x = 0; x < W; x++) { const [p, hue] = at(x, y); if (p > 0.03) field.push([x, y, p * row.bright, hue, n(x / 9 + 50, y / 9) * 12]); }
    for (let i = 0; i < row.stars * R * 2 && field.length; i++) { const [x, y, p, hue] = rnd.pick(field); if (rnd() < p * 3 + 0.05) stars.push(twinkler(rnd, x, y, 0.25 + rnd() * 0.35, hue)); }
  }
  return glowSprite({
    id: `galaxy-${row.id}-${seed}`, name: row.name, w: W, h: H, colors: [row.color, row.second], make,
    *light(frame, put) {
      for (let i = 0; i < field.length; i++) { const [x, y, p, hue, phase] = field[i]; put(x, y, p * (1 + 0.07 * wave(frame, 1, phase)), hue); if (i % PIECE === PIECE - 1) yield; }
      twinkle(stars, frame, put);
    }
  });
}
