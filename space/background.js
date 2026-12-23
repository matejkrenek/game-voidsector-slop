// The endless background of space, far behind the game: small stars, glowing things, planets and belts of asteroids, each in its own depth. It moves with the camera and is put together where the camera comes:
// every depth is cut into cells and what is in a cell is given by its place and the seed, so on the way back everything is where it was. Neighbouring cells make a region: mostly a void with nothing but small stars, sometimes with the look of a row of the table Space, thinned out.
// A glowing thing has many frames, so every kind has one shape, used again in other places and mirrored. Its frames are drawn ahead one at a time and it appears once they are ready. On the screen they blend into each other, so that few frames move smoothly
import { createBackdrop2d, frameCount, makeSprite, onTable, random, rowOf, rowsOf } from 'engine';
import { LOOKS, skyThings } from './sky.js';
import { asteroidSprite } from './asteroid.js';
import { planetSprite } from './planet.js';

const W = 320, H = 270, REGION = 2, KEEP = 160;   // size of a cell, how many cells wide a region is, how far around the picture things are made
const VOID = 0.6, STAY = { nebulae: 0.4, galaxies: 0.4, auroras: 0.25, stars: 0.5 }, PLANETS = 0.1;   // how many regions are empty, how much of a row is left in the others, how often a cell has a planet
const DEPTH = [0.07, 0.09, 0.12, 0.15], FAR = [0.1, 0.14];   // parallax of nebulae, galaxies, auroras and stars; of small planets and of large ones
const REST = 6, EVERY = 2, SHAPES = 3;   // rest after a frame drawn ahead, in multiples of the time it took; which frames of a thing are used; how many surfaces a planet can have
const wrap = (v, span) => ((v + span / 2) % span + span) % span - span / 2;
const shade = dim => { const v = Math.round(255 * (1 - dim)).toString(16).padStart(2, '0'); return '#' + v + v + v; };

