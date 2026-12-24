// Bones of creatures that nobody has ever seen alive.
// Format in index.js
import { PAL, bar, both, box, disc, octagon, poly, ring } from '../../space/relief.js';

const TAU = Math.PI * 2;

export default [
  // Something enormous on its back, the ship flies under its ribs
  { id: 'leviathan', w: 900, h: 480, make(o, ground) {
    const { n, rnd } = o, back = u => Math.sin(u / 170) * 34;
    o.stain(box(-440, -220, 440, 220), '#080d06', 0.42, (u, v) => (Math.hypot((u - 10) / 330, (v - back(u)) / 130) + (n(u / 28, v / 28, 0.5) - 0.5) * 0.5) < 1 ? 1 : 0);
    // The spine and the feet of the ribs in the ground
    for (let i = 0; i < 25; i++) { const u = -205 + i * 24, r = 15 - Math.max(0, i - 12) * 0.85, v = back(u), a = Math.atan2(back(u + 8) - v, 8); o.at(u, v, a, () => { if (r > 7) for (const s of [-1, 1]) o.put(poly([[-4, s * r * 0.6], [4, s * r * 0.6], [7, s * r * 1.7], [1, s * r * 1.7]]), 10, PAL.bone); o.put(box(-10, -r, 9, r, 5), 16, PAL.bone, { tone: (x, y) => o.lit(0, y / r) }); o.put(box(-7, -3, 7, 3), 22, PAL.bone, { tone: () => 0 }); }); }
    // The skull
    o.at(-292, back(-292) + 8, 0.12, () => {
      o.put(poly([[78, -34], [40, -64], [-20, -60], [-92, -30], [-124, -9], [-124, 9], [-92, 30], [-20, 60], [40, 64], [78, 34]]), (u, v) => 12 + 26 * Math.sqrt(Math.max(0, 1 - (v / 68) ** 2)), PAL.bone, { tone: (u, v) => o.lit((u + 10) / 260, v / 62) - (Math.abs(Math.abs(v) - 9 - (u + 120) * 0.08) < 1 ? 1 : 0) });
      for (const s of [-1, 1]) { o.put(poly([[-6, s * 24], [26, s * 22], [40, s * 38], [18, s * 50], [-4, s * 42]]), 6, PAL.dark); o.put(poly([[-84, s * 8], [-62, s * 10], [-66, s * 19], [-82, s * 17]]), 8, PAL.dark); for (let i = 0; i < 7; i++) o.put(poly([[-100 + i * 13, s * (27 + i * 4.6)], [-92 + i * 13, s * (30 + i * 4.6)], [-100 + i * 13, s * (40 + i * 5)]]), 8, PAL.bone, { tone: () => 1 }); for (let i = 0; i < 2; i++) o.put(poly([[50, s * (50 - i * 6)], [60, s * (44 - i * 6)], [128 - i * 30, s * (96 - i * 8)]]), 22, PAL.bone); }
    });
  }, over(o) {
    const back = u => Math.sin(u / 170) * 34;
    for (let i = 0; i < 11; i++) { const u = -178 + i * 34, v = back(u), long = 150 * Math.sin((i + 2.2) / 13.6 * Math.PI) ** 0.7; for (const s of [-1, 1]) { if (i === 7 && s > 0) continue; const cut = i === 4 && s < 0 ? 0.55 : 1; let from = [u, v + s * 12]; for (let k = 1; k <= 18 * cut; k++) { const q = k / 18, to = [u + 46 * q * q - 8 * q, v + s * (12 + (long - 12) * Math.sin(q * 1.62))], half = 6.2 - 3.6 * q; o.put(bar(...from, ...to, half), (a, b) => 8 + 6 * (1 - q), PAL.bone, { tone: () => (s < 0 ? 0 : -1) + (q > 0.85 ? -1 : 0) }); from = to; } } }
  } },

  // Seven arms around one shell
  { id: 'star', w: 760, h: 720, make(o) {
    const { n, rnd } = o, ARMS = 7;
    o.stain(disc(0, 0, 330), '#070b0a', 0.42, (u, v) => { const a = Math.atan2(v, u), d = Math.hypot(u, v); return d + (n(u / 26, v / 26, 0.5) - 0.5) * 90 < 190 + 60 * Math.cos(a * ARMS) ? 1 : 0; });
    // Arms, every one curls its own way. One has been torn off
    for (let k = 0; k < ARMS; k++) {
      let a = k / ARMS * TAU + 0.2, x = Math.cos(a) * 74, y = Math.sin(a) * 74;
      const bend = (k === 5 ? -1 : 1) * (0.035 + rnd() * 0.06), long = k === 4 ? 9 : 21;
      for (let i = 0; i < long; i++) {
        const r = 19 - i * 0.78;
        if (k === 2 && i > 12 && i < 15) { x += Math.cos(a) * 12; y += Math.sin(a) * 12; continue; }
        o.at(x, y, a, () => { for (const s of [-1, 1]) if (r > 7) o.put(poly([[-3, s * r * 0.7], [4, s * r * 0.7], [10, s * r * 1.75], [5, s * r * 1.75]]), 7 + r * 0.3, PAL.bone, { tone: () => -1 }); o.put(box(-r * 0.42, -r, r * 0.42, r, r * 0.4), (u, v) => 8 + r * 0.9 * Math.sqrt(Math.max(0, 1 - (v / r) ** 2)), PAL.bone, { tone: (u, v) => o.lit(0, v / r) }); o.put(box(-r * 0.5, -1.5, r * 0.5, 1.5), 12 + r, PAL.bone); });
        a += bend * (1 + i * 0.09); x += Math.cos(a) * r * 1.02; y += Math.sin(a) * r * 1.02;
      }
    }
    // The shell of plates, broken in on one side, and holes where eyes were
    const R = 88, broken = (u, v) => n(u / 24 + 5, v / 24, 0.5) + (u + v) / R * 0.12 > 0.62;
    o.put(disc(0, 0, R), 8, PAL.dark); for (let i = 0; i < 14; i++) o.at(0, 0, i / 14 * TAU, () => o.put(box(20, -2, R - 6, 2), 16, PAL.bone, { tone: () => -2 }));
    o.dome(0, 0, R, 50, PAL.bone, { tone: (u, v) => { if (broken(u, v)) return null; const a = (Math.atan2(v, u) + TAU) / TAU * ARMS % 1, d = Math.hypot(u, v) / R; return a < 0.035 || Math.abs(d - 0.44) < 0.014 || Math.abs(d - 0.74) < 0.012 ? -2 : 0; } });
    for (let i = 0; i < ARMS; i++) { const a = (i + 0.5) / ARMS * TAU, x = Math.cos(a) * 53, y = Math.sin(a) * 53; if (broken(x, y)) continue; o.put(disc(x, y, 9.5), 40, PAL.bone, { tone: () => 1 }); o.put(disc(x, y, 7), 14, PAL.dark); }
    o.put(disc(0, 0, 13), 20, PAL.dark); for (let i = 0; i < 9; i++) o.at(0, 0, i / 9 * TAU, () => o.put(poly([[13, -3.4], [13, 3.4], [5, 0]]), 54, PAL.bone, { tone: () => 1 }));
  } },

  // Something long that has rolled up to die
  { id: 'serpent', w: 820, h: 760, make(o) {
    const { n } = o, COUNT = 118, at = i => { const d = Math.sqrt(306 ** 2 - (306 ** 2 - 82 ** 2) * i / COUNT), a = 3.4 - (306 - d) / 224 * TAU * 2.05; return [Math.cos(a) * d, Math.sin(a) * d * 0.9]; };
    o.stain(disc(0, 0, 370), '#070b0a', 0.42, (u, v) => Math.hypot(u, v / 0.9) + (n(u / 30, v / 30, 0.5) - 0.5) * 90 < 330 ? 1 : 0);
    for (let i = COUNT - 1; i >= 3; i--) {
      const f = i / COUNT, r = 5 + 15 * Math.sin((1 - f) ** 0.7 * 2.2) ** 0.8, [x, y] = at(i), [nx, ny] = at(i - 0.5), a = Math.atan2(ny - y, nx - x);
      if (i > 66 && i < 70) continue;   // a gap
      o.at(x, y, a, () => {
        // Ribs lie flat, bent back
        if (i % 2 && r > 8) for (const s of [-1, 1]) { const long = r * 2.1; o.put(bar(0, s * r * 0.6, -r * 0.35, s * long * 0.72, 2.6), 9, PAL.bone, { tone: () => s < 0 ? 0 : -1 }); o.put(bar(-r * 0.35, s * long * 0.72, -r * 0.95, s * long, 1.9), 7, PAL.bone, { tone: () => -1 }); }
        o.put(box(-7, -r * 0.7, 6, r * 0.7, 3), (u, v) => 8 + r * 0.7 * Math.sqrt(Math.max(0, 1 - (v / r / 0.72) ** 2)), PAL.bone, { tone: (u, v) => o.lit(0, v / r) + (u < -5 ? -1 : 0) }); o.put(poly([[-6, -2], [4, 0], [-6, 2]]), 13 + r, PAL.bone, { tone: () => 1 });
      });
    }
    // The skull, its jaws open
    const [x, y] = at(0), [bx, by] = at(3);
    o.at(x, y, Math.atan2(y - by, x - bx) + 0.12, () => {
      for (const s of [-1, 1]) { o.put(poly([[0, s * 22], [40, s * 40], [92, s * 47], [112, s * 40], [86, s * 34], [44, s * 22], [10, s * 10]]), 13, PAL.bone, { tone: () => s < 0 ? 0 : -1 }); for (let i = 0; i < 6; i++) o.put(poly([[50 + i * 10, s * (30 + i * 1.6)], [57 + i * 10, s * (31 + i * 1.6)], [55 + i * 10, s * (20 + i * 1.6)]]), 15, PAL.bone, { tone: () => 1 }); }
      o.put(poly([[-24, -20], [6, -34], [40, -28], [84, -13], [100, 0], [84, 13], [40, 28], [6, 34], [-24, 20]]), (u, v) => 16 + 24 * Math.sqrt(Math.max(0, 1 - (v / 36) ** 2)), PAL.bone, { tone: (u, v) => o.lit((u - 30) / 200, v / 34) - (Math.abs(v) < 1 ? 1 : 0) });
      for (const s of [-1, 1]) { o.put(poly([[14, s * 11], [34, s * 9], [40, s * 17], [22, s * 25]]), 8, PAL.dark); o.put(poly([[74, s * 3], [86, s * 3], [82, s * 8]]), 8, PAL.dark); o.put(poly([[-18, s * 16], [0, s * 28], [-44, s * 44]]), 24, PAL.bone); }
    });
  } }
];
