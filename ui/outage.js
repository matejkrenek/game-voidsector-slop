// What still shines when the power is out (game/crash.js): the warning, and the key that starts the engines again with how far it is
import { drawText, measure } from 'engine';
import { GAUGES, GREEN } from './look.js';

const SEGMENTS = 16;
export function drawOutage(g, b, el, c) {
  const { outage } = c.data;
  if (!outage) return;
  const line = (text, y, font, color) => drawText(g, text, b.x + (b.w - measure(text, font)) / 2, y, b.w + 40, 14, { edge: 'none', font, color });
  if (!c.live || Math.floor(c.time * 4) % 2 || outage.held) line(outage.held ? 'STARTING ENGINES' : 'POWER FAILURE', b.y, 'small', outage.held ? GREEN.warn : GAUGES.low);
  line(outage.touch ? 'HOLD TO RESTART' : 'HOLD [SPACE] TO RESTART', b.y + 15, 'tiny', GAUGES.ink);
  const w = 112, x = b.x + (b.w - w) / 2, one = w / SEGMENTS;
  for (let i = 0; i < SEGMENTS; i++) { g.fillStyle = i < Math.round(outage.done * SEGMENTS) ? GREEN.warn : GAUGES.track; g.fillRect(x + i * one, b.y + 33, one - 2, 4); }
}