// home: { sky: row of Space around 0, 0, planets: [{ id: row of Planets, x, y, depth, dim 0 to 1 }] } what is around the start
// belts: [{ depth, count, kinds: [rows of Asteroids], dim, spin }], they repeat
export function createBackground({ seed = 1, home, belts = [] }) {
  let back = rowOf('skies', home.sky);
  const shapes = new Map(), balls = new Map(), rnd = random('background', seed), span = W * 3;
  function shape(table, id) {
    const key = table + '/' + id;
    let s = shapes.get(key);
    if (!s) { const sprite = LOOKS[table](rowOf(table, id), seed); makeSprite(sprite); shapes.set(key, s = { id: sprite.id, w: sprite.w, h: sprite.h, frames: Math.ceil(frameCount(sprite) / EVERY), fps: sprite.fps / EVERY, done: 0, light: 0 }); }
    return s;
  }
  function ball(id, n) {
    const key = id + '/' + n;
    if (!balls.has(key)) { const sprite = planetSprite(rowOf('planets', id), n); makeSprite(sprite); balls.set(key, { id: sprite.id, w: sprite.w, h: sprite.h }); }
    return balls.get(key);
  }
  const atHome = (cx, cy) => Math.abs(cx) <= 1 && cy === 0;
  // What is in a cell of a depth. 0 to 3 = kinds of glowing things, 4 and 5 = planets. x, y from the middle of the picture when the camera is at 0, 0
  function fill(depth, cx, cy) {
    const x0 = (cx - 0.5) * W, y0 = (cy - 0.5) * H;
    if (depth < 4) {
      const region = random('region', seed, Math.floor(cx / REGION), cy), own = atHome(cx, cy), row = own ? back : region() < VOID ? null : region.pick(rowsOf('skies').filter(r => r.id !== 'all'));
      return !row ? [] : skyThings(row, [seed, cx, cy].join(), W, H, (table, id, r) => ({ table, id, stay: own || r() < STAY[table], flip: r() < 0.5, over: table !== 'auroras' && r() < 0.5 })).filter(t => t.depth === depth && t.sprite.stay).map(t => ({ ...t.sprite, shape: shape(t.sprite.table, t.sprite.id), x: x0 + t.x, y: y0 + t.y }));
    }
    const r = random('planet', seed, depth, cx, cy), all = rowsOf('planets').filter(p => !(p.from > 0) && p.size > 56 === (depth === 5));
    if (atHome(cx, cy) || r() > PLANETS || !all.length) return [];
    return [{ shape: ball(r.pick(all).id, 1 + Math.floor(r() * SHAPES)), x: x0 + r() * W, y: y0 + r() * H, tint: shade(depth === 5 ? 0.12 : 0.32) }];
  }
  const cells = new Map();
  function cell(depth, cx, cy) {
    const key = depth + '/' + cx + '/' + cy;
    if (!cells.has(key)) { if (cells.size > 400) cells.clear(); cells.set(key, fill(depth, cx, cy)); }
    return cells.get(key);
  }
  function near(g, depth, parallax, draw) {
    const { w, h, x, y } = g.camera, mx = x * parallax, my = y * parallax, left = w / 2 + KEEP, top = h / 2 + KEEP;
    for (let cy = Math.floor((my - top) / H + 0.5); (cy - 0.5) * H < my + top; cy++) for (let cx = Math.floor((mx - left) / W + 0.5); (cx - 0.5) * W < mx + left; cx++) for (const t of cell(depth, cx, cy)) draw(t, w / 2 + t.x - mx, h / 2 + t.y - my);
  }
  let homely = [], stale = true;
  onTable(() => { stale = true; });
  // Everything is made again after a change in the Sprites view
  function renew() { stale = false; back = rowOf('skies', home.sky); for (const m of [shapes, balls, cells]) m.clear(); homely = home.planets.map(p => ({ ...p, shape: ball(p.id, 1), tint: shade(p.dim ?? 0) })); }
  const rocks = belts.flatMap(({ depth, count, kinds, dim = 0, spin = 0.1 }, b) => Array.from({ length: count }, (_, i) => {
    const sprite = asteroidSprite(rowOf('asteroids', rnd.pick(kinds)), Math.floor(rnd() * 1e6));
    makeSprite(sprite);
    return { id: sprite.id, belt: b, depth, dim, x: (i + rnd()) / count * span - span / 2, y: (rnd() - 0.5) * H * 1.1, rot: rnd() * 6.3, spin: (rnd() - 0.5) * 2 * spin };
  }));
  const dust = createBackdrop2d([
    { parallax: 0.05, count: 26 * back.dust, size: [1, 1], colors: ['#26324a', '#33405a', '#2c4038'], twinkle: 0.4 },
    { parallax: 0.1, count: 12 * back.dust, size: [1, 1], colors: [back.dustColor, '#5a6e8a', '#8aa0b8'], twinkle: 0.5 },
    { parallax: 0.3, count: 3 * back.dust, size: [1, 2], colors: ['#8fa8c0', '#c8d8e8'], twinkle: 0.3 },
    { parallax: 0.65, count: 1.2 * back.dust, size: [1, 1], colors: ['#7f95ac', '#a8bccc'] }
  ], 'background' + seed);
  let last = 0, free = 0;   // free = when the next frame can be drawn ahead
  return {
    color: back.back,
    // light = brightness of glowing things, rocky: with asteroids, small = false: without small stars, which would only flicker when it moves too fast
    draw(g, time, { light = 0.8, rocky = false, small = true } = {}) {
      if (stale) renew();
      const dt = Math.max(0, Math.min(0.1, time - last)), seen = (s, x, y) => Math.abs(x - g.camera.w / 2) < (g.camera.w + s.w) / 2 && Math.abs(y - g.camera.h / 2) < (g.camera.h + s.h) / 2;
      last = time;
      if (small) dust.draw(g, time);
      g.layer('lights', { screen: true, z: -900 });
      DEPTH.forEach((parallax, depth) => near(g, depth, parallax, (t, x, y) => {
        const s = t.shape;
        if (s.done < s.frames) {
          const now = performance.now();
          if (now < free) return;
          g.sprite(s.id, -999, -999, { frame: EVERY * s.done++ });
          free = performance.now() + (performance.now() - now) * REST;
        } else if (seen(s, x, y)) {
          const at = time * s.fps, part = at % 1;
          for (const [n, k] of [[0, 1 - part], [1, part]]) g.sprite(s.id, x, y, { frame: (Math.floor(at) + n) % s.frames * EVERY, alpha: k * s.light * light, add: 1, flip: t.flip, rot: t.over ? Math.PI : 0 });
        }
      }));
      for (const s of shapes.values()) if (s.done === s.frames) s.light = Math.min(1, s.light + dt * 0.7);
      g.layer('planets', { screen: true, z: -800 });
      FAR.forEach((parallax, i) => near(g, 4 + i, parallax, (t, x, y) => { if (seen(t.shape, x, y)) g.sprite(t.shape.id, x, y, { tint: t.tint }); }));
      for (const p of homely) { const x = g.camera.w / 2 + p.x - g.camera.x * p.depth, y = g.camera.h / 2 + p.y - g.camera.y * p.depth; if (seen(p.shape, x, y)) g.sprite(p.shape.id, x, y, { tint: p.tint }); }
      if (rocky) for (const r of rocks) { g.layer('belt-' + r.belt, { screen: true, z: -700 + r.belt }); g.sprite(r.id, g.camera.w / 2 + wrap(r.x - g.camera.x * r.depth, span), g.camera.h / 2 + wrap(r.y - g.camera.y * r.depth, H * 1.8), { t: time, rot: r.rot + time * r.spin, tint: shade(r.dim) }); }
    }
  };
}
