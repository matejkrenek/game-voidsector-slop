// Pinned recipes in the HUD (game/pins.js): the name of the thing and under it how much of everything there is, on the ship and in the base together. What there is enough of is green
import { measure } from 'engine';
import { wareOf } from '../data/wares.js';
import { GAUGES, GREEN } from './look.js';
import { write } from './panel.js';
import { sign } from './signs.js';

const ROW = 25, BAR = 90, DOWN = 20;   // DOWN: they make room for the research over them
// What the research centre works on (game/blueprints.js): its name, how long it will take, and how many more wait
export function drawResearch(g, b, el, c) {
  const r = c.data.research;
  if (!r) return;
  const name = r.name.toUpperCase(), wide = measure(name, 'micro'), time = Math.floor(r.left / 60) + ':' + String(r.left % 60).padStart(2, '0') + (r.more ? '  +' + r.more : '');
  sign(g, 'research', b.x, b.y + 2, 8, GAUGES.research ?? '#5ad1ff');
  write(g, name, b.x + 13, b.y, 180, 12, { font: 'micro', color: GAUGES.ink });
  write(g, time, b.x + 19 + wide, b.y, 80, 12, { font: 'micro', color: GAUGES.dim });
  g.fillStyle = GAUGES.track; g.fillRect(b.x + 13, b.y + 12, BAR, 2);
  g.fillStyle = GAUGES.research ?? '#5ad1ff'; g.fillRect(b.x + 13, b.y + 12, BAR * r.part, 2);
}
export function drawPins(g, b, el, c) {
  (c.data.pins ?? []).forEach(({ name, cost, ready }, i) => {
    const y = b.y + i * ROW + (c.data.research ? DOWN : 0);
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
