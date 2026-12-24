// The goal of the game in the HUD (game/drive.js): how many stages of the jump drive stand. A stage is a light in the colour of its shard: full once it is built, an outline when only the shard is there
import { drawText, measure } from 'engine';
import { GAUGES } from './look.js';
import { sign } from './signs.js';
import { tr } from '../lang/index.js';

const WIDE = 9, GAP = 3, HIGH = 4;
export function drawDrive(g, b, el, c) {
  const d = c.data.drive;
  if (!d) return;
  const text = tr('POHON {0}/{1}', d.built, d.stages.length), all = d.stages.length * (WIDE + GAP) - GAP, x = b.x + b.w - all, y = b.y + (b.h - HIGH) / 2, from = x - 7 - measure(text, 'micro');
  sign(g, 'drive', from - 12, b.y + b.h / 2 - 4, 8, GAUGES.ink);
  drawText(g, text, from, b.y, 90, b.h, { font: 'micro', edge: 'none', color: GAUGES.ink });
  d.stages.forEach((s, i) => {
    const at = x + i * (WIDE + GAP);
    if (i < d.built) { g.fillStyle = s.color; g.fillRect(at, y, WIDE, HIGH); } else if (s.has) { g.strokeStyle = s.color; g.lineWidth = 1; g.strokeRect(at + 0.5, y + 0.5, WIDE - 1, HIGH - 1); } else { g.fillStyle = GAUGES.track; g.fillRect(at, y, WIDE, HIGH); }
  });
}
