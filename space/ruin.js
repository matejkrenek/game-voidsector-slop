// Pictures of what was left in space long ago: wrecks of ships and abandoned stations, put together from the same parts as living ones (ships/build.js, game/architect.js), then broken, burnt and faded. All of it is given by the seed.
import { cellsOf, compose, composeBuilding, noise, picture, random, spriteOf } from 'engine';
import { design } from '../game/architect.js';
import { hullOf, hulls, randomBuild } from '../ships/build.js';
import { inSize } from '../ships/sizes.js';
import { atOnce } from './pixels.js';
import { labels, sectionsOf } from './sections.js';

const ROOM = 12, CELL = 16, LEAST = 1500;   // free space around a wreck for what has come off it, a square of a building, how large a ship of the enemy has to be for a wreck (px of its picture)
const FADE = 0.72, WARM = [1.1, 1, 0.88], LIGHT = 1.3, SPARK = 70, DEAD = 0.34;   // how grey it gets, the tint of dust, how bright. What is more colourful than SPARK was a light, this much of it is left
const BURNT = 0.55, TORN = [104, 84, 68];   // next to a hole: how dark, bare metal on its very edge
const ROWS = 12;   // of a picture between two breaks
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// It takes a while, so wrecking() and stationing() yield now and then and can be chores of the stage. wreckOf() and stationOf() do it at once
// holes = 0 to 1, how much is eaten away
function* age(canvas, seed, holes) {
  const { width: w, height: h } = canvas, g = canvas.getContext('2d', { willReadFrequently: true }), img = g.getImageData(0, 0, w, h), { data } = img, n = noise(seed, 'holes'), dust = noise(seed, 'dust');
  const gone = new Uint8Array(w * h), full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++, y % ROWS || (yield)) for (let x = 0; x < w; x++) if (!full(x, y) || n(x / 11, y / 11, 0.5) < 0.22 + holes * 0.3) gone[y * w + x] = 1;
  const near = (x, y, r) => { for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (full(x + u, y + v) && gone[(y + v) * w + x + u]) return true; return false; };
  const out = g.createImageData(w, h);
  for (let y = 0; y < h; y++, y % ROWS || (yield)) for (let x = 0; x < w; x++) {
    if (gone[y * w + x]) continue;
    const i = (y * w + x) * 4, c = [data[i], data[i + 1], data[i + 2]], high = Math.max(...c), lamp = high - Math.min(...c) > SPARK, grey = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, edge = near(x, y, 1), k = LIGHT * (lamp ? DEAD : 1) * (edge ? 1 : near(x, y, 2) ? BURNT : 1) * (0.82 + 0.36 * dust(x / 5, y / 5, 0.5));
    for (let j = 0; j < 3; j++) out.data[i + j] = edge ? TORN[j] * (0.6 + 0.4 * dust(x / 2, y / 2)) : (c[j] * (1 - FADE) + grey * WARM[j] * FADE) * k;
    out.data[i + 3] = data[i + 3];
  }
  g.putImageData(out, 0, 0);
  return canvas;
}
// The wreck of a ship of the player's kind, or of a large one of the enemy farther away: it broke in two and the halves drift apart. Returns { canvas, r, spot: [x, y] between the halves, from the middle of the picture, sections and rest: what it is cut into (sections.js) }
export const wreckOf = (...of) => atOnce(wrecking(...of));
export function* wrecking(seed, zone = 1) {
  const rnd = random(seed, 'wreck'), kinds = hulls().filter(h => h.part === 'hull' || h.w * h.h > LEAST), mine = kinds.filter(h => h.part === 'hull'), one = rnd.pick(zone < 2 || rnd() < 0.7 ? mine : kinds);
  const size = one.part === 'hull' ? rnd.weighted([['middle', 3], ['large', zone]]) : 'small', hull = hullOf(inSize(one.id, size));
  yield;
  const { parts } = randomBuild(hull, rnd);
  yield;
  const whole = compose(hull, parts), ship = whole.canvas, named = labels(whole, part => picture({ ...part, turns: 0 }));
  yield;
  const w = ship.width, h = ship.height, cut = h * (0.4 + rnd() * 0.2), slope = (rnd() - 0.5) * 0.9, gap = 5 + rnd() * 6, side = Math.ceil(Math.hypot(w, h)) + ROOM * 2 + 10, all = canvasOf(side, side), g = all.getContext('2d', { willReadFrequently: true }), marks = canvasOf(side, side), z = marks.getContext('2d', { willReadFrequently: true }), rough = Array.from({ length: Math.ceil(w / 3) + 1 }, () => (rnd() - 0.5) * 6);
  g.imageSmoothingEnabled = false;
  g.translate(side / 2, side / 2); g.rotate(rnd() * Math.PI * 2);
  z.imageSmoothingEnabled = false;
  for (const s of [-1, 1]) {
    const broken = from => {
      const half = canvasOf(w, h), q = half.getContext('2d');
      q.drawImage(from, 0, 0);
      for (let x = 0; x < w; x++) { const y = Math.round(cut + (x - w / 2) * slope + rough[Math.floor(x / 3)]); if (s < 0) q.clearRect(x, y, 1, h); else q.clearRect(x, 0, 1, y); }
      return half;
    }, half = broken(ship), flat = broken(named.canvas);
    if (s > 0) { const q = flat.getContext('2d'); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 1; const blue = canvasOf(w, h), b = blue.getContext('2d'); b.drawImage(flat, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#0000c8'; b.fillRect(0, 0, w, h); q.drawImage(blue, 0, 0); }
    g.save(); g.translate(s * (rnd() - 0.3) * 6, s * gap); g.rotate(s * (0.08 + rnd() * 0.3));
    z.setTransform(g.getTransform()); z.drawImage(flat, -Math.round(w / 2), -Math.round(h / 2));
    g.drawImage(half, -Math.round(w / 2), -Math.round(h / 2)); g.restore();
  }
  // Scraps around it
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.3, d = side * (0.12 + rnd() * 0.3), n = 1 + Math.floor(rnd() * 3); g.fillStyle = rnd.pick(['#355a48', '#243f32', '#2b4a3b']); g.fillRect(Math.round(Math.cos(a) * d), Math.round(Math.sin(a) * d), n, 1 + Math.floor(rnd() * 2)); }
  const at = (cut - h / 2) * 0.6, m = g.getTransform();
  const old = yield* age(all, seed, rnd() * 0.2);
  yield;
  return { canvas: old, ...sectionsOf(old, marks, named.list), r: side / 2 - ROOM, spot: [-m.c * -at, m.d * at] };
}
// An abandoned station: an outpost that has lost some of its blocks. Returns { canvas, r, spot: where one of them was, x, y: the middle of the picture from that of the core, walls: as in game/walls.js }
export const stationOf = seed => atOnce(stationing(seed));
export function* stationing(seed) {
  const rnd = random(seed, 'station'), { blocks } = design('outpost', seed, 6 + Math.floor(rnd() * 5)), box = b => { const [w, h] = cellsOf(spriteOf(b.part), b.turn); return { x: (b.x + w / 2) * CELL - 8, y: (b.y + h / 2) * CELL - 8, w: w * CELL, h: h * CELL }; }, far = b => Math.hypot(box(b).x, box(b).y);
  // The farthest one is gone and the fragment lies there, so that a ship gets to it, and a few more
  const lost = [...blocks].slice(1).sort((a, b) => far(b) - far(a))[0], left = blocks.filter((b, i) => !i || b !== lost && rnd() > 0.18), at = box(lost), out = 1 + 10 / Math.max(1, Math.hypot(at.x, at.y));
  yield;
  const { canvas, x, y } = composeBuilding({ id: 'ruin', name: 'Ruin', blocks: left });
  yield;
  const boxes = left.map(box), middle = [canvas.width / 2 - x - 8, canvas.height / 2 - y - 8], all = canvasOf(canvas.width, canvas.height);
  all.getContext('2d', { willReadFrequently: true }).drawImage(canvas, 0, 0);
  return { canvas: yield* age(all, seed, 0.3), x: middle[0], y: middle[1], spot: [at.x * out, at.y * out], r: Math.max(...boxes.map(b => Math.hypot(Math.abs(b.x) + b.w / 2, Math.abs(b.y) + b.h / 2))), walls: boxes.map(b => [b.x - b.w / 2 + 3, b.y - b.h / 2 + 3, b.x + b.w / 2 - 3, b.y + b.h / 2 - 3]) };
}
