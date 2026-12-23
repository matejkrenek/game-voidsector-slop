// The background of a place in space, far behind the game: small stars, glowing things of a row of the table Space, planets and asteroids, each in its own depth.
// It moves with the camera and never ends, after `span` pixels the same things come again.
// Glowing things have many frames, so they are drawn ahead a few at a time and appear once they are ready
import { createBackdrop2d, frameCount, makeSprite, random, rowOf } from 'engine';
import { skyThings } from './sky.js';
import { asteroidSprite } from './asteroid.js';

const PART = 320, TALL = 270, DEPTH = [0.04, 0.06, 0.09, 0.12], BUDGET = 5;   // parallax of nebulae, galaxies, auroras and stars; milliseconds per picture of the screen
const wrap = (v, span) => ((v + span / 2) % span + span) % span - span / 2;

// planets: [{ id: row of the table, x, y, depth, dim 0 to 1 }], x, y from the middle of the view when the camera is at 0, 0
// belts: [{ depth, count, kinds: [rows of the table Asteroids], dim, spin }]
export function createBackground({ sky, seed = 1, parts = 3, planets = [], belts = [] }) {
  const row = rowOf('skies', sky), span = PART * parts, rnd = random('background', sky, seed);
  const lights = Array.from({ length: parts }, (_, i) => skyThings(row, seed + i, PART, TALL).map(t => ({ ...t, x: t.x + i * PART - span / 2, y: t.y - TALL / 2, parallax: DEPTH[t.depth], frames: frameCount(t.sprite), done: 0, light: 0 }))).flat().sort((a, b) => a.depth - b.depth);
  for (const l of lights) makeSprite(l.sprite);
  const rocks = belts.flatMap(({ depth, count, kinds, dim = 0, spin = 0.1 }, b) => Array.from({ length: count }, (_, i) => {
    const sprite = asteroidSprite(rowOf('asteroids', rnd.pick(kinds)), Math.floor(rnd() * 1e6));
    makeSprite(sprite);
    return { id: sprite.id, belt: b, depth, dim, x: (i + rnd()) / count * span - span / 2, y: (rnd() - 0.5) * TALL * 1.1, rot: rnd() * 6.3, spin: (rnd() - 0.5) * 2 * spin };
  }));
  const dust = createBackdrop2d([
    { parallax: 0.03, count: 26 * row.dust, size: [1, 1], colors: ['#26324a', '#33405a', '#2c4038'], twinkle: 0.4 },
    { parallax: 0.1, count: 12 * row.dust, size: [1, 1], colors: [row.dustColor, '#5a6e8a', '#8aa0b8'], twinkle: 0.5 },
    { parallax: 0.3, count: 3 * row.dust, size: [1, 2], colors: ['#8fa8c0', '#c8d8e8'], twinkle: 0.3 }
  ], 'background' + seed);
  const shade = dim => { const v = Math.round(255 * (1 - dim)).toString(16).padStart(2, '0'); return '#' + v + v + v; };
  const at = (g, o, depth) => [g.camera.w / 2 + wrap(o.x - g.camera.x * depth, span), g.camera.h / 2 + wrap(o.y - g.camera.y * depth, TALL * 1.8)];
  let last = 0;
  return {
    color: row.back,
    draw(g, time) {
      const dt = Math.max(0, Math.min(0.1, time - last)), until = performance.now() + BUDGET;
      last = time;
      dust.draw(g, time);
      g.layer('lights', { screen: true, z: -900 });
      for (const l of lights) {
        while (l.done < l.frames && performance.now() < until) g.sprite(l.sprite.id, -999, -999, { frame: l.done++ });
        if (l.done < l.frames) continue;
        l.light = Math.min(1, l.light + dt * 0.7);
        const [x, y] = at(g, l, l.parallax);
        if (Math.abs(x - g.camera.w / 2) < (g.camera.w + l.sprite.w) / 2) g.sprite(l.sprite.id, x, y, { t: time, alpha: l.light * 0.8, add: 1 });
      }
      g.layer('planets', { screen: true, z: -800 });
      for (const p of planets) g.sprite('planets-' + p.id, ...at(g, p, p.depth), { tint: shade(p.dim ?? 0) });
      for (const r of rocks) { g.layer('belt-' + r.belt, { screen: true, z: -700 + r.belt }); g.sprite(r.id, ...at(g, r, r.depth), { t: time, rot: r.rot + time * r.spin, tint: shade(r.dim) }); }
    }
  };
}
