// Signs of the way in the HUD: the current goal, the way back to the base (game/base.js), merchants, what the sensor has found and fragments of blueprints
import { drawText, measure } from 'engine';
import { wareOf } from '../data/wares.js';
import { GAUGES, GREEN } from './look.js';
import { sign } from './signs.js';
import { ware } from './tip.js';

const GOAL = 'POSTAV SÍDLO';
const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
// An arrow back to the base, or to an outline of its core, when it is out of sight
export function drawGoal(g, b, el, c) {
  const home = c.data.goal?.home, mid = b.y + b.h / 2;
  if (!home) return;
  sign(g, 'base', b.x, mid - 4, 8, GREEN.main);
  g.save(); g.translate(b.x + 19, mid); g.rotate(home.angle);
  g.beginPath(); g.moveTo(5, 0); g.lineTo(-3.5, 3.6); g.lineTo(-1.8, 0); g.lineTo(-3.5, -3.6); g.closePath(); g.fillStyle = GREEN.main; g.fill();
  g.restore();
  write(g, Math.round(home.far / 10), b.x + 29, b.y, 60, b.h, { font: 'micro', color: GAUGES.dim });
}
function drawCost(g, cost, x, b) {
  for (const { id, have, need } of cost) {
    const text = Math.min(have, need) + '/' + need, done = have >= need;
    ware(g, id, x, b.y + b.h / 2 - 3.5, text);
    write(g, text, x + 9, b.y, 60, b.h, { font: 'micro', color: done ? GREEN.main : GAUGES.ink });
    x += measure(text, 'micro') + 17;
  }
}
const costWide = cost => cost.reduce((n, { have, need }) => n + measure(Math.min(have, need) + '/' + need, 'micro') + 17, -8);
// The current goal in the middle: to build the base first, then what to do next (game/steps.js). What it costs is on a line of its own, all lit once there is enough. A guardian has its health there, so the goal waits
export function drawStep(g, b, el, c) {
  const { goal, boss } = c.data, step = c.data.step ?? (goal?.cost.length ? { sign: 'base', text: GOAL, cost: goal.cost } : null);
  if (!step || c.live && boss) return;
  const ready = step.cost.length > 0 && step.cost.every(o => o.have >= o.need), line = 12, mid = b.x + b.w / 2, x = mid - (13 + measure(step.text, 'micro')) / 2;
  sign(g, step.sign, x, b.y + line / 2 - 4, 8, GREEN.main);
  write(g, step.text, x + 13, b.y, 240, line, { font: 'micro', color: ready ? GREEN.main : GAUGES.ink });
  if (step.cost.length) drawCost(g, step.cost, mid - costWide(step.cost) / 2, { y: b.y + line, h: line });
}
// A merchant is around: a bauble, the way there, near them the key that opens the talk, and the material they want
export function drawTrader(g, b, el, c) {
  const t = c.data.trader, mid = b.y + b.h / 2;
  if (!t) return;
  const away = t.near ? '[F]' : String(Math.round(t.far / 10)), from = b.x + (t.near ? 15 : 29);
  sign(g, 'bauble', b.x, mid - 4, 8, GREEN.warn);
  if (t.wants) ware(g, t.wants, from + measure(away, 'micro') + 6, mid - 3.5);
  if (t.near) return write(g, away, from, b.y, 60, b.h, { font: 'micro', color: GREEN.warn });
  g.save(); g.translate(b.x + 19, mid); g.rotate(t.angle);
  g.beginPath(); g.moveTo(5, 0); g.lineTo(-3.5, 3.6); g.lineTo(-1.8, 0); g.lineTo(-3.5, -3.6); g.closePath(); g.fillStyle = GREEN.warn; g.fill();
  g.restore();
  write(g, away, from, b.y, 60, b.h, { font: 'micro', color: GAUGES.dim });
}
const SCAN = '#5ad1ff', SHARD = '#ff9ad0';   // blueprints, shards for the jump drive
const arrow = (g, x, y, angle, color) => { g.save(); g.translate(x, y); g.rotate(angle); g.beginPath(); g.moveTo(5, 0); g.lineTo(-3.5, 3.6); g.lineTo(-1.8, 0); g.lineTo(-3.5, -3.6); g.closePath(); g.fillStyle = color; g.fill(); g.restore(); };
// The sensor of the base looks for a material (game/sensor.js): its sign and the way to the nearest place with it. Of a signal of a blueprint it knows only about where it is
export function drawSensor(g, b, el, c) {
  const s = c.data.sensor, mid = b.y + b.h / 2;
  if (!s) return;
  const shard = s.material === 'shard', signal = shard || s.material === 'signal', color = shard ? SHARD : signal ? SCAN : wareOf(s.material)?.color ?? GAUGES.ink;
  if (signal) sign(g, shard ? 'shard' : 'scan', b.x, mid - 4, 8, color); else ware(g, s.material, b.x, mid - 4, '', { size: 8 });
  if (!s.found || s.near) return write(g, s.near ? shard ? 'STŘEP JE BLÍZKO' : 'SIGNÁL JE BLÍZKO' : shard ? 'ŽÁDNÝ DALŠÍ STŘEP' : signal ? 'ŽÁDNÝ SIGNÁL' : 'V DOSAHU NENÍ', b.x + 15, b.y, 90, b.h, { font: 'micro', color: s.near ? color : GAUGES.dim });
  arrow(g, b.x + 19, mid, s.angle, color);
  write(g, (signal ? '~' : '') + Math.round(s.far / 10), b.x + 29, b.y, 60, b.h, { font: 'micro', color: GAUGES.dim });
}
// The way to a fragment that a merchant has told of (game/finds.js), and what it is of
export function drawTrail(g, b, el, c) {
  const t = c.data.trail, mid = b.y + b.h / 2;
  if (!t) return;
  const away = String(Math.round(t.far / 10));
  sign(g, 'scan', b.x, mid - 4, 8, SCAN);
  arrow(g, b.x + 19, mid, t.angle, SCAN);
  write(g, away, b.x + 29, b.y, 60, b.h, { font: 'micro', color: GAUGES.dim });
  write(g, t.name.toUpperCase(), b.x + 35 + measure(away, 'micro'), b.y, 120, b.h, { font: 'micro', color: GAUGES.ink });
}
// Over every outline that is built by hand, and over parts of the ship in the dock: how much of what is missing. What the ship has in the hold is lit. data.needs: [{ x, y: parts of the picture, cost: [{ id, need, held }] }]
export function drawNeeds(g, b, el, c) {
  for (const { x, y, cost } of c.data.needs ?? []) {
    const wide = cost.map(({ need }) => 9 + measure(String(need), 'micro') + 6), all = wide.reduce((n, w) => n + w, -6), top = b.y + y * b.h - 15;
    let at = b.x + x * b.w - all / 2;
    g.fillStyle = GREEN.back + 'c8'; g.fillRect(at - 4, top, all + 8, 12);
    cost.forEach(({ id, need, held }, i) => { ware(g, id, at, top + 2.5, need); write(g, need, at + 9, top, 60, 12, { font: 'micro', color: held ? GREEN.main : GAUGES.ink }); at += wide[i]; });
  }
}
// Out of fuel: the key that calls the robots, or the one that blows the ship up when they do not come, and the cargo it costs. The second line says why, or what comes after it
export function drawTow(g, b, el, c) {
  const tow = c.data.goal?.tow;
  if (!tow) return;
  if (tow.way === 'glide') {
    const text = 'JEDEŠ NA REZERVU, DOLEŤ DO ZÁKLADNY', w = 14 + measure(text, 'tiny'), x = b.x + (b.w - w) / 2;
    sign(g, 'fuel', x, b.y + 2.5, 9, GREEN.warn);
    return write(g, text, x + 14, b.y, w, 14, { font: 'tiny', color: GREEN.warn });
  }
  const blow = tow.way === 'blow', count = Math.ceil(tow.left ?? 0), text = blow ? count ? 'SEBEZNIČENÍ ZA ' + count : 'SEBEZNIČENÍ' : '', lost = tow.cargo ? '-' + tow.cargo : '', wide = blow ? measure(text, 'tiny') : 9, w = 36 + wide + (lost && 9 + 10 + measure(lost, 'micro')), h = 14, mid = b.y + h / 2, lit = !c.live || Math.floor(c.time * (count ? 6 : 3)) % 2 > 0;
  let x = b.x + (b.w - w) / 2;
  sign(g, 'fuel', x, mid - 4.5, 9, lit ? GAUGES.low : GAUGES.track);
  write(g, blow ? '[K]' : '[B]', x + 15, b.y, 60, h, { font: 'tiny', color: blow ? GREEN.warn : GREEN.main });
  if (blow) write(g, text, x + 36, b.y, 120, h, { font: 'tiny', color: count ? GAUGES.low : GREEN.warn }); else sign(g, 'base', x + 36, mid - 4.5, 9, GREEN.main);
  if (lost) { sign(g, 'cargo', x + 45 + wide, mid - 3.5, 7, GAUGES.low); write(g, lost, x + 55 + wide, b.y, 60, h, { font: 'micro', color: GAUGES.low }); }
  if (!blow) return;
  const more = count ? '[K] ZRUŠIT' : tow.over ? 'BEZ SÍDLA KONČÍ HRA' : tow.far ? 'ROBŮTCI SEM NEDOLETÍ, PROBUDÍŠ SE V SÍDLE' : 'PROBUDÍŠ SE V SÍDLE';
  write(g, more, b.x + (b.w - measure(more, 'micro')) / 2, b.y + 14, 200, 12, { font: 'micro', color: GAUGES.dim });
}
