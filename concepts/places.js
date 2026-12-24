// Concepts of places on planets, only to look at: none of them is in the game. Each is a drawing in relief (relief.js), a second one over the ship (`over`) and what moves in it (`live`).
import { PAL, bar, both, box, but, disc, groundTones, octagon, poly, relief, ring } from './relief.js';

const TAU = Math.PI * 2, AMBER = '#ffb84a', CYAN = '#6fffe0', RED = '#ff4d40', WHITE = '#f0fff8', GREEN = '#7dffb0', FIRE = '#ff8a3c';
const smoke = (g, x, y, t, { n = 7, up = 60, wide = 9, color = '#8a8f8f', alpha = 0.22, turn = -0.7 } = {}) => { for (let i = 0; i < n; i++) { const f = (t * 0.16 + i / n) % 1, d = f * up; g.disc(x + Math.cos(turn) * d + Math.sin(f * 7 + i) * 3, y + Math.sin(turn) * d, wide * (0.35 + f), color, { alpha: alpha * (1 - f) }); } };

export const PLACES = [
  // --- 1 A colony ship that broke in two when it fell
  { id: 'wreck', planet: 'desert', w: 940, h: 560, make(o, ground) {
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

  // --- 2 A dead colony under domes, the forest has grown into it
  { id: 'colony', planet: 'forest', w: 760, h: 500, make(o, ground) {
    const { n, rnd } = o, domes = [[-40, -10, 92, 46, 1], [-215, -95, 56, 28, 0], [-205, 98, 62, 30, 1], [120, 120, 54, 27, 0], [150, -105, 60, 30, 0]];
    for (const [x, y, r] of domes) o.stain(disc(x, y, r + 26), '#070d0c', 0.45, (u, v) => Math.hypot(u - x, v - y) < r + 14 + n(u / 11, v / 11, 0.5) * 16 ? 1 : 0);
    for (const [x, y] of domes.slice(1)) { o.tube(x, y, -40, -10, 10, 13, PAL.white, { every: 12, base: 4 }); const mx = (x - 40) / 2, my = (y - 10) / 2; o.put(octagon(mx, my, 15), 20, PAL.white); o.put(octagon(mx, my, 10), 18, PAL.steel); }
    // The landing pad
    o.at(285, 60, 0.1, () => { o.put(octagon(0, 0, 66), 5, PAL.concrete, { tone: (u, v) => Math.abs(u % 22) < 0.7 || Math.abs(v % 22) < 0.7 ? -1 : 0 }); o.paint(ring(0, 0, 44, 48), PAL.yellow, (u, v) => n(u / 6, v / 6, 0.5) < 0.42 ? null : 0); o.paint(box(-18, -3, 18, 3), PAL.yellow, () => 0); o.paint(box(-18, -20, -12, 20), PAL.yellow, () => 0); o.paint(box(12, -20, 18, 20), PAL.yellow, () => 0); for (let i = 0; i < 8; i++) o.lamp(Math.cos(i / 8 * TAU + 0.39) * 60, Math.sin(i / 8 * TAU + 0.39) * 60, i % 3 ? '#4a5a52' : AMBER, i % 3 ? { r: 0.1, size: 2 } : { size: 2, r: 11, beat: 1.4 }); });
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
    for (const [x, y] of [[-215, -95], [150, -105], [120, 120]]) for (let i = 0; i < 5; i++) o.lamp(x + (rnd() - 0.5) * 50, y + (rnd() - 0.5) * 50, AMBER, { size: 2, r: 15, beat: i ? 0 : 6 });
    for (const [x, y] of domes.slice(1)) o.lamp((x - 40) / 2, (y - 10) / 2, GREEN, { size: 2, r: 13, beat: 0.8 });
  } },

  // --- 3 A smelter over a river of lava
  { id: 'smelter', planet: 'lava', w: 760, h: 500, make(o, ground) {
    const { n, rnd } = o, mid = u => Math.sin(u / 90) * 26 + (n(u / 40, 2, 0.5) - 0.5) * 40, away = (u, v) => Math.abs(v - mid(u)) - 30 - (n(u / 17, v / 17, 0.5) - 0.5) * 22;
    o.stain(box(-380, -120, 380, 120), '#07090b', 0.55, (u, v) => { const d = away(u, v); return (d < 12 ? 1 : d < 20 ? 0.5 : 0) * (Math.abs(u) < 320 + n(v / 14, 1, 0.5) * 60 ? 1 : 0); });
    o.stain(box(-380, -120, 380, 120), '#8f2f14', 1, (u, v) => away(u, v) < 0 && Math.abs(u) < 330 + n(v / 14, 1, 0.5) * 50 ? 1 : 0);
    o.stain(box(-380, -120, 380, 120), '#d0592a', 1, (u, v) => away(u, v) < -7 && Math.abs(u) < 325 + n(v / 14, 1, 0.5) * 50 && n(u / 24, v / 8, 0.5) > 0.36 ? 1 : 0);
    o.stain(box(-380, -120, 380, 120), '#ffb35c', 1, (u, v) => away(u, v) < -15 && Math.abs(u) < 320 && n(u / 30, v / 6, 0.5) > 0.56 ? 1 : 0);
    // Piers and the hall across the river
    for (const u of [-120, -10, 100]) for (const v of [-74, 74]) { o.put(octagon(u, v, 25), 14, PAL.concrete); o.put(octagon(u, v, 17), 18, PAL.steel); }
    for (const u of [-120, 100]) { o.put(box(u - 13, -74, u + 13, 74), 26, PAL.steel, { tone: (a, b) => Math.abs(b % 14) < 1 ? -1 : Math.abs(a - u) < 2 ? 1 : 0 }); for (const s of [-10, 9]) o.put(box(u + s, -74, u + s + 2, 74), 30, PAL.rust); }
    o.house(-88, -92, 70, -30, 40, PAL.steel, { cut: 6, tone: (u, v) => Math.abs(u % 12) < 1 ? -1 : 0 }); o.house(-88, 34, 70, 94, 34, PAL.rust, { cut: 6, tone: (u, v) => Math.abs(u % 12) < 1 ? -1 : 0 });
    for (const u of [-66, -26, 14]) { o.put(box(u, -80, u + 26, -42), 46, PAL.dark); for (let k = 0; k < 4; k++) o.put(box(u + 2, -77 + k * 9, u + 24, -72 + k * 9), 44, [ '#5a2410', '#8a3a18', '#c8602a', '#ff9a4a', '#ffd08a'], { tone: () => 0 }); }
    // The crucible in the middle
    o.put(box(-60, -34, 42, 38), 24, PAL.steel, { tone: (u, v) => Math.abs(u % 10) < 0.8 || Math.abs(v % 10) < 0.8 ? -1 : 0 }); o.put(disc(-9, 2, 34), 38, PAL.steel); o.put(ring(-9, 2, 27, 30), 41, PAL.rust); o.put(disc(-9, 2, 25), 30, ['#8f2f14', '#d0592a', '#ff8a3c', '#ffb35c', '#fff0c0'], { tone: (u, v) => Math.round((n(u / 8, v / 8, 0.5) - 0.35) * 6) });
    // Chimneys, tanks and pipes
    for (const [x, y] of [[150, -120], [188, -104], [172, -146]]) { o.put(disc(x, y, 17), 70, PAL.concrete, { tone: (u, v) => o.lit((u - x) / 17, (v - y) / 17) > 0 ? 1 : 0 }); o.put(disc(x, y, 11), 60, PAL.dark); o.lamp(x - 14, y - 6, RED, { size: 2, r: 10, beat: 1 }); }
    for (const [x, y, r] of [[-200, -110, 30], [-252, -76, 22], [-196, 120, 26], [-140, 146, 20]]) { o.put(octagon(x, y, r + 5), 5, PAL.concrete); o.dome(x, y, r, 20, PAL.rust, { grid: 6 }); }
    for (const [a, b, c, d] of [[-200, -110, -88, -70], [70, -60, 150, -120], [-196, 120, -88, 70], [70, 60, 190, 96]]) o.tube(a, b, c, d, 5, 8, PAL.steel, { every: 10, base: 12 });
    // A yard with ingots and a pad
    o.put(box(170, 70, 300, 170, 8), 5, PAL.concrete, { tone: (u, v) => Math.abs(u % 26) < 0.7 || Math.abs(v % 26) < 0.7 ? -1 : 0 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if (rnd() > 0.2) o.put(box(182 + i * 17, 84 + j * 13, 195 + i * 17, 93 + j * 13), 10, rnd() < 0.5 ? PAL.yellow : PAL.steel);
    o.paint(ring(270, 136, 20, 23), PAL.yellow, () => 0);
    for (const [u, v] of [[-88, -92], [68, -92], [-88, 92], [68, 92], [172, 72], [297, 72], [172, 167], [297, 167]]) o.lamp(u, v, AMBER, { size: 2, r: 13, beat: 0.7 });
    for (const u of [-280, -200, -150, 150, 210, 280]) o.lamp(u, mid(u), FIRE, { size: 0, r: 70, beat: 0.6, alpha: 0.32 });
    o.lamp(-9, 2, '#ffb35c', { size: 0, r: 80, beat: 0.8, alpha: 0.6 }); for (const u of [-53, -13, 27]) o.lamp(u, -61, FIRE, { size: 0, r: 34, beat: 0.9, alpha: 0.45 });
  }, live(g, p, t) { for (const [x, y, q] of [[150, -120, 0], [188, -104, 2], [172, -146, 5]]) smoke(g, ...p(x, y), t + q, { up: 150, wide: 17, color: '#5a5350', alpha: 0.3, n: 9 }); for (let i = 0; i < 14; i++) { const f = (t * 0.5 + i * 0.37) % 1; g.rect(...p(-9 + Math.sin(i * 5) * 22 + f * 14, 2 + Math.cos(i * 9) * 18 - f * 34), 1.5, 1.5, '#ffd08a', { alpha: 1 - f, add: 1 }); } } },

  // --- 4 A listening station: the great dish lies in a crater
  { id: 'dishes', planet: 'moon', w: 800, h: 520, make(o, ground) {
    const { n, rnd } = o, R = 142;
    o.put(ring(-90, 0, R - 2, R + 30), (u, v) => 22 - Math.abs(Math.hypot(u + 90, v) - R - 10) * 0.9, ground, { tone: (u, v) => { const d = Math.hypot(u + 90, v), s = d > R + 10 ? 1 : -1; return d > R + 18 + n(u / 9, v / 9, 0.5) * 14 ? null : Math.max(-1, Math.min(2, o.lit((u + 90) / d * s, v / d * s) + 1)); } });
    o.put(disc(-90, 0, R), 0.2, PAL.white, { tone: (u, v) => { const x = (u + 90) / R, y = v / R, d = Math.hypot(x, y), gone = n(u / 15 + 8, v / 15, 0.5) > 0.7, a = Math.atan2(y, x); if (gone) return -2; const line = Math.abs((d * 9) % 1 - 0.5) > 0.44 || Math.abs((a / TAU * 36 % 1 + 1) % 1 - 0.5) * TAU / 36 * d * R > TAU / 72 * d * R - 0.7; return Math.round((o.lit(-x, -y) + (x + y) * 1.2) * 0.55) - (line ? 1 : 0); } });
    for (let i = 0; i < 3; i++) { const a = -0.5 + i / 3 * TAU, x = -90 + Math.cos(a) * (R + 16), y = Math.sin(a) * (R + 16); o.put(octagon(x, y, 19), 26, PAL.concrete); o.put(octagon(x, y, 12), 74, PAL.steel); o.put(octagon(x, y, 7), 78, PAL.red); o.lamp(x - 1, y - 1, RED, { size: 2, r: 16, beat: 1 }); }
    // Smaller dishes that turn to the sky
    const dish = (x, y, r, rot) => o.at(x, y, 0, () => {
      o.put(octagon(0, 0, r * 0.72), 6, PAL.concrete); o.put(disc(0, 0, r * 0.3), 16, PAL.steel);
      o.at(0, 0, rot, () => { o.put(box(-r * 0.7, -3, r * 0.2, 3), 20, PAL.steel); const e = [[-r * 0.8, -r, r * 0.8, r], (u, v) => (u / 0.74) ** 2 + v * v < r * r]; o.put(e, (u, v) => 30 + (u / r) * 10, PAL.white, { tone: (u, v) => { const q = Math.hypot(u / 0.74, v) / r; return q > 0.93 ? 1 : o.lit(-u / r, -v / r) - (Math.abs((q * 3) % 1 - 0.5) > 0.46 ? 1 : 0); } }); o.put(bar(0, 0, r * 0.62, 0, 1.4), 38, PAL.steel); o.put(disc(r * 0.62, 0, 3.4), 40, PAL.red); o.lamp(r * 0.62, 0, RED, { r: 9, beat: 1.3 }); });
    });
    for (const [x, y, r, a] of [[150, -160, 36, -0.8], [252, -110, 36, -0.8], [330, -30, 36, -0.8], [200, -30, 36, 2.1], [292, 74, 36, -0.8], [176, 92, 36, -0.8]]) { { const by = Math.max(-1, Math.min(1, (x - 160) / 60)) * 14 + 226; o.stain(bar(x, y, by, 130, 1.2), '#05080a', 0.6); o.stain(bar(by, 130, 130, 176, 1.2), '#05080a', 0.6); }; dish(x, y, r, a); }
    o.house(86, 160, 160, 212, 24, PAL.white, { cut: 5, tone: (u, v) => Math.abs(u % 15) < 1 ? -1 : 0 }); o.house(166, 172, 206, 210, 16, PAL.white); o.dome(110, 186, 13, 14, PAL.white, { grid: 6 });
    for (let i = 0; i < 6; i++) o.lamp(92 + i * 11, 208, i % 4 ? AMBER : '#3a3226', i % 4 ? { size: 2, r: 9 } : { size: 2, r: 0.1 });
  }, over(o) {   // The receiver hangs over the dish on ropes
    for (let i = 0; i < 3; i++) { const a = -0.5 + i / 3 * TAU, x = -90 + Math.cos(a) * 158, y = Math.sin(a) * 158; o.put(bar(x, y, -90 + Math.cos(a) * 16, Math.sin(a) * 16, 0.9), 2, PAL.steel, { tone: () => 1 }); }
    o.put(octagon(-90, 0, 25, 6, 0), 8, PAL.steel); o.put(octagon(-90, 0, 18, 6, 0), 6, PAL.dark); o.put(box(-94, -22, -86, 22), 12, PAL.red); o.put(disc(-90, 6, 9), 18, PAL.white); o.lamp(-91, 5, CYAN, { size: 3, r: 26, beat: 0.9 });
  }, live(g, p, t) { const [x, y] = p(-90, 6); for (let i = 0; i < 3; i++) { const f = (t * 0.3 + i / 3) % 1; g.glow(x, y, 30 + f * 120, CYAN, { alpha: 0.13 * (1 - f) }); } } },

  // --- 5 A circle of stones that nobody built
  { id: 'circle', planet: 'dead-star', w: 720, h: 520, make(o, ground) {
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

  // --- 6 Bones of something enormous, with a camp in its ribs
  { id: 'bones', planet: 'toxic', w: 900, h: 480, make(o, ground) {
    const { n, rnd } = o, back = u => Math.sin(u / 170) * 34;
    o.stain(box(-440, -220, 440, 220), '#080d06', 0.42, (u, v) => (Math.hypot((u - 10) / 330, (v - back(u)) / 130) + (n(u / 28, v / 28, 0.5) - 0.5) * 0.5) < 1 ? 1 : 0);
    // The spine and the feet of the ribs in the ground
    for (let i = 0; i < 25; i++) { const u = -205 + i * 24, r = 15 - Math.max(0, i - 12) * 0.85, v = back(u), a = Math.atan2(back(u + 8) - v, 8); o.at(u, v, a, () => { if (r > 7) for (const s of [-1, 1]) o.put(poly([[-4, s * r * 0.6], [4, s * r * 0.6], [7, s * r * 1.7], [1, s * r * 1.7]]), 10, PAL.bone); o.put(box(-10, -r, 9, r, 5), 16, PAL.bone, { tone: (x, y) => o.lit(0, y / r) }); o.put(box(-7, -3, 7, 3), 22, PAL.bone, { tone: () => 0 }); }); }
    // The skull
    o.at(-292, back(-292) + 8, 0.12, () => {
      o.put(poly([[78, -34], [40, -64], [-20, -60], [-92, -30], [-124, -9], [-124, 9], [-92, 30], [-20, 60], [40, 64], [78, 34]]), (u, v) => 12 + 26 * Math.sqrt(Math.max(0, 1 - (v / 68) ** 2)), PAL.bone, { tone: (u, v) => o.lit((u + 10) / 260, v / 62) - (Math.abs(Math.abs(v) - 9 - (u + 120) * 0.08) < 1 ? 1 : 0) });
      for (const s of [-1, 1]) { o.put(poly([[-6, s * 24], [26, s * 22], [40, s * 38], [18, s * 50], [-4, s * 42]]), 6, PAL.dark); o.put(poly([[-84, s * 8], [-62, s * 10], [-66, s * 19], [-82, s * 17]]), 8, PAL.dark); for (let i = 0; i < 7; i++) o.put(poly([[-100 + i * 13, s * (27 + i * 4.6)], [-92 + i * 13, s * (30 + i * 4.6)], [-100 + i * 13, s * (40 + i * 5)]]), 8, PAL.bone, { tone: () => 1 }); for (let i = 0; i < 2; i++) o.put(poly([[50, s * (50 - i * 6)], [60, s * (44 - i * 6)], [128 - i * 30, s * (96 - i * 8)]]), 22, PAL.bone); }
      o.lamp(14, -36, RED, { size: 3, r: 22, beat: 0.5 }); o.lamp(14, 35, RED, { size: 3, r: 22, beat: 0.5 });
    });
    // The camp of smugglers between the ribs
    for (const [x, y, w, h, a, p] of [[-96, 64, 40, 22, 0.2, PAL.red], [-30, 82, 30, 24, -0.1, PAL.rust], [40, -40, 44, 24, 0.15, PAL.red], [-70, -52, 28, 28, 0.3, PAL.rust], [108, 74, 34, 22, 0.4, PAL.red]]) o.at(x, y, a, () => { o.house(-w / 2, -h / 2, w / 2, h / 2, 14, p, { tone: u => Math.abs(u % 8) < 1 ? -1 : 0 }); o.lamp(w / 2 - 4, 0, AMBER, { size: 2, r: 14 }); });
    for (let i = 0; i < 12; i++) o.at(-10 + rnd() * 60, 20 + rnd() * 26, rnd(), () => o.put(box(-5, -4, 5, 4), 8, rnd() < 0.5 ? PAL.yellow : PAL.steel));
    o.put(disc(76, 24, 9), 3, PAL.dark); o.lamp(75, 23, FIRE, { size: 3, r: 46, beat: 4, alpha: 0.7 });
  }, over(o) {
    const back = u => Math.sin(u / 170) * 34;
    for (let i = 0; i < 11; i++) { const u = -178 + i * 34, v = back(u), long = 150 * Math.sin((i + 2.2) / 13.6 * Math.PI) ** 0.7; for (const s of [-1, 1]) { if (i === 7 && s > 0) continue; const cut = i === 4 && s < 0 ? 0.55 : 1; let from = [u, v + s * 12]; for (let k = 1; k <= 18 * cut; k++) { const q = k / 18, to = [u + 46 * q * q - 8 * q, v + s * (12 + (long - 12) * Math.sin(q * 1.62))], half = 6.2 - 3.6 * q; o.put(bar(...from, ...to, half), (a, b) => 8 + 6 * (1 - q), PAL.bone, { tone: () => (s < 0 ? 0 : -1) + (q > 0.85 ? -1 : 0) }); from = to; } } }
  }, live(g, p, t) { smoke(g, ...p(75, 23), t, { up: 80, wide: 8, color: '#2b3320', alpha: 0.35 }); } },

  // --- 7 A fortress with guns that watch the sky
  { id: 'fortress', planet: 'metal', w: 780, h: 560, make(o, ground) {
    const { n } = o, R = 218, corner = i => [Math.cos(i * TAU / 6 + 0.52) * R, Math.sin(i * TAU / 6 + 0.52) * R];
    const hex = r => octagon(0, 0, r, 6, 0.52);
    o.stain(hex(R + 46), '#04070a', 0.45, (u, v) => n(u / 12, v / 12, 0.5) > 0.3 ? 1 : 0.4); o.put(hex(R), 4, PAL.red, { tone: (u, v) => Math.abs(u % 32) < 0.8 || Math.abs(v % 32) < 0.8 ? -2 : -1 });
    // Roads
    for (let i = 0; i < 3; i++) o.at(0, 0, i * TAU / 3 + TAU / 4, () => { o.put(box(0, -17, R * 0.86, 17), 4.5, PAL.concrete, { tone: (u, v) => Math.abs(v) > 14 ? 1 : 0 }); for (let u = 80; u < 180; u += 18) o.paint(box(u, -1.5, u + 9, 1.5), PAL.yellow, () => 0); });
    for (let i = 0; i < 6; i++) {
      const [ax, ay] = corner(i), [bx, by] = corner(i + 1), a = Math.atan2(by - ay, bx - ax), gate = i % 2 === 0 ? [0.42, 0.58] : null, cut = (k) => [ax + (bx - ax) * k, ay + (by - ay) * k];
      for (const [k0, k1] of gate ? [[0, gate[0]], [gate[1], 1]] : [[0, 1]]) { const [x0, y0] = cut(k0), [x1, y1] = cut(k1); o.put(bar(x0, y0, x1, y1, 12), 30, PAL.red); o.put(bar(x0, y0, x1, y1, 7), 26, PAL.red, { tone: (u, v) => Math.abs(((u - ax) * Math.cos(a) + (v - ay) * Math.sin(a)) % 13) < 1.2 ? -1 : 0 }); }
      if (gate) for (const k of gate) { const [x, y] = cut(k); o.at(x, y, a, () => { o.put(box(-13, -17, 13, 17, 4), 44, PAL.red, { tone: () => 1 }); o.put(box(-7, -11, 7, 11, 2), 41, PAL.dark); o.lamp(-1, -1, RED, { size: 3, r: 18 }); }); }
    }
    // Guns in the corners
    for (let i = 0; i < 6; i++) { const [x, y] = corner(i); o.put(octagon(x, y, 34), 36, PAL.red); o.put(octagon(x, y, 26), 32, PAL.dark, { tone: () => 1 }); o.at(x, y, i * 1.047 + 0.52 + (i % 2 ? 0.35 : -0.3), () => { for (const v of [-9, 5]) { o.put(box(4, v, 48, v + 4), 50, PAL.steel); o.put(box(40, v - 1, 49, v + 5), 52, PAL.red, { tone: () => 1 }); } o.put(box(-17, -15, 15, 15, 6), 54, PAL.red, { tone: () => 1 }); o.put(box(-10, -8, 6, 8, 3), 60, PAL.red); o.lamp(-3, -1, RED, { size: 3, r: 16, beat: 0.8 }); }); }
    // The generator of the shield, hangars, a yard with a captured ship
    o.put(octagon(0, 0, 66, 12, 0), 14, PAL.concrete); for (let i = 0; i < 6; i++) o.at(0, 0, i * TAU / 6, () => { o.put(box(32, -7, 66, 7), 24, PAL.red); o.lamp(58, -1, RED, { size: 2, r: 12, beat: 1.2 }); }); o.dome(0, 0, 40, 34, PAL.red, { grid: 12 }); o.put(disc(0, 0, 13), 52, PAL.dark); o.lamp(-3, -3, '#ff8a7a', { size: 6, r: 60, beat: 0.9, alpha: 0.7 });
    for (const [x, y, a] of [[-104, -66, -0.52], [106, -64, 0.52], [-106, 64, 0.52]]) o.at(x, y, a, () => { o.put(box(-34, -26, 34, 26, 4), (u, v) => 12 + 20 * Math.sqrt(Math.max(0, 1 - (v / 27) ** 2)), PAL.steel, { tone: (u, v) => o.lit(0, v / 27) - (Math.abs(u % 11) < 1 ? 1 : 0) }); o.put(box(28, -20, 36, 20), 8, PAL.dark); for (const v of [-14, 0, 13]) o.lamp(33, v, AMBER, { size: 2, r: 9 }); });
    o.put(box(74, 34, 142, 98, 6), 6, PAL.concrete); o.paint(ring(108, 66, 25, 28), PAL.yellow, () => 0);
    for (const [x, y, w, h] of [[-24, -168, 48, 26], [-60, 140, 30, 26], [34, 146, 32, 24], [-160, -12, 26, 30], [140, -14, 24, 28]]) { o.house(x, y, x + w, y + h, 22, PAL.red); o.lamp(x + 6, y + 6, AMBER, { size: 2, r: 9 }); }
  }, live(g, p, t) { const [x, y] = p(0, 0); g.disc(x, y, 104 + Math.sin(t * 2) * 1.5, RED, { alpha: 0.07 }); g.glow(x, y, 122, RED, { alpha: 0.16 }); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU + t * 0.1, b = 0.25 + 0.35 * Math.max(0, Math.sin(a * 3 + t * 2)); g.line(x + Math.cos(a) * 104, y + Math.sin(a) * 104, x + Math.cos(a + 0.07) * 104, y + Math.sin(a + 0.07) * 104, RED, { width: 1.5, alpha: b, add: 1 }); } } },

  // --- 8 A port that is still alive
  { id: 'port', planet: 'ice', w: 860, h: 540, make(o, ground) {
    const { n, rnd } = o;
    o.stain(box(-400, -240, 400, 240), '#0a1418', 0.4, (u, v) => Math.max(Math.abs(u) / 372, Math.abs(v) / 216) + (n(u / 24, v / 24, 0.5) - 0.5) * 0.16 < 1 ? 1 : 0);
    for (const b of [box(-330, -40, 330, -4), box(-30, -200, 8, 200), box(170, -10, 200, 170)]) o.put(b, 3, PAL.concrete, { tone: (u, v) => 0 });
    for (let u = -320; u < 320; u += 26) o.paint(box(u, -23, u + 13, -21), PAL.yellow, () => 0);
    // Pads
    for (const [x, y, r, i] of [[-210, -128, 70, 1], [-210, 104, 80, 2], [96, 108, 58, 3]]) { o.put(octagon(x, y, r), 8, PAL.concrete, { tone: (u, v) => Math.abs(u % 24) < 0.7 || Math.abs(v % 24) < 0.7 ? -1 : 0 }); o.paint(ring(x, y, r * 0.66, r * 0.66 + 4), PAL.yellow, () => 0); for (let k = 0; k < i; k++) o.paint(box(x - i * 6 + k * 12 + 3, y - 13, x - i * 6 + k * 12 + 9, y + 13), PAL.white, () => 0); for (let k = 0; k < 8; k++) o.lamp(x + Math.cos(k * TAU / 8) * r * 0.86, y + Math.sin(k * TAU / 8) * r * 0.86, k % 2 ? AMBER : WHITE, { size: 2, r: 13, beat: 0.9 }); }
    // A freighter being loaded on the second one
    o.at(-210, 104, -1.57 + 0.12, () => { for (const s of [-1, 1]) { o.put(poly([[-30, s * 14], [16, s * 14], [-6, s * 46], [-34, s * 46]]), 20, PAL.white, { tone: (u, v) => Math.abs(v % 9) < 1 ? -1 : 0 }); o.tube(-46, s * 30, -14, s * 30, 8, 10, PAL.steel, { every: 8, base: 18 }); o.lamp(-54, s * 30 - 1, CYAN, { size: 3, r: 14, beat: 1.5 }); } o.put(poly([[72, -4], [72, 4], [48, 15], [-48, 17], [-48, -17], [48, -15]]), (u, v) => 22 + 14 * Math.sqrt(Math.max(0, 1 - (v / 18) ** 2)), PAL.white, { tone: (u, v) => o.lit(0, v / 17) - (Math.abs(u % 14) < 1 ? 1 : 0) }); o.put(poly([[60, -4], [60, 4], [44, 8], [44, -8]]), 40, PAL.dark, { tone: () => 1 }); o.paint(box(-34, -17, -26, 17), PAL.yellow, () => 0); });
    // The rocket on its tower, seen by its long shadow
    o.put(octagon(110, -122, 82), 8, PAL.concrete, { tone: (u, v) => Math.hypot(u - 110, v + 122) < 44 + n(u / 8, v / 8, 0.5) * 16 ? -2 : 0 }); o.put(box(150, -140, 196, -104), 14, PAL.steel, { tone: u => Math.abs(u % 8) < 1 ? -1 : 0 }); o.put(box(158, -136, 182, -108), 76, PAL.red, { tone: (u, v) => Math.abs(u % 8) < 1.2 || Math.abs(v % 8) < 1.2 ? 1 : -1 }); o.put(box(130, -125, 160, -119), 70, PAL.red);
    for (let i = 0; i < 4; i++) o.at(110, -122, i * TAU / 4 + 0.78, () => { o.put(box(14, -3, 36, 3), 24, PAL.steel); o.put(disc(30, 0, 9), 40, PAL.white, { tone: (u, v) => o.lit((u - 30) / 9, v / 9) }); }); o.put(disc(110, -122, 23), (u, v) => 88 - Math.hypot(u - 110, v + 122) * 0.9, PAL.white, { tone: (u, v) => o.lit((u - 110) / 23, (v + 122) / 23) }); o.put(disc(110, -122, 7), 92, PAL.yellow); o.lamp(170, -124, RED, { size: 3, r: 22, beat: 1 }); for (const [u, v] of [[52, -170], [52, -74], [168, -74], [168, -170]]) o.lamp(u, v, WHITE, { size: 3, r: 34, alpha: 0.5 });
    // Containers in rows, a crane over them
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const k = Math.floor(rnd() * 4); if (!k) continue; const x = 218 + j * 17 - (j > 3 ? 0 : 0), y = 18 + i * 25, p = rnd.pick([PAL.yellow, PAL.blue, PAL.red, PAL.white, PAL.rust]); o.put(box(x, y, x + 14, y + 22), 7 + k * 7, p, { tone: (u, v) => Math.abs(v % 4) < 1 ? -1 : 0 }); }
    // Halls, the tower, tanks
    o.house(-118, -196, -46, -58, 30, PAL.white, { cut: 5, tone: (u, v) => Math.abs(v % 14) < 1 ? -1 : 0 }); for (let i = 0; i < 4; i++) o.put(box(-102, -184 + i * 32, -62, -166 + i * 32), 34, PAL.blue, { tone: (u, v) => Math.abs(u % 10) < 1 ? -1 : u + v * 0.6 < -200 + i * 20 ? 2 : 0 });
    o.house(-108, 14, -48, 70, 26, PAL.white, { cut: 5 }); o.put(octagon(-78, 42, 20), 66, PAL.white); o.put(octagon(-78, 42, 15), 72, PAL.blue, { tone: () => 1 }); o.put(disc(-78, 42, 6), 82, PAL.white); o.lamp(-79, 41, RED, { size: 2, r: 18, beat: 1 });
    for (const [x, y] of [[-88, 124], [-54, 124], [-88, 160], [-54, 160]]) o.dome(x, y, 15, 16, PAL.white, { grid: 6 });
    for (const [x, y] of [[250, -150], [300, -150], [250, -96], [300, -96]]) { o.house(x, y, x + 38, y + 40, 20, PAL.white, { cut: 3 }); for (let k = 0; k < 3; k++) o.lamp(x + 6 + k * 10, y + 34, AMBER, { size: 2, r: 9 }); }
    for (let u = -320; u <= 330; u += 65) for (const v of [-43, -2]) o.lamp(u, v, '#ffe0a8', { size: 2, r: 18, alpha: 0.4 });
  }, over(o) { o.at(275, 92, 0, () => { for (const v of [-52, 40]) o.put(box(-74, v, 76, v + 7), 10, PAL.yellow, { tone: u => Math.abs(u % 12) < 1.4 ? -1 : 0 }); for (const u of [-78, 72]) o.put(box(u, -58, u + 9, 53), 8, PAL.yellow, { tone: () => -1 }); o.put(box(-12, -56, 14, 51), 14, PAL.yellow, { tone: (u, v) => Math.abs(v % 12) < 1.4 ? -1 : 0 }); o.put(box(-7, -6, 9, 12), 20, PAL.steel); o.lamp(0, 2, RED, { size: 2, r: 13, beat: 1.2 }); }); } }
];

const made = new Map();
export function place(id) {
  if (!made.has(id)) { const p = PLACES.find(q => q.id === id), ground = groundTones(p.planet); made.set(id, { ...p, base: relief(p.w, p.h, id, o => p.make(o, ground)), top: p.over && relief(p.w, p.h, id + '-over', o => p.over(o, ground)) }); }
  return made.get(id);
}
// Draws a place in the middle of (x, y) of the low map, over the high one a third as large
export function drawPlace(g, id, x, y, t, low = true) {
  if (!low) { const q = place(id), k = 1 / 3; g.layer('concept', { z: -250 }); g.sprite('concept-' + id, x * k, y * k, { scale: k }); if (q.top) g.sprite('concept-' + id + '-over', x * k, y * k, { scale: k }); for (const l of q.base.lamps) if (l.r > 1) g.glow((x + l.x) * k, (y + l.y) * k, l.r * 0.5, l.color, { alpha: l.alpha }); return; }
  const p = place(id), at = (u, v) => [x + u, y + v], lights = r => { for (const l of r.lamps) if (l.r > 1) { const k = l.beat ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * l.beat * 3 + l.at)) : 1; g.glow(x + l.x, y + l.y, l.r, l.color, { alpha: l.alpha * k }); } };
  g.layer('concept', { z: -250 }); g.sprite('concept-' + id, x, y, {}); lights(p.base);
  g.layer('concept-live', { z: -66 }); p.live?.(g, at, t);
  if (p.top) { g.layer('concept-shade', { z: -65 }); g.sprite('concept-' + id + '-over', x + 22, y + 32, { tint: '#000000', alpha: 0.3 }); g.layer('concept-over', { z: 520 }); g.sprite('concept-' + id + '-over', x, y, {}); lights(p.top); }
}
