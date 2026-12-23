// The logo of the studio: SLOP, IT and HARD slam in one after another, then slime runs down from the letters
import { drawText, measure, random } from 'engine';
import { word } from './logo.js';

const SLIME = '#8dff3c', DEEP = '#3fae1c', PARTS = [['SLOP', 0.05], ['IT', 0.5], ['HARD', 0.95]], OUT = 3;   // when each part lands, when it goes dark
const FEET = { S: [0.3, 0.75], L: [0.15, 0.6, 0.85], O: [0.35, 0.65], P: [0.2], I: [0.35, 0.65], T: [0.42, 0.58], H: [0.18, 0.85], A: [0.18, 0.85], R: [0.2, 0.9], D: [0.2, 0.45, 0.65] };   // where the letters stand, in parts of their width
const DRIPS = (() => { const rnd = random('slime'); return PARTS.flatMap(([text], part) => [...text].flatMap((ch, i) => FEET[ch].map(x => ({ part, x: (i + 0.04 + x * 0.86) / text.length, long: 0.2 + rnd() ** 2 * 1.1, wide: 1 + rnd() * 1.6, at: 1.05 + rnd() * 0.7 })))); })();

// t = seconds, null = it waits for a key
export function drawStudio(g, b, t, time) {
  g.fillStyle = '#000000'; g.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
  if (t === null) { const text = 'PRESS ANY KEY'; if (Math.floor(time * 1.6) % 2 === 0) drawText(g, text, b.x + (b.w - measure(text, 'small')) / 2, b.y + b.h / 2 - 7, 300, 14, { font: 'small', edge: 'none', color: DEEP }); return; }
  const k = g.getTransform().a, w = Math.min(b.w * 0.72, 460), h = w * 0.155, one = w / 10.35, gap = one * 0.175, hit = PARTS.reduce((s, [, at]) => t > at ? Math.max(s, 1 - (t - at) / 0.22) : s, 0), left = b.x + (b.w - w) / 2 + Math.sin(t * 90) * hit * 4, top = b.y + (b.h - h) / 2 - 8 + Math.cos(t * 77) * hit * 4;
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, (OUT + 0.45 - t) / 0.45));
  let at = 0;
  const boxes = [];
  for (const [text, lands] of PARTS) {
    const x = left + at * w / 10 + (at ? gap * 0.8 : 0), wide = w * text.length / 10 - gap * (text === 'IT' ? 2.6 : 1.8); at += text.length; boxes.push([x, wide]);
    if (t < lands) continue;
    const s = 1 + Math.max(0, 1 - (t - lands) / 0.12) * 1.6, fresh = t - lands < 0.09;
    g.save(); g.translate(x + wide / 2, top + h / 2); g.scale(s, s);
    g.drawImage(word(text, wide, h, h * 0.2, fresh ? '#ffffff' : text === 'IT' ? DEEP : SLIME, k), -wide / 2, -h / 2, wide, h);
    g.restore();
  }
  // Slime: a neck that gets longer and a drop at its end
  for (const d of DRIPS) {
    const p = t - d.at; if (p <= 0) continue;
    const y = top + h - 1.5, long = h * d.long * (1 - Math.exp(-p * 1.3)), x = boxes[d.part][0] + d.x * boxes[d.part][1];
    g.fillStyle = d.part === 1 ? DEEP : SLIME;
    g.fillRect(x - d.wide / 2, y, d.wide, long); g.beginPath(); g.arc(x, y + long, d.wide * 0.95, 0, 7); g.fill();
  }
  g.restore();
}
