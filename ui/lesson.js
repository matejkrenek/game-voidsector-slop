// A lesson for a new player (game/lessons.js): keys in frames and what they do, or one line, a smaller line under it. The way to what it speaks of is an arrow after it. Once it is learned it lights up with a tick and goes away
import { measure } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { centred, write } from './panel.js';

const BOX = 15, GAP = 16;   // height of a key, space between two of them
export function drawLesson(g, b, el, c) {
  const l = c.data.lesson;
  if (!l) return;
  const text = l.text && !l.keys.length ? l.text : '', wideKey = k => measure(k, 'small') + 8, away = l.way ? String(Math.round(l.way.far / 10)) : '';
  const parts = l.keys.map(([key, does]) => wideKey(key) + 6 + measure(does, 'small')), wide = (text ? measure(text, 'small') : parts.reduce((n, w) => n + w, 0) + GAP * Math.max(0, parts.length - 1)) + (l.way ? 24 + measure(away, 'micro') : 0) + (l.done ? 14 : 0);
  const mid = b.x + b.w / 2, back = Math.max(wide, l.more ? measure(l.more, 'micro') : 0) + 20, h = l.more ? 33 : 21, y = b.y + b.h - h, color = l.done ? GREEN.main : GREEN.ink;
  g.save();
  g.globalAlpha *= c.live ? l.fade : 1;
  g.fillStyle = GREEN.back + 'c0'; g.fillRect(mid - back / 2, y, back, h);
  let x = mid - wide / 2;
  if (l.done) { g.beginPath(); g.moveTo(x, y + 10.5); g.lineTo(x + 3, y + 13.5); g.lineTo(x + 8.5, y + 6.5); g.strokeStyle = GREEN.main; g.lineWidth = 1.75; g.stroke(); x += 14; }
  if (text) { write(g, text, x, y + 3, wide, BOX, { font: 'small', color }); x += measure(text, 'small'); }
  else for (const [key, does] of l.keys) {
    const w = wideKey(key);
    // The frame beats a little at first, so that it is noticed
    const lit = l.done || c.live && l.t < 1.6 && Math.floor(l.t * 5) % 2 === 1;
    if (lit) { g.fillStyle = GREEN.main; g.fillRect(x, y + 3, w, BOX); } else { g.strokeStyle = GREEN.main; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 3.5, w - 1, BOX - 1); }
    write(g, key, x + 4, y + 3, w, BOX, { font: 'small', color: lit ? GREEN.back : GREEN.ink });
    write(g, does, x + w + 6, y + 3, 200, BOX, { font: 'small', color });
    x += w + 6 + measure(does, 'small') + GAP;
  }
  if (l.way) {
    g.save(); g.translate(x + 13, y + 3 + BOX / 2); g.rotate(l.way.angle);
    g.beginPath(); g.moveTo(5, 0); g.lineTo(-3.5, 3.6); g.lineTo(-1.8, 0); g.lineTo(-3.5, -3.6); g.closePath(); g.fillStyle = GREEN.main; g.fill();
    g.restore();
    write(g, away, x + 24, y + 3, 60, BOX, { font: 'micro', color: GAUGES.dim });
  }
  if (l.more) centred(g, l.more, mid, y + 19, 11, { font: 'micro', color: GAUGES.ink });
  g.restore();
}
