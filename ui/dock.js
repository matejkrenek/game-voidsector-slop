// The dock of the base (game/dock.js): what can be pointed at and the list of the chosen one, with prices
import { drawText, measure, rowOf, skinOf } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { leadsOf } from './radio.js';
import { sign } from './signs.js';

const HEAD = 20, ROW = 17;
const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
export const rowAt = (b, y) => Math.floor((y - b.y - HEAD) / ROW);
// The smallest mark under the pointer, of equal ones the nearest
export const markAt = (dock, b, [x, y]) => dock.marks.filter(m => Math.abs((x - b.x) / b.w - m.x) < m.w / 2 && Math.abs((y - b.y) / b.h - m.y) < m.h / 2).sort((p, q) => Math.round((p.w * p.h - q.w * q.h) * 1e6) || Math.hypot(p.x - (x - b.x) / b.w, p.y - (y - b.y) / b.h) - Math.hypot(q.x - (x - b.x) / b.w, q.y - (y - b.y) / b.h))[0] ?? null;
// A place on the ship: an empty one is a badge with a plus, a fitted one a frame around the part. The one pointed at is filled
function drawMount(g, a, lit, x, y, w, h) {
  const r = 5.5, color = lit ? GREEN.main : a.on ? GAUGES.nitro : GREEN.warn;
  g.strokeStyle = color; g.lineWidth = lit ? 1.75 : 1.25;
  if (a.on) { if (lit) { g.fillStyle = GREEN.main + '33'; g.fillRect(x - w, y - h, w * 2, h * 2); } g.strokeRect(x - w, y - h, w * 2, h * 2); return; }
  g.fillStyle = lit ? GREEN.main : GREEN.back; g.fillRect(x - r, y - r, r * 2, r * 2); g.strokeRect(x - r, y - r, r * 2, r * 2);
  g.strokeStyle = lit ? GREEN.back : color; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.moveTo(x, y - 3); g.lineTo(x, y + 3); g.stroke();
}
// Corners around what can be chosen: a module with its sign, a free place, a mount of the ship. The one pointed at shines and has a name
export function drawYard(g, b, el, c) {
  const { dock } = c.data, m = c.memory, p = c.pointer?.join();
  if (!dock?.marks) return;
  if (p !== m.p) { m.p = p; const mark = p && markAt(dock, b, c.pointer); if (mark) dock.look?.(mark.key); }
  for (const a of dock.marks) {
    const lit = a.key === dock.lit, x = b.x + a.x * b.w, y = b.y + a.y * b.h, w = a.w * b.w / 2, h = a.h * b.h / 2, k = Math.min(9, w * 0.6, h * 0.6);
    g.save();
    g.globalAlpha *= lit ? 1 : a.kind === 'mount' ? dock.panel ? 0.55 : 1 : dock.panel ? 0.25 : a.kind === 'free' ? 0.5 + 0.2 * Math.sin(c.time * 3) : 0.6;
    if (a.kind === 'mount') { drawMount(g, a, lit, x, y, w, h); g.restore(); continue; }
    g.strokeStyle = lit ? GREEN.main : GREEN.dim; g.lineWidth = lit ? 1.5 : 1; g.beginPath();
    for (const s of [-1, 1]) for (const t of [-1, 1]) { g.moveTo(x + s * w, y + t * (h - k)); g.lineTo(x + s * w, y + t * h); g.lineTo(x + s * (w - k), y + t * h); }
    if (a.kind === 'free') { const r = Math.min(4, w * 0.5); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); }
    g.stroke();
    if (a.sign) { g.fillStyle = GREEN.back + 'c8'; g.fillRect(x - 9, y - 9, 18, 18); sign(g, a.sign, x - 5, y - 5, 10, lit ? GREEN.main : GREEN.ink); }
    g.restore();
  }
  const a = !dock.panel && dock.marks.find(a => a.key === dock.lit);
  if (!a) return;
  const text = a.name.toUpperCase(), wide = measure(text, 'tiny'), x = b.x + a.x * b.w - wide / 2, y = Math.max(b.y + 2, b.y + (a.y - a.h / 2) * b.h - 17);
  g.fillStyle = GREEN.back + 'd8'; g.fillRect(x - 5, y, wide + 10, 13);
  write(g, text, x, y, wide, 13, { font: 'tiny', color: GREEN.main });
}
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
    if (r.fitted) put('FITTED', GREEN.dim);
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
