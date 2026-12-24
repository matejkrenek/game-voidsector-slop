// The list of changes on the screen Changes: every version of data/changelog.js under the one after it. It scrolls by the wheel, by dragging it or its bar, and by arrows
import { drawText, measure, wrap } from 'engine';
import CHANGES from '../data/changelog.js';
import { GREEN } from './look.js';
import { language, tr } from '../lang/index.js';

export const VERSION = CHANGES[0].version;
const HEAD = 20, LINE = 12, GAP = 3, SPACE = 14, INDENT = 12, BAR = 14;   // name of a version, a line, between changes, between versions, before a text, free on the right for the bar
const list = { at: 0, to: 0, h: 0, held: null };   // where it is, where it goes, how high all of it is

let laid = null, laidKey = '';
function layout(w) {
  const key = language.id + w;
  if (key === laidKey) return laid;
  const day = new Intl.DateTimeFormat(language.id, { dateStyle: 'medium' }), rows = [];
  let y = 0;
  for (const { version, date, changes } of CHANGES) {
    rows.push({ y, h: HEAD, version, date: day.format(new Date(date + 'T12:00')) });
    y += HEAD + 4;
    for (const text of changes) { const lines = wrap(tr(text), 'tiny', w - INDENT - BAR); rows.push({ y, h: lines.length * LINE, lines }); y += lines.length * LINE + GAP; }
    y += SPACE;
  }
  laidKey = key;
  return laid = { rows, h: y - GAP - SPACE };
}
const go = (b, to) => { list.to = Math.max(0, Math.min(layout(b.w).h - b.h, to)); };

export const changes = {
  name: 'List of changes', size: [420, 220], make: {}, props: [],
  at: (el, b, host, p) => ({ key: 'changes', p }),
  press(el, b, host, { p }) { list.held = { y: p[1], from: list.to, bar: p[0] > b.x + b.w - BAR }; },
  drag(el, b, host, p) { const { y, from, bar } = list.held, by = p[1] - y; go(b, from + (bar ? by * layout(b.w).h / b.h : -by)); list.at = list.to; },
  release() { list.held = null; },
  wheel(el, b, host, by) { go(b, list.to + by * 0.45); },
  // Arrows go on to the button under it only from its end
  step(el, host, dx, dy) { const was = list.to; go(el, was + dy * 48); return list.to !== was || dy < 0; },
  draw(g, b, el, c) {
    if (!c.memory.open) { c.memory.open = true; list.at = list.to = 0; list.held = null; }
    const { rows, h } = layout(b.w);
    go(b, list.to);   // another language can be shorter
    list.at = c.live ? list.to + (list.at - list.to) * Math.exp(-c.dt * 14) : list.to;
    const put = (text, x, y, high, o) => drawText(g, text, x, y, b.w, high, { edge: 'none', ...o });
    g.save();
    g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip();
    for (const r of rows) {
      const y = b.y + r.y - list.at;
      if (y + r.h < b.y || y > b.y + b.h) continue;
      if (r.version) {
        g.fillStyle = GREEN.fill; g.fillRect(b.x, y, b.w - BAR, HEAD);
        put(r.version, b.x + 8, y, HEAD, { font: 'small', color: GREEN.main });
        put(r.date, b.x + b.w - BAR - 8 - measure(r.date, 'tiny'), y, HEAD, { font: 'tiny', color: GREEN.dim });
        continue;
      }
      g.fillStyle = GREEN.dim; g.fillRect(b.x + 2, y + LINE / 2 - 1, 3, 3);
      r.lines.forEach((text, i) => put(text, b.x + INDENT, y + i * LINE, LINE, { font: 'tiny', color: GREEN.ink }));
    }
    g.restore();
    if (h > b.h) { const k = b.h / h; g.fillStyle = GREEN.fill; g.fillRect(b.x + b.w - 4, b.y, 3, b.h); g.fillStyle = GREEN.main; g.fillRect(b.x + b.w - 4, b.y + list.at * k, 3, b.h * k); }
  }
};
