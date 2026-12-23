// The chosen entry of the archive (game/archive.js) beside its list: a large picture and around it what is known (web.js)
import { GAUGES } from './look.js';
import { drawIcon } from './panel.js';
import { drawWeb } from './web.js';

const SIZE = 84;
export function drawEntry(g, b, el, c) {
  const entry = c.data.archive?.entry, m = c.memory;
  if (!entry) { m.key = ''; return; }
  if (m.key !== entry.key) { m.key = entry.key; m.t = 0; }
  m.t = c.live ? m.t + c.dt : 9;
  drawIcon(g, entry, b.x + b.w * 0.47, b.y + b.h / 2, SIZE, entry.color ?? GAUGES.ink);
  drawWeb(g, b, { ...entry, still: true, at: [0.47, 0.5], r: SIZE / 2 / b.h }, m.t);
}
