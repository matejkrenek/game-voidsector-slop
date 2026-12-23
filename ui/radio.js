// The radio and the talk with an ally in the look of the phosphor monitor. What they show is described in game/radio.js and game/allies.js (about)
import { drawText, measure } from 'engine';
import { GREEN } from './look.js';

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
// What the ally is: rows of name and value
export function drawAlly(g, b, el, c) {
  const a = c.data.ally;
  if (!a) return;
  g.fillStyle = GREEN.back + 'c0'; g.fillRect(b.x, b.y, b.w, b.h);
  g.strokeStyle = GREEN.line; g.lineWidth = 1; g.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
  const x = b.x + 10, w = b.w - 20;
  write(g, a.name.toUpperCase(), x, b.y + 7, w, 20, { font: 'big', color: GREEN.main });
  const rows = [['SHIP', a.ship], ['HULL', `${Math.ceil(a.health)} / ${a.most}`], ['WEIGHT', a.weight + ' t'], ['SPEED', a.speed], ...a.weapons.map((n, i) => [i ? '' : 'WEAPONS', n])];
  rows.forEach(([k, v], i) => {
    const y = b.y + 34 + i * 13, low = k === 'HULL' && a.health < a.most * 0.3;
    write(g, k, x, y, w, 12, { font: 'tiny', color: GREEN.dim });
    write(g, String(v).toUpperCase(), x + w - measure(String(v).toUpperCase(), 'tiny'), y, w, 12, { font: 'tiny', color: low ? GREEN.warn : GREEN.ink });
  });
}
// Black bars like in a film, sliding in
export function drawBars(g, b, el, c) {
  const m = c.memory, t = m.t = c.live ? Math.min(1, (m.t ?? 0) + c.dt * 2.5) : 1, k = 1 - (1 - t) ** 3;
  g.fillStyle = '#010302';
  g.fillRect(b.x, b.y, b.w, el.top * k); g.fillRect(b.x, b.y + b.h - el.bottom * k, b.w, el.bottom * k);
}
