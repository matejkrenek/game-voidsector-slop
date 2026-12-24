// The nearest sun in the HUD (game/suns.js): the way to it, its name when the ship comes near, and the heat of the hull
import { drawText, measure } from 'engine';
import { GAUGES } from './look.js';
import { sign } from './signs.js';
import { decimal, tr } from '../lang/index.js';

const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
const long = px => px < 10000 ? Math.round(px / 10) + ' m' : decimal((px / 10000).toFixed(1)) + ' km';   // 10 px are a metre, as everywhere in the HUD

export function drawSunWay(g, b, el, c) {
  const s = c.data.sun, mid = b.y + b.h / 2;
  if (!s) return;
  sign(g, 'sun', b.x, mid - 4, 8, s.color);
  g.save(); g.translate(b.x + 19, mid); g.rotate(s.angle);
  g.beginPath(); g.moveTo(5, 0); g.lineTo(-3.5, 3.6); g.lineTo(-1.8, 0); g.lineTo(-3.5, -3.6); g.closePath(); g.fillStyle = s.color; g.fill();
  g.restore();
  write(g, long(s.far), b.x + 29, b.y, 60, b.h, { font: 'micro', color: GAUGES.dim });
}
// Its name, letters draw apart as it fades in
export function drawSunName(g, b, el, c) {
  const s = c.data.sun, k = s?.said ?? 0;
  if (!(k > 0)) return;
  const letters = [...s.name.toUpperCase()], gap = 3 + 5 * k, wide = letters.reduce((n, l) => n + measure(l, 'title') + gap, -gap);
  let x = b.x + (b.w - wide) / 2;
  g.save();
  g.globalAlpha *= k;
  g.shadowColor = s.color; g.shadowBlur = 14;
  for (const l of letters) { write(g, l, x, b.y, 60, b.h, { font: 'title', color: '#fff4e0' }); x += measure(l, 'title') + gap; }
  g.shadowBlur = 0; g.fillStyle = s.color;
  g.fillRect(b.x + b.w / 2 - wide / 2 * k, b.y + b.h + 3, wide * k, 1);
  g.restore();
}
// Like the other gauges, only seen when the hull is warm. The mark says from where it burns, then it blinks and a warning is in the middle of the picture
export function drawHeat(g, b, el, c) {
  const h = c.data.heat;
  if (!h) return;
  const lit = !c.live || !h.burns || Math.floor(c.time * 6) % 2 > 0, near = Math.min(1, h.value / h.limit), color = h.burns ? GAUGES.low : near > 0.8 ? '#ff7a2c' : GAUGES.fuel, text = h.degrees + '°', x = b.x + 13, w = b.w - 42, y = b.y + (b.h - 3) / 2;
  if (lit) sign(g, 'heat', b.x, b.y + (b.h - 8) / 2, 8, color);
  g.fillStyle = GAUGES.track; g.fillRect(x, y, w, 3);
  if (lit) { g.fillStyle = color; g.fillRect(x, y, w * Math.min(1, h.value), 3); }
  g.fillStyle = GAUGES.ink; g.fillRect(x + w * h.limit - 0.5, y - 1.5, 1, 6);
  write(g, text, b.x + b.w - measure(text, 'micro'), b.y, 60, b.h, { font: 'micro', color: h.burns ? color : GAUGES.ink });
}
export function drawBurning(g, b, el, c) {
  if (!c.data.heat?.burns || c.live && Math.floor(c.time * 3) % 3 === 0) return;
  const text = tr('TRUP HOŘÍ'), w = measure(text, 'text');
  g.fillStyle = '#120302b0'; g.fillRect(b.x + (b.w - w) / 2 - 6, b.y, w + 12, b.h);
  write(g, text, b.x + (b.w - w) / 2, b.y, b.w, b.h, { font: 'text', color: GAUGES.low });
}
