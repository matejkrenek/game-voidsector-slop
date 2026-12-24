// The ground of a planet seen from a ship that flies over it: a map from its row of the table Planets and a seed, in the same two colours and with the same surface as the planet has in space (planet.js), its craters too.
// Every place has a height in whole steps, edges of the steps are lit and throw a shadow, so the land looks carved out of a few flat tones. The map goes round (engine/2d/ground.js)
import { inked, random, ringNoise, rowOf } from 'engine';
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

export const LOW = 3;   // how many times larger the map is for a ship that flies low
export const PITS = 96;   // px between the trenches under two mining rings
const PROPS = 48, GRAIN = 0.03;   // cells in which things on the low map are scattered, how much of it is speckled
// What lies on the low map: [chance in a cell, smallest and largest radius, shape, on the second colour (1), the first one (0) or both (2)]
const THINGS = {
  bare: [[0.5, 2, 9, 'rock', 2], [0.25, 3, 8, 'hole', 2]], land: [[1, 6, 13, 'tree', 1], [1, 5, 11, 'tree', 1], [1, 5, 10, 'tree', 1], [1, 4, 8, 'tree', 1], [1, 3, 7, 'tree', 1], [0.3, 2, 6, 'rock', 1]], caps: [[0.35, 4, 11, 'shard', 1], [0.4, 2, 6, 'rock', 1], [0.35, 3, 10, 'shard', 0], [0.4, 2, 6, 'rock', 0]],
  cracks: [[0.7, 3, 10, 'rock', 0], [0.25, 4, 9, 'shard', 0]], bands: [[0.45, 2, 7, 'rock', 2], [0.1, 4, 7, 'hole', 2]], plates: [[0.7, 2, 4, 'hole', 0], [0.3, 3, 8, 'shard', 0]], swirl: [[0.6, 3, 10, 'bubble', 1], [0.35, 2, 7, 'rock', 0]]
};
// Each says for a place in a thing of the radius 1 how light it is there, null = outside. f = its own chance
const SHAPES = {
  rock: (u, v) => Math.max(Math.hypot(u, v), (Math.abs(u) + Math.abs(v)) * 0.8) > 1 ? null : u + v < -0.45 ? 2 : u + v < 0.25 ? 1 : -1,
  tree(u, v, f) { const d = Math.hypot(u, v) / (0.89 + 0.11 * Math.sin(Math.atan2(v, u) * 7 + f * 9)); return d > 1 ? null : Math.hypot(u + 0.3, v + 0.3) < 0.36 ? 2 : u + v < 0.1 ? 1 : d > 0.75 ? -1 : 0; },
  shard: (u, v, f) => { const x = u + (f - 0.5) * 0.7 * v; return v < -1 || v > 1 || Math.abs(x) > 0.24 * (v + 1) ? null : x < 0 ? 3 : 0; },
  bubble: (u, v) => { const d = Math.hypot(u, v); return d > 1 ? null : d > 0.72 ? u + v < 0 ? 2 : -1 : Math.hypot(u + 0.3, v + 0.3) < 0.2 ? 2 : 1; },
  hole: (u, v) => { const d = Math.hypot(u, v); return d > 1 ? null : d > 0.74 ? u + v > 0 ? 1 : -1 : -2; }
};
const FLAT = new Set(['hole', 'bubble']);   // they throw no shadow

