// Scanning in the HUD (game/scanner.js): over the fragment in reach the key, how much of it has been read, or why it cannot be. And notices of blueprints (game/blueprints.js), a line that comes and goes on every screen of the game
import { measure } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { centred, write } from './panel.js';
import { sign } from './signs.js';

const COLOR = '#5ad1ff', WIDE = 44, IN = 0.25, OUT = 0.6;   // length of the line, seconds in which a notice appears and goes away

export function drawScan(g, b, el, c) {
  const s = c.data.scan;
  if (!s) return;
  const x = b.x + s.x * b.w, y = b.y + s.y * b.h - 32;
  if (!s.able || s.lost || s.inside) return centred(g, s.lost ? 'SKENOVÁNÍ PŘERUŠENO' : s.inside ? 'ÚLOMEK JE UVNITŘ, ROZTĚŽ KÁMEN' : 'CHCE SKENER, VYROBÍŠ HO V SÍDLE', x, y, 12, { font: 'micro', color: s.lost ? GAUGES.low : GREEN.warn });
  if (!s.part) {
    const text = 'SKENOVAT', key = '[T]', wide = measure(key, 'tiny') + 5 + measure(text, 'micro');
    write(g, key, x - wide / 2, y, 40, 12, { font: 'tiny', color: COLOR });
    return write(g, text, x + wide / 2 - measure(text, 'micro'), y, 80, 12, { font: 'micro', color: GAUGES.ink });
  }
  centred(g, Math.floor(s.part * 100) + '%', x, y - 4, 12, { font: 'micro', color: COLOR });
  g.fillStyle = GAUGES.track; g.fillRect(x - WIDE / 2, y + 9, WIDE, 2);
  g.fillStyle = COLOR; g.fillRect(x - WIDE / 2, y + 9, WIDE * s.part, 2);
}
export function drawNotice(g, b, el, c) {
  const n = c.data.notice;
  if (!n) return;
  const wide = 18 + measure(n.title, 'small'), x = b.x + (b.w - wide) / 2;
  g.save();
  g.globalAlpha *= c.live ? Math.max(0, Math.min(1, n.t / IN, (n.long - n.t) / OUT)) : 1;
  const back = Math.max(wide, n.text ? measure(n.text, 'micro') : 0) + 16;
  g.fillStyle = GREEN.back + 'b0'; g.fillRect(b.x + (b.w - back) / 2, b.y, back, n.text ? 30 : 18);
  sign(g, n.id, x, b.y + 4, 10, COLOR);
  write(g, n.title, x + 18, b.y + 1, 300, 16, { font: 'small', color: GREEN.main });
  if (n.text) centred(g, n.text, b.x + b.w / 2, b.y + 16, 11, { font: 'micro', color: GAUGES.ink });
  g.restore();
}
