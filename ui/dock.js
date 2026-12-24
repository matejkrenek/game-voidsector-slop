// The dock of the base (game/dock.js): what can be pointed at and what the chosen thing would add. The panel with choices is in panel.js
import { measure } from 'engine';
import { wareOf } from '../data/wares.js';
import { GAUGES, GREEN } from './look.js';
import { drawPanel, write } from './panel.js';
import { leadsOf } from './radio.js';
import { sign } from './signs.js';

// The smallest mark under the pointer, of equal ones the nearest
export const markAt = (dock, b, [x, y]) => dock.marks.filter(m => Math.abs((x - b.x) / b.w - m.x) < m.w / 2 && Math.abs((y - b.y) / b.h - m.y) < m.h / 2).sort((p, q) => Math.round((p.w * p.h - q.w * q.h) * 1e6) || Math.hypot(p.x - (x - b.x) / b.w, p.y - (y - b.y) / b.h) - Math.hypot(q.x - (x - b.x) / b.w, q.y - (y - b.y) / b.h))[0] ?? null;
// A place on the ship is only a dot: amber = empty, blue = something is fitted, the one pointed at is larger and green
function drawMount(g, a, lit, x, y) {
  const dot = (r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  dot(lit ? 5 : 3.5, GREEN.back); dot(lit ? 3.75 : 2.25, lit ? GREEN.main : a.on ? GAUGES.nitro : GREEN.warn);
}
// What can be chosen: a module with its sign, a mount of the ship a dot. The one pointed at shines and has a name, a module also corners
export function drawYard(g, b, el, c) {
  const { dock } = c.data, m = c.memory, p = c.pointer?.join();
  if (!dock?.marks) return;
  if (p !== m.p) { m.p = p; const mark = p && markAt(dock, b, c.pointer); if (mark) dock.look?.(mark.key); }
  for (const a of dock.marks) {
    const lit = a.key === dock.lit, x = b.x + a.x * b.w, y = b.y + a.y * b.h, w = a.w * b.w / 2, h = a.h * b.h / 2, k = Math.min(9, w * 0.6, h * 0.6);
    g.save();
    g.globalAlpha *= lit ? 1 : a.kind === 'mount' ? dock.panel ? 0.55 : 1 : dock.panel ? 0.25 : 0.6;
    if (a.kind === 'mount') { drawMount(g, a, lit, x, y); g.restore(); continue; }
    g.strokeStyle = lit ? GREEN.main : GREEN.dim; g.lineWidth = lit ? 1.5 : 1; g.beginPath();
    if (lit && a.kind === 'block') for (const s of [-1, 1]) for (const t of [-1, 1]) { g.moveTo(x + s * w, y + t * (h - k)); g.lineTo(x + s * w, y + t * h); g.lineTo(x + s * (w - k), y + t * h); }
    g.stroke();
    if (a.sign) { g.fillStyle = GREEN.back + 'c8'; g.fillRect(x - 9, y - 9, 18, 18); sign(g, a.sign, x - 5, y - 5, 10, lit ? GREEN.main : GREEN.ink); }
    g.restore();
  }
  const a = !dock.panel && dock.marks.find(a => a.key === dock.lit);
  if (!a) return;
  const text = a.name.toUpperCase(), wide = measure(text, 'tiny'), duty = a.duty ? a.duty.toUpperCase() : '', ship = a.kind === 'mount' && !a.apart, xs = dock.marks.map(m => m.x);
  // The name of a mount is over the whole ship, so that it covers nothing
  const x = b.x + (ship ? (Math.min(...xs) + Math.max(...xs)) / 2 : a.x) * b.w - wide / 2, y = Math.max(b.y + 2, b.y + (ship ? Math.min(...dock.marks.map(m => m.y - m.h / 2)) : a.y - a.h / 2) * b.h - 17);
  if (!ship) { g.fillStyle = GREEN.back + 'd8'; g.fillRect(x - 5, y, wide + 10, 13); }
  write(g, text, x, y, wide, 13, { font: 'tiny', color: GREEN.main });
  if (!duty) return;
  // What waits there, under the module
  const long = measure(duty, 'tiny'), u = Math.max(b.x + 5, Math.min(b.x + b.w - long - 5, b.x + a.x * b.w - long / 2)), v = Math.min(b.y + b.h - 15, b.y + (a.y + a.h / 2) * b.h + 4);
  g.fillStyle = GREEN.back + 'd8'; g.fillRect(u - 5, v, long + 10, 13);
  write(g, duty, u, v, long, 13, { font: 'tiny', color: GREEN.warn });
}
// Which list an element shows: of the dock, of a merchant (game/trade.js) or of the archive (game/archive.js)
export const listOf = (el, data) => el.of ? data[el.of] : data.dock;
export function drawDock(g, b, el, c) {
  const list = listOf(el, c.data);
  if (list) drawPanel(g, b, list, c);
}
// What the chosen row would add, around the ship: a sign, how much there is now, in green what is better and in red what is worse (`less` = the smaller the better)
export function drawGain(g, b, el, c) {
  const gain = c.data.dock?.gain, m = c.memory, wide = 44;
  if (!gain) { m.key = ''; return; }
  if (m.key !== gain.key) { m.key = gain.key; m.t = 0; }
  m.t = c.live ? m.t + c.dt * 1.6 : 9;
  const lead = leadsOf(g, b, gain, m.t), n = gain.list.length;
  gain.list.forEach(({ id, name, now, next, most, unit = '', less }, i) => lead(gain.from, 1, (i - (n - 1) / 2) * 15, (x, y) => {
    const by = next - now, better = less ? by < 0 : by > 0, text = name ?? (by > 0 ? '+' : '') + Math.round(by * 10) / 10 + unit, at = name ? x + 13 : x + wide + 18;
    g.fillStyle = GREEN.back + 'c8'; g.fillRect(x - 3, y - 6, at - x + measure(text, 'micro') + 7, 12);
    const color = GAUGES[id] ?? wareOf(id)?.color ?? GAUGES.ink;
    sign(g, id, x, y - 4, 8, color);
    write(g, text, at, y - 6, 80, 12, { font: 'micro', color: name ? GAUGES.ink : !by ? GAUGES.dim : better ? GREEN.main : GAUGES.low });
    if (name) return;
    const part = v => wide * Math.min(1, v / Math.max(1, most));
    g.fillStyle = GAUGES.track; g.fillRect(x + 13, y - 1.5, wide, 3);
    g.fillStyle = color; g.fillRect(x + 13, y - 1.5, part(Math.min(now, next)), 3);
    if (by) { g.fillStyle = better ? GREEN.main : GAUGES.low; g.fillRect(x + 13 + part(Math.min(now, next)), y - 1.5, part(Math.abs(by)), 3); }
  }));
}
