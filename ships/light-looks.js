// How light speed looks: the picture of charging, of the flight and of space around it. Colours, effects and how often each look comes are in the Database, table Looks of light speed (data/jumps.js).
// When what happens is in light.js, a look only draws. A new one is one more entry of LOOKS and a row of the table
import { effectOf, random, rowOf, rowsOf } from 'engine';
import { createChance } from './chance.js';

const STARS = 90, WHITE = '#ffffff';
const { PI, cos, sin, exp, hypot, sqrt } = Math, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = (v, n) => (v % n + n) % n;
const known = id => id && effectOf(id) ? id : null;
export const lookRows = () => rowsOf('jumps').filter(r => LOOKS[r.id]);
export const anyLook = (chance => () => chance(lookRows(), r => r.chance))(createChance());
export const lookEffects = () => lookRows().flatMap(r => [r.effect, r.arrive]).filter(known);

// f = what a look draws with:
//   g, time, t: seconds of the phase, size: of the ship, r: its radius, light, deep: colours of the row, mix: all of them from white
//   k: how far the charging is, or how strong the flight is (0 to 1), lines: how fast stars go by (0 to 1), way: how far they have moved (px)
//   Around the ship: line(u, v, u2, v2, colour, o), path([[u, v]…], colour, o), glow(u, v, r, colour, o), at(u, v) = in the world. u = ahead, v = to the right, from the middle of the ship
//   In the picture (sky): far = half of what is seen, su, sv = where the ship is; line, path the same, u, v from the middle of the picture
//   room = how much wider than for a small ship it has to be there, stars: [{ u, v: 0 to 1, deep: 0 to 1 the nearer the more, tone: 0 to 1 }], ghost(u, v, o) = a copy of the ship
const LOOKS = {
  // Stars turn into lines, the ship is a beam of light with a bow wave
  lines: {
    sky(f) { streaks(f, 330); },
    charge(f) {
      const { k, r, time, light } = f;
      f.glow(0, 0, r * (1 + 1.8 * k), light, { alpha: 0.65 * k });
      for (let i = 0; i < 16; i++) {   // light is drawn in from ahead and around
        const q = (time * (1.1 + 1.6 * k) + i * 0.618) % 1, a = i * 2.4, far = r * (0.5 + 3.2 * (1 - q) ** 1.5), tail = far + (5 + 13 * k) * (1 - q);
        f.line(cos(a) * far, sin(a) * far, cos(a) * tail, sin(a) * tail, i % 3 ? light : WHITE, { alpha: k * Math.min(1, q * 4) });
      }
      f.ring(0, 0, r * (2.6 - 1.7 * k), light, { alpha: 0.7 * k * k });
    },
    fly(f) { beam(f, 1); bow(f); if (f.fresh) for (let i = 1; i <= 6; i++) f.ghost(i * f.r * 1.3 * f.k, 0, { alpha: 0.4 * (1 - i / 7) }); }
  },
  // A gate opens in front of the ship and it flies through a tube of light
  tunnel: {
    sky(f) {
      const { lines, way, far, sv, light, deep, time } = f, open = 1 + 2.2 * (1 - lines) ** 2, gap = 74, half = far * 1.05, wide = u => (62 + f.room + 7 * sin(u * 0.013 + way * 0.004) + 3 * sin(u * 0.041 - time * 5)) * open;
      streaks({ ...f, stars: f.stars.slice(0, 40) }, 200, 0.6);
      for (let j = 3; j >= 0; j--) for (const s of [-1, 1]) {   // walls, the outer ones fainter
        const points = [];
        for (let u = -half; u <= half; u += 16) points.push([u, sv + s * (wide(u + j * 90) + j * 13 + 4 * sin(u * 0.03 + way * 0.011 + j * 2 + s))]);
        f.path(points, j ? deep : light, { width: j ? 3 : 1, alpha: lines * (j ? 0.55 - j * 0.13 : 0.9) });
      }
      for (let i = 0; i < half * 2 / gap; i++) {   // hoops of the tube, their near half is brighter
        const u = half - wrap(way * 0.75 + i * gap, Math.ceil(half * 2 / gap) * gap), tall = wide(u), deepness = 20 * open, points = Array.from({ length: 13 }, (_, n) => { const a = (n / 12 - 0.5) * PI; return [cos(a) * deepness, sv + sin(a) * tall]; });
        f.path(points.map(([x, y]) => [u + x, y]), light, { alpha: 0.42 * lines });
        f.path(points.map(([x, y]) => [u - x, y]), deep, { alpha: 0.4 * lines });
      }
    },
    charge(f) {
      const { k, r, time, light, deep } = f, x = r * 2.7, tall = r * 2 * k, flat = r * 0.55 * k;
      f.glow(x, 0, r * 2.4 * k, deep, { alpha: 0.9 * k });
      for (const [scale, color, alpha] of [[1.25, deep, 0.6], [1, light, 1], [0.7, light, 0.5], [0.4, WHITE, 0.6]]) f.path(oval(x, 0, flat * scale, tall * scale), color, { alpha: alpha * k });
      for (let i = 0; i < 18; i++) {   // sparks whirl into it
        const q = (time * (0.7 + k) + i * 0.618) % 1, a = i * 2.4 + q * 5, out = 1 + 1.7 * (1 - q);
        f.line(x + cos(a) * flat * out, sin(a) * tall * out, x + cos(a - 0.35) * flat * out * 1.12, sin(a - 0.35) * tall * out * 1.12, i % 3 ? light : WHITE, { alpha: k * Math.min(1, q * 3) });
      }
      for (const s of [-1, 1]) f.line(r * 0.9, 0, x, s * tall * 0.9, light, { alpha: 0.25 * k });
    },
    fly(f) {
      const { k, r, time, light, deep, t } = f;
      f.glow(-r * 0.5, 0, r * 2, deep, { alpha: 0.7 * k });
      for (const n of [0, 1, 2]) {   // strands twisted behind the ship
        const points = [];
        for (let i = 0; i <= 30; i++) { const u = -r * 0.7 - i * 9 * k; points.push([u, sin(i * 0.42 - time * 22 + n * PI * 2 / 3) * r * (0.2 + 0.018 * i)]); }
        f.path(points, [WHITE, light, deep][n], { width: n ? 2 : 1, alpha: 0.85 * k });
      }
      if (t < 0.35 && f.flight) { const q = t / 0.35; f.path(oval(r * (2.7 - 5 * q), 0, r * (0.55 + q), r * (2 + 3 * q)), light, { width: 2, alpha: 1 - q }); }   // the gate stays behind
    }
  },
  // Space bends around the ship, stars flow around its bubble
  bubble: {
    sky(f) {
      const { g, lines, way, far, su, sv, light, deep } = f, size = f.r * 2.3 * f.zoom, bend = Math.min(1, lines * 2);
      for (const { u, v, deep: near, tone } of f.stars) {
        const long = 1 + lines * (50 + 230 * near), from = far - wrap(u * far * 2 + way * (0.35 + near), far * 2 + long), side = (v - 0.5) * far * 2, points = [], n = Math.max(1, Math.round(long / 26));
        for (let i = 0; i <= n; i++) { const a = from + long * i / n, d = side - sv, push = size * size * bend * exp(-(((a - su) / (size * 1.5)) ** 2)); points.push([a, sv + (d < 0 ? -1 : 1) * sqrt(d * d + push)]); }
        f.path(points, tone < 0.35 ? WHITE : tone < 0.75 ? light : deep, { width: near > 0.7 ? 2 : 1, alpha: Math.min(1, lines * 2.5) * (0.2 + 0.7 * near) });
      }
    },
    charge(f) {
      const { k, r, time, light, deep } = f;
      f.glow(0, 0, r * 2.6 * k, deep, { alpha: 0.7 * k });
      for (let i = 0; i < 4; i++) { const q = (time * (0.6 + 0.8 * k) + i / 4) % 1; f.ring(0, 0, r * (5 - 2.7 * q), i % 2 ? light : deep, { alpha: 0.7 * k * q }); }   // space is drawn up into the bubble
      for (let i = 0; i < 3; i++) f.arc(0, 0, r * 2.3, time * (2 + i) + i * 2.1, 0.5 + 1.4 * k, WHITE, { alpha: 0.8 * k });
    },
    fly(f) {
      const { k, r, time, light, deep } = f, R = r * 2.3;
      f.glow(0, 0, R * 1.25, deep, { alpha: 0.55 * k });
      f.ring(0, 0, R, light, { alpha: 0.35 * k });
      f.arc(0, 0, R, -1.1, 2.2, WHITE, { width: 2, alpha: 0.9 * k });
      for (let i = 1; i <= 5; i++) f.arc(i * r * 0.22, 0, R + i * i * 1.3, -0.85 + i * 0.07, 1.7 - i * 0.14, i % 2 ? light : deep, { alpha: (0.8 - i * 0.13) * k });   // pressed together in front
      for (let i = 0; i < 6; i++) { const q = (time * 2.6 + i / 6) % 1; f.arc(-q * r * 9, 0, R * (1 + q * 0.5), PI - 0.75, 1.5, light, { alpha: 0.6 * (1 - q) * k }); }   // and let go behind
      f.line(-r, 0, -r - 160 * k, 0, WHITE, { alpha: 0.5 * k });
    }
  },
  // A road of lines, as if the computer of the ship drew space again
  grid: {
    sky(f) {
      const { lines, way, far, sv, light, deep } = f, half = far * 1.05, rows = [34, 46, 64, 91, 131, 190].map(v => v + f.room), gap = 58, count = Math.ceil(half * 2 / gap), open = 1 + 1.5 * (1 - lines) ** 2;
      for (const s of [-1, 1]) {
        rows.forEach((v, i) => f.line(-half, sv + s * v * open, half, sv + s * v * open, i ? deep : light, { alpha: lines * (i ? 0.75 - i * 0.08 : 0.9) }));
        for (let i = 0; i < count; i++) {   // cross bars fly by, their far ends lag behind
          const u = half - wrap(way * 0.8 + i * gap, count * gap);
          f.line(u, sv + s * rows[0] * open, u - 46, sv + s * rows[5] * open, i % 4 ? deep : light, { alpha: lines * (i % 4 ? 0.5 : 0.85) });
        }
      }
      for (const { u, v, deep: near, tone } of f.stars) if (tone < 0.6) {   // bits of data between them
        const x = half - wrap(u * half * 2 + way * (0.4 + near * 1.3), half * 2), long = 3 + 26 * near * lines;
        f.line(x, sv + (v - 0.5) * 56, x + long, sv + (v - 0.5) * 56, near > 0.6 ? WHITE : light, { width: 2, alpha: lines * (0.3 + 0.6 * near) });
      }
    },
    charge(f) {
      const { k, r, time, light, deep } = f, R = r * (2.6 - 1.2 * k), arm = r * 0.6;
      f.glow(0, 0, r * 1.8 * k, deep, { alpha: 0.6 * k });
      for (const a of [-1, 1]) for (const b of [-1, 1]) { f.line(a * R, b * R, a * (R - arm), b * R, light, { alpha: k }); f.line(a * R, b * R, a * R, b * (R - arm), light, { alpha: k }); }   // it is aimed at and scanned
      const scan = sin(time * (3 + 5 * k)) * r * 1.2;
      f.line(scan, -r * 1.3, scan, r * 1.3, WHITE, { alpha: 0.8 * k });
      for (let i = 1; i <= 3; i++) for (const s of [-1, 1]) f.ghost(0, s * i * r * 1.5 * (1 - k), { alpha: 0.5 * k / i });
      for (let i = 0; i < 6; i++) { const u = r * (1.6 + i * 0.75); if (k > i / 6) f.path([[u - 4, -5], [u, 0], [u - 4, 5]], i % 2 ? light : WHITE, { alpha: 0.4 + 0.6 * wrap(time * 3 - i / 6, 1) }); }
    },
    fly(f) {
      const { k, r, time, light, deep } = f;
      f.glow(-r * 0.4, 0, r * 1.9, deep, { alpha: 0.6 * k });
      for (let i = 1; i <= 6; i++) f.ghost(-(i - wrap(time * 6, 1)) * r * 1.5 * k, 0, { alpha: 0.42 * (1 - i / 7) });   // copies are left behind at even distances
      for (const s of [-1, 1]) for (const n of [0, 1, 2]) f.path([[r * 1.5 - n * 5, 0], [r * 0.7 - n * 5, s * r * 0.8], [-r * 1.4 - n * 5, s * r * 0.8], [-r * (4 + n) * k - n * 5, s * r * 0.8]], n ? light : WHITE, { alpha: k * (0.9 - n * 0.3) });
      for (let i = 0; i < 12; i++) { const q = (time * 2.4 + i * 0.618) % 1, v = (Math.floor(i * 2.7) % 5 - 2) * r * 0.32; f.line(-r - q * 190, v, -r - q * 190 - 9, v, i % 3 ? light : WHITE, { width: 2, alpha: k * (1 - q) }); }
    }
  },
  // The ship burns through space like a comet
  comet: {
    sky(f) { streaks({ ...f, stars: f.stars.slice(0, 60) }, 240, 0.75); f.g.glow(f.w / 2 + f.su * f.c, f.h / 2 + f.su * f.s, f.far * 0.9, f.deep, { alpha: 0.22 * f.lines }); },
    charge(f) {
      const { k, r, time, light, deep } = f;
      f.glow(0, 0, r * (1.2 + 1.4 * k), deep, { alpha: 0.9 * k });
      f.glow(0, 0, r * 1.1, light, { alpha: 0.7 * k * k });
      for (let arm = 0; arm < 3; arm++) {   // arms of fire wind up around it
        const points = [];
        for (let i = 0; i <= 14; i++) { const a = arm * PI * 2 / 3 + time * (3 + 6 * k) - i * 0.2, d = r * (1.15 + i * 0.13 * (1.6 - k)); points.push([cos(a) * d, sin(a) * d]); }
        f.path(points, light, { width: 2, alpha: 0.85 * k }); f.path(points.slice(0, 7), WHITE, { alpha: k });
      }
    },
    fly(f) {
      const { k, r, time, light, deep } = f;
      f.glow(r * 0.5, 0, r * 2.6, deep, { alpha: 0.9 * k }); f.glow(r * 0.9, 0, r * 1.4, light, { alpha: 0.8 * k });
      for (let n = 6; n >= 0; n--) {   // shells of fire, the outer ones longer, wilder and redder
        const color = n < 1 ? WHITE : n < 4 ? light : deep, long = r * (3.4 + n * 2.1) * k, nose = r * (1.35 + n * 0.09);
        for (const s of [-1, 1]) {
          const points = [];
          for (let i = 0; i <= 14; i++) { const q = i / 14; points.push([nose - (nose + long) * q * q, s * r * (0.25 + 0.17 * n) * sqrt(q) * 1.5 + sin(q * 9 - time * (24 + n * 3) + n * 2 + s) * q * (1.5 + n)]); }
          f.path(points, color, { width: n > 3 ? 2 : 1, alpha: k * (0.95 - n * 0.1) });
        }
      }
      for (let i = 0; i < 26; i++) { const q = (time * (1.6 + i % 5 * 0.3) + i * 0.618) % 1, v = sin(i * 7.3) * r * (0.5 + 1.1 * q); f.line(-r * 0.5 - q * r * 17, v, -r * 0.5 - q * r * 17 - 7, v, i % 4 ? light : WHITE, { width: i % 3 ? 1 : 2, alpha: k * (1 - q) }); }   // embers
    }
  }
};

