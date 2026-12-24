// The zone of space the ship is in (game/gates.js): its name over the gauges, large when the ship comes in, and a warning of what the ship lacks there
import { drawText, measure } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { tr } from '../lang/index.js';

const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
const lacking = list => tr('CHYBÍ ') + list.join(tr(' A '));

// Its number and name, over them what is missing
export function drawZone(g, b, el, c) {
  const z = c.data.zone;
  if (!z) return;
  const color = z.missing.length ? z.burns ? GAUGES.low : GREEN.warn : GREEN.dim, box = 9;
  g.strokeStyle = color; g.lineWidth = 1; g.strokeRect(b.x + 0.5, b.y + 0.5, box - 1, b.h - 1);
  write(g, z.id, b.x + (box - measure(z.id, 'micro')) / 2 + 0.5, b.y, 10, b.h, { font: 'micro', color });
  write(g, z.name.toUpperCase(), b.x + 13, b.y, b.w, b.h, { font: 'micro', color });
  if (z.missing.length) write(g, lacking(z.missing), b.x, b.y - b.h - 2, 260, b.h, { font: 'micro', color });
}
// After the ship has come in. Letters draw apart as it fades in
export function drawZoneName(g, b, el, c) {
  const z = c.data.zone, k = z?.said ?? 0;
  if (!(k > 0)) return;
  const letters = [...z.name.toUpperCase()], gap = 2 + 4 * k, wide = letters.reduce((n, l) => n + measure(l, 'title') + gap, -gap), under = z.burns ? '' : z.missing.length ? lacking(z.missing) : tr('PÁSMO ') + z.id;
  let x = b.x + (b.w - wide) / 2;
  g.save();
  g.globalAlpha *= k;
  g.shadowColor = GREEN.main; g.shadowBlur = 12;
  for (const l of letters) { write(g, l, x, b.y, 60, b.h, { font: 'title', color: GREEN.ink }); x += measure(l, 'title') + gap; }
  g.shadowBlur = 0; g.fillStyle = GREEN.main;
  g.fillRect(b.x + b.w / 2 - wide / 2 * k, b.y + b.h + 3, wide * k, 1);
  write(g, under, b.x + (b.w - measure(under, 'tiny')) / 2, b.y + b.h + 6, b.w, 12, { font: 'tiny', color: z.missing.length ? GREEN.warn : GREEN.dim });
  g.restore();
}
// In the middle of the picture: red while the zone takes the hull, amber in front of one for which the ship is not ready
export function drawGate(g, b, el, c) {
  const z = c.data.zone, bad = z?.burns ? z : z?.ahead;
  if (!bad || z.said > 0 && !z.burns || z.burns && c.live && Math.floor(c.time * 3) % 3 === 0) return;
  const text = `${z.burns ? '' : tr('DÁL: ')}${bad.danger ? bad.danger + ', ' : ''}${lacking(bad.missing)}`, w = measure(text, 'tiny');
  g.fillStyle = '#120302b0'; g.fillRect(b.x + (b.w - w) / 2 - 6, b.y, w + 12, b.h);
  write(g, text, b.x + (b.w - w) / 2, b.y, b.w, b.h, { font: 'tiny', color: z.burns ? GAUGES.low : GREEN.warn });
}
