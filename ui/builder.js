// The build mode (game/builder.js): a row of things to build at the bottom, each with its picture, name and price, over it what the pointed one brings and what to do now
import { drawText, measure, rowOf } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { sign } from './signs.js';

const WIDE = 64, SLIM = 54, TALL = 62, GAP = 3, LINE = 16, LOW = 10;   // widths of a tile, LOW = from the bottom of the screen
const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
const centred = (g, text, mid, y, h, o) => write(g, text, mid - measure(text, o.font) / 2, y, 200, h, o);

// Where tile i is. They get slimmer to stay in one row, a narrow screen has more rows
function tile(b, n, i) {
  const w = Math.max(SLIM, Math.min(WIDE, Math.floor((b.w - 12) / n) - GAP)), cols = Math.max(1, Math.min(n, Math.floor((b.w - 12 + GAP) / (w + GAP)))), rows = Math.ceil(n / cols), row = Math.floor(i / cols), many = row === rows - 1 ? n - row * cols : cols;
  return { x: b.x + b.w / 2 - (many * (w + GAP) - GAP) / 2 + (i % cols) * (w + GAP), y: b.y + b.h - LOW - (rows - row) * (TALL + GAP) + GAP, w };
}
export const tileAt = (build, b, [x, y]) => build.items.findIndex((_, i) => { const t = tile(b, build.items.length, i); return x >= t.x - GAP / 2 && x < t.x + t.w + GAP / 2 && y >= t.y - GAP / 2 && y < t.y + TALL + GAP / 2; });

// Words in at most two lines
function lines(text, room) {
  if (measure(text, 'micro') <= room) return [text];
  const words = text.split(' '), all = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]), wide = l => Math.max(...l.map(t => measure(t, 'micro')));
  return all.sort((p, q) => wide(p) - wide(q))[0] ?? [text];
}
function prices(g, cost, mid, y, h) {
  const text = c => String(c.need), all = cost.reduce((n, c) => n + 9 + measure(text(c), 'micro') + 5, -5);
  let x = mid - all / 2;
  for (const c of cost) { sign(g, c.id, x, y + h / 2 - 3.5, 7, rowOf('materials', c.id)?.color ?? GAUGES.ink); write(g, text(c), x + 9, y, 60, h, { font: 'micro', color: c.have >= c.need ? GAUGES.ink : GAUGES.low }); x += 14 + measure(text(c), 'micro'); }
}
export function drawBuilder(g, b, el, c) {
  const { build } = c.data, m = c.memory;
  if (!build?.items.length) return;
  const p = c.pointer?.join();
  if (p !== m.p) { m.p = p; build.hover?.(c.pointer ? tileAt(build, b, c.pointer) : -1); }
  build.items.forEach((item, i) => {
    const { x, y, w } = tile(b, build.items.length, i), mid = x + w / 2, on = i === build.at, over = i === build.over && !item.off, names = lines(item.name.toUpperCase(), w - 4);
    g.fillStyle = on ? GREEN.line + 'e0' : over ? GREEN.fill + 'f0' : GREEN.back + 'd8'; g.fillRect(x, y, w, TALL);
    g.save();
    if (item.off) g.globalAlpha *= 0.35; else if (!item.can && !on) g.globalAlpha *= 0.65;
    g.imageSmoothingEnabled = false;
    if (item.icon) g.drawImage(item.icon, mid - item.icon.width / 2, y + 3);
    names.forEach((t, k) => centred(g, t, mid, y + (names.length > 1 ? 32 : 36) + k * 8, 9, { font: 'micro', color: on ? '#ffffff' : over ? GREEN.main : GREEN.ink }));
    g.restore();
    if (item.off) centred(g, item.off, mid, y + 50, 10, { font: 'micro', color: GAUGES.dim }); else prices(g, item.cost, mid, y + 50, 10);
  });
  // Over the row: what to do now, or why not, with the whole price, then what the thing brings
  const top = tile(b, build.items.length, 0).y, mid = b.x + b.w / 2, { say, adds, cost } = build;
  if (adds.length) {
    const wide = adds.map(a => 11 + measure(textOf(a), 'micro') + 9), all = wide.reduce((n, w) => n + w, -9);
    g.fillStyle = GREEN.back + 'b0'; g.fillRect(mid - all / 2 - 6, top - LINE - 1, all + 12, LINE - 3);
    let x = mid - all / 2;
    adds.forEach((a, i) => { sign(g, a.id, x, top - LINE + 1.5, 8, GAUGES[a.id] ?? rowOf('materials', a.id)?.color ?? GAUGES.ink); write(g, textOf(a), x + 11, top - LINE - 1, 90, LINE - 3, { font: 'micro', color: GAUGES.ink }); x += wide[i]; });
  }
  if (!say) return;
  const y = top - LINE * 2 - 2, w = measure(say.text, 'small');
  g.fillStyle = GREEN.back + 'b0'; g.fillRect(mid - w / 2 - 6, y, w + 12, LINE);
  write(g, say.text, mid - w / 2, y, w, LINE, { font: 'small', color: say.bad ? GAUGES.low : GREEN.main });
  if (cost?.length && !say.bad) prices(g, cost, mid, y - 13, 11);
}
const textOf = a => a.name ?? (a.next > a.now ? '+' : '') + Math.round((a.next - a.now) * 10) / 10 + (a.unit ?? '');