// Stars as lines: the nearer a star, the faster, longer and brighter
function streaks({ stars, far, lines, way, line, mix }, long, bright = 1) {
  for (const { u, v, deep, tone } of stars) {
    const len = 1 + lines * (40 + long * deep), x = far - wrap(u * far * 2 + way * (0.35 + deep), far * 2 + len), y = (v - 0.5) * far * 2;
    line(x, y, x + len, y, mix[Math.floor(tone * mix.length)], { width: deep > 0.7 ? 2 : 1, alpha: bright * Math.min(1, lines * 2.5) * (0.2 + 0.7 * deep) });
  }
}
function beam({ k, r, size, light, deep, line, glow }, long) {
  for (const [wide, far, color, alpha] of [[r * 1.1, 0.5, deep, 0.16], [5 * size, 0.8, deep, 0.4], [3 * size, 1, light, 0.7], [size, 1.2, WHITE, 1]]) line(-r * 0.8, 0, -r * 0.8 - 420 * long * far * k, 0, color, { width: wide, alpha: alpha * k });
  glow(-r * 0.8, 0, r * 1.6, light, { alpha: 0.7 * k });
}
function bow({ k, r, time, light, deep, line, glow }) {
  const shake = sin(time * 71) * 0.5;
  glow(r * 0.6, 0, r * 2.2, deep, { alpha: 0.4 * k });
  for (const side of [-1, 1]) for (const [n, alpha] of [[0, 0.8], [1, 0.4], [2, 0.2]]) line(r * (1.45 - n * 0.35) + shake, side * r * n * 0.12, -r * (1.2 + n * 1.4), side * r * (1.1 + n * 0.45), n ? light : WHITE, { alpha: alpha * k });
}
const oval = (u, v, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const w = i / n * PI * 2; return [u + cos(w) * a, v + sin(w) * b]; });

