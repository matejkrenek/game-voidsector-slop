// What still shines when the power is out (game/crash.js): the warning, and the key that starts the engines again with how far it is. They never start when the ship is lost, then this is all that is seen in the dark
import { drawText, measure } from 'engine';
import { GAUGES, GREEN } from './look.js';

const SEGMENTS = 16;
export function drawOutage(g, b, el, c) {
  const { outage } = c.data;
  if (!outage) return;
  const line = (text, y, font, color) => drawText(g, text, b.x + (b.w - measure(text, font)) / 2, y, b.w + 40, 14, { edge: 'none', font, color });
  const dark = outage.lost === 'dark', dying = outage.lost === 'dying';
  if (dark) line('SHIP LOST', b.y, 'small', GAUGES.low);
  else if (!c.live || Math.floor(c.time * 4) % 2 || outage.held) line(outage.held ? dying ? 'ENGINES DO NOT START' : 'STARTING ENGINES' : dying ? 'HULL IS BREAKING' : 'POWER FAILURE', b.y, 'small', outage.held && !dying ? GREEN.warn : GAUGES.low);
  line(dark ? 'EVERYTHING ON BOARD IS GONE' : outage.touch ? 'HOLD TO RESTART' : 'HOLD [SPACE] TO RESTART', b.y + 15, 'tiny', GAUGES.ink);
  if (outage.left > 0) line('AIR FOR ' + Math.ceil(outage.left) + ' S', b.y + 41, 'tiny', outage.left < 5 ? GAUGES.low : GAUGES.ink);
  const w = 112, x = b.x + (b.w - w) / 2, one = w / SEGMENTS;
  for (let i = 0; i < SEGMENTS; i++) { g.fillStyle = i < Math.round(outage.done * SEGMENTS) ? outage.lost ? GAUGES.low : GREEN.warn : GAUGES.track; g.fillRect(x + i * one, b.y + 33, one - 2, 4); }
}
// Systems that come on in a waking ship (game/waking.js), one under another, each is written letter by letter
const LETTERS = 45;   // per second
export function drawBoot(g, b, el, c) {
  const { boot } = c.data;
  if (!boot?.lines.length) return;
  g.fillStyle = GREEN.back + 'e0'; g.fillRect(b.x - 8, b.y - 5, b.w + 16, boot.lines.length * 14 + 10);
  g.fillStyle = GREEN.line; g.fillRect(b.x - 8, b.y - 5, 2, boot.lines.length * 14 + 10);
  boot.lines.forEach(({ name, value, low, t }, i) => {
    const y = b.y + i * 14, n = Math.floor(t * LETTERS), write = (text, x, color) => drawText(g, text, x, y, b.w + 40, 14, { edge: 'none', font: 'tiny', color }), dots = Math.max(0, Math.floor((b.w - measure(name + value, 'tiny')) / measure('.', 'tiny')) - 2);
    write(name.slice(0, n), b.x, GREEN.ink);
    write('.'.repeat(Math.max(0, Math.min(dots, n - name.length))), b.x + measure(name + ' ', 'tiny'), GREEN.line);
    if (n > name.length + dots) write(value, b.x + b.w - measure(value, 'tiny'), low ? GAUGES.low : GREEN.main);
  });
}
