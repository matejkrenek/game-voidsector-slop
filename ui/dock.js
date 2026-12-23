// The list in the dock of the base (game/dock.js): rooms, supplies and weapons with their prices
import { drawText, measure, rowOf, skinOf } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { sign } from './signs.js';

const HEAD = 20, ROW = 17;
const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
export const rowAt = (b, y) => Math.floor((y - b.y - HEAD) / ROW);
export function drawDock(g, b, el, c) {
  const { dock } = c.data, s = skinOf(c.skin), m = c.memory;
  if (!dock) return;
  // The pointer chooses only when it moves, so that arrows work under it
  const p = c.pointer?.join();
  if (p !== m.p) { m.p = p; if (p && c.pointer[0] >= b.x && c.pointer[0] < b.x + b.w) dock.hover?.(rowAt(b, c.pointer[1])); }
  g.fillStyle = s.dark + 'd8'; g.fillRect(b.x, b.y, b.w, HEAD + dock.rows.length * ROW + 5);
  g.fillStyle = s.trim[1]; g.fillRect(b.x, b.y, 2, HEAD + dock.rows.length * ROW + 5);
  write(g, dock.title.toUpperCase(), b.x + 10, b.y + 3, b.w, 15, { font: 'small', color: s.dim });
  dock.rows.forEach((r, i) => {
    const y = b.y + HEAD + i * ROW, mid = y + ROW / 2, lit = i === dock.at, color = lit ? s.accent : r.can ? s.ink : GAUGES.dim;
    if (lit) { g.fillStyle = s.trim[0]; g.fillRect(b.x + 2, y, b.w - 2, ROW); }
    sign(g, r.sign, b.x + 10, mid - 4, 8, GAUGES[r.sign] && r.sign !== 'cannon' ? GAUGES[r.sign] : color);
    write(g, r.name.toUpperCase(), b.x + 24, y, b.w, ROW, { font: 'tiny', color });
    if (r.full !== undefined) { const x = b.x + 92, w = 44; g.fillStyle = GAUGES.track; g.fillRect(x, mid - 1.5, w, 3); g.fillStyle = GAUGES[r.sign] ?? s.accent; g.fillRect(x, mid - 1.5, w * Math.min(1, r.full), 3); }
    let x = b.x + b.w - 8;
    const put = (text, color) => { x -= measure(text, 'micro'); write(g, text, x, y, 60, ROW, { font: 'micro', color }); };
    if (r.open) put('>', color);
    for (const { id, have, need } of [...r.cost].reverse()) { put(String(need), have >= need ? GAUGES.ink : GAUGES.low); x -= 9; sign(g, id, x, mid - 3.5, 7, rowOf('materials', id)?.color ?? GAUGES.ink); x -= 6; }
    const after = b.x + 28 + measure(r.name.toUpperCase(), 'tiny');
    if (r.count) write(g, 'x' + r.count, after, y, 60, ROW, { font: 'micro', color: s.accent });
    // What it takes the place of
    if (lit && r.note && r.can) write(g, '> ' + r.note, after + (r.count ? 14 : 0), y, 60, ROW, { font: 'micro', color: GREEN.warn });
  });
}