// The picture of the ship's light speed
export function createLook(ship, stage) {
  const rnd = random('light'), stars = Array.from({ length: STARS }, () => ({ u: rnd(), v: rnd(), deep: rnd() ** 1.6, tone: rnd() })).map(s => ({ ...s, tone: s.tone * (1 - s.deep * 0.55) }));
  let row = lookRows()[0], fixed = null, lines = 0, way = 0;
  // Drawing in places turned with the flight, cx, cy = its middle
  function brush(g, cx, cy, rot) {
    const c = cos(rot), s = sin(rot), at = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const line = (u, v, u2, v2, color, o) => g.line(...at(u, v), ...at(u2, v2), color, { add: 1, ...o });
    return {
      g, c, s, at, line, path(points, color, o) { for (let i = 1; i < points.length; i++) line(...points[i - 1], ...points[i], color, o); },
      ring: (u, v, r, color, o) => g.ring(...at(u, v), r, color, { add: 1, ...o }), arc: (u, v, r, from, sweep, color, o) => g.ring(...at(u, v), r, color, { add: 1, from: wrap(rot + from, PI * 2), sweep, ...o }), glow: (u, v, r, color, o) => g.glow(...at(u, v), r, color, o),
      ghost: (u, v, o) => g.sprite(ship.sprite, ...at(u, v), { rot, flash: 0.8, flashColor: row.light, add: 1, ...o })
    };
  }
  return {
    // The row of the look that is seen now or was the last one
    get row() { return row; },
    // Always this one, null = by chance
    fix(id) { fixed = id && LOOKS[id] ? id : null; },
    get fixed() { return fixed; },
    // Before every charging
    next() { row = (fixed && rowOf('jumps', fixed)) ?? anyLook() ?? row; },
    reset() { lines = 0; },
    // speed: 0 to 1 how fast stars should go by, eager: how quickly they get there
    step(dt, speed, eager) { lines += (speed - lines) * (1 - exp(-dt * eager)); way += dt * (30 + 2100 * lines); },
    // Under the ship. x, y, rot = where it is drawn now, phase, t, k = see f above, fresh = it has just started
    draw(g, x, y, rot, { phase, t, k, fresh }) {
      const look = LOOKS[row?.id];
      if (!look) return;
      const { w, h, zoom } = g.camera, { light, deep } = row, base = { row, light, deep, mix: [WHITE, WHITE, light, light, deep], stars, time: stage.time, t, k, fresh, flight: phase === 'fly', lines, way, w, h, zoom, r: ship.r, size: ship.size ?? 1 };
      if (lines > 0.01) {
        const dx = (x - g.camera.x) * zoom, dy = (y - g.camera.y) * zoom, b = brush(g, w / 2, h / 2, rot);
        g.layer('light-sky', { screen: true, z: -650 });
        look.sky({ ...base, ...b, far: hypot(w, h) * 0.55, su: dx * b.c + dy * b.s, sv: dy * b.c - dx * b.s, room: Math.max(0, ship.r * zoom - 16) });
      }
      if (!phase) return;
      g.layer('light', { z: -30 });
      look[phase === 'charge' ? 'charge' : 'fly']({ ...base, ...brush(g, x, y, rot) });
    }
  };
}
