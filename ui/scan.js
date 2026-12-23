// Scanning in the HUD (game/scanner.js): over a fragment in reach the key, over what is being read how much of it is done, or why it cannot be, and beside what has been read a card about it. And notices of blueprints (game/blueprints.js), a line that comes and goes on every screen of the game
import { measure } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { centred, write } from './panel.js';
import { sign } from './signs.js';

const COLOR = '#5ad1ff', WIDE = 44, IN = 0.25, OUT = 0.6;   // length of the line, seconds in which a notice appears and goes away
const ROW = 11, HEAD = 17, PAD = 6, GAP = 10, EDGE = [18, 82, 18, 56];   // of a card: height of a row and of its title, space inside and from the thing, and from the edges of the screen: left, top, right, bottom, where the rest of the HUD is
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function drawScan(g, b, el, c) {
  const s = c.data.scan;
  if (!s) return;
  if (s.card) drawCard(g, b, s);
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
// On the right of the thing, or on the left when there is no room
function drawCard(g, b, { at, card, fade }) {
  const title = card.title.toUpperCase(), wide = Math.max(measure(title, 'small'), ...card.lines.map(l => (l.id ? 11 : 0) + measure(l.text, 'micro') + (l.value ? 12 + measure(l.value, 'micro') : 0))) + PAD * 2, high = HEAD + card.lines.length * ROW + PAD;
  const mid = b.x + at.x * b.w, r = at.r * b.h, right = b.x + b.w - EDGE[2] - wide, x = clamp(mid + r + GAP > right && mid - r - GAP - wide > b.x + EDGE[0] ? mid - r - GAP - wide : mid + r + GAP, b.x + EDGE[0], right), y = clamp(b.y + at.y * b.h - high / 2, b.y + EDGE[1], b.y + b.h - EDGE[3] - high);
  g.save();
  g.globalAlpha *= fade;
  g.fillStyle = GREEN.back + 'd0'; g.fillRect(x, y, wide, high);
  g.fillStyle = card.color ?? COLOR; g.fillRect(x, y, 1, high);
  write(g, title, x + PAD, y + 2, wide, 14, { font: 'small', color: card.color ?? COLOR });
  card.lines.forEach((l, i) => {
    const ly = y + HEAD + i * ROW, color = l.low ? GAUGES.low : GAUGES.ink;
    if (l.id) sign(g, l.id, x + PAD, ly + 2, 7, l.color ?? GAUGES[l.id] ?? COLOR);
    write(g, l.text, x + PAD + (l.id ? 11 : 0), ly, wide, ROW, { font: 'micro', color: l.value ? GAUGES.dim : color });
    if (l.value) write(g, l.value, x + wide - PAD - measure(l.value, 'micro'), ly, wide, ROW, { font: 'micro', color });
  });
  g.restore();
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
