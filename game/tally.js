// What the player has done in this game, shown in the menu of the game. It is saved with the game
import { decimal, tr } from '../lang/index.js';
const NONE = { time: 0, way: 0, kills: 0, ore: 0 }, SCALE = 10;   // time in seconds, way in pixels. SCALE: pixels in a metre, the same as next to the arrow to the base

export function createTally() {
  let sum = { ...NONE };
  const pad = n => String(n).padStart(2, '0');
  return {
    add(what, n = 1) { sum[what] += n; },
    // Once in a step of the game
    update(dt, { vx, vy }) { sum.time += dt; sum.way += Math.hypot(vx, vy) * dt; },
    get state() { return { ...sum }; },
    load(was) { sum = { ...NONE, ...was }; },
    // Lines of the element `tally`, more = further ones
    lines(more = []) {
      const { time, way, kills, ore } = sum, min = Math.floor(time / 60);
      return [[tr('Čas'), `${Math.floor(min / 60)}:${pad(min % 60)}:${pad(Math.floor(time % 60))}`], [tr('Vzdálenost'), decimal((way / SCALE / 1000).toFixed(1)) + ' km'], [tr('Zničení nepřátelé'), kills], [tr('Vytěžená ruda'), ore], ...more];
    }
  };
}
