// Pictures of something from blocks while it is being built (base.js, sites.js): first the frame, then the plating, both the way the robots work (crew.js). What has just been added shines
import { makeSprite, random } from 'engine';
import { WAYS } from './crew.js';

const PLATE = 14;   // pixels of a plate that robots carry
export const FRAMES = 40;

// Makes the sprite `id` with FRAMES pictures from a finished one. shine = colour of what has just been added. Returns its plates, in pixels of the picture: [{ x, y, far: when it is done }]
export function growth(stage, id, canvas, way, seed, shine = [190, 255, 210]) {
  const { width: w, height: h } = canvas, { far } = WAYS[way], cols = Math.ceil(w / PLATE), chance = Array.from({ length: cols * Math.ceil(h / PLATE) }, random(seed + 'plates'));
  const from = canvas.getContext('2d').getImageData(0, 0, w, h).data, when = new Float32Array(w * h), rnd = random(seed);
  const full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && from[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const frame = (x + y) % 14 === 0 || (x - y + 280) % 14 === 0 || !full(x - 1, y) || !full(x + 1, y) || !full(x, y - 1) || !full(x, y + 1), d = far(x / w * 2 - 1, y / h * 2 - 1, chance[Math.floor(y / PLATE) * cols + Math.floor(x / PLATE)]);
    when[y * w + x] = frame ? 0.02 + d * 0.4 + rnd() * 0.05 : 0.3 + d * 0.5 + rnd() * 0.14;
  }
  makeSprite({ id, name: 'Being built', hidden: true, w, h, frames: FRAMES, draw(g, _w, _h, f) {
    const img = g.createImageData(w, h), t = f / (FRAMES - 1);
    for (let i = 0; i < when.length; i++) if (from[i * 4 + 3] && when[i] <= t) { const hot = Math.max(0, 1 - (t - when[i]) * 14); for (let c = 0; c < 3; c++) img.data[i * 4 + c] = from[i * 4 + c] + (shine[c] - from[i * 4 + c]) * hot; img.data[i * 4 + 3] = 255; }
    g.putImageData(img, 0, 0);
  } });
  stage.gfx.prepare([id]);
  return chance.map((far, i) => ({ x: (i % cols + 0.5) * PLATE, y: (Math.floor(i / cols) + 0.5) * PLATE, far }));
}
// How far the robots are, from how far the building is
export const workDone = t => t < 0.4 ? t / 0.42 : (t - 0.33) / 0.55;
