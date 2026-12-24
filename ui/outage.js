// What still shines when the power is out (game/crash.js): the warning, the key that starts the engines again and a ring around the ship, how far it is. They never start when the ship is lost, then a heart is all that is seen in the dark
import { drawText, measure } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { leadsOf } from './radio.js';
import { sign } from './signs.js';
import { tr } from '../lang/index.js';

const RING = 16, SMALLEST = 30, STEPS = 40;   // how far the ring is from the hull, its smallest radius, pieces of one of its halves
const CAUGHT = 0.7;   // how long the ring flies apart once the engines have caught (s)
const TRACE = 170, SWEEP = 2.6, BEAT = 1;   // the heart: how wide its line is, seconds of one way across it, seconds between beats, as in the music of a lost ship
const clamp = v => Math.max(0, Math.min(1, v)), noise = n => Math.abs(Math.sin(n * 78.233) * 43758.5453) % 1;
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

export function drawOutage(g, b, el, c) {
  const { outage } = c.data, m = c.memory;
  const line = (text, y, font, color) => drawText(g, text, m.x - measure(text, font) / 2, y, b.w, 14, { edge: 'none', font, color });
  if (!outage) {
    if (m.near && c.live && (m.t = (m.t ?? 0) + c.dt) < CAUGHT) return drawCaught(g, m, m.t / CAUGHT);
    m.near = false; m.t = 0;
    return;
  }
  const { lost, held, done } = outage;
  m.x = b.x + b.w / 2; m.t = 0;
  if (lost === 'dark') {
    m.near = false;
    const y = b.y + b.h / 2;
    g.save();
    g.globalAlpha *= clamp(done / 0.08) * clamp((1 - done) / 0.06);
    drawHeart(g, m.x, y - 6, c.live ? c.time : 2.2, done);
    line(tr('LOĎ ZTRACENA'), y + 24, 'small', GAUGES.low);
    line(tr('VŠECHNO NA PALUBĚ JE PRYČ'), y + 39, 'tiny', GAUGES.ink);
    g.restore();
    return;
  }
  const [x, y] = outage.at ?? [0.5, 0.45];
  m.x = b.x + x * b.w; m.y = b.y + y * b.h; m.r = Math.max(SMALLEST, (outage.r ?? 0.06) * b.h + RING); m.near = !lost && done > 0.9;
  drawRing(g, m, outage, c.live ? c.time : 0);
  const under = Math.min(b.y + b.h - 46, m.y + m.r + 12);
  if (!c.live || held || Math.floor(c.time * 4) % 2) line(held ? lost ? tr('MOTORY NENASKAKUJÍ') : tr('STARTUJI MOTORY') : lost ? tr('TRUP SE ROZPADÁ') : tr('VÝPADEK ENERGIE'), under, 'small', held && !lost ? GREEN.warn : GAUGES.low);
  line(outage.touch ? tr('PODRŽ PRO RESTART') : tr('PODRŽ [MEZERNÍK] PRO RESTART'), under + 15, 'tiny', GAUGES.ink);
  if (outage.left > 0) line(tr('VZDUCH NA {0} S', Math.ceil(outage.left)), under + 28, 'tiny', outage.left < 5 ? GAUGES.low : GAUGES.ink);
}
// Current climbs around the ship from below on both sides, the engines catch when it meets at the top. Around a lost ship it is torn and never gets there
function drawRing(g, { x, y, r }, { done, held, lost }, time) {
  const tick = Math.floor(time * 20), color = lost ? GAUGES.low : mix(GREEN.warn, GREEN.main, clamp((done - 0.6) / 0.4)), shake = held ? lost ? 1.6 : 0.7 : 0, light = held ? 0.8 + 0.2 * noise(tick) : 0.55;
  const arc = (from, to, r, width, alpha) => { g.beginPath(); g.arc(x, y, r, from, to); g.lineWidth = width; g.globalAlpha = all * alpha; g.stroke(); };
  g.save();
  const all = g.globalAlpha;
  g.strokeStyle = GAUGES.ink; arc(0, Math.PI * 2, r, 0.6, 0.16);
  const steps = Math.ceil(done * STEPS);
  for (const side of [-1, 1]) {
    g.strokeStyle = color;
    for (let i = 0; i < steps; i++) {
      const from = i / STEPS, to = Math.min(done, (i + 1) / STEPS), near = Math.exp((to - done) * 5);   // brightest at its head
      if (lost && noise(i * 3 + side + Math.floor(time * 7)) < 0.3) continue;
      const a = Math.PI / 2 + side * from * Math.PI, z = Math.PI / 2 + side * to * Math.PI, off = r + (noise(tick + i * 7 + side) - 0.5) * 2 * shake * near;
      arc(Math.min(a, z), Math.max(a, z) + 0.006, off, 5, 0.16 * near * light);
      arc(Math.min(a, z), Math.max(a, z) + 0.006, off, 1.4, (0.25 + 0.75 * near) * light);
    }
    if (done < 0.01) continue;
    const a = Math.PI / 2 + side * done * Math.PI, hx = x + Math.cos(a) * r, hy = y + Math.sin(a) * r;
    g.globalAlpha = all * light; g.fillStyle = GAUGES.ink;
    g.beginPath(); g.arc(hx, hy, 1.5, 0, Math.PI * 2); g.fill();
    if (!held) continue;
    g.strokeStyle = color;   // sparks off its head
    for (let i = 0; i < 3; i++) { const s = a + (noise(tick + i * 13 + side) - 0.5) * 2.4, far = 3 + 6 * noise(tick * 3 + i * 5 + side); g.beginPath(); g.moveTo(hx + Math.cos(s) * 2.5, hy + Math.sin(s) * 2.5); g.lineTo(hx + Math.cos(s) * far, hy + Math.sin(s) * far); g.lineWidth = 0.7; g.globalAlpha = all * 0.7; g.stroke(); }
  }
  g.restore();
}
// It has met: the whole ring lights up and flies away from the ship
function drawCaught(g, { x, y, r }, t) {
  const k = 1 - (1 - t) ** 3;
  g.save();
  g.globalAlpha *= (1 - t) ** 2; g.strokeStyle = GREEN.main;
  const all = g.globalAlpha;
  for (const [width, alpha] of [[7 * (1 - k) + 1, 0.25], [1.6, 1]]) { g.beginPath(); g.arc(x, y, r + 26 * k, 0, Math.PI * 2); g.lineWidth = width; g.globalAlpha = all * alpha; g.stroke(); }
  g.restore();
}
// The heart of the pilot on a monitor: almost still and red at first, strong and green before the eyes open
function drawHeart(g, cx, cy, time, done) {
  const strong = 0.15 + 0.85 * clamp((done - 0.05) / 0.75) ** 1.5, color = mix(GAUGES.low, GREEN.main, clamp((done - 0.45) / 0.4)), left = cx - TRACE / 2, now = time / SWEEP % 1;
  const bump = (p, at, wide, high) => high * Math.exp(-(((p - at) / wide) ** 2));
  const beat = t => { const p = (t % BEAT + BEAT) % BEAT / BEAT; return bump(p, 0.2, 0.035, 2.5) + bump(p, 0.32, 0.012, -4) + bump(p, 0.36, 0.016, 22) + bump(p, 0.4, 0.014, -8) + bump(p, 0.58, 0.05, 4); };
  const at = part => { const age = (now - part + 1) % 1; return [left + part * TRACE, cy - strong * beat(time - age * SWEEP), age]; };
  g.save();
  const all = g.globalAlpha;
  g.strokeStyle = color; g.lineCap = 'round';
  let from = at(0);
  for (let i = 1; i <= TRACE; i++) {
    const to = at(i / TRACE), light = Math.max(0, 1 - to[2] / 0.9) ** 1.4 * Math.min(1, i / 14, (TRACE - i) / 14);
    if (to[2] <= from[2] && light > 0.01) for (const [width, alpha] of [[4.5, 0.14], [1.2, 1]]) { g.beginPath(); g.moveTo(from[0], from[1]); g.lineTo(to[0], to[1]); g.lineWidth = width; g.globalAlpha = all * light * alpha; g.stroke(); }
    from = to;
  }
  const [x, y] = at(now);
  g.globalAlpha = all * Math.min(1, now * 12, (1 - now) * 12); g.fillStyle = GAUGES.ink;
  g.beginPath(); g.arc(x, y, 1.5, 0, Math.PI * 2); g.fill();
  g.restore();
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
