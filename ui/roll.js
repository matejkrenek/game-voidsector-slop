// Credits that roll over a film (game/ending.js), from data/credits.js. The UI reads data.roll: null | 0 to 1, how much of them has gone by
import { drawText, measure } from 'engine';
import CREDITS from '../data/credits.js';
import { GREEN } from './look.js';
import { tr } from '../lang/index.js';

const ROW = 46;
export function drawRoll(g, b, el, c) {
  const { roll } = c.data;
  if (roll === null || roll === undefined) return;
  const all = CREDITS.length * ROW, from = b.y + b.h - roll * (b.h + all), put = (text, y, h, font, color) => drawText(g, text, b.x + (b.w - measure(text, font)) / 2, y, b.w, h, { font, edge: 'none', color });
  CREDITS.forEach(([what, who], i) => {
    const y = from + i * ROW, near = Math.min(y - b.y, b.y + b.h - y - 33) / 26;   // they fade at both ends
    if (near <= 0) return;
    g.save(); g.globalAlpha *= Math.min(1, near);
    put(tr(what), y, 12, 'tiny', GREEN.dim); put(tr(who), y + 16, 17, 'text', GREEN.ink);
    g.restore();
  });
}
