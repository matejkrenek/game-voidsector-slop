// The tree of a recipe beside the panel of the dock (game/workshop.js): from ore on the left over processed ore to assemblies on the right, each with how much is there and how much is needed, joined by lines in the colour of what goes in
import { measure } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { twoLines, write } from './panel.js';
import { sign } from './signs.js';
import { tr } from '../lang/index.js';

const HEAD = 34, ROW = 27, NAMES = ['RUDA', 'FABRIKÁTY', 'POLOTOVARY'], PANEL = 290;   // PANEL: how far from the left the list of the dock reaches
export function drawTree(g, b, el, c) {
  const tree = c.data.dock?.panel && c.data.dock.tree;
  if (!tree) return;
  const columns = tree.columns.map((list, i) => ({ list, name: tr(NAMES[i]) })).filter(o => o.list.length), gap = 26, wide = Math.min(96, (Math.min(b.w, b.x + b.w - PANEL) - 16 - gap * (columns.length - 1)) / columns.length), most = Math.max(...columns.map(o => o.list.length)), row = Math.min(ROW, (b.h - HEAD - 6) / most), all = columns.length * wide + (columns.length - 1) * gap, w = all + 16, h = HEAD + most * row + 6, left = b.x + b.w - w, top = b.y, spots = new Map();
  columns.forEach(({ list }, i) => list.forEach((o, k) => spots.set(o.id, { o, i, x: left + 8 + i * (wide + gap), y: top + HEAD + (k + 0.5 + (most - list.length) / 2) * row })));
  g.fillStyle = GREEN.back + 'e6'; g.fillRect(left, top, w, h);
  g.fillStyle = GREEN.fill; g.fillRect(left, top, w, 18);
  write(g, tree.name.toUpperCase(), left + 8, top, w, 18, { font: 'tiny', color: GREEN.main });
  columns.forEach(({ name }, i) => write(g, name, left + 8 + i * (wide + gap), top + 20, wide, 11, { font: 'micro', color: GREEN.dim }));
  // Lines first. Those between two assemblies go around on the right
  for (const { o, i, x, y } of spots.values()) for (const id of o.from) {
    const p = spots.get(id);
    if (!p) continue;
    const same = p.i === i, x1 = p.x + wide, x2 = same ? x + wide : x, m = same ? x1 + 7 : (x1 + x2) / 2;
    g.save(); g.globalAlpha *= 0.55; g.strokeStyle = p.o.color; g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(x1, p.y); g.bezierCurveTo(m, p.y, m, y, x2, y); g.stroke(); g.restore();
  }
  for (const { o, x, y } of spots.values()) {
    const done = !o.made && o.have + o.soon >= o.need, enough = o.have >= o.need, text = o.made ? o.need + '×' : Math.min(o.have, 999) + '/' + o.need;
    g.fillStyle = GREEN.fill; g.fillRect(x, y - row / 2 + 1, wide, row - 2);
    sign(g, o.id, x + 4, y - 5, 10, o.color);
    const names = twoLines(o.name.toUpperCase(), wide - 20), long = names.length > 1 && row >= 26;
    write(g, long ? names[0] : names.length > 1 ? names[0] + '.' : names[0], x + 19, y - (row >= 20 ? 10 : 5), wide, 10, { font: 'micro', color: GREEN.ink });
    const color = o.made ? GREEN.main : enough ? GREEN.main : done ? GAUGES.nitro : o.from.length ? GREEN.warn : GAUGES.low, end = x + wide - 4 - measure(text, 'micro');
    if (long) write(g, names[1], x + 19, y, wide, 10, { font: 'micro', color: GREEN.ink });
    write(g, text, end, y + (row >= 20 ? 1 : -5), 60, 10, { font: 'micro', color });
  }
}
