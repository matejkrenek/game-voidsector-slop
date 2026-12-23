// The ground of a planet seen from a ship that flies over it: a map from its row of the table Planets and a seed, in the same two colours and with the same surface as the planet has in space (planet.js), its craters too.
// Every place has a height in whole steps, edges of the steps are lit and throw a shadow, so the land looks carved out of a few flat tones. The map goes round (engine/2d/ground.js). There is nothing on it yet
import { inked, random, ringNoise } from 'engine';
import { blend } from './pixels.js';

const DARK = '#05090b', TAU = Math.PI * 2;
const SIZE = 6;   // pixels of a planet in the table for one square of its map (256 px)
const HOLES = 256, STONES = 32, PAD = 4;   // cells in which craters and stones are scattered, how far around a square heights are known
const lighter = (c, k) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
// From the shadow to the light. The ground is darker than the planet in space, so that ships are seen over it
const tones = c => [0.72, 0.6, 0.48, 0.37, 0.26, 0.1].map(k => blend(c, DARK, k)).concat(lighter(c, 1.12));
const MOST = 6;

// Each says for a place: height (whole steps) * 8 + tone, + 1024 where it is the second colour. n(cells per 1000 px, name) makes noise, k = how much of the second colour there is, dug = how deep a crater is there
const SURFACES = {
  bare({ n }) { const a = n(3), b = n(8), c = n(26); return (x, y, dug) => { const h = Math.floor((a(x, y) * 0.55 + b(x, y) * 0.3 + c(x, y) * 0.15 + dug) * 11); return [h, 1 + clamp((h - 2) * 0.6, 0, 3), 0]; }; },
  land({ n, k }) {
    const a = n(2.4), b = n(5.5), c = n(14), d = n(45), wet = n(5, 'wet');
    return (x, y, dug) => {
      const h = a(x, y) * 0.52 + b(x, y) * 0.28 + c(x, y) * 0.14 + d(x, y) * 0.06 + dug, sea = 0.45 + (0.5 - k) * 0.4;
      if (h < sea) return [0, h > sea - 0.014 ? 5 : h > sea - 0.045 ? 3 : h > sea - 0.11 ? 2 : 1, 0];
      const up = Math.floor((h - sea) * 22) + 1, tree = wet(x, y) * 0.6 + d(x, y) * 0.4 > 0.56;   // darker woods, a step higher
      return [up * 2 + (tree ? 1 : 0), clamp((tree ? 1 : 3) + (up > 4 ? 1 : 0), 0, 5), 1];
    };
  },
  caps({ n, k }) {
    const a = n(1.8), b = n(6), c = n(20), r = n(4, 'crack'), q = n(11, 'crack');
    return (x, y, dug) => {
      const h = a(x, y) * 0.55 + b(x, y) * 0.3 + c(x, y) * 0.15 + dug, sea = 0.5 + (0.5 - k) * 0.4, split = Math.abs(r(x, y) * 0.7 + q(x, y) * 0.3 - 0.5);
      if (h < sea) return split < 0.008 ? [1, 5, 0] : [0, h > sea - 0.03 ? 4 : h > sea - 0.09 ? 3 : 2, 0];
      const up = Math.floor((h - sea) * 20) + 2;
      return split < 0.009 ? [up - 1, 1, 0] : [up, clamp(2 + up * 0.35, 0, 4), 1];
    };
  },
  cracks({ n, k }) {
    const a = n(3), b = n(9), c = n(30), r = n(4.2, 'crack'), q = n(11, 'crack'), s = n(24, 'crack');
    return (x, y, dug) => {
      const hot = Math.abs(r(x, y) * 0.68 + q(x, y) * 0.24 + s(x, y) * 0.08 - 0.5), wide = k * 0.055;
      if (hot < wide) return [0, hot < wide * 0.35 ? 6 : hot < wide * 0.7 ? 5 : 3, 1];
      const h = Math.floor((a(x, y) * 0.5 + b(x, y) * 0.3 + c(x, y) * 0.2 + dug) * 9 + Math.min(2, (hot - wide) * 40));
      return [1 + h, clamp(h * 0.55, 0, 4), 0];
    };
  },
  bands({ n, k, size }) {
    const a = n(1.4), b = n(5), c = n(16), waves = Math.round(size / 330), fine = Math.round(size / 34);
    return (x, y, dug) => {
      const bend = a(x, y) * 3 + b(x, y) * 0.9, v = Math.sin(y / size * TAU * waves + bend * 2.2), rib = Math.sin(y / size * TAU * fine + bend * 7 + c(x, y) * 2.4), second = v + (c(x, y) - 0.5) * 0.3 > 1 - k * 2;
      const h = Math.floor((v + 1) * 1.6 + b(x, y) * 1.5 + dug * 11) * 2 + (rib > 0.25 ? 1 : 0);
      return [h, clamp(2 + (rib > 0.25 ? 1 : 0) + (v > 0.85 ? 1 : v < -0.6 ? -1 : 0), 0, 5), second ? 1 : 0];
    };
  },
  plates({ n, k }) {
    const a = n(1.8), b = n(1.8, 'other'), c = n(12), d = n(36);
    return (x, y, dug) => {
      const u = a(x, y) + (c(x, y) - 0.5) * 0.06, v = b(x, y) + (c(x + 90, y) - 0.5) * 0.06, gap = Math.min(Math.abs(u - 0.5), Math.abs(v - 0.5), Math.abs(u + v - 1.3) * 0.8), wide = k * 0.022;
      if (gap < wide) return [0, gap < wide * 0.45 ? 5 : 3, 1];
      const plate = (u > 0.5 ? 2 : 0) + (v > 0.5 ? 3 : 0) + (u + v > 1.3 ? 1 : 0), h = 2 + plate + Math.floor(dug * 11);
      return [h, clamp(1 + plate * 0.45 + (d(x, y) > 0.7 ? 1 : 0), 0, 4), 0];
    };
  },
  swirl({ n, k }) {
    const a = n(1.5), b = n(3.4), c = n(14), d = n(4, 'other');
    return (x, y, dug) => {
      const u = x + (a(x, y) - 0.5) * 420, w = y + (b(x, y) - 0.5) * 420, v = Math.sin(b(u, w) * 13 + a(u, w) * 9) + (c(x, y) - 0.5) * 0.35, cut = 1 - k * 2;
      if (v > cut) return [0, v > cut + 0.32 ? 3 : v > cut + 0.12 ? 4 : 5, 1];
      const h = 1 + Math.floor((cut - v) * 2.6 + d(x, y) * 2 + dug * 11);
      return [h, clamp(h * 0.7, 0, 4), 0];
    };
  }
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v)));

