// Names of materials and goods: their small signs with a number, in the HUD and in prices, say what they are when the pointer is over them.
// ware() draws such a sign and remembers where it is, drawTip() comes after everything else in the picture (the element `crt`)
import { drawText, measure } from 'engine';
import { wareName, wareOf } from '../data/wares.js';
import { GAUGES, GREEN } from './look.js';
import { sign } from './signs.js';

const spots = [], HIGH = 12, NEAR = 2;   // spots in pixels of the picture, NEAR = how far from a sign the pointer still counts
const tip = { id: '', lit: 0 };

// text: the number that the caller writes at x + 9, it belongs to the sign
export function ware(g, id, x, y, text = '', { size = 7, color = wareOf(id)?.color ?? GAUGES.ink } = {}) {
  sign(g, id, x, y, size, color);
  if (!wareOf(id)) return;
  const m = g.getTransform(), wide = text === '' ? size : 9 + measure(String(text), 'micro');
  if (spots.length > 500) spots.length = 0;   // a screen without `crt` never takes them
  spots.push({ id, x: m.a * (x - NEAR) + m.e, y: m.d * (y - NEAR) + m.f, w: m.a * (wide + NEAR * 2), h: m.d * (size + NEAR * 2) });
}
// Signs that are scrolled out of a list cannot be pointed at: those since `from` count only between top and bottom
export const spotsNow = () => spots.length;
export function cutSpots(g, from, top, bottom) {
  const m = g.getTransform(), y1 = m.d * top + m.f, y2 = m.d * bottom + m.f;
  spots.push(...spots.splice(from).filter(s => s.y + s.h / 2 > y1 && s.y + s.h / 2 < y2));
}

export function drawTip(g, b, c) {
  const m = g.getTransform(), all = spots.splice(0), p = c.live && c.pointer, x = p && m.a * p[0] + m.e, y = p && m.d * p[1] + m.f;
  const over = p && all.findLast(s => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h);
  if (over) Object.assign(tip, { id: over.id, x: (over.x + over.w / 2 - m.e) / m.a, top: (over.y - m.f) / m.d, bottom: (over.y + over.h - m.f) / m.d });
  tip.lit = Math.max(0, Math.min(1, tip.lit + (over ? c.dt * 12 : -c.dt * 8)));
  if (!tip.lit || !tip.id) return;
  // Under the sign, over it at the bottom of the screen, never out of the picture
  const name = wareName(tip.id).toUpperCase(), w = measure(name, 'micro') + 10, left = Math.max(b.x + 4, Math.min(b.x + b.w - w - 4, tip.x - w / 2)), top = tip.bottom + HIGH + 4 > b.y + b.h ? tip.top - HIGH - 1 : tip.bottom + 1;
  g.save(); g.globalAlpha *= tip.lit;
  g.fillStyle = GREEN.back + 'f0'; g.fillRect(left, top, w, HIGH);
  drawText(g, name, left + 5, top, w + 40, HIGH, { edge: 'none', font: 'micro', color: wareOf(tip.id)?.color ?? GAUGES.ink });
  g.restore();
}
