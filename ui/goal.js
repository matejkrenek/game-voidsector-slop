// The start of the game in the UI: choosing the core ship and its size (game/start.js) and the first goal, the base (game/base.js)
import { drawText, measure, rowOf, skinOf } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { sign } from './signs.js';

const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
const STATS = [['hp', GAUGES.hp], ['nitro', GAUGES.nitro], ['cargo', GAUGES.ink], ['fuel', GAUGES.fuel], ['turn', GAUGES.ink], ['mounts', GAUGES.ink]];
const SIZE = 24, UNDER = 34;   // height of one size in the list, how far its middle is from the right edge
// Sizes stand one over another beside the arrow, the largest on the top: [x, y, w, h] of each
const sizeBox = (b, core, i) => { const n = core.sizes.length; return [b.x + b.w - UNDER - 74, b.y + 14 + (n - 1 - i) * SIZE, 74, SIZE - 2]; };
export const sizeAt = (b, core, [x, y]) => core?.sizes?.findIndex((_, i) => { const [u, v, w, h] = sizeBox(b, core, i); return x >= u && x < u + w && y >= v && y < v + h; }) ?? -1;

// Arrows at the sides, under the ship its name and what it is good at against the other cores
export function drawCores(g, b, el, c) {
  const core = c.data.core, s = skinOf(c.skin), m = c.memory;
  if (!core) return;
  const now = core.list[core.at], mid = b.x + b.w / 2, y = b.y + b.h - 58, over = c.pointer && c.pointer[1] >= b.y && c.pointer[1] < b.y + b.h ? c.pointer[0] - mid : 0;
  for (const side of [-1, 1]) {
    const x = mid + side * (b.w / 2 - 22), lit = Math.sign(over) === side && Math.abs(over) > b.w / 2 - 50 && Math.abs(over) < b.w / 2, at = b.y + b.h / 2;
    g.beginPath(); g.moveTo(x - side * 5, at - 11); g.lineTo(x + side * 6, at); g.lineTo(x - side * 5, at + 11);
    g.strokeStyle = lit ? s.accent : s.dim; g.lineWidth = 2; g.stroke();
  }
  core.sizes?.forEach((text, i) => {
    const [u, v, w, h] = sizeBox(b, core, i), on = i === core.size, lit = c.pointer && sizeAt(b, core, c.pointer) === i, color = on ? s.accent : lit ? s.ink : s.dim, side = 7 + i * 4;
    g.strokeStyle = color; g.lineWidth = on ? 1.5 : 1;
    g.beginPath(); g.moveTo(u + w - 9, v + h / 2 - side / 2); g.lineTo(u + w - 9 + side * 0.42, v + h / 2 + side / 2); g.lineTo(u + w - 9 - side * 0.42, v + h / 2 + side / 2); g.closePath(); g.stroke();
    if (on) { g.fillStyle = s.accent; g.globalAlpha *= 0.25; g.fill(); g.globalAlpha /= 0.25; }
    write(g, text.toUpperCase(), u + w - 22 - measure(text.toUpperCase(), 'tiny'), v, 80, h, { font: 'tiny', color });
  });
  const name = now.name.toUpperCase();
  write(g, name, mid - measure(name, 'big') / 2, y - 26, 200, 22, { font: 'big', color: s.ink });
  STATS.forEach(([id, color], i) => {
    const wide = 60, x = mid + (i % 2 ? 14 : -14 - wide - 13), v = y + 4 + Math.floor(i / 2) * 12, shown = m[id] = (m[id] ?? 0) + ((now[id] ?? 0) - (m[id] ?? 0)) * (c.live ? Math.min(1, c.dt * 10) : 1);
    sign(g, id, x, v - 4, 8, color);
    g.fillStyle = GAUGES.track; g.fillRect(x + 13, v - 1.5, wide, 3);
    g.fillStyle = color; g.fillRect(x + 13, v - 1.5, wide * shown, 3);
  });
  core.list.forEach((_, i) => { g.fillStyle = i === core.at ? s.accent : s.trim[1]; g.fillRect(mid + (i - (core.list.length - 1) / 2) * 10 - 2, y + 46, 4, 4); });
}
// The sign of the base and what it still needs, all lit once there is enough. Once it stands there is an arrow back to it, when it is out of sight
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
  let x = b.x + 15;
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
