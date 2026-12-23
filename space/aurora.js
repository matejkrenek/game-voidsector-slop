// A polar light from its row and a seed: a few curtains of rays hanging on waving lines. Where a curtain folds over itself, it shines more
import { random } from 'engine';
import { TAU, clamp, glowSprite, wave } from './glow.js';

export function auroraSprite(row, seed = 1) {
  const rnd = random('aurora', row.id, seed), W = Math.round(row.width), H = Math.round(row.height), count = Math.round(row.curtains);
  const deep = H * 0.17 + 4;   // how far down the waves of a line reach
  const curtains = Array.from({ length: count }, (_, i) => ({
    base: (H - deep) * (count > 1 ? 0.66 + 0.34 * i / (count - 1) : 1), tall: H * (0.5 + rnd() * 0.25), from: rnd() * 0.18, to: 1 - rnd() * 0.18, power: 0.75 + 0.45 * rnd(),
    bend: [1, 2.3, 4.1].map((k, j) => ({ k: k * (0.8 + rnd() * 0.5), turns: rnd.pick([-1, 1]), phase: rnd() * TAU, x: [13, 8, 4][j] * row.folds, y: [0.1, 0.045, 0.02][j] * H })),
    rays: [9, 23, 47].map(k => ({ k: k * (0.8 + rnd() * 0.4) * W / 220, turns: rnd.pick([-2, -1, 1, 2]), phase: rnd() * TAU }))
  }));
  return glowSprite({
    id: `aurora-${row.id}-${seed}`, name: row.name, w: W, h: H, colors: [row.color, row.second], rough: 0.5, calm: true,
    *light(frame, put) {
      for (const c of curtains) {
        const steps = W * 3;
        for (let i = 0; i < steps; i++) {
          if (i % 40 === 39) yield;
          const s = i / steps, u = s * TAU;
          let x = (c.from + (c.to - c.from) * s) * W, y = c.base, ray = 0;
          for (const b of c.bend) { const a = u * b.k + b.phase; x += wave(frame, b.turns, a) * b.x; y += wave(frame, b.turns, a + 1.9) * b.y; }
          for (const r of c.rays) ray += wave(frame, r.turns, u * r.k + r.phase) / 3;
          const fade = clamp(Math.min(s, 1 - s) * 5), strong = c.power * row.bright * fade * (1 - row.rays * (0.5 - 0.5 * ray) * 1.3) * 0.4, foot = Math.round(y), tall = Math.min(foot + 1, c.tall * (0.55 + 0.45 * ray * row.rays + 0.2 * fade)), col = Math.round(x);
          if (strong <= 0 || tall < 2) continue;
          for (let d = -3; d < tall; d++) { const k = d / tall; put(col, foot - d, strong * (d < 0 ? 0.6 + d * 0.18 : (1 - k) ** 1.35), clamp(k * 1.5 - 0.1)); }
        }
      }
    }
  });
}
