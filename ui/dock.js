// The dock of the base (game/dock.js): what can be pointed at and the list of the chosen one, with prices
import { drawText, measure, rowOf, skinOf, spriteIcon, spriteOf } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { leadsOf } from './radio.js';
import { sign } from './signs.js';

const HEAD = 20, ROW = 17;
const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
export const rowAt = (b, y) => Math.floor((y - b.y - HEAD) / ROW);
// Rows of materials have two halves: to the ship and to the base
const SHIP = 72, BASE = 8, HALF = 52;   // from the right edge: where the amount in the ship and in the base ends, where the halves meet
export const sideAt = (b, x) => { const from = b.x + b.w - x; return from < HALF ? 1 : from < SHIP + 24 ? -1 : 0; };
// The smallest mark under the pointer, of equal ones the nearest
export const markAt = (dock, b, [x, y]) => dock.marks.filter(m => Math.abs((x - b.x) / b.w - m.x) < m.w / 2 && Math.abs((y - b.y) / b.h - m.y) < m.h / 2).sort((p, q) => Math.round((p.w * p.h - q.w * q.h) * 1e6) || Math.hypot(p.x - (x - b.x) / b.w, p.y - (y - b.y) / b.h) - Math.hypot(q.x - (x - b.x) / b.w, q.y - (y - b.y) / b.h))[0] ?? null;
// A place on the ship is only a dot: amber = empty, blue = something is fitted, the one pointed at is larger and green
function drawMount(g, a, lit, x, y) {
  const dot = (r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  dot(lit ? 5 : 3.5, GREEN.back); dot(lit ? 3.75 : 2.25, lit ? GREEN.main : a.on ? GAUGES.nitro : GREEN.warn);
}
// What can be chosen: a module with its sign, a free place is only a plus, a mount of the ship a dot. The one pointed at shines and has a name, a module also corners
export function drawYard(g, b, el, c) {
  const { dock } = c.data, m = c.memory, p = c.pointer?.join();
  if (!dock?.marks) return;
  if (p !== m.p) { m.p = p; const mark = p && markAt(dock, b, c.pointer); if (mark) dock.look?.(mark.key); }
  for (const a of dock.marks) {
    const lit = a.key === dock.lit, x = b.x + a.x * b.w, y = b.y + a.y * b.h, w = a.w * b.w / 2, h = a.h * b.h / 2, k = Math.min(9, w * 0.6, h * 0.6);
    g.save();
    g.globalAlpha *= lit ? 1 : a.kind === 'mount' ? dock.panel ? 0.55 : 1 : dock.panel ? 0.25 : a.kind === 'free' ? 0.8 + 0.2 * Math.sin(c.time * 3) : 0.6;
    if (a.kind === 'mount') { drawMount(g, a, lit, x, y); g.restore(); continue; }
    g.strokeStyle = lit ? GREEN.main : GREEN.dim; g.lineWidth = lit ? 1.5 : 1; g.beginPath();
    if (lit && a.kind === 'block') for (const s of [-1, 1]) for (const t of [-1, 1]) { g.moveTo(x + s * w, y + t * (h - k)); g.lineTo(x + s * w, y + t * h); g.lineTo(x + s * (w - k), y + t * h); }
    if (a.kind === 'free') { const r = Math.min(4, w * 0.5); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); }
    g.stroke();
    if (a.sign) { g.fillStyle = GREEN.back + 'c8'; g.fillRect(x - 9, y - 9, 18, 18); sign(g, a.sign, x - 5, y - 5, 10, lit ? GREEN.main : GREEN.ink); }
    g.restore();
  }
  const a = !dock.panel && dock.marks.find(a => a.key === dock.lit);
  if (!a) return;
  const text = a.name.toUpperCase(), wide = measure(text, 'tiny'), ship = a.kind === 'mount' && !a.apart, xs = dock.marks.map(m => m.x);
  // The name of a mount is over the whole ship, so that it covers nothing
  const x = b.x + (ship ? (Math.min(...xs) + Math.max(...xs)) / 2 : a.x) * b.w - wide / 2, y = Math.max(b.y + 2, b.y + (ship ? Math.min(...dock.marks.map(m => m.y - m.h / 2)) : a.y - a.h / 2) * b.h - 17);
  if (!ship && a.kind !== 'free') { g.fillStyle = GREEN.back + 'd8'; g.fillRect(x - 5, y, wide + 10, 13); }
  write(g, text, x, y, wide, 13, { font: 'tiny', color: GREEN.main });
}
// Which list an element shows: of the dock, or of a merchant (game/trade.js)
export const listOf = (el, data) => el.of === 'trade' ? data.trade : data.dock;
export function drawDock(g, b, el, c) {
  const dock = listOf(el, c.data), s = skinOf(c.skin), m = c.memory;
  if (!dock) return;
  // The pointer chooses only when it moves, so that arrows work under it
  const p = c.pointer?.join();
  if (p !== m.p) { m.p = p; if (p && c.pointer[0] >= b.x && c.pointer[0] < b.x + b.w) dock.hover?.(rowAt(b, c.pointer[1])); }
  g.fillStyle = s.dark + 'd8'; g.fillRect(b.x, b.y, b.w, HEAD + dock.rows.length * ROW + 5);
  g.fillStyle = s.trim[1]; g.fillRect(b.x, b.y, 2, HEAD + dock.rows.length * ROW + 5);
  write(g, dock.title.toUpperCase(), b.x + 10, b.y + 3, b.w, 15, { font: 'small', color: s.dim });
  const end = b.x + b.w;
  if (dock.rows.some(r => r.shift)) { sign(g, 'cargo', end - SHIP - 8, b.y + 7, 8, GAUGES.dim); sign(g, 'base', end - BASE - 8, b.y + 7, 8, GAUGES.dim); }
  dock.rows.forEach((r, i) => {
    const y = b.y + HEAD + i * ROW, mid = y + ROW / 2, lit = i === dock.at, color = lit ? s.accent : r.can ? s.ink : GAUGES.dim;
    if (lit) { g.fillStyle = s.trim[0]; g.fillRect(b.x + 2, y, b.w - 2, ROW); }
    if (r.icon && spriteOf(r.icon)) { g.save(); g.imageSmoothingEnabled = false; g.drawImage(spriteIcon(r.icon, 32), b.x + 7, mid - 7, 14, 14); g.restore(); }
    else sign(g, r.sign, b.x + 10, mid - 4, 8, GAUGES[r.sign] && r.sign !== 'cannon' ? GAUGES[r.sign] : color);
    write(g, r.name.toUpperCase(), b.x + 24, y, b.w, ROW, { font: 'tiny', color });
    if (r.full !== undefined) { const x = b.x + 92, w = 44; g.fillStyle = GAUGES.track; g.fillRect(x, mid - 1.5, w, 3); g.fillStyle = GAUGES[r.sign] ?? s.accent; g.fillRect(x, mid - 1.5, w * Math.min(1, r.full), 3); }
    let x = b.x + b.w - 8;
    const put = (text, color) => { x -= measure(text, 'micro'); write(g, text, x, y, 60, ROW, { font: 'micro', color }); };
    if (r.open) put('>', color);
    if (r.shift) {
      const side = lit && c.pointer ? sideAt(b, c.pointer[0]) : 0;
      for (const [text, at] of [[r.ship, SHIP], [r.base, BASE]]) write(g, text, end - at - measure(String(text), 'micro'), y, 60, ROW, { font: 'micro', color });
      for (const way of [-1, 1]) { const at = end - HALF + way * 7; g.beginPath(); g.moveTo(at - way * 2, mid - 3.5); g.lineTo(at + way * 2.5, mid); g.lineTo(at - way * 2, mid + 3.5); g.strokeStyle = side === way ? GREEN.main : lit ? color : GAUGES.dim; g.lineWidth = 1.5; g.stroke(); }
    }
    if (r.fitted) put(r.fitted === true ? 'FITTED' : r.fitted, GREEN.dim);
    if (r.amount !== undefined) put(String(r.amount), color);
    for (const { id, have, need } of [...r.cost].reverse()) { put(String(need), have >= need ? GAUGES.ink : GAUGES.low); x -= 9; sign(g, id, x, mid - 3.5, 7, rowOf('materials', id)?.color ?? GAUGES.ink); x -= 6; }
    const after = b.x + 28 + measure(r.name.toUpperCase(), 'tiny');
    if (r.count) write(g, 'x' + r.count, after, y, 60, ROW, { font: 'micro', color: s.accent });
    // What it takes the place of
    if (lit && r.note && r.can) write(g, '> ' + r.note, after + (r.count ? 14 : 0), y, 60, ROW, { font: 'micro', color: GREEN.warn });
  });
}
// What the chosen row would add, around the ship: a sign, how much there is now, in green what is added and in red what is lost
export function drawGain(g, b, el, c) {
  const gain = c.data.dock?.gain, m = c.memory, wide = 44;
  if (!gain) { m.key = ''; return; }
  if (m.key !== gain.key) { m.key = gain.key; m.t = 0; }
  m.t = c.live ? m.t + c.dt * 1.6 : 9;
  const lead = leadsOf(g, b, gain, m.t), n = gain.list.length;
  gain.list.forEach(({ id, name, now, next, most, unit = '' }, i) => lead(gain.from, 1, (i - (n - 1) / 2) * 15, (x, y) => {
    const by = next - now, text = name ?? (by > 0 ? '+' : '') + Math.round(by * 10) / 10 + unit, at = name ? x + 13 : x + wide + 18;
    g.fillStyle = GREEN.back + 'c8'; g.fillRect(x - 3, y - 6, at - x + measure(text, 'micro') + 7, 12);
    const color = GAUGES[id] ?? rowOf('materials', id)?.color ?? GAUGES.ink;
    sign(g, id, x, y - 4, 8, color);
    write(g, text, at, y - 6, 80, 12, { font: 'micro', color: name ? GAUGES.ink : by > 0 ? GREEN.main : by < 0 ? GAUGES.low : GAUGES.dim });
    if (name) return;
    const part = v => wide * Math.min(1, v / Math.max(1, most));
    g.fillStyle = GAUGES.track; g.fillRect(x + 13, y - 1.5, wide, 3);
    g.fillStyle = color; g.fillRect(x + 13, y - 1.5, part(Math.min(now, next)), 3);
    if (by) { g.fillStyle = by > 0 ? GREEN.main : GAUGES.low; g.fillRect(x + 13 + part(Math.min(now, next)), y - 1.5, part(Math.abs(by)), 3); }
  }));
}
