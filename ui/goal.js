// Signs of the way in the HUD: the first goal, building the base (game/base.js), the way back to it, merchants and what the sensor has found
import { drawText, measure, rowOf } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { sign } from './signs.js';

const GOAL = 'POSTAV SÍDLO';
const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
// The first goal in words and what it still needs, all lit once there is enough. Once it stands there is an arrow back to it, when it is out of sight
export function drawGoal(g, b, el, c) {
  const goal = c.data.goal, mid = b.y + b.h / 2;
  if (!goal) return;
  if (goal.home) {
    const { angle, far } = goal.home;
    sign(g, 'base', b.x, mid - 4, 8, GREEN.main);
    g.save(); g.translate(b.x + 19, mid); g.rotate(angle);
    g.beginPath(); g.moveTo(5, 0); g.lineTo(-3.5, 3.6); g.lineTo(-1.8, 0); g.lineTo(-3.5, -3.6); g.closePath(); g.fillStyle = GREEN.main; g.fill();
    g.restore();
    write(g, Math.round(far / 10), b.x + 29, b.y, 60, b.h, { font: 'micro', color: GAUGES.dim });
  }
  if (!goal.cost.length) return;
  sign(g, 'base', b.x, mid - 4, 8, goal.ready ? GREEN.main : GAUGES.dim);
  write(g, GOAL, b.x + 13, b.y, 90, b.h, { font: 'micro', color: goal.ready ? GREEN.main : GAUGES.ink });
  let x = b.x + 21 + measure(GOAL, 'micro');
  for (const { id, have, need } of goal.cost) {
    const text = Math.min(have, need) + '/' + need, done = have >= need;
    sign(g, id, x, mid - 3.5, 7, rowOf('materials', id)?.color ?? GAUGES.ink);
    write(g, text, x + 9, b.y, 60, b.h, { font: 'micro', color: done ? GREEN.main : GAUGES.ink });
    x += measure(text, 'micro') + 17;
  }
}
// A merchant is around: a bauble and the way there, near them the key that opens the talk
export function drawTrader(g, b, el, c) {
  const t = c.data.trader, mid = b.y + b.h / 2;
  if (!t) return;
  sign(g, 'bauble', b.x, mid - 4, 8, GREEN.warn);
  if (t.near) return write(g, '[F]', b.x + 15, b.y, 60, b.h, { font: 'micro', color: GREEN.warn });
  g.save(); g.translate(b.x + 19, mid); g.rotate(t.angle);
  g.beginPath(); g.moveTo(5, 0); g.lineTo(-3.5, 3.6); g.lineTo(-1.8, 0); g.lineTo(-3.5, -3.6); g.closePath(); g.fillStyle = GREEN.warn; g.fill();
  g.restore();
  write(g, Math.round(t.far / 10), b.x + 29, b.y, 60, b.h, { font: 'micro', color: GAUGES.dim });
}
// The sensor of the base looks for a material (game/sensor.js): its sign and the way to the nearest place with it
export function drawSensor(g, b, el, c) {
  const s = c.data.sensor, mid = b.y + b.h / 2;
  if (!s) return;
  const color = rowOf('materials', s.material)?.color ?? GAUGES.ink;
  sign(g, s.material, b.x, mid - 4, 8, color);
  if (!s.found) return write(g, 'V DOSAHU NENÍ', b.x + 15, b.y, 90, b.h, { font: 'micro', color: GAUGES.dim });
  g.save(); g.translate(b.x + 19, mid); g.rotate(s.angle);
  g.beginPath(); g.moveTo(5, 0); g.lineTo(-3.5, 3.6); g.lineTo(-1.8, 0); g.lineTo(-3.5, -3.6); g.closePath(); g.fillStyle = color; g.fill();
  g.restore();
  write(g, Math.round(s.far / 10), b.x + 29, b.y, 60, b.h, { font: 'micro', color: GAUGES.dim });
}
// Out of fuel: the key that brings the ship to the base, and the cargo it costs
export function drawTow(g, b, el, c) {
  const tow = c.data.goal?.tow;
  if (!tow) return;
  const lost = tow.cargo ? '-' + tow.cargo : '', w = 46 + (lost && 18 + measure(lost, 'micro')), mid = b.y + b.h / 2, lit = !c.live || Math.floor(c.time * 3) % 2 > 0;
  let x = b.x + (b.w - w) / 2;
  sign(g, 'fuel', x, mid - 4.5, 9, lit ? GAUGES.low : GAUGES.track);
  write(g, '[B]', x + 15, b.y, 60, b.h, { font: 'tiny', color: GREEN.main });
  sign(g, 'base', x + 36, mid - 4.5, 9, GREEN.main);
  if (lost) { sign(g, 'cargo', x + 54, mid - 3.5, 7, GAUGES.low); write(g, lost, x + 64, b.y, 60, b.h, { font: 'micro', color: GAUGES.low }); }
}
