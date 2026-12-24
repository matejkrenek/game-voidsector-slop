// Pinned recipes in the HUD (game/pins.js): the name of the thing and under it how much of everything there is, on the ship and in the base together. What there is enough of is green
import { measure } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { write } from './panel.js';
import { sign } from './signs.js';
import { ware } from './tip.js';
import { tr } from '../lang/index.js';

const ROW = 25, BAR = 90, DOWN = 20;   // DOWN: they make room for the research over them
const OFF = 'ODEPNOUT', AGAIN = 400;   // AGAIN: ms before another one can be taken off, the next recipe moves under the pointer and a double click would take both
let shown = '', last = -AGAIN;   // shown: name of the recipe that has OFF next to it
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
const topOf = (data, b, i) => b.y + i * ROW + (data.research ? DOWN : 0);
// For the runtime of the UI: the recipe whose name or pin is under the pointer, a click takes it off. Only that line, so that shots aimed past the prices are not lost. Once OFF is there, it can be clicked too
export function pinAt(data, b, [x, y]) {
  const i = (data.pins ?? []).findIndex(({ name }, i) => { const top = topOf(data, b, i); return y >= top - 1 && y < top + 12 && x >= b.x - 3 && x < b.x + 16 + measure(name.toUpperCase(), 'micro') + (name === shown ? 6 + measure(tr(OFF), 'micro') : 0); });
  return i < 0 ? null : { key: 'pin' + data.pins[i].name, pin: data.pins[i] };
}
export function pressPin(pin) {
  const now = performance.now();
  if (now - last < AGAIN) return;
  last = now;
  pin.off?.();
}
export function drawPins(g, b, el, c) {
  const over = c.live && c.pointer && pinAt(c.data, b, c.pointer)?.pin;
  shown = over?.name ?? '';
  (c.data.pins ?? []).forEach((pin, i) => {
    const { name, cost, ready } = pin, y = topOf(c.data, b, i), title = name.toUpperCase(), lit = pin === over;
    if (lit) { const w = measure(title, 'micro'); g.fillStyle = GREEN.back + 'c0'; g.fillRect(b.x - 3, y - 1, w + 25 + measure(tr(OFF), 'micro'), 13); write(g, tr(OFF), b.x + 19 + w, y, 80, 12, { font: 'micro', color: GREEN.main }); }
    sign(g, lit ? 'cross' : 'pin', b.x, y + 2, 8, lit || ready ? GREEN.main : GAUGES.dim);
    write(g, title, b.x + 13, y, 180, 12, { font: 'micro', color: ready ? GREEN.main : GAUGES.ink });
    let x = b.x + 13;
    for (const { id, have, need } of cost) {
      const text = Math.min(have, need) + '/' + need;
      ware(g, id, x, y + 13.5, text);
      write(g, text, x + 9, y + 11, 60, 12, { font: 'micro', color: have >= need ? GREEN.main : GAUGES.ink });
      x += measure(text, 'micro') + 17;
    }
  });
}
