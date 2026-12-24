// Monuments that nobody knows who has built. They sleep, only a few lights on them are still on.
// Format in index.js
import { PAL, bar, both, box, disc, octagon, poly, ring } from '../../space/relief.js';

const TAU = Math.PI * 2, CYAN = '#6fffe0', VIOLET = '#b58cff', WELL = ['#0d3a38', '#17655e', '#2aa394', '#6fffe0', '#e0fff8'], BALL = ['#030406', '#07080d', '#0d0e18', '#1b1a30', '#8a7ab8'];
// Sparks that fly up from a place
const rising = (g, p, t, x, y, many, wide = 26) => { for (let i = 0; i < many; i++) { const f = (t * 0.13 + i * 0.381) % 1, a = i * 2.4 + f, d = wide * ((i * 0.618) % 1); g.rect(...p(x + Math.cos(a) * d + f * 16, y + Math.sin(a) * d - f * 70), 1.5, 1.5, CYAN, { alpha: 0.8 * Math.sin(f * Math.PI), add: 1 }); } };

export default [
  // A circle of stones, awake on one side
  { id: 'circle', w: 720, h: 520, make(o, ground) {
    const { n, rnd } = o, worn = (u, v, k = 0.68) => n(u / 19, v / 19, 0.5) > k;
    for (const [a, b, h] of [[176, 214, 5], [104, 150, 8], [0, 78, 12]]) o.put(ring(0, 0, a, b), h, PAL.stone, { tone: (u, v) => { const d = Math.hypot(u, v), c = Math.atan2(v, u) / TAU * (a > 150 ? 48 : a ? 30 : 12), q = Math.abs((c % 1 + 1) % 1 - 0.5) * TAU / (a > 150 ? 48 : a ? 30 : 12) * d; if (worn(u, v, a > 150 ? 0.58 : 0.68)) return null; return q > TAU / (a > 150 ? 96 : a ? 60 : 24) * d - 0.9 || Math.abs(d - (a + b) / 2) < 0.7 ? -1 : 0; } });
    for (let i = 0; i < 4; i++) o.at(0, 0, i * TAU / 4 + 0.4, () => o.put(box(76, -13, 214, 13), 9, PAL.stone, { tone: (u, v) => worn(u, v, 0.72) ? null : Math.abs(v) < 1.2 ? -2 : Math.abs(u % 17) < 0.8 ? -1 : 0 }));
    // Lines of light: awake on one side, dark on the other
    for (let i = 0; i < 200; i++) { const a = i / 200 * TAU, on = a < 3.6; if (rnd() > 0.2) o.at(0, 0, a, () => { if (on) o.lamp(127, 0, CYAN, { r: 7, alpha: 0.32 }); else o.put(box(126, -1, 128, 1), 8, PAL.dark); }); }
    // The well in the middle
    o.put(disc(0, 0, 44), 18, PAL.stone, { tone: (u, v) => Math.abs((Math.atan2(v, u) / TAU * 8 % 1 + 1) % 1 - 0.5) > 0.46 ? -1 : 0 }); o.put(disc(0, 0, 33), 8, PAL.dark); o.put(disc(0, 0, 26), 2, ['#0d3a38', '#17655e', '#2aa394', '#6fffe0', '#e0fff8'], { tone: (u, v) => Math.round((n(u / 9, v / 9, 0.5) - 0.62) * 7) - (Math.hypot(u, v) > 20 ? 1 : 0) }); o.lamp(0, 0, CYAN, { size: 0, r: 95, beat: 0.5, alpha: 0.6 });
    // Stones: five are awake, one has fallen
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.18; if (i === 6) { o.at(Math.cos(a) * 200, Math.sin(a) * 200, a + 0.5, () => { o.put(box(-46, -11, 4, 11, 4), 14, PAL.stone); o.put(box(10, -12, 32, 9, 5), 11, PAL.stone); }); continue; }
      o.at(Math.cos(a) * 164, Math.sin(a) * 164, a, () => { o.put(box(-16, -20, 16, 20, 5), 13, PAL.stone); o.put(box(-10, -14, 10, 14, 4), 82, PAL.stone, { tone: () => 1 }); o.put(box(-6, -10, 6, 10, 3), 88, PAL.stone, { tone: () => 1 }); if (i < 5) { o.lamp(0, 0, CYAN, { size: 0, r: 42, beat: 0.6, alpha: 0.6 }); for (let k = -6; k <= 6; k += 3) o.lamp(0, k, i < 5 ? '#c8fff4' : CYAN, { size: 2, r: 7, alpha: 0.5 }); } else o.put(box(-1, -7, 1, 7), 87, PAL.dark); }); }
    for (let i = 0; i < 16; i++) { const a = rnd() * TAU, d = 225 + rnd() * 30, r = 3 + rnd() * 8; o.at(Math.cos(a) * d, Math.sin(a) * d, rnd() * 6, () => o.put(box(-r, -r * 0.7, r, r * 0.7, r * 0.4), r, PAL.stone)); }
  }, live(g, p, t) { for (let i = 0; i < 26; i++) { const f = (t * 0.12 + i * 0.381) % 1, a = i * 2.4 + f * 3, d = 40 + f * 150; g.rect(...p(Math.cos(a) * (190 - d), Math.sin(a) * (190 - d)), 1.5, 1.5, CYAN, { alpha: 0.8 * Math.sin(f * Math.PI), add: 1 }); } } },

  // A pyramid of steps, a part of it lies under the sand
  { id: 'pyramid', w: 760, h: 720, make(o, ground) {
    const { n, rnd } = o, STEPS = 8, R = 176;
    o.stain(box(-300, -290, 300, 290), '#05090b', 0.4, (u, v) => Math.max(Math.abs(u), Math.abs(v)) + (n(u / 24, v / 24, 0.5) - 0.5) * 60 < 236 ? 1 : 0);
    o.at(0, 0, 0.3, () => {
      o.put(box(-R - 34, -R - 34, R + 34, R + 34), 4, PAL.stone, { tone: (u, v) => n(u / 21, v / 21, 0.5) > 0.6 ? null : Math.abs(u % 26) < 0.8 || Math.abs(v % 26) < 0.8 ? -1 : 0 });
      for (let i = 0; i < STEPS; i++) { const r = R - i * 19; o.put(box(-r, -r, r, r), 14 + i * 11, PAL.stone, { tone: (u, v) => { const e = r - Math.max(Math.abs(u), Math.abs(v)), along = Math.abs(u) > Math.abs(v) ? v : u; return n(u / 7 + i * 9, v / 7, 0.5) > 0.76 && e < 6 ? null : (e < 2 ? 1 : 0) - (Math.abs((along + i * 13) % 31) < 0.8 ? 1 : 0); } }); }
      // Stairs on four sides
      for (let k = 0; k < 4; k++) o.at(0, 0, k * TAU / 4, () => { o.put(box(30, -15, R + 14, 15), u => 12 + (R + 14 - u) * 0.56, PAL.stone, { tone: (u, v) => (Math.abs(v) > 12 ? 1 : Math.floor(u / 4) % 2 ? -1 : 0) }); });
    });
    // The open top and four needles around
    o.at(0, 0, 0.3, () => {
      o.put(box(-34, -34, 34, 34, 8), 102, PAL.stone, { tone: () => 1 }); o.put(box(-24, -24, 24, 24, 6), 60, PAL.dark); o.put(box(-17, -17, 17, 17, 4), 40, WELL, { tone: (u, v) => Math.round((n(u / 8, v / 8, 0.5) - 0.6) * 6) }); o.lamp(0, 0, CYAN, { size: 0, r: 74, beat: 0.4, alpha: 0.55 });
      for (const [i, [x, y]] of [[-1, -1], [1, -1], [1, 1], [-1, 1]].entries()) {
        const u = x * (R + 20), v = y * (R + 20);
        if (i === 2) { o.at(u, v, 0.9, () => { o.put(box(-14, -14, 10, 14, 4), 16, PAL.stone); o.put(box(16, -9, 74, 9, 3), 15, PAL.stone, { tone: a => Math.abs(a % 17) < 1 ? -1 : 0 }); }); continue; }
        o.put(box(u - 17, v - 17, u + 17, v + 17, 5), 12, PAL.stone); o.put(box(u - 9, v - 9, u + 9, v + 9, 3), 74, PAL.stone, { tone: () => 1 }); o.put(box(u - 4, v - 4, u + 4, v + 4), 82, PAL.dark); if (i < 2) o.lamp(u, v, CYAN, { size: 2, r: 20, beat: 0.4, alpha: 0.6 });
      }
      for (const r of [60, 98, 136]) for (let i = -2; i <= 2; i++) if (rnd() > 0.35) o.lamp(-r - 8, i * r * 0.32 + 16, CYAN, { r: 8, alpha: 0.35 });
    });
    const x = 150, y = 176, mound = (u, v) => 1 - Math.hypot((u - x) / 190, (v - y) / 96) - (n(u / 38, v / 38, 0.5) - 0.5) * 0.8 - (n(u / 10, v / 10, 0.5) - 0.5) * 0.16;
    o.put(box(-120, 40, 379, 330), (u, v) => 3 + 66 * Math.max(0, mound(u, v)), ground, { under: true, tone: (u, v) => mound(u, v) < 0 ? null : n(u / 40, v / 9, 0.5) > 0.54 ? 1 : 0 });
    for (let i = 0; i < 22; i++) { const a = rnd() * TAU, d = 235 + rnd() * 50, r = 3 + rnd() * 9; o.at(Math.cos(a) * d, Math.sin(a) * d, rnd() * 6, () => o.put(box(-r, -r * 0.7, r, r * 0.7, r * 0.3), r, PAL.stone)); }
  }, live(g, p, t) { rising(g, p, t, 0, 0, 18); } },

  // A gate as large as a ship, lying on the ground. A quarter of it is gone
  { id: 'gate', w: 740, h: 640, make(o, ground) {
    const { n, rnd } = o, A = 158, B = 214, M = (A + B) / 2, gone = a => a > 0.35 && a < 1.25, turn = (u, v) => (Math.atan2(v, u) + TAU) % TAU;
    o.stain(disc(0, 0, 268), '#05090b', 0.45, (u, v) => Math.hypot(u, v) + (n(u / 20, v / 20, 0.5) - 0.5) * 60 < 246 ? 1 : 0);
    // A bowl of glass inside, molten once
    o.put(disc(0, 0, A - 6), 1, PAL.dark, { tone: (u, v) => { const d = Math.hypot(u, v), c = n(u / 26, v / 26, 0.5); return d > A - 26 + n(u / 12, v / 12, 0.5) * 24 ? null : Math.abs(c - 0.5) < 0.012 ? 2 : c > 0.62 ? 1 : 0; } });
    o.stain(disc(0, 0, 120), CYAN, 0.12, (u, v) => Math.max(0, 1 - Math.hypot(u, v) / 120));
    const round = [[-B, -B, B, B], (u, v) => { const d = Math.hypot(u, v); return d > A && d < B && !(gone(turn(u, v) + (n(d / 9, 4, 0.5) - 0.5) * 0.16)); }];
    o.put(round, (u, v) => 20 + 34 * Math.sqrt(Math.max(0, 1 - ((Math.hypot(u, v) - M) / 29) ** 2)), PAL.stone, { tone: (u, v) => { const d = Math.hypot(u, v), s = (d - M) / 29, c = turn(u, v) / TAU * 36 % 1; return o.lit(u / d * s, v / d * s) - (c < 0.05 || Math.abs(Math.abs(s) - 0.52) < 0.03 ? 2 : 0) - (n(u / 9, v / 9, 0.5) > 0.7 ? 1 : 0); } });
    // Its signs. A few of them have not gone out
    for (let i = 0; i < 36; i++) { const a = (i + 0.5) / 36 * TAU; if (gone(a) || gone(a + 0.12) || gone(a - 0.12)) continue; o.at(0, 0, a, () => { const on = i > 18 && i < 27; for (const [x, y] of [[M - 7, -4], [M - 2, 2], [M + 5, -2], [M + 1, -7], [M - 6, 5]]) if (rnd() > 0.35) { if (on) o.lamp(x, y, '#c8fff4', { size: 2, r: 8, alpha: 0.4 }); else o.put(box(x, y, x + 3, y + 3), 52, PAL.dark); } }); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.17; if (gone(a)) continue; o.at(0, 0, a, () => { o.put(box(A - 14, -15, B + 18, 15, 5), 58, PAL.stone, { tone: (u, v) => Math.abs(v) < 1.4 ? -2 : 0 }); o.put(box(B - 2, -9, B + 30, 9, 4), 30, PAL.stone); if (i > 4 && i < 7) o.lamp(M, 0, CYAN, { size: 0, r: 44, beat: 0.5, alpha: 0.55 }); }); }
    // The missing piece fell apart next to it
    for (const [x, y, a, r] of [[186, 178, 0.5, 34], [232, 128, 1.3, 22], [130, 232, 2.2, 26], [250, 214, 0.2, 15], [176, 118, 2.9, 14]]) o.at(x, y, a, () => o.put(box(-r, -r * 0.62, r, r * 0.62, r * 0.3), (u, v) => 8 + r * 0.7 * Math.sqrt(Math.max(0, 1 - (v / r / 0.63) ** 2)), PAL.stone, { tone: (u, v) => o.lit(0, v / r) - (Math.abs(u) < 1 ? 1 : 0) }));
    const mound = (u, v) => 1 - Math.hypot((u + 170) / 150, (v - 150) / 84) - (n(u / 32, v / 32, 0.5) - 0.5) * 0.8 - (n(u / 9, v / 9, 0.5) - 0.5) * 0.2;
    o.put(box(-368, 20, 20, 300), (u, v) => 3 + 62 * Math.max(0, mound(u, v)), ground, { under: true, tone: (u, v) => mound(u, v) < 0 ? null : n(u / 36, v / 9, 0.5) > 0.54 ? 1 : 0 });
  }, live(g, p, t) { rising(g, p, t, 0, 0, 22, 100); } },

  // Needles in a spiral around a black ball that nothing holds
  { id: 'spiral', w: 700, h: 660, make(o) {
    const { n, rnd } = o, COUNT = 46, at = i => { const f = i / COUNT, a = f * TAU * 2.35 + 0.6, d = 62 + 228 * f; return [Math.cos(a) * d, Math.sin(a) * d, a, f]; };
    // A paved way along it
    for (let i = 0; i < COUNT * 3; i++) { const [x, y, a] = at(i / 3 + 0.4), d = Math.hypot(x, y); o.at(x / d * (d - 24), y / d * (d - 24), a, () => o.put(box(-13, -6, 13, 6, 2), 3, PAL.stone, { tone: (u, v) => n(x / 17 + u / 9, y / 17 + v / 9, 0.5) > 0.6 ? null : Math.abs(v) > 5 ? -1 : 0 })); }
    for (let i = COUNT - 1; i >= 0; i--) {
      const [x, y, a, f] = at(i), high = 88 - 66 * f, r = 12 - 6 * f;
      if (rnd() < 0.12 * f + 0.03) { o.at(x, y, a + rnd(), () => { o.put(box(-r, -r, r, r, 3), 6, PAL.stone); o.put(box(r + 3, -r * 0.6, r + 6 + high * 0.6, r * 0.6), r, PAL.stone); }); continue; }
      o.at(x, y, a, () => { o.put(octagon(0, 0, r * 1.7, 6, 0), 7, PAL.stone); o.put(octagon(0, 0, r, 6, 0), high * 0.8, PAL.stone, { tone: (u, v) => u < 0 ? 1 : 0 }); o.put(octagon(0, 0, r * 0.62, 6, 0), high, PAL.stone, { tone: () => 1 }); if (i < 15) o.lamp(0, 0, i < 8 ? '#e0c8ff' : VIOLET, { size: 2, r: 17 - i * 0.6, beat: 0.5, alpha: 0.55 }); });
    }
    o.stain(disc(0, 0, 50), '#030507', 0.75, (u, v) => Math.min(1, (50 - Math.hypot(u, v)) / 12));
    o.put(ring(0, 0, 40, 46), 9, PAL.stone, { tone: (u, v) => Math.abs((Math.atan2(v, u) / TAU * 18 % 1 + 1) % 1 - 0.5) > 0.44 ? -1 : 0 });
  }, over(o) { o.dome(0, 0, 27, 26, BALL); o.lamp(0, 0, VIOLET, { size: 0, r: 62, beat: 0.5, alpha: 0.5 }); },
    live(g, p, t) { const [x, y] = p(0, 0); for (let i = 0; i < 20; i++) { const f = (t * 0.1 + i * 0.381) % 1, a = i * 2.4 - f * 4, d = 34 + (1 - f) * 120; g.rect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.5, 1.5, VIOLET, { alpha: 0.8 * Math.sin(f * Math.PI), add: 1 }); } } }
];
