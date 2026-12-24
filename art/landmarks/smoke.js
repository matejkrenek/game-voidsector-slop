// Smoke that rises from a place and drifts away
export function smoke(g, x, y, t, { n = 7, up = 60, wide = 9, color = '#8a8f8f', alpha = 0.22, turn = -0.7 } = {}) {
  for (let i = 0; i < n; i++) { const f = (t * 0.16 + i / n) % 1, d = f * up; g.disc(x + Math.cos(turn) * d + Math.sin(f * 7 + i) * 3, y + Math.sin(turn) * d, wide * (0.35 + f), color, { alpha: alpha * (1 - f) }); }
}