// For createGround().enter(), with haze = the colour of its air and air = how much of it there is, 0 to 1. craters like on the planet
export function groundOf(row, ...seed) {
  const size = Math.max(5, Math.round(row.size / SIZE)) * 256, made = new Map(), key = [row.id, ...seed].join('/');
  const n = (per, name = '') => ringNoise(size, Math.max(2, size / 1000 * per), key, name, per), at = (SURFACES[row.surface] ?? SURFACES.bare)({ n, k: row.cover, size });
  const colors = [tones(row.color), tones(row.second)].map(list => Uint32Array.from(list, inked)), around = (v, cells) => (v % cells + cells) % cells;
  // What is scattered in the cells of a grid that a square touches
  function scattered(kind, cell, x0, y0, w, far, make) {
    const list = [], cells = size / cell;
    for (let cy = Math.floor((y0 - far) / cell); cy * cell < y0 + w + far; cy++) for (let cx = Math.floor((x0 - far) / cell); cx * cell < x0 + w + far; cx++) {
      const id = kind + around(cx, cells) + '/' + around(cy, cells);
      if (!made.has(id)) made.set(id, make(random(key, id)));
      for (const o of made.get(id)) list.push({ ...o, x: o.x + cx * cell, y: o.y + cy * cell });
    }
    return list;
  }
  const holes = rnd => rnd() < row.craters / 9 ? Array.from({ length: 1 + Math.floor(rnd() * 2) }, () => ({ x: rnd() * HOLES, y: rnd() * HOLES, r: 9 + rnd() ** 2.5 * 62 })) : [];
  const stones = rnd => rnd() < 0.3 ? [{ x: 5 + rnd() * 22, y: 5 + rnd() * 22, r: 1 + rnd() ** 3 * 3 }] : [];
  return {
    size, color: blend(row.color, DARK, 0.5), air: row.surface === 'bare' ? 0 : 1, haze: blend(blend(row.color, row.second, 0.4), '#a9c0c4', 0.35),
    * paint(px, x0, y0, w) {
      const W = w + PAD, heights = new Int16Array(W * W), looks = new Uint8Array(W * W), craters = scattered('hole', HOLES, x0 - PAD, y0 - PAD, W, 100, holes);
      for (let j = 0; j < W; j++) {
        const y = y0 - PAD + j, close = craters.filter(o => Math.abs(o.y - y) < o.r * 1.4);
        for (let i = 0; i < W; i++) {
          const x = x0 - PAD + i;
          let dug = 0;
          for (const o of close) { const d = Math.hypot(x - o.x, y - o.y) / o.r; if (d < 1) dug -= 0.3 * (1 - d ** 4) - 0.1 * d ** 4; else if (d < 1.4) dug += 0.1 * (1.4 - d) / 0.4; }
          const [h, tone, second] = at(x, y, dug), p = j * W + i;
          heights[p] = h; looks[p] = second * 8 + tone;
        }
        if (j % 4 === 3) yield;
      }
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const p = (j + PAD) * W + i + PAD, h = heights[p], look = looks[p], shade = heights[p - W - 1] > h ? 2 : heights[p - 2 * W - 1] > h || heights[p - 3 * W - 2] > h ? 1 : 0, lit = !shade && heights[p - W - 1] < h && look & 7 ? 1 : 0;
        px[j * w + i] = colors[look >> 3][clamp((look & 7) - shade + lit, 0, MOST)];
      }
      yield;
      for (const o of scattered('stone', STONES, x0, y0, w, 0, stones)) {
        for (let y = Math.floor(o.y - o.r); y <= o.y + o.r + 2; y++) for (let x = Math.floor(o.x - o.r); x <= o.x + o.r + 2; x++) {
          const i = x - x0, j = y - y0;
          if (i < 0 || j < 0 || i >= w || j >= w) continue;
          const look = looks[(j + PAD) * W + i + PAD], u = x - o.x, v = y - o.y, d = Math.hypot(u, v), tone = look & 7;
          if (!heights[(j + PAD) * W + i + PAD]) continue;   // not in water or fire
          if (d <= o.r) px[j * w + i] = colors[look >> 3][clamp(tone + (u + v < 0 ? 2 : 0), 0, 5)]; else if (Math.hypot(u - 1.5, v - 1.5) <= o.r) px[j * w + i] = colors[look >> 3][clamp(tone - 2, 0, 5)];
        }
      }
    }
  };
}
