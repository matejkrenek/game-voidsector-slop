// The health of a guardian on top of the picture (game/arena.js): its name, a row of cells like on an old instrument, and in words whether it can be hurt now
import { drawText, measure } from 'engine';
import { GREEN } from './look.js';

const CELLS = 40, RED = '#ff5a4d', DARK = '#40140f', FILLS = 1.4;   // seconds in which the row fills up when it appears
const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });

export function drawBoss(g, b, el, c) {
  const o = c.data.boss, m = c.memory;
  if (!o) { m.was = undefined; return; }
  const full = Math.min(1, o.t / FILLS), part = Math.min(o.part, full), one = b.w / CELLS, y = b.y + 14, blink = !c.live || Math.floor(c.time * 8) % 2 > 0, name = o.name.toUpperCase();
  m.was = m.was === undefined || full < 1 ? part : Math.max(part, m.was - (c.dt ?? 0) * 0.25);   // what a hit has taken goes out later
  g.fillStyle = GREEN.back + 'b8'; g.fillRect(b.x - 5, b.y - 2, b.w + 10, 37);
  write(g, name, b.x, b.y, b.w, 12, { font: 'tiny', color: RED });
  const color = o.open ? GREEN.main : o.warns ? GREEN.warn : GREEN.dim;
  if (!o.warns || blink) write(g, o.word, b.x + b.w - measure(o.word, 'tiny'), b.y, 120, 12, { font: 'tiny', color });
  for (let i = 0; i < CELLS; i++) { const at = i / CELLS; g.fillStyle = at < part ? o.open ? '#ffb4a8' : RED : at < m.was ? GREEN.warn : DARK; g.fillRect(b.x + i * one, y, one - 1, 7); }
  g.fillStyle = GREEN.ink; g.fillRect(b.x + b.w / 2 - 1, y - 1, 1, 9);   // here it gets angry
  // How long it can still be hurt
  g.fillStyle = '#12401f'; g.fillRect(b.x, y + 11, b.w, 3);
  if (o.open) { g.fillStyle = GREEN.main; g.fillRect(b.x, y + 11, b.w * o.left, 3); }
}
