// Scanning in the HUD (game/scanner.js): over a fragment in reach the key, over what is being read how much of it is done, or why it cannot be, and around what has been read what it is (web.js). And notices of blueprints (game/blueprints.js), a line that comes and goes on every screen of the game
import { measure } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { centred, write } from './panel.js';
import { sign } from './signs.js';
import { drawWeb } from './web.js';

const COLOR = '#5ad1ff', WIDE = 44, IN = 0.25, OUT = 0.6;   // length of the line, seconds in which a notice appears and goes away
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function drawScan(g, b, el, c) {
  const s = c.data.scan;
  if (!s) return;
  if (s.web) { g.save(); g.globalAlpha *= s.web.fade; drawWeb(g, b, s.web, c.live ? s.web.t : 9); g.restore(); }
  if (s.idle) return;
  const x = clamp(b.x + s.x * b.w, b.x + 60, b.x + b.w - 60), y = clamp(b.y + (s.y - s.r) * b.h - 24, b.y + 40, b.y + b.h - 80);
  if (!s.able || s.lost || s.inside || s.none) return centred(g, !s.able ? 'CHCE SKENER, VYROBÍŠ HO V SÍDLE' : s.lost ? 'SKENOVÁNÍ PŘERUŠENO' : s.none ? 'NIC V DOSAHU SKENERU' : 'ÚLOMEK JE UVNITŘ, ROZTĚŽ KÁMEN', x, y, 12, { font: 'micro', color: s.lost ? GAUGES.low : GREEN.warn });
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
