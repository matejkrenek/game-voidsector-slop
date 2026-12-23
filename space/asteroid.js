// An asteroid from its row in the Database and a seed: a few cut stones joined together, each of one material (or plain), with the ore sprites of that material in it.
// The same row and seed always give the same asteroid. Any change of the order of random numbers changes them all
import { frameCount, mainOf, picture, random, recolor, rowOf, spriteOf } from 'engine';
import { LIGHT, atOnce, blend, bounds, cellsOf, crater, edged, inside, paint } from './pixels.js';

// The look of the ships in stone. A to D = shade to light, E = lit edge, F = edge in shade, H = bowl of a crater, G = joint between stones
const STONE = { H: '#141b1a', G: '#161e1c', A: '#1a2322', B: '#212c2a', C: '#2a3633', D: '#35433f', E: '#44544f', F: '#1d2725' };
const TINT = 0.13;   // how much of the colour of a material is in its stone

function outline(rnd, r, { long, corners, rough }) {
  const turn = rnd() * 6.3;
  return Array.from({ length: corners }, (_, i) => { const a = turn + (i + (rnd() - 0.5) * 0.5) / corners * Math.PI * 2, d = r * (1 - rnd() * rough * 2); return [Math.cos(a) * d, Math.sin(a) * d / long]; });
}
function within(points, x, y) {
  let odd = false;
  for (let i = 0; i < points.length; i++) { const a = points[i], b = points[i + 1 < points.length ? i + 1 : 0]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) odd = !odd; }
  return odd;
}

// The ore sprite in the colour of its material, kept until the sprite changes
const tinted = new WeakMap();
export function oreFrame(id, color, frame) {
  const s = spriteOf(id);
  if (!s) return null;
  if (!tinted.has(s)) tinted.set(s, new Map());
  const all = tinted.get(s), key = color + frame % frameCount(s);
  if (!all.has(key)) all.set(key, tint(s, color, frame));
  return all.get(key);
}
function tint(s, color, frame) {
  const keys = Object.keys(s.colors ?? {}), colors = keys.map(k => s.colors[k]), main = s.colors && mainOf(colors, colors.map(() => 1), s.main);
  const next = main && main !== color ? recolor(colors, main, color).colors : colors;
  return picture({ ...s, turns: 0, ...(s.colors && { colors: Array.isArray(s.colors) ? next : Object.fromEntries(keys.map((k, i) => [k, next[i]])) }) }, frame % frameCount(s));
}

