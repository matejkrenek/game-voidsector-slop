// What can be done here (game/actions.js): keys in frames and what they do, in one row in the middle. Those that are not held can be clicked
import { measure } from 'engine';
import { GREEN } from './look.js';
import { write } from './panel.js';

const BOX = 15, GAP = 16;   // height of a key, space between two of them
// Where each one is: [{ a, x, w, box: width of the key }]
function layout(list, b) {
  const row = list.map(a => { const box = measure(a.key, 'small') + 8; return { a, box, w: box + 6 + measure(a.text, 'small') }; });
  let x = b.x + (b.w - row.reduce((n, o) => n + o.w, GAP * (row.length - 1))) / 2;
  for (const o of row) { o.x = x; x += o.w + GAP; }
  return row;
}
const under = (list, b, [x]) => layout(list, b).find(o => o.a.run && x >= o.x - 4 && x < o.x + o.w + 4)?.a ?? null;
// For the runtime of the UI: what is under the pointer
export function actionAt(list, b, p) { const a = under(list ?? [], b, p); return a && { key: a.key, a }; }
export function drawActions(g, b, el, c) {
  const list = c.data.actions ?? [], p = c.pointer, over = p && p[1] >= b.y && p[1] < b.y + b.h ? under(list, b, p) : null;
  for (const { a, x, w, box } of layout(list, b)) {
    const lit = a === over, y = b.y + (b.h - BOX) / 2;
    g.save();
    g.globalAlpha *= c.live ? a.fade : 1;
    g.fillStyle = GREEN.back + 'a0'; g.fillRect(x - 4, y - 2, w + 8, BOX + 4);
    if (lit) { g.fillStyle = GREEN.main; g.fillRect(x, y, box, BOX); } else { g.strokeStyle = GREEN.main; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, box - 1, BOX - 1); }
    write(g, a.key, x + 4, y, box, BOX, { font: 'small', color: lit ? GREEN.back : GREEN.ink });
    write(g, a.text, x + box + 6, y, 200, BOX, { font: 'small', color: lit ? GREEN.main : GREEN.ink });
    g.restore();
  }
}
