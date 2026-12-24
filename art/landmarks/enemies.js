// Bases of the enemy on planets. pads = where its ships start from (game/garrison.js), [x, y] from the middle.
// Format in index.js
import { PAL, bar, both, box, disc, octagon, poly, ring } from '../../space/relief.js';
import { smoke } from './smoke.js';

const TAU = Math.PI * 2, AMBER = '#ffb84a', RED = '#ff4d40';
// A place to start from: a dark plate with a ring and a cross
function pad(o, x, y, r, high) {
  o.put(octagon(x, y, r), high, PAL.dark, { tone: (u, v) => Math.abs((u - x) % 9) < 0.7 ? 0 : 1 }); o.paint(ring(x, y, r * 0.62, r * 0.62 + 2.5), PAL.red, () => 2); for (const [a, b] of [[r * 0.3, 1.5], [1.5, r * 0.3]]) o.paint(box(x - a, y - b, x + a, y + b), PAL.red, () => 2);
  for (let i = 0; i < 4; i++) o.lamp(x + Math.cos(i * TAU / 4 + 0.785) * r * 0.86 - 1, y + Math.sin(i * TAU / 4 + 0.785) * r * 0.86 - 1, RED, { size: 2, r: 9, beat: 1 });
}

export default [
  // A fortress of six walls around a generator
  { id: 'fortress', pads: Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + 0.52) * 218, Math.sin(i * TAU / 6 + 0.52) * 218]), w: 780, h: 560, make(o, ground) {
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
    // Pads in the corners, where ships start from
    for (let i = 0; i < 6; i++) { const [x, y] = corner(i); o.put(octagon(x, y, 36), 34, PAL.red); pad(o, x, y, 27, 31); }
    // The generator of the shield, hangars, a yard with a captured ship
    o.put(octagon(0, 0, 66, 12, 0), 14, PAL.concrete); for (let i = 0; i < 6; i++) o.at(0, 0, i * TAU / 6, () => { o.put(box(32, -7, 66, 7), 24, PAL.red); o.lamp(58, -1, RED, { size: 2, r: 12, beat: 1.2 }); }); o.dome(0, 0, 40, 34, PAL.red, { grid: 12 }); o.put(disc(0, 0, 13), 52, PAL.dark); o.lamp(-3, -3, '#ff8a7a', { size: 6, r: 60, beat: 0.9, alpha: 0.7 });
    for (const [x, y, a] of [[-104, -66, -0.52], [106, -64, 0.52], [-106, 64, 0.52]]) o.at(x, y, a, () => { o.put(box(-34, -26, 34, 26, 4), (u, v) => 12 + 20 * Math.sqrt(Math.max(0, 1 - (v / 27) ** 2)), PAL.steel, { tone: (u, v) => o.lit(0, v / 27) - (Math.abs(u % 11) < 1 ? 1 : 0) }); o.put(box(28, -20, 36, 20), 8, PAL.dark); for (const v of [-14, 0, 13]) o.lamp(33, v, AMBER, { size: 2, r: 9 }); });
    o.put(box(74, 34, 142, 98, 6), 6, PAL.concrete); o.paint(ring(108, 66, 25, 28), PAL.yellow, () => 0);
    for (const [x, y, w, h] of [[-24, -168, 48, 26], [-60, 140, 30, 26], [34, 146, 32, 24], [-160, -12, 26, 30], [140, -14, 24, 28]]) { o.house(x, y, x + w, y + h, 22, PAL.red); o.lamp(x + 6, y + 6, AMBER, { size: 2, r: 9 }); }
  }, live(g, p, t) { const [x, y] = p(0, 0); g.disc(x, y, 104 + Math.sin(t * 2) * 1.5, RED, { alpha: 0.07 }); g.glow(x, y, 122, RED, { alpha: 0.16 }); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU + t * 0.1, b = 0.25 + 0.35 * Math.max(0, Math.sin(a * 3 + t * 2)); g.line(x + Math.cos(a) * 104, y + Math.sin(a) * 104, x + Math.cos(a + 0.07) * 104, y + Math.sin(a + 0.07) * 104, RED, { width: 1.5, alpha: b, add: 1 }); } } },

  // A crater dug out in rings, ships start from the bridges over it
  { id: 'pit', w: 720, h: 680, pads: Array.from({ length: 5 }, (_, i) => [Math.cos(i / 5 * TAU + 0.3) * 128, Math.sin(i / 5 * TAU + 0.3) * 128]), make(o, ground) {
    const { n, rnd } = o, R = 214;
    o.stain(disc(0, 0, R + 90), '#04070a', 0.45, (u, v) => Math.hypot(u, v) + (n(u / 20, v / 20, 0.5) - 0.5) * 70 < R + 62 ? 1 : 0);
    // The bank of what was dug out
    o.put(ring(0, 0, R - 4, R + 60), (u, v) => { const d = Math.hypot(u, v) - R; return 60 + 22 * Math.max(0, 1 - Math.abs(d - 14) / 34); }, ground, { tone: (u, v) => { const d = Math.hypot(u, v), s = d > R + 16 ? 1 : -1; return d > R + 26 + n(u / 11, v / 11, 0.5) * 34 ? null : Math.max(-1, Math.min(2, o.lit(u / d * s, v / d * s) + 1)); } });
    for (let i = 0; i < 6; i++) { const r = R - i * 27; o.put(disc(0, 0, r), 62 - i * 10, i % 2 ? PAL.dark : PAL.red, { tone: (u, v) => { const d = Math.hypot(u, v), a = Math.atan2(v, u) / TAU * (40 - i * 5); return (r - d < 3 ? 1 : i % 2 ? 1 : -1) - (Math.abs((a % 1 + 1) % 1 - 0.5) > 0.47 ? 1 : 0); } }); }
    // The shaft and its light
    o.put(disc(0, 0, 66), 6, PAL.dark); o.put(disc(0, 0, 52), 1, ['#2a0a0a', '#5a1512', '#9c2a22', '#ff4d40', '#ffc0a8'], { tone: (u, v) => Math.round((n(u / 11, v / 11, 0.5) - 0.62) * 7) - (Math.hypot(u, v) > 40 ? 1 : 0) }); o.lamp(0, 0, RED, { size: 0, r: 120, beat: 0.6, alpha: 0.55 });
    // Bridges with pads
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; o.at(0, 0, a, () => { o.put(box(110, -10, R + 26, 10), 88, PAL.steel, { tone: (u, v) => Math.abs(v) > 7 ? 1 : Math.abs(u % 12) < 1 ? -1 : 0 }); o.put(box(R + 2, -22, R + 40, 22, 6), 98, PAL.red); o.put(box(R + 10, -12, R + 30, 12, 3), 94, PAL.dark); o.lamp(R + 20, 0, RED, { size: 2, r: 16, beat: 1 }); }); o.put(octagon(Math.cos(a) * 128, Math.sin(a) * 128, 36), 90, PAL.red); pad(o, Math.cos(a) * 128, Math.sin(a) * 128, 28, 88); }
    // Halls and tanks on the bank
    for (let i = 0; i < 5; i++) o.at(0, 0, (i + 0.5) / 5 * TAU + 0.3, () => { if (i % 2) { o.house(R + 34, -34, R + 82, 34, 40, PAL.red, { cut: 5, tone: (u, v) => Math.abs(v % 12) < 1 ? -1 : 0 }); for (const v of [-22, 0, 20]) o.lamp(R + 42, v, AMBER, { size: 2, r: 9 }); } else for (const v of [-22, 20]) { o.put(octagon(R + 56, v, 21), 8, PAL.concrete); o.dome(R + 56, v, 17, 22, PAL.rust, { grid: 6 }); } });
    for (let i = 0; i < 26; i++) { const a = rnd() * TAU, d = R + 70 + rnd() * 40, r = 3 + rnd() * 7; o.at(Math.cos(a) * d, Math.sin(a) * d, rnd() * 6, () => o.put(box(-r, -r * 0.7, r, r * 0.7, r * 0.3), r * 0.8, ground)); }
  }, live(g, p, t) { const [x, y] = p(0, 0); for (let i = 0; i < 3; i++) { const f = (t * 0.25 + i / 3) % 1; g.ring(x, y, 52 * (1 - f) + 4, RED, { width: 1.5, alpha: 0.5 * Math.sin(f * Math.PI), add: 1 }); } smoke(g, x, y, t, { up: 120, wide: 20, color: '#1a1211', alpha: 0.3 }); } },

  // A long runway cut into the land, with hangars on both sides
  { id: 'runway', w: 960, h: 480, pads: [[-270, -112], [-120, -112], [30, -112], [-195, 112], [-45, 112], [105, 112]], make(o) {
    const { n, rnd } = o;
    o.stain(box(-479, -239, 479, 239), '#04070a', 0.45, (u, v) => Math.max(Math.abs(u) / 446, Math.abs(v) / 206) + (n(u / 24, v / 24, 0.5) - 0.5) * 0.16 < 1 ? 1 : 0);
    // The runway with arrows
    o.put(box(-430, -34, 430, 34, 12), 4, PAL.concrete, { tone: (u, v) => Math.abs(v) > 31 ? 1 : (Math.abs(u % 40) < 0.8 ? -1 : 0) - (n(u / 30, v / 7, 0.5) > 0.62 ? 1 : 0) });
    for (let u = -380; u < 380; u += 76) for (const s of [-1, 1]) o.paint(poly([[u, 0], [u - 16, s * 18], [u - 4, s * 18], [u + 12, 0]]), PAL.red, (a, b) => n(a / 6, b / 6, 0.5) < 0.36 ? null : 2);
    for (let u = -420; u <= 420; u += 40) for (const v of [-37, 36]) o.lamp(u, v, RED, { size: 2, r: 11, beat: 1, alpha: 0.5 });
    // Hangars, each with a pad in front of its door
    for (const [x, s] of [[-270, -1], [-120, -1], [30, -1], [-195, 1], [-45, 1], [105, 1]]) {
      o.put(box(x - 14, s < 0 ? -110 : 34, x + 14, s < 0 ? -34 : 110), 4, PAL.concrete); o.put(box(x - 34, 112 * s - 34, x + 34, 112 * s + 34, 10), 8, PAL.red); pad(o, x, 112 * s, 26, 6);
      o.at(x, s * 178, 0, () => { o.put(box(-46, -30, 46, 30, 4), u => 14 + 26 * Math.sqrt(Math.max(0, 1 - (u / 47) ** 2)), PAL.red, { tone: (u, v) => o.lit(u / 47, 0) - (Math.abs(v % 12) < 1 ? 1 : 0) }); o.put(box(-32, s < 0 ? 26 : -34, 32, s < 0 ? 34 : -26), 6, PAL.dark); for (const u of [-24, 0, 23]) o.lamp(u, s < 0 ? 31 : -31, AMBER, { size: 2, r: 10 }); });
    }
    // The tower, tanks and a dish at the other end
    o.put(octagon(250, -110, 52), 8, PAL.concrete); o.put(octagon(250, -110, 34), 40, PAL.red); o.put(octagon(250, -110, 22), 78, PAL.red, { tone: () => 1 }); o.put(octagon(250, -110, 15), 74, PAL.dark); o.put(disc(250, -110, 5), 92, PAL.steel); o.lamp(250, -110, RED, { size: 3, r: 40, beat: 0.8, alpha: 0.8 });
    for (const [x, y, r] of [[240, 100, 27], [300, 116, 27], [262, 156, 22], [340, 160, 20]]) { o.put(octagon(x, y, r + 5), 5, PAL.concrete); o.dome(x, y, r, 24, PAL.rust, { grid: 6 }); }
    for (const [a, b, c, d] of [[240, 100, 105, 178], [300, 116, 262, 156]]) o.tube(a, b, c, d, 4, 7, PAL.steel, { every: 10, base: 6 });
    for (const [x, y, w, h] of [[330, -190, 60, 34], [330, -140, 34, 50], [170, -196, 40, 30], [-380, 90, 44, 40], [-390, -170, 50, 44]]) { o.house(x, y, x + w, y + h, 22, PAL.red); o.lamp(x + 6, y + 6, AMBER, { size: 2, r: 9 }); }
    for (let i = 0; i < 16; i++) { const x = -330 + rnd() * 110, y = 150 + rnd() * 50; o.put(box(x, y, x + 13, y + 9), 8 + rnd() * 10, rnd() < 0.6 ? PAL.steel : PAL.red); }
  } }
];
