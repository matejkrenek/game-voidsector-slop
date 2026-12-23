// A whole piece of space put together from auroras, galaxies, nebulae and stars, chosen by its row and placed by a seed.
// skyThings says what is where, for a game that wants to draw every thing in a layer of its own, skySprite is all of it in one picture
import { canvasOf, picture, random, rowOf } from 'engine';
import { blend } from './pixels.js';
import { FPS, FRAMES, twinkler, wave } from './glow.js';
import { auroraSprite } from './aurora.js';
import { galaxySprite } from './galaxy.js';
import { nebulaSprite } from './nebula.js';
import { starSprite } from './star.js';

// [table, field with the amount], from the farthest
const KINDS = [['nebulae', 'nebulaCount'], ['galaxies', 'galaxyCount'], ['auroras', 'auroraCount'], ['stars', 'starCount']];
export const LOOKS = { nebulae: nebulaSprite, galaxies: galaxySprite, auroras: auroraSprite, stars: starSprite };

// make(table, id, random) => sprite, by default every thing has a shape of its own
export function skyThings(row, seed = 1, W = row.width, H = row.height, make = (table, id, rnd) => LOOKS[table](rowOf(table, id), Math.floor(rnd() * 1e6))) {
  return KINDS.flatMap(([table, amount], depth) => {
    const rnd = random('sky', row.id, table, seed), mix = Object.entries(row[table] ?? {}).filter(([id, n]) => n > 0 && rowOf(table, id)), placed = [];
    for (let i = 0; mix.length && i < Math.round(row[amount]); i++) {
      const sprite = make(table, rnd.weighted(mix), rnd);
      // The freest of a few places
      const tries = Array.from({ length: 6 }, () => ({ x: Math.round(W * (0.08 + rnd() * 0.84)), y: Math.round(H * (0.12 + rnd() * 0.76)) }));
      const free = p => Math.min(1e4, ...placed.map(o => Math.hypot(o.x - p.x, (o.y - p.y) * 1.6)));
      placed.push({ sprite, depth, ...tries.reduce((a, b) => free(b) > free(a) ? b : a) });
    }
    return placed;
  });
}

export function skySprite(row, seed = 1) {
  const W = Math.round(row.width), H = Math.round(row.height);
  let things = null, dust = null;
  function make() {
    const rnd = random('sky', row.id, 'dust', seed);
    things = skyThings(row, seed, W, H);
    dust = Array.from({ length: Math.round(row.dust * W * H / 160) }, () => { const p = rnd() ** 3; return { ...twinkler(rnd, rnd() * W, rnd() * H, p), color: blend(row.back, rnd.pick([row.dustColor, '#dfeaf2']), 0.16 + p * 0.75) }; });
  }
  return {
    id: `sky-${row.id}-${seed}`, name: row.name, w: W, h: H, hidden: true, frames: FRAMES, fps: FPS,
    draw(g, _w, _h, frame) {
      if (!things) make();
      const c = canvasOf(W, H), q = c.getContext('2d');
      q.fillStyle = row.back; q.fillRect(0, 0, W, H);
      for (const s of dust) { q.globalAlpha = 0.7 + 0.3 * wave(frame, s.turns, s.phase); q.fillStyle = s.color; q.fillRect(s.x, s.y, 1, 1); }
      q.globalAlpha = 1;
      q.globalCompositeOperation = 'screen';
      for (const { sprite, x, y } of things) q.drawImage(picture(sprite, frame), x - (sprite.w >> 1), y - (sprite.h >> 1));
      g.drawImage(c, 0, 0);
    }
  };
}
