// What is left of people on planets: wrecks of large ships and a research station that a garden has grown over. Nobody lives there any more.
// Format in index.js
import { PAL, bar, both, box, disc, octagon, poly, ring } from '../../space/relief.js';
import { smoke } from './smoke.js';

const TAU = Math.PI * 2, AMBER = '#ffb84a', CYAN = '#6fffe0', RED = '#ff4d40', GREEN = '#7dffb0', FIRE = '#ff8a3c';

export default [
  // A colony ship that broke in two when it fell
  { id: 'wreck', w: 940, h: 560, make(o, ground) {
    const { n } = o, torn = (u, v, k) => (n(u / 9 + 40, v / 9, 0.5) - 0.5) * k;
    const hull = (u0, u1, half, nose) => [[u0 - 30, -half, u1 + 30, half], (u, v) => { const w = half * (nose ? Math.sqrt(Math.max(0, Math.min(1, (u - u0) / 150))) ** 0.9 : 1); return Math.abs(v) < w && u > u0 + (nose ? 0 : torn(3, v, 46)) && u < u1 + (nose ? torn(9, v, 46) : 0); }];
    const part = (u0, u1, half, nose, seed) => {
      const shape = hull(u0, u1, half, nose), hole = (u, v) => n(u / 34 + seed, v / 26, 0.5) > 0.6 || Math.abs(v) < half * 0.55 && (nose ? u > u1 - 48 + torn(u, 5, 30) : u < u0 + 46 + torn(u, 7, 30));
      // Decks inside, then the plates that are left over them
      o.put(shape, 9, PAL.dark, { tone: (u, v) => Math.abs(v) < 5 ? 1 : 0 });
      for (let u = Math.ceil(u0 / 26) * 26; u < u1; u += 26) o.put(both(box(u, -half + 6, u + 3, half - 6), shape), 17, PAL.rust, { tone: () => -1 });
      for (const v of [-half * 0.5, half * 0.5 - 3]) o.put(both(box(u0, v, u1, v + 3), shape), 15, PAL.rust);
      o.put(shape, (u, v) => 14 + 34 * Math.sqrt(Math.max(0, 1 - (v / half) ** 2)), PAL.steel, { tone: (u, v) => hole(u, v) ? null : o.lit(0, v / half) - (((u % 26) + 26) % 26 < 1.3 || Math.abs(Math.abs(v) - half * 0.42) < 0.8 ? 1 : 0) });
      o.paint(shape, PAL.rust, (u, v) => n(u / 22 + 90, v / 17 + seed, 0.5) > 0.64 && !hole(u, v) ? o.lit(0, v / half) : null);
      o.paint(box(u0, -half * 0.2, u1, half * 0.2), PAL.white, (u, v) => hole(u, v) || !shape[1](u, v) || n(u / 12, v / 9, 0.5) < 0.42 || u - u0 > (nose ? 1e3 : 150) ? null : o.lit(0, v / half) - 1);
    };
    // The furrow it ploughed
    o.at(0, 0, -0.2, () => {
      o.stain(box(-150, -86, 470, 92), '#0b0806', 0.5, (u, v) => Math.abs(v) + torn(u, v, 26) + (n(u / 60, 3, 0.5) - 0.5) * 26 < 74 ? Math.min(1, (470 - u) / 160) : 0);
      const crest = (u, v) => Math.abs(v) - 86 - (n(u / 44, v > 0 ? 5 : 9, 0.5) - 0.5) * 34, bank = (u, v) => { const end = Math.min(1, Math.max(0, (u + 170) / 60), Math.max(0, (450 - u) / 130)); return end ? Math.min(1, Math.abs(crest(u, v)) / (9 + n(u / 23, v > 0 ? 15 : 19, 0.5) * 22) / end + (n(u / 8, v / 8, 0.5) - 0.5) * 0.35) : 1; };
      o.put(box(-170, -170, 470, 170), (u, v) => 13 * (1 - bank(u, v)) + 1, ground, { tone: (u, v) => bank(u, v) >= 1 ? null : (crest(u, v) > 0) === (v < 0) ? 1 : 0 });
      for (let i = 0; i < 70; i++) { const u = -60 + o.rnd() * 500, v = (o.rnd() - 0.5) * 240, r = 2 + o.rnd() ** 3 * 9; o.at(u, v, o.rnd() * 6, () => o.put(box(-r, -r * 0.4, r, r * 0.5), 3, o.rnd() < 0.5 ? PAL.steel : PAL.rust)); }
    });
    o.at(-190, 45, -0.12, () => {
      part(-235, 95, 68, true, 0);
      o.put(box(-150, -14, -95, 14, 6), 58, PAL.steel); o.put(box(-146, -10, -112, 10, 4), 60, PAL.dark); for (const v of [-6, 0, 6]) o.lamp(-116, v, AMBER, { size: 2, r: 12, beat: 2.3 });
      for (const [u, v] of [[20, -20], [46, 18], [68, -8]]) o.lamp(u, v, FIRE, { size: 2, r: 22, beat: 5, alpha: 0.7 });
    });
    o.at(215, -78, -0.36, () => {
      for (const s of [-1, 1]) { o.put(poly([[40, s * 60], [120, s * 128], [176, s * 128], [168, s * 60]]), (u, v) => 26 - (Math.abs(v) - 60) * 0.2, PAL.steel, { tone: u => u % 18 < 1.2 ? -1 : 0 }); o.lamp(170, s * 122, RED, { size: 2, r: 14, beat: 1 }); }
      part(-85, 175, 72, false, 9);
      for (const v of [-42, 0, 42]) { o.tube(176, v, 216, v, 17, 26, PAL.steel, { every: 9, base: 6 }); o.put(disc(222, v, 21), 34, PAL.steel); o.put(disc(224, v, 15), 6, PAL.dark); }
      for (const [u, v] of [[-50, 10], [-30, -26]]) o.lamp(u, v, CYAN, { size: 2, r: 20, beat: 3 });
    });
    // Sand has covered a part of it
    for (const [x, y, a, b] of [[-250, 118, 190, 40], [-395, 70, 60, 46], [150, 4, 120, 26]]) { const mound = (u, v) => 1 - Math.hypot((u - x) / a, (v - y) / b) - (n(u / 27, v / 27, 0.5) - 0.5) * 0.7 - (n(u / 9, v / 9, 0.5) - 0.5) * 0.2; o.put(box(x - a * 1.5, y - b * 1.5, x + a * 1.5, y + b * 1.5), (u, v) => 4 + 44 * Math.max(0, mound(u, v)), ground, { tone: (u, v) => mound(u, v) < 0 ? null : n(u / 34, v / 8, 0.5) > 0.54 ? 1 : 0 }); }
  }, live(g, p, t) { smoke(g, ...p(-95, 24), t, { up: 130, wide: 15, color: '#1a1614', alpha: 0.4 }); smoke(g, ...p(160, -40), t + 3, { up: 90, wide: 10, color: '#1a1614', alpha: 0.35 }); } },

  // A freighter that came down on its belly and lost its load
  { id: 'freighter', w: 940, h: 540, make(o, ground) {
    const { n, rnd } = o, torn = (v, k) => (n(v / 8 + 7, 3, 0.5) - 0.5) * k, LOAD = [PAL.rust, PAL.yellow, PAL.blue, PAL.white, PAL.red];
    const crate = (p, high = 15) => { o.put(box(-24, -10, 24, 10), high, p, { tone: u => Math.abs(u % 6) < 1.1 ? -1 : 0 }); o.paint(box(-24, -10, -21, 10), p, () => -2); };
    // The furrow
    o.at(0, 0, 0.16, () => {
      const edge = (u, v) => Math.abs(v) - 62 - (n(u / 40, v > 0 ? 5 : 9, 0.5) - 0.5) * 40, fade = u => Math.min(1, Math.max(0, (u + 420) / 200), Math.max(0, (440 - u) / 160));
      o.stain(box(-420, -110, 440, 110), '#0b0908', 0.5, (u, v) => edge(u, v) < 0 ? fade(u) : 0);
      o.put(box(-420, -120, 440, 120), (u, v) => 11 * Math.max(0, 1 - Math.abs(edge(u, v) - 6) / (12 * fade(u) + 0.1)) + 1, ground, { tone: (u, v) => Math.abs(edge(u, v) - 6) > 12 * fade(u) - n(u / 9, v / 9, 0.5) * 8 ? null : v < 0 ? 1 : 0 });
      for (let i = 0; i < 60; i++) { const r = 2 + rnd() ** 3 * 8; o.at(-300 + rnd() * 660, (rnd() - 0.5) * 230, rnd() * 6, () => o.put(box(-r, -r * 0.4, r, r * 0.5), 3, rnd() < 0.5 ? PAL.steel : PAL.rust)); }
    });
    // The engines, torn off
    o.at(276, 62, 0.42, () => {
      const cut = v => -78 + torn(v, 40);
      o.put([[-110, -64, 70, 64], (u, v) => u > cut(v) && Math.abs(v) < 62 - Math.max(0, -u - 40) * 0.3], 26, PAL.steel, { tone: (u, v) => (Math.abs(u % 22) < 1 || Math.abs(v % 31) < 0.8 ? -1 : 0) }); o.paint(box(-110, -64, 70, 64), PAL.rust, (u, v) => n(u / 20 + 50, v / 15, 0.5) > 0.62 && u > cut(v) ? 0 : null);
      for (const v of [-40, 0, 40]) { o.tube(20, v, 84, v, 17, 28, PAL.steel, { every: 8, base: 12 }); o.put(disc(90, v, 19), 40, PAL.rust); o.put(disc(92, v, 13), 5, PAL.dark); }
      o.put(box(-40, -50, -4, 50, 5), 38, PAL.white, { tone: (u, v) => Math.abs(v % 16) < 1 ? -1 : 0 }); o.put(box(-34, -20, -14, 20), 34, PAL.dark);
    });
    // The keel with what is left of the load on it
    o.at(-10, -18, 0.1, () => {
      const on = u => u > -170 + torn(3, 10) && u < 168;
      for (const v of [-36, 34]) o.put(box(-176, v, 170, v + 6), 15, PAL.steel);
      for (let u = -168; u < 170; u += 21) if (rnd() > 0.12) o.put(box(u, -34, u + 4, 36), 12, PAL.rust);
      o.put(box(-180, -6, 178, 6), 20, PAL.steel, { tone: (u, v) => Math.abs(u % 21) < 1.2 ? -1 : 0 });
      for (const [u, v, a, k, h] of [[-128, -22, 0, 0, 34], [-128, 20, 0.04, 3, 34], [-74, -21, 0, 1, 34], [-20, 21, -0.03, 0, 34], [32, -22, 0.1, 2, 34], [88, 24, 0.3, 4, 26], [-74, 22, 0, 0, 48]]) o.at(u, v, a, () => crate(LOAD[k], h));
      if (on(150)) o.at(140, -30, -0.4, () => crate(LOAD[3], 24));
    });
    // What fell off
    for (const [u, v, a, k] of [[-40, 98, 0.6, 1], [40, 118, 2.4, 0], [106, 96, 1.2, 2], [92, 150, 0.1, 3], [-110, 130, 1.9, 0], [-20, 170, 0.3, 4], [170, 176, 0.9, 0], [-60, -104, 0.5, 2], [30, -128, 1.4, 1], [120, -96, 2.8, 0], [196, -118, 0.4, 3]]) o.at(u, v, a, () => { o.stain(box(-30, -15, 30, 15), '#0b0908', 0.35, () => 1); crate(LOAD[k]); });
    o.at(-6, 122, 0.9, () => { o.put(box(-24, -10, 24, 10), 13, PAL.rust); o.put(box(-21, -7, 20, 7), 3, PAL.dark); });
    // The bridge, on its side
    o.at(-262, -54, -0.24, () => {
      const nose = [[-112, -58, 86, 58], (u, v) => u < 70 + torn(v, 34) && Math.abs(v) < 52 * Math.min(1, Math.sqrt(Math.max(0, (u + 112) / 74)))];
      o.put(nose, 9, PAL.dark); o.put(nose, (u, v) => 14 + 30 * Math.sqrt(Math.max(0, 1 - (v / 54) ** 2)), PAL.white, { tone: (u, v) => n(u / 26 + 3, v / 20, 0.5) > 0.66 || u > 44 + torn(v + 9, 30) ? null : o.lit(0, v / 52) - (Math.abs(u % 24) < 1 || Math.abs(Math.abs(v) - 24) < 0.8 ? 1 : 0) });
      o.paint(box(-44, -58, -30, 58), PAL.red, (u, v) => nose[1](u, v) && n(u / 9, v / 9, 0.5) > 0.36 && n(u / 26 + 3, v / 20, 0.5) <= 0.66 ? o.lit(0, v / 52) : null);
      o.put(poly([[-92, -18], [-66, -26], [-66, 26], [-92, 18]]), 44, PAL.dark, { tone: (u, v) => Math.abs(v % 9) < 0.8 ? 2 : 0 });
      o.put(box(-14, -12, 26, 12, 4), 50, PAL.steel); o.put(bar(6, -4, 34, -46, 1.6), 58, PAL.steel); o.lamp(8, 0, RED, { size: 2, r: 15, beat: 0.5 });
    });
    for (const [x, y, a, b] of [[-330, 26, 110, 30], [-30, 34, 130, 20], [250, 148, 90, 26]]) { const mound = (u, v) => 1 - Math.hypot((u - x) / a, (v - y) / b) - (n(u / 27, v / 27, 0.5) - 0.5) * 0.7 - (n(u / 9, v / 9, 0.5) - 0.5) * 0.2; o.put(box(x - a * 1.5, y - b * 1.5, x + a * 1.5, y + b * 1.5), (u, v) => 4 + 40 * Math.max(0, mound(u, v)), ground, { tone: (u, v) => mound(u, v) < 0 ? null : n(u / 34, v / 8, 0.5) > 0.54 ? 1 : 0 }); }
  } },

  // A station under domes, the forest has grown into it
  { id: 'garden', w: 760, h: 500, make(o, ground) {
    const { n, rnd } = o, domes = [[-40, -10, 92, 46, 1], [-215, -95, 56, 28, 0], [-205, 98, 62, 30, 1], [120, 120, 54, 27, 0], [150, -105, 60, 30, 0]];
    for (const [x, y, r] of domes) o.stain(disc(x, y, r + 26), '#070d0c', 0.45, (u, v) => Math.hypot(u - x, v - y) < r + 14 + n(u / 11, v / 11, 0.5) * 16 ? 1 : 0);
    for (const [x, y] of domes.slice(1)) { o.tube(x, y, -40, -10, 10, 13, PAL.white, { every: 12, base: 4 }); const mx = (x - 40) / 2, my = (y - 10) / 2; o.put(octagon(mx, my, 15), 20, PAL.white); o.put(octagon(mx, my, 10), 18, PAL.steel); }
    // The landing pad
    o.at(285, 60, 0.1, () => { o.put(octagon(0, 0, 66), 5, PAL.concrete, { tone: (u, v) => Math.abs(u % 22) < 0.7 || Math.abs(v % 22) < 0.7 ? -1 : 0 }); o.paint(ring(0, 0, 44, 48), PAL.yellow, (u, v) => n(u / 6, v / 6, 0.5) < 0.42 ? null : 0); o.paint(box(-18, -3, 18, 3), PAL.yellow, () => 0); o.paint(box(-18, -20, -12, 20), PAL.yellow, () => 0); o.paint(box(12, -20, 18, 20), PAL.yellow, () => 0); for (let i = 0; i < 8; i++) o.lamp(Math.cos(i / 8 * TAU + 0.39) * 60, Math.sin(i / 8 * TAU + 0.39) * 60, i !== 3 ? '#4a5a52' : AMBER, i !== 3 ? { r: 0.1, size: 2 } : { size: 2, r: 11, beat: 1.4 }); });
    o.tube(150, -105, 262, 10, 8, 10, PAL.white, { every: 12, base: 3 });
    for (const [x, y, r, high, broken] of domes) {
      o.put(octagon(x, y, r + 9, 12, 0), 9, PAL.white, { tone: (u, v) => (Math.atan2(v - y, u - x) / TAU * 24 % 1 + 1) % 1 < 0.1 ? -1 : 0 });
      o.put(disc(x, y, r + 1), 5, PAL.leaf, { tone: (u, v) => n(u / 7, v / 7, 0.5) > 0.55 ? 1 : -1 });
      // What is in it: beds and paths, trees where the glass is gone
      o.put(both(box(x - r, y - 3, x + r, y + 3), disc(x, y, r)), 6, PAL.concrete); o.put(both(box(x - 3, y - r, x + 3, y + r), disc(x, y, r)), 6, PAL.concrete);
      const hole = (u, v) => broken && n(u / 26 + x, v / 26, 0.5) + ((u - x) - (v - y)) / r * 0.16 > 0.52;
      const pane = (u, v) => { const a = Math.abs(((Math.atan2(v - y, u - x) / TAU * 16) % 1 + 1) % 1 - 0.5) * TAU / 16 * Math.hypot(u - x, v - y), d = Math.hypot(u - x, v - y) / r; return a > TAU / 32 * Math.hypot(u - x, v - y) - 0.9 || Math.abs(d - 0.38) * r < 0.9 || Math.abs(d - 0.72) * r < 0.9; };
      o.put(disc(x, y, r), (u, v) => high * Math.sqrt(1 - Math.min(1, ((u - x) ** 2 + (v - y) ** 2) / r / r)) + 6, PAL.glass, { tone: (u, v) => hole(u, v) || pane(u, v) ? null : o.lit((u - x) / r, (v - y) / r) + (Math.hypot(u - x + r * 0.42, v - y + r * 0.46) < r * 0.13 ? 2 : 0) });
      o.put(disc(x, y, r), (u, v) => high * Math.sqrt(1 - Math.min(1, ((u - x) ** 2 + (v - y) ** 2) / r / r)) + 7, PAL.white, { tone: (u, v) => !pane(u, v) || hole(u, v) && n(u / 4, v / 4, 0.5) < 0.6 ? null : -1 });
      if (broken) for (let i = 0; i < 40; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 1.12, u = x + Math.cos(a) * d, v = y + Math.sin(a) * d, q = 5 + rnd() * 9; if (hole(u, v)) o.put(disc(u, v, q), (s, w) => 14 + q, PAL.leaf, { tone: (s, w) => Math.hypot(s - u, w - v) > q * (0.86 + 0.14 * Math.sin(Math.atan2(w - v, s - u) * 7)) ? null : o.lit((s - u) / q, (w - v) / q) }); }
    }
    // Solar panels, some are gone
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) if (rnd() > 0.22) o.at(-110 + i * 34, -222 + j * 24, 0.06, () => { o.put(box(-14, -8, 14, 8), 8, PAL.blue, { tone: (u, v) => Math.abs(u % 7) < 0.8 || Math.abs(v) < 0.6 ? -1 : u - v * 2 < -14 ? 2 : 0 }); });
    for (const [x, y, w, h] of [[-330, -20, 34, 24], [-320, 30, 24, 34], [20, 190, 40, 22], [230, -175, 30, 30]]) { o.house(x, y, x + w, y + h, 18, PAL.white); o.put(box(x + 6, y + 6, x + 14, y + 12), 21, PAL.steel); }
    o.lamp(-196, -80, AMBER, { size: 2, r: 15, beat: 6 });
    for (const [x, y] of domes.slice(1, 3)) o.lamp((x - 40) / 2, (y - 10) / 2, GREEN, { size: 2, r: 13, beat: 0.8 });
  } }
];
