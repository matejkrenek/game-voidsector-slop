// Shared by the things in the background of space (auroras, galaxies, nebulae, stars): light drawn as pixel art in a few flat tones, animated in a loop.
// The pictures are full pixels on nothing, so they can be laid over space as they are, or added to it as light (`add: 1`)
import { canvasOf } from 'engine';
import { blend } from './pixels.js';

export const TAU = Math.PI * 2, FRAMES = 24, FPS = 6;   // every loop is equally long, so that a whole sky loops too
const DARK = '#050a12', WHITE = '#f2fbff', TONES = 7, HUES = 5;
export const PIECE = 6000;   // how many pixels are lit between two breaks
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
// A wave that ends where it began: n = how many times it goes round in one loop
export const wave = (frame, n = 1, phase = 0) => Math.sin(frame / FRAMES * TAU * n + phase);

const tones = c => [blend(c, DARK, 0.9), blend(c, DARK, 0.8), blend(c, DARK, 0.66), blend(c, DARK, 0.48), blend(c, DARK, 0.24), c, blend(c, WHITE, 0.55)].map(t => [1, 3, 5].map(i => parseInt(t.slice(i, i + 2), 16)));

// make = a generator that gets ready what all frames share, light(frame, put) = a generator that calls put(x, y, power, hue): power 0 to 1 adds up, hue 0 = the first colour, 1 = the second one.
// `rough` = how much the edges of tones are broken up, `calm` = where a lot of light adds up, it does not burn out. The light is computed only when the picture is needed.
// Both yield now and then: it takes a while and stage.warm() does it in pieces (`ahead`)
export function glowSprite({ id, name, w, h, colors, rough = 0.35, calm = false, make = null, light }) {
  let ramps = null, ready = null, next = null;   // ready: what make() has begun, next: { frame, canvas } drawn ahead
  function* work(frame) {
    if (make) { ready ??= make(); while (!ready.next().done) yield; }
    ramps ??= Array.from({ length: HUES }, (_, i) => tones(blend(colors[0], colors[1], i / (HUES - 1))));
    const power = new Float32Array(w * h), warm = new Float32Array(w * h);
    yield* light(frame, (x, y, p, hue = 0) => { if (x < 0 || y < 0 || x >= w || y >= h || p <= 0) return; const i = y * w + x; power[i] += p; warm[i] += p * hue; });
    yield;
    const c = canvasOf(w, h), q = c.getContext('2d', { willReadFrequently: true }), img = q.createImageData(w, h);
    for (let i = 0; i < power.length; i++) {
      if (!power[i]) continue;
      const x = i % w, y = i / w | 0, p = calm ? 1 - Math.exp(-power[i] * 1.25) : power[i], tone = Math.floor(p * TONES + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * rough);
      if (tone < 1) continue;
      img.data.set(ramps[Math.round(clamp(warm[i] / power[i]) * (HUES - 1))][Math.min(TONES, tone) - 1], i * 4);
      img.data[i * 4 + 3] = 255;
    }
    q.putImageData(img, 0, 0);
    return c;
  }
  function draw(g, _w, _h, frame) {
    if (next?.frame !== frame) { const it = work(frame); let step; do step = it.next(); while (!step.done); next = { frame, canvas: step.value }; }
    g.drawImage(next.canvas, 0, 0);
    next = null;
  }
  return { id, name, w, h, hidden: true, frames: FRAMES, fps: FPS, draw, *ahead(frame) { next = { frame, canvas: yield* work(frame) }; } };
}
// Small stars inside of something bigger, each twinkling on its own: [{ x, y, power, hue }]
export const twinkle = (stars, frame, put) => { for (const s of stars) put(s.x, s.y, s.power * (0.65 + 0.35 * wave(frame, s.turns, s.phase)), s.hue); };
export const twinkler = (rnd, x, y, power, hue) => ({ x: Math.round(x), y: Math.round(y), power, hue, turns: 1 + Math.floor(rnd() * 3), phase: rnd() * TAU });
