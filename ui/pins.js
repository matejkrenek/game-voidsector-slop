// Pinned recipes in the HUD (game/pins.js): the name of the thing and under it how much of everything there is, on the ship and in the base together. What there is enough of is green
import { measure } from 'engine';
import { wareOf } from '../data/wares.js';
import { GAUGES, GREEN } from './look.js';
import { write } from './panel.js';
import { sign } from './signs.js';

const ROW = 25;
export function drawPins(g, b, el, c) {
  (c.data.pins ?? []).forEach(({ name, cost, ready }, i) => {
    const y = b.y + i * ROW;
    sign(g, 'pin', b.x, y + 2, 8, ready ? GREEN.main : GAUGES.dim);
    write(g, name.toUpperCase(), b.x + 13, y, 180, 12, { font: 'micro', color: ready ? GREEN.main : GAUGES.ink });
    let x = b.x + 13;
    for (const { id, have, need } of cost) {
      const text = Math.min(have, need) + '/' + need;
      sign(g, id, x, y + 13.5, 7, wareOf(id)?.color ?? GAUGES.ink);
      write(g, text, x + 9, y + 11, 60, 12, { font: 'micro', color: have >= need ? GREEN.main : GAUGES.ink });
      x += measure(text, 'micro') + 17;
    }
  });
}