// Two maps of the same land for createGround().enter(): high, and low, LOW times larger with more to see. haze = the colour of its air, air = how much of it there is, 0 to 1, size = of the high one.
// ring = { r } of an arena: high cliffs all around the middle of the map (0, 0) this far from it
// lodes: [{ x, y, r (px of the low map), material }] deposits of ore: hollows of bare rock with bits of it, what is mined there is in game/lodes.js
// mined: { rings, mix: { material: part } } of a mining ring around the planet: every ring digs a trench round the whole world under it, pits = where they lie (y on the high map). land(x, y) = is there firm ground at a place of the high map
export const sizeOf = row => Math.max(5, Math.round(row.size / SIZE)) * 256;   // of the high map
export function groundOf(row, seed, mined = null, ring = null, lodes = []) {
  const size = sizeOf(row), made = new Map(), key = [row.id, ...seed].join('/');
  const noises = new Map(), n = (per, name = '') => { const id = name + per; if (!noises.has(id)) noises.set(id, ringNoise(size, Math.max(2, size / 1000 * per), key, name, per)); return noises.get(id); }, at = (SURFACES[row.surface] ?? SURFACES.bare)({ n, k: row.cover, size });
  const colors = [tones(row.color), tones(row.second)].map(list => Uint32Array.from(list, inked)), around = (v, cells) => (v % cells + cells) % cells;
  const bits = id => { const c = rowOf('materials', id)?.color; return c && [blend(c, DARK, 0.65), blend(c, DARK, 0.3), c, lighter(c, 1.3)].map(inked); };
  const ores = Object.keys(mined?.mix ?? {}).map(bits).filter(Boolean), hollows = lodes.map(o => ({ x: o.x / LOW, y: o.y / LOW, r: o.r / LOW + 7, ore: bits(o.material) }));
  const pits = Array.from({ length: ores.length ? mined.rings : 0 }, (_, i) => size / 2 + i * PITS), torn = pits.length || hollows.length, ragged = torn ? n(38, 'pit') : null, ragged2 = torn ? n(9, 'pit') : null;
  const rim = ring && n(26, 'rim'), rim2 = ring && n(7, 'rim'), middle = v => around(v + size / 2, size) - size / 2;
  // How far behind the edge of the cliffs a place is
  const behind = (x, y) => Math.hypot(middle(x), middle(y)) - ring.r + (rim(x, y) - 0.5) * 22 + (rim2(x, y) - 0.5) * 30;
  // The deposit whose hollow is there or its bank, and how far from its middle
  function lodeAt(x, y) {
    for (const o of hollows) {
      const v = middle(y - o.y), u = Math.abs(v) < o.r + 18 ? middle(x - o.x) : Infinity;
      if (Math.abs(u) < o.r + 18) { const d = Math.hypot(u, v); if (d < o.r + 18) return [o, d]; }
    }
    return null;
  }
  // How deep a trench or a hollow is there in whole steps, 0 = there is none, -1 = its bank
  function dig(x, y) {
    for (const p of pits) {
      let d = Math.abs(around(y, size) - p);
      if (d > 45) continue;
      d += (ragged(x, y) - 0.5) * 11 + (ragged2(x, y) - 0.5) * 14;
      if (d < 21) return 1 + Math.floor((21 - Math.max(0, d)) / 4.6);
      if (d < 26) return -1;
    }
    const at = hollows.length ? lodeAt(x, y) : null;
    if (at) {
      const d = at[1] - at[0].r + (ragged(x, y) - 0.5) * 9 + (ragged2(x, y) - 0.5) * 10;
      if (d < 0) return 1 + Math.min(2, Math.floor(-d / 5));
      if (d < 4) return -1;
    }
    return 0;
  }
  // What is scattered in the cells of a grid that a square touches
  function scattered(kind, cell, whole, x0, y0, w, far, make) {
    const list = [], cells = whole / cell;
    for (let cy = Math.floor((y0 - far) / cell); cy * cell < y0 + w + far; cy++) for (let cx = Math.floor((x0 - far) / cell); cx * cell < x0 + w + far; cx++) {
      const u = around(cx, cells), v = around(cy, cells), id = kind + u + '/' + v;
      if (!made.has(id)) made.set(id, make(random(key, id), u * cell, v * cell));
      for (const o of made.get(id)) list.push({ ...o, x: o.x + cx * cell, y: o.y + cy * cell });
    }
    return list;
  }
  const holes = rnd => rnd() < row.craters / 9 ? Array.from({ length: 1 + Math.floor(rnd() * 2) }, () => ({ x: rnd() * HOLES, y: rnd() * HOLES, r: 9 + rnd() ** 2.5 * 62 })) : [];
  const stones = rnd => rnd() < 0.3 ? [{ x: 5 + rnd() * 22, y: 5 + rnd() * 22, r: 1 + rnd() ** 3 * 3 }] : [];
  // Ore laid bare in trenches and hollows, the same pieces on both maps
  const nuggets = (rnd, x0, y0) => hollows.length || pits.some(p => Math.abs(y0 + STONES / 2 - p) < 40) ? Array.from({ length: 4 }, () => ({ x: rnd() * STONES, y: rnd() * STONES, r: 0.8 + rnd() ** 2 * 2.2, ore: ores[Math.floor(rnd() * ores.length)], f: rnd() })).map(o => ({ ...o, ore: lodeAt(x0 + o.x, y0 + o.y)?.[0].ore ?? o.ore })).filter(o => o.ore && dig(x0 + o.x, y0 + o.y) > 1) : [];
  const hollow = (craters, x, y) => { let dug = 0; for (const o of craters) { const d = Math.hypot(x - o.x, y - o.y) / o.r; if (d < 1) dug -= 0.3 * (1 - d ** 4) - 0.1 * d ** 4; else if (d < 1.4) dug += 0.1 * (1.4 - d) / 0.4; } return dug; };
  // Height, tone and colour of a place on the high map
  function place(x, y, dug) {
    const deep = torn ? dig(x, y) : 0, far = ring ? behind(x, y) : 0;
    if (far > 0) { const step = Math.min(7, Math.floor(far / 13)); return [40 + step, clamp(1 + Math.floor(step / 2), 0, 4), far > 3 && far < 9 ? 1 : 0]; }
    if (deep > 0) return [-deep, clamp(4 - deep, 0, 3), 0];
    const spot = at(x, y, dug);
    return deep ? [spot[0] + 1, Math.min(5, spot[1] + 1), 0] : spot;
  }
  function* paint(px, x0, y0, w, s) {
    const low = s > 1, pad = low ? 8 : PAD, W = w + pad, heights = new Int16Array(W * W), looks = new Uint8Array(W * W), craters = scattered('hole', HOLES, size, (x0 - pad) / s, (y0 - pad) / s, W / s, 100, holes);
    const wa = low && n(62, 'wob'), wb = low && n(62, 'wob2'), fine = low && n(48, 'fine'), tiny = low && n(150, 'fine');
    for (let j = 0; j < W; j++) {
      const v = (y0 - pad + j) / s, close = craters.filter(o => Math.abs(o.y - v) < o.r * 1.4 + 4);
      for (let i = 0; i < W; i++) {
        let x = (x0 - pad + i) / s, y = v;
        if (low) { const a = wa(x, y), b = wb(x, y); x += (a - 0.5) * 7; y += (b - 0.5) * 7; }
        const [h, tone, second] = place(x, y, close.length ? hollow(close, x, y) : 0), p = j * W + i;
        let t = tone;
        if (low && tone < 6) { const m = fine(x, y) * 0.6 + tiny(x, y) * 0.4; t = clamp(tone + (m > 0.6 ? 1 : m < 0.38 ? -1 : 0), 0, 5); }
        heights[p] = h; looks[p] = second * 8 + t;
      }
      if (low || j % 4 === 3) yield;
    }
    const step = low ? 2 : 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const p = (j + pad) * W + i + pad, h = heights[p], look = looks[p], e = step * (W + 1);
      const shade = low ? heights[p - e] > h || heights[p - W - 1] > h ? 2 : heights[p - 2 * e] > h || heights[p - 3 * e - W] > h ? 1 : 0 : heights[p - W - 1] > h ? 2 : heights[p - 2 * W - 1] > h || heights[p - 3 * W - 2] > h ? 1 : 0, lit = !shade && heights[p - W - 1] < h && look & 7 ? 1 : 0;
      const speck = low && h && Math.imul((x0 + i) * 73856093 ^ (y0 + j) * 19349663, 0x9e3779b1) >>> 0 < GRAIN * 4294967296 ? 1 : 0;
      px[j * w + i] = colors[look >> 3][clamp((look & 7) - shade + lit - speck, 0, MOST)];
    }
    yield;
    // One thing over the ground, its shadow falls to the lower right
    function lay(o, shape, list, base, shadow) {
      const { r, f } = o, far = shadow ? Math.max(1, r * 0.45) : 0;
      for (let y = Math.max(y0, Math.floor(o.y - r)); y <= Math.min(y0 + w - 1, o.y + r + far); y++) for (let x = Math.max(x0, Math.floor(o.x - r)); x <= Math.min(x0 + w - 1, o.x + r + far); x++) {
        const q = (y - y0) * w + x - x0, k = shape((x - o.x) / r, (y - o.y) / r, f);
        if (k !== null) px[q] = list[clamp(base + k, 0, list.length - 1)];
        else if (far && shape((x - o.x - far) / r, (y - o.y - far) / r, f) !== null) { const c = px[q]; px[q] = (0xff000000 | (c >> 16 & 255) * 0.62 << 16 | (c >> 8 & 255) * 0.62 << 8 | (c & 255) * 0.62) >>> 0; }
      }
    }
    if (!low) for (const o of scattered('stone', STONES, size, x0, y0, w, 0, stones)) {
      for (let y = Math.floor(o.y - o.r); y <= o.y + o.r + 2; y++) for (let x = Math.floor(o.x - o.r); x <= o.x + o.r + 2; x++) {
        const i = x - x0, j = y - y0;
        if (i < 0 || j < 0 || i >= w || j >= w) continue;
        const look = looks[(j + PAD) * W + i + PAD], u = x - o.x, v = y - o.y, d = Math.hypot(u, v), tone = look & 7;
        if (!heights[(j + PAD) * W + i + PAD]) continue;   // not in water or fire
        if (d <= o.r) px[j * w + i] = colors[look >> 3][clamp(tone + (u + v < 0 ? 2 : 0), 0, 5)]; else if (Math.hypot(u - 1.5, v - 1.5) <= o.r) px[j * w + i] = colors[look >> 3][clamp(tone - 2, 0, 5)];
      }
    } else {
      const kinds = THINGS[row.surface] ?? THINGS.bare;
      // Where the land allows it: not in water, fire and trenches
      const things = (rnd, u, v) => kinds.flatMap(([chance, least, most, shape, on]) => {
        const go = rnd() < chance, x = rnd() * PROPS, y = rnd() * PROPS, r = least + rnd() ** 2 * (most - least), f = rnd(), hx = (u + x) / LOW, hy = (v + y) / LOW;
        if (!go) return [];
        const [h, tone, second] = place(hx, hy, 0);
        return h < (['caps', 'swirl'].includes(row.surface) ? 0 : 1) || dig(hx, hy) || on < 2 && second !== on || shape === 'tree' && tone > 1 && f > 0.12 ? [] : [{ x, y, r, f, shape, second, tone }];   // trees stand in the darker woods
      });
      for (const o of scattered('thing', PROPS, size * LOW, x0, y0, w, 18, things).sort((a, b) => a.y - b.y)) lay(o, SHAPES[o.shape], colors[o.second], Math.min(3, o.tone), !FLAT.has(o.shape));
      yield;
    }
    if (torn) for (const o of scattered('ore', STONES, size, x0 / s, y0 / s, w / s, 5, nuggets)) lay({ x: o.x * s, y: o.y * s, r: o.r * (low ? 2.4 : 1), f: o.f }, SHAPES.rock, o.ore, 1, true);
  }
  // The whole high map as a small picture of n * n pixels, without what is smaller than one of them. Yields after every row
  function* sketch(n) {
    const px = new Uint32Array(n * n), heights = new Int16Array(n * n), looks = new Uint8Array(n * n), craters = scattered('hole', HOLES, size, 0, 0, size, 100, holes), one = size / n;
    for (let j = 0; j < n; j++) {
      const y = (j + 0.5) * one, close = craters.filter(o => Math.abs(o.y - y) < o.r * 1.4);
      for (let i = 0; i < n; i++) { const x = (i + 0.5) * one, [h, tone, second] = place(x, y, close.length ? hollow(close, x, y) : 0); heights[j * n + i] = h; looks[j * n + i] = second * 8 + tone; }
      yield;
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const p = j * n + i, h = heights[p], over = heights[around(j - 1, n) * n + around(i - 1, n)];
      px[p] = colors[looks[p] >> 3][clamp((looks[p] & 7) + (over > h ? -1 : over < h ? 1 : 0), 0, MOST)];
    }
    return px;
  }
  const map = s => ({ size: size * s, color: blend(row.color, DARK, 0.5), paint: (px, x0, y0, w) => paint(px, x0, y0, w, s) });
  return { size, pits, sketch, land: (x, y) => place(x, y, 0)[0] > 0, high: map(1), low: map(LOW), air: row.surface === 'bare' ? 0 : 1, haze: blend(blend(row.color, row.second, 0.4), '#a9c0c4', 0.35) };
}
