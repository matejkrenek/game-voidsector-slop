// What is known about a thing, around it like the numbers of an ally: its name over it and thin lines that lead from it to signs. For the scanner (scan.js) and for the entries of the archive (archive.js)
// about: { at: [x, y] of its middle, r: its size, in parts of the picture (r of its height), title, sub: a few words under it, color, lines: [{ id: of a sign, color, name: words in front of the value, value, part: 0 to 1 = a gauge, low: a warning, from: [x, y] a place on the thing }] }
// Lines with a gauge, materials and goods are on the right, words on the left, unless a line has a side: -1 or 1
import { measure } from 'engine';
import { wareOf } from '../data/wares.js';
import { GAUGES, GREEN } from './look.js';
import { centred, write } from './panel.js';
import { leadsOf } from './radio.js';
import { sign } from './signs.js';

const STEP = 15, WIDE = 44, HEAD = 34, ROOM = 150;   // between lines, a gauge, room over the thing for its name, room for a line on each side
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), colorOf = l => l.low ? GAUGES.low : l.color ?? wareOf(l.id)?.color ?? GAUGES[l.id] ?? GAUGES.ink;
const sideOf = l => l.side ?? (l.part !== undefined || wareOf(l.id) ? 1 : -1);

// t = seconds since it came
export function drawWeb(g, b, about, t) {
  const { title, sub, color = GREEN.main, lines } = about, sides = [-1, 1].map(s => lines.filter(l => sideOf(l) === s)), high = Math.max(...sides.map(s => s.length)) * STEP / 2;
  // A thing at the edge of the picture, or larger than it, has its lines where they can be read. still: it is drawn for them, it stays where it is
  const r = Math.min(about.r, 0.24), over = Math.max(r * b.h, high), x = about.still ? about.at[0] * b.w : clamp(about.at[0] * b.w, Math.min(b.w / 2, ROOM + r * b.h), Math.max(b.w / 2, b.w - ROOM - r * b.h)), y = clamp(about.at[1] * b.h, over + HEAD + 24, b.h - over - 34), at = [x / b.w, y / b.h];
  const lead = leadsOf(g, b, { at, r }, t), top = b.y + y - over - HEAD, wide = Math.max(measure(title, 'small'), sub ? measure(sub, 'micro') : 0) + 14;
  g.save();
  g.globalAlpha *= clamp(t * 4, 0, 1);
  g.fillStyle = GREEN.back + 'b0'; g.fillRect(b.x + x - wide / 2, top, wide, sub ? 27 : 16);
  centred(g, title, b.x + x, top + 1, 14, { font: 'small', color });
  if (sub) centred(g, sub, b.x + x, top + 15, 11, { font: 'micro', color: GAUGES.ink });
  g.restore();
  sides.forEach((list, k) => list.forEach((l, i) => lead((l.from ?? about.at).map(v => clamp(v, 0, 1)), k ? 1 : -1, (i - (list.length - 1) / 2) * STEP, (x, y) => line(g, l, k ? 1 : -1, x, y, t))));
}
function line(g, l, side, x, y, t) {
  const color = colorOf(l), words = l.name ? l.name + (l.value ? ' ' : '') : '', value = l.value ?? '', long = measure(words, 'micro') + measure(value, 'micro'), gauge = l.part === undefined ? 0 : WIDE + 5, all = 13 + gauge + long, left = side > 0 ? x : x - all;
  g.fillStyle = GREEN.back + 'b0'; g.fillRect(left - 3, y - 6, all + 6, 12);
  // On the left the sign is at the line too, so everything is the other way round
  sign(g, l.id, side > 0 ? x : x - 8, y - 4, 8, color);
  const from = side > 0 ? x + 13 : x - 13 - long;
  if (gauge) {
    const bar = side > 0 ? x + 13 : x - 13 - WIDE, full = 1 - (1 - clamp((t - 0.3) / 0.5, 0, 1)) ** 3;   // it fills up once its line is there
    g.fillStyle = GAUGES.track; g.fillRect(bar, y - 1.5, WIDE, 3);
    g.fillStyle = color; g.fillRect(bar, y - 1.5, WIDE * clamp(l.part, 0, 1) * full, 3);
  }
  const start = from + (side > 0 ? gauge : -gauge);
  write(g, words, start, y - 6, 160, 12, { font: 'micro', color: value ? GAUGES.dim : l.low ? GAUGES.low : GAUGES.ink });
  write(g, value, start + measure(words, 'micro'), y - 6, 80, 12, { font: 'micro', color: l.low ? GAUGES.low : GAUGES.ink });
}
