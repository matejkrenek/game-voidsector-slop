// Breaks the picture of a ship into pieces, which are sprites of their own. Each picture is broken only a few times and the pieces are used again
import { makeSprite, picture, spriteOf } from 'engine';

const WAYS = 2, DOTS = 700;   // how many different sets of pieces a ship has, how many pixels at most fly off it one by one
const kept = new WeakMap(), any = list => list[Math.floor(Math.random() * list.length)];
const hex = (d, i) => '#' + [0, 1, 2].map(k => d[i + k].toString(16).padStart(2, '0')).join('');

// how = 'pieces' or 'slices' across the ship, from the tail to the nose.
// Result { accent: its most colourful colour, w, h, pieces: [{ sprite, x, y (its middle from that of the ship, nose to the right), size: in pixels, dots: [[x, y, colour]], dot: how large each one is }] }
export function shatter(id, count, how = 'pieces') {
  const s = spriteOf(id);
  if (!s) return { accent: '#ffffff', w: 0, h: 0, pieces: [] };
  if (!kept.has(s)) kept.set(s, new Map());
  const sets = kept.get(s), key = how === 'slices' ? how : how + Math.floor(Math.random() * WAYS);
  if (!sets.has(key)) sets.set(key, cut(s, count, how, `${id}-${key}`));
  return sets.get(key);
}
// Gets all of them ready, a chore
export function* shattered(gfx, id, count, how = 'pieces') {
  const s = spriteOf(id);
  if (!s) return;
  if (!kept.has(s)) kept.set(s, new Map());
  const sets = kept.get(s);
  for (const key of how === 'slices' ? [how] : Array.from({ length: WAYS }, (_, i) => how + i)) {
    if (!sets.has(key)) { sets.set(key, cut(s, count, how, `${id}-${key}`)); yield; }
    yield* gfx.warm(sets.get(key).pieces.map(p => p.sprite));
  }
}
function cut(s, count, how, name) {
  const whole = picture({ ...s, turns: 0 }), { width: w, height: h } = whole, { data } = whole.getContext('2d').getImageData(0, 0, w, h), solid = [], groups = Array.from({ length: count }, () => []);
  for (let i = 0; i < w * h; i++) if (data[i * 4 + 3]) solid.push([i % w, Math.floor(i / w)]);
  if (!solid.length) return { accent: '#ffffff', w, h, pieces: [] };
  const seeds = groups.map(() => any(solid)), wide = w / count;
  let accent = '#ffffff', best = -1;
  for (const p of solid) {
    const [x, y] = p, i = (y * w + x) * 4, high = Math.max(data[i], data[i + 1], data[i + 2]), strong = (high - Math.min(data[i], data[i + 1], data[i + 2])) * high;
    if (strong > best) { best = strong; accent = hex(data, i); }
    if (how === 'slices') { groups[Math.min(count - 1, Math.floor(x / wide))].push(p); continue; }
    let to = 0, least = Infinity;
    for (let j = 0; j < count; j++) { const d = (seeds[j][0] - x) ** 2 + (seeds[j][1] - y) ** 2; if (d < least) { least = d; to = j; } }
    groups[to].push(p);
  }
  const dot = Math.max(1, Math.round(Math.sqrt(solid.length / DOTS)));
  const pieces = groups.filter(list => list.length > (how === 'slices' ? 0 : 3)).map((list, i) => {
    let left = w, top = h, right = 0, bottom = 0;
    for (const [x, y] of list) { left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y); }
    const pw = right - left + 1, ph = bottom - top + 1, c = Object.assign(document.createElement('canvas'), { width: pw, height: ph }), out = new ImageData(pw, ph);
    for (const [x, y] of list) out.data.set(data.subarray((y * w + x) * 4, (y * w + x) * 4 + 4), ((y - top) * pw + x - left) * 4);
    c.getContext('2d').putImageData(out, 0, 0);
    // Not turned ahead: they spin fast and there are many of them
    makeSprite({ id: `${name}-${i}`, name: 'Piece', w: pw, h: ph, hidden: true, draw(g) { g.drawImage(c, 0, 0); } });
    return { sprite: `${name}-${i}`, x: left + pw / 2 - w / 2, y: top + ph / 2 - h / 2, size: list.length, dot, dots: list.filter(([x, y]) => x % dot === 0 && y % dot === 0).map(([x, y]) => [x + dot / 2 - w / 2, y + dot / 2 - h / 2, hex(data, (y * w + x) * 4)]) };
  });
  return { accent, w, h, pieces };
}
