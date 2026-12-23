// The radio and the talk with an ally in the look of the phosphor monitor. What they show is described in game/radio.js and game/talk.js
import { drawText, measure } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { sign } from './signs.js';

const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w, h, { edge: 'none', ...o });
// The message: who speaks, the wave of the voice and the text as it is typed
export function drawRadio(g, b, el, c) {
  const r = c.data.radio;
  if (!r) return;
  const head = 14, name = r.name.toUpperCase(), wide = measure(name, 'tiny'), x = b.x + wide + 8, size = 26;
  if (el.back) { g.fillStyle = GREEN.back + 'b0'; g.fillRect(b.x - 8, b.y - 3, b.w + 16, b.h + 6); g.fillStyle = GREEN.line; g.fillRect(b.x - 8, b.y - 3, 1.5, b.h + 6); }
  write(g, name, b.x, b.y, wide + 20, head, { font: 'tiny', color: GREEN.main });
  g.fillStyle = r.on ? GREEN.main : GREEN.line;
  for (let i = 0; i < size; i++) { const h = r.on ? 1 + Math.abs(Math.sin(c.time * 23 + i * 1.7) * Math.sin(c.time * 9 + i * 0.6)) * 7 : 1; g.fillRect(x + i * 2.5, b.y + head / 2 - h / 2, 1.5, h); }
  // Laid out by the whole text, so that words do not jump to another line while they are typed
  let left = Math.floor(r.shown), y = b.y + head;
  for (const line of lines(r.text, el.font, b.w)) {
    if (left <= 0) break;
    write(g, line.slice(0, left), b.x, y, b.w + 40, 16, { font: el.font, color: GREEN.ink });
    left -= line.length + 1; y += 16;
  }
}
function lines(text, font, width) {
  const out = [''];
  for (const word of text.split(' ')) { const more = out.at(-1) ? out.at(-1) + ' ' + word : word; if (measure(more, font) > width && out.at(-1)) out.push(word); else out[out.length - 1] = more; }
  return out;
}
// Thin lines around a ship, drawn one after another as t goes on. about: { at: its middle, r }, in parts of the picture. Returns lead(from, side, dy, draw(x, y)): from a place on the ship to the height of a sign and then aside, the sign after it
export function leadsOf(g, b, about, t0) {
  const at = ([x, y]) => [b.x + x * b.w, b.y + y * b.h], [cx, cy] = at(about.at), far = about.r * b.h + 16;
  let n = 0;
  return (from, side, dy, draw) => {
    const t = Math.max(0, Math.min(1, (t0 - n++ * 0.16) / 0.4)), k = 1 - (1 - t) ** 3, [x, y] = at(from), tx = cx + side * far, ty = cy + dy, bend = tx - side * Math.min(Math.abs(ty - y), Math.max(4, Math.abs(tx - x) - 4));
    if (!t) return;
    g.save();
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (bend - x) * Math.min(1, k * 2), y + (ty - y) * Math.min(1, k * 2)); if (k > 0.5) g.lineTo(bend + (tx - bend) * (k * 2 - 1), ty);
    g.strokeStyle = GAUGES.ink; g.lineWidth = 0.75; g.globalAlpha = 0.45; g.stroke();
    g.fillStyle = GAUGES.ink; g.globalAlpha = 0.9; g.fillRect(x - 1, y - 1, 2, 2);
    g.globalAlpha = Math.max(0, t * 2 - 1);
    draw(tx + side * 5, ty);
    g.restore();
  };
}
// What the ally is, written around the ship: thin lines lead from its own parts to signs, one after another. Weapons on the left, hull and engine on the right
export function drawAlly(g, b, el, c) {
  const a = c.data.ally, m = c.memory;
  if (!a) return;
  m.t = c.live ? (m.t ?? -0.7) + c.dt : 9;   // it waits for the camera
  const lead = leadsOf(g, b, a, m.t), wide = 44;
  const gauge = (id, v, color) => (x, y) => { g.fillStyle = GREEN.back + 'b0'; g.fillRect(x - 3, y - 6, wide + 19, 12); sign(g, id, x, y - 4, 8, color); g.fillStyle = GAUGES.track; g.fillRect(x + 13, y - 1.5, wide, 3); g.fillStyle = color; g.fillRect(x + 13, y - 1.5, wide * v, 3); };
  a.weapons.forEach((w, i) => lead(w.at, -1, (i - (a.weapons.length - 1) / 2) * 18 - 12, (x, y) => {
    sign(g, w.id, x - 8, y - 4, 8, GAUGES[w.id]);
    write(g, w.name, x - 13 - measure(w.name, 'micro'), y - 6, 120, 12, { font: 'micro', color: GAUGES.ink });
  }));
  lead(a.at, 1, -14, gauge('hp', a.health, a.health < 0.3 ? GAUGES.low : GAUGES.hp));
  if (a.engine) lead(a.engine, 1, 18, gauge('nitro', a.speed, GAUGES.nitro));
}
// Black bars like in a film, sliding in
export function drawBars(g, b, el, c) {
  const m = c.memory, t = m.t = c.live ? Math.min(1, (m.t ?? 0) + c.dt * 2.5) : 1, k = 1 - (1 - t) ** 3;
  g.fillStyle = '#010302';
  g.fillRect(b.x, b.y, b.w, el.top * k); g.fillRect(b.x, b.y + b.h - el.bottom * k, b.w, el.bottom * k);
}