// The whole asteroid before it is painted: rows of letters, whose stone each pixel is and where the ore lies
export const asteroidShape = (row, seed) => atOnce(asteroidShaped(row, seed));
// The same as a chore, in pieces
export function* asteroidShaped(row, seed = 1) {
  const rnd = random('asteroid', seed), R = row.size / 2, W = Math.ceil(row.size * 1.3) + 4, m = (W - 1) / 2, count = Math.round(row.stones);
  const mix = Object.entries(row.materials ?? {}).filter(([id, n]) => n > 0 && rowOf('materials', id)), first = Math.floor(rnd() * mix.length);
  // Every material gets a stone while there are enough of them, the rest is drawn by weight
  const material = i => i < mix.length ? mix[(i + first) % mix.length][0] : mix.length ? rnd.weighted(mix) : null;
  const around = rnd() * 6.3, stones = Array.from({ length: count }, (_, i) => {
    const r = count === 1 ? R : R * (i ? 0.4 + rnd() * 0.14 : 0.74), a = around + i / Math.max(1, count - 1) * Math.PI * 2 + (rnd() - 0.5) * 0.5, d = i ? (R - r) * 0.86 : count > 1 ? R * 0.08 : 0;
    const x = Math.cos(a) * d, y = Math.sin(a) * d / row.long, points = outline(rnd, r, row);
    const faces = Array.from({ length: Math.round(3 + r * 0.4) }, () => { const b = rnd() * 6.3, e = Math.sqrt(rnd()) * 0.85, u = Math.cos(b) * e, v = Math.sin(b) * e; return { x: u * r, y: v * r / row.long, tone: 'ABCD'[Math.max(0, Math.min(3, Math.round(1.4 + (u * LIGHT[0] + v * LIGHT[1]) * 1.9 + (rnd() - 0.5) * 0.9)))] }; });
    return { x, y, r, points, faces, material: material(i) };
  });
  const order = stones.map((_, i) => i).reverse();   // the largest one lies at the back, small ones over it
  const owner = yield* cellsOf(W, W, (x, y) => order.find(i => within(stones[i].points, x - m - stones[i].x, y - m - stones[i].y)) ?? -1);
  for (let again = 0; again < 2; again++) owner.forEach((r, y) => r.forEach((i, x) => { if (i >= 0 && (r[x + 1] >= 0) + (r[x - 1] >= 0) + (owner[y + 1]?.[x] >= 0) + (owner[y - 1]?.[x] >= 0) < 2) r[x] = -1; }));   // no lone pixels sticking out
  const who = (x, y) => owner[y]?.[x] ?? -1;
  let rows = yield* cellsOf(W, W, (x, y) => {
    const s = stones[who(x, y)];
    if (!s) return '.';
    let least = Infinity, tone = 'B';
    for (const f of s.faces) { const dx = x - m - s.x - f.x, dy = y - m - s.y - f.y, d = dx * dx + dy * dy; if (d < least) { least = d; tone = f.tone; } }
    return tone;
  });
  const joint = (x, y) => { const me = who(x, y), a = who(x + 1, y), b = who(x, y + 1); return a >= 0 && a !== me || b >= 0 && b !== me; };
  rows = rows.map((r, y) => r.map((c, x) => c !== '.' && joint(x, y) ? 'G' : c));
  yield;
  const taken = [], free = (x, y, r) => taken.every(([a, b, q]) => Math.hypot(a - x, b - y) > r + q + 1) && [0, 1, 2, 3, 4, 5, 6, 7].every(i => who(Math.round(x + Math.cos(i * 0.785) * (r + 1)), Math.round(y + Math.sin(i * 0.785) * (r + 1))) === who(Math.round(x), Math.round(y))) ;
  // A free place on a stone, or nothing after a few tries
  const spot = (s, r) => { for (let i = 0; i < 24; i++) { const a = rnd() * 6.3, d = Math.sqrt(rnd()) * s.r, x = m + s.x + Math.cos(a) * d, y = m + s.y + Math.sin(a) * d / row.long; if (stones[who(Math.round(x), Math.round(y))] === s && free(x, y, r)) { taken.push([x, y, r]); return [x, y]; } } };
  const ores = [];
  for (const s of stones) {
    const mat = s.material && rowOf('materials', s.material);
    if (!mat) continue;
    const n = Math.max(1, Math.round(s.r * s.r / 55 * row.ore));
    for (let i = 0; i < n; i++) {
      const big = mat.ore && s.r > 5 && i % 5 < 2, id = big ? mat.ore : mat.oreSmall || mat.ore, sp = spriteOf(id), at = sp && spot(s, Math.max(sp.w ?? 3, sp.h ?? 3) / 2 - (big ? 0.5 : 0.8));
      if (at) ores.push({ id, color: mat.color, x: Math.round(at[0] - (sp.w ?? 3) / 2), y: Math.round(at[1] - (sp.h ?? 3) / 2), stone: stones.indexOf(s) });
    }
  }
  for (let i = 0; i < Math.round(row.craters); i++) { const r = Math.max(1, R * (0.07 + rnd() * rnd() * 0.12)), at = spot(stones[i % count], r); if (at) crater(rows, ...at, r, 'H', 'D'); }
  return { row, seed, rows, owner, stones, ores, m };
}

// Returns a sprite definition, in `stones` where each stone is and what it is of, and in `middle` how far its middle is from that of the whole asteroid.
// keep = which stones are left (all), for an asteroid that is being mined. shape = from asteroidShape, when more pieces are made of one
export function asteroidSprite(row, seed = 1, { keep = null, shape = asteroidShape(row, seed) } = {}) {
  const { owner, stones, m } = shape, left = i => !keep || keep.includes(i), who = (x, y) => owner[y]?.[x] ?? -1, ores = shape.ores.filter(o => left(o.stone));
  const rows = edged(keep ? shape.rows.map((r, y) => r.map((c, x) => left(who(x, y)) ? c : '.')) : shape.rows);
  const [x0, y0, w, h] = bounds(rows), tints = stones.map(s => { const c = s.material && rowOf('materials', s.material).color; return c ? Object.fromEntries(Object.entries(STONE).map(([k, v]) => [k, blend(v, c, TINT * (k === 'G' || k === 'H' ? 0.4 : 1))])) : STONE; });
  const frames = Math.max(1, ...ores.map(o => frameCount(spriteOf(o.id)))), lively = ores.find(o => frameCount(spriteOf(o.id)) > 1);
  return {
    id: `asteroid-${row.id}-${seed}${keep ? '-' + keep.join('.') : ''}`, name: row.name, w, h, frames, fps: lively ? spriteOf(lively.id).fps ?? 8 : 8, hidden: true,
    stones: stones.map(s => ({ x: m + s.x - x0 - (w - 1) / 2, y: m + s.y - y0 - (h - 1) / 2, r: s.r, material: s.material })),   // measured from the middle
    middle: [x0 + (w - 1) / 2 - m, y0 + (h - 1) / 2 - m],
    draw(g, _w, _h, frame) {
      g.translate(-x0, -y0);
      paint(g, rows, (c, x, y) => tints[who(x, y)][c]);
      for (const o of ores) { const img = oreFrame(o.id, o.color, frame); if (img) g.drawImage(img, o.x, o.y); }
    }
  };
}
