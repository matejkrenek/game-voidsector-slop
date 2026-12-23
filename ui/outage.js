// What still shines when the power is out (game/crash.js): the warning, and the key that starts the engines again with how far it is. They never start when the ship is lost, then this is all that is seen in the dark
import { drawText, measure } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { leadsOf } from './radio.js';
import { sign } from './signs.js';

const SEGMENTS = 16;
export function drawOutage(g, b, el, c) {
  const { outage } = c.data;
  if (!outage) return;
  const line = (text, y, font, color) => drawText(g, text, b.x + (b.w - measure(text, font)) / 2, y, b.w + 40, 14, { edge: 'none', font, color });
  const dark = outage.lost === 'dark', dying = outage.lost === 'dying';
  if (dark) line('LOĎ ZTRACENA', b.y, 'small', GAUGES.low);
  else if (!c.live || Math.floor(c.time * 4) % 2 || outage.held) line(outage.held ? dying ? 'MOTORY NENASKAKUJÍ' : 'STARTUJI MOTORY' : dying ? 'TRUP SE ROZPADÁ' : 'VÝPADEK ENERGIE', b.y, 'small', outage.held && !dying ? GREEN.warn : GAUGES.low);
  line(dark ? 'VŠECHNO NA PALUBĚ JE PRYČ' : outage.touch ? 'PODRŽ PRO RESTART' : 'PODRŽ [MEZERNÍK] PRO RESTART', b.y + 15, 'tiny', GAUGES.ink);
  if (outage.left > 0) line('VZDUCH NA ' + Math.ceil(outage.left) + ' S', b.y + 41, 'tiny', outage.left < 5 ? GAUGES.low : GAUGES.ink);
  const w = 112, x = b.x + (b.w - w) / 2, one = w / SEGMENTS;
  for (let i = 0; i < SEGMENTS; i++) { g.fillStyle = i < Math.round(outage.done * SEGMENTS) ? outage.lost ? GAUGES.low : GREEN.warn : GAUGES.track; g.fillRect(x + i * one, b.y + 33, one - 2, 4); }
}
// Systems that come on in a waking ship (game/waking.js), around it like the numbers of an ally: thin lines lead from its parts to signs, weapons and allies on the left, the rest on the right
export function drawBoot(g, b, el, c) {
  const { boot } = c.data, wide = 44;
  for (const { id, side, dy, from, name, value, part, low, t } of boot?.lines ?? []) leadsOf(g, b, boot, t)(from, side, dy, (x, y) => {
    const color = low ? GAUGES.low : GAUGES[id] ?? GAUGES.ink, text = name ?? String(value), write = x => drawText(g, text, x, y - 6, 120, 12, { edge: 'none', font: 'micro', color: low ? GAUGES.low : GAUGES.ink });
    if (side < 0) { sign(g, id, x - 8, y - 4, 8, color); return write(x - 13 - measure(text, 'micro')); }
    g.fillStyle = GREEN.back + 'b0'; g.fillRect(x - 3, y - 6, wide + 25 + measure(text, 'micro'), 12);
    sign(g, id, x, y - 4, 8, color);
    g.fillStyle = GAUGES.track; g.fillRect(x + 13, y - 1.5, wide, 3);
    const full = 1 - (1 - Math.max(0, Math.min(1, (t - 0.3) / 0.5))) ** 3;   // it fills up once its line is there
    g.fillStyle = color; g.fillRect(x + 13, y - 1.5, wide * part * full, 3);
    write(x + wide + 18);
  });
}
