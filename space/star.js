// A bright star, or a cluster of them, from its row and a seed: a core with rays that grow and shrink
import { random } from 'engine';
import { TAU, glowSprite, wave } from './glow.js';

export function starSprite(row, seed = 1) {
  const rnd = random('star', row.id, seed), count = Math.round(row.count), size = Math.round(row.size), far = count > 1 ? row.spread : 0, side = Math.ceil(size * 2 + far * 2) + 3, m = (side - 1) / 2;
  const stars = Array.from({ length: count }, (_, i) => {
    const a = rnd() * TAU, d = i || count < 3 ? Math.sqrt(rnd()) * far : 0;
    return { x: Math.round(m + Math.cos(a) * d), y: Math.round(m + Math.sin(a) * d), size: size * (i ? 0.2 + rnd() * 0.6 : 1), hue: i ? rnd() : 0, turns: 1 + Math.floor(rnd() * 2), phase: rnd() * TAU };
  });
  return glowSprite({
    id: `star-${row.id}-${seed}`, name: row.name, w: side, h: side, colors: [row.color, row.second],
    *light(frame, put) {
      for (const s of stars) {
        yield;
        const live = 1 - row.twinkle * (0.5 + 0.5 * wave(frame, s.turns, s.phase)) * 0.75, long = Math.max(1, s.size * live), halo = Math.max(1.2, s.size * 0.42);
        for (let y = -Math.ceil(s.size); y <= s.size; y++) for (let x = -Math.ceil(s.size); x <= s.size; x++) {
          const d = Math.hypot(x, y), cross = !x || !y ? 1 - d / long : 0, slant = row.rays > 4 && Math.abs(x) === Math.abs(y) ? (1 - d / (long * 0.6)) * 0.7 : 0;
          put(s.x + x, s.y + y, Math.max(d < 0.5 || d < s.size * 0.16 ? 1.1 : 0, row.rays ? cross * 0.95 : 0, row.rays ? slant : 0, 0.55 * live * Math.exp(-((d / halo) ** 2) * 1.6)), s.hue + d / s.size * 0.8);
        }
      }
    }
  });
}
