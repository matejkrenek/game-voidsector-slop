// The logo of the studio: heavy machined letters in three rows, SLOP, IT and HARD, each slammed in like by a press. It has its own look, not the one of the game
import { drawText, measure, random } from 'engine';

const STEEL = '#e6eaec', SHADE = '#8f989e', HOT = '#ff4b12', BACK = '#060708';
const LANDS = [0.3, 0.95, 1.55], OUT = 4;   // when each row lands (the sound and the voice are cut to it), when it goes dark
const HARD_ENDS = 2.45;   // how long the voice holds the last word
// Letters on a grid of 100 x 100: the outline first, then what is cut out of it
const LETTERS = {
  S: [[16, 0, 100, 0, 100, 27, 37, 27, 37, 37, 100, 37, 100, 84, 84, 100, 0, 100, 0, 73, 63, 73, 63, 63, 0, 63, 0, 16]],
  L: [[0, 0, 37, 0, 37, 70, 100, 70, 100, 84, 84, 100, 0, 100]],
  O: [[16, 0, 100, 0, 100, 84, 84, 100, 0, 100, 0, 16], [37, 27, 37, 73, 63, 73, 63, 27]],
  P: [[0, 0, 84, 0, 100, 16, 100, 52, 84, 68, 37, 68, 37, 100, 0, 100], [37, 27, 37, 41, 63, 41, 63, 27]],
  H: [[0, 0, 37, 0, 37, 36, 63, 36, 63, 0, 100, 0, 100, 100, 63, 100, 63, 64, 37, 64, 37, 100, 0, 100]],
  A: [[16, 0, 84, 0, 100, 16, 100, 100, 63, 100, 63, 68, 37, 68, 37, 100, 0, 100, 0, 16], [37, 27, 37, 41, 63, 41, 63, 27]],
  R: [[0, 0, 84, 0, 100, 16, 100, 48, 88, 58, 100, 72, 100, 100, 63, 100, 63, 78, 54, 68, 37, 68, 37, 100, 0, 100], [37, 27, 37, 41, 63, 41, 63, 27]],
  D: [[0, 0, 80, 0, 100, 20, 100, 80, 80, 100, 0, 100], [37, 27, 37, 73, 63, 73, 63, 27]],
  I: [[0, 0, 100, 0, 100, 100, 0, 100]],
  T: [[0, 0, 100, 0, 100, 32, 68, 32, 68, 100, 32, 100, 32, 32, 0, 32]]
};
// letters: [letter, x, width]
function shape(letters, h) {
  const p = new Path2D();
  for (const [ch, x, w] of letters) for (const ring of LETTERS[ch]) { for (let i = 0; i < ring.length; i += 2) p[i ? 'lineTo' : 'moveTo'](x + ring[i] / 100 * w, ring[i + 1] / 100 * h); p.closePath(); }
  return p;
}
const row = (text, w, gap) => { const one = (w - gap * (text.length - 1)) / text.length; return [...text].map((ch, i) => [ch, i * (one + gap), one]); };
const SPARKS = (() => { const rnd = random('press'); return LANDS.flatMap((at, part) => Array.from({ length: [22, 10, 44][part] }, () => ({ part, at, x: rnd(), side: rnd() < 0.5 ? -1 : 1, vx: (rnd() - 0.5) * 420, vy: -40 - rnd() * 190, long: 0.25 + rnd() * 0.5 }))); })();
const ease = x => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;

// t = seconds, null = it waits for a key
export function drawStudio(g, b, t, time) {
  g.fillStyle = BACK; g.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
  if (t === null) { const text = 'PRESS ANY KEY'; if (Math.floor(time * 1.6) % 2 === 0) drawText(g, text, b.x + (b.w - measure(text, 'small')) / 2, b.y + b.h / 2 - 7, 300, 14, { font: 'small', edge: 'none', color: SHADE }); return; }
  // The whole mark is W wide, its rows share the edges
  const W = Math.min(b.w * 0.5, b.h * 0.8), gap = W * 0.02, big = W * 0.24, small = W * 0.105, H = big * 2 + small + gap * 2;
  const tops = [0, big + gap, big + small + gap * 2], heights = [big, small, big], power = [5, 2.5, 9];
  const hit = LANDS.reduce((s, at, i) => t > at ? Math.max(s, power[i] * (1 - (t - at) / 0.28)) : s, 0);
  const held = t > LANDS[2] && t < HARD_ENDS ? 1 : 0;   // HARD shakes as long as the voice shouts it
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, (OUT + 0.3 - t) / 0.3));
  g.translate(b.x + (b.w - W) / 2 + Math.sin(t * 90) * hit, b.y + (b.h - H) / 2 + Math.cos(t * 77) * hit);

  const steel = h => { const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#ffffff'); c.addColorStop(0.35, STEEL); c.addColorStop(1, SHADE); return c; };
  // The light that runs over the finished mark
  const shine = (path, top) => {
    const at = (t - 2.75) / 0.7; if (at <= 0 || at >= 1) return;
    g.save(); g.clip(path, 'evenodd'); g.globalAlpha *= 0.9; g.fillStyle = '#ffffff';
    const x = -W * 0.3 + at * W * 1.6 - top * 0.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + W * 0.1, 0); g.lineTo(x + W * 0.1 - big * 0.5, big); g.lineTo(x - big * 0.5, big); g.fill(); g.restore();
  };
  for (const [part, text] of [[0, 'SLOP'], [2, 'HARD']]) {
    const since = t - LANDS[part]; if (since < 0) continue;
    const h = heights[part], path = shape(row(text, W, gap), h), s = 1 + Math.max(0, 1 - since / 0.1) * 1.4, shake = part === 2 ? held : 0;
    g.save(); g.translate(W / 2 + Math.sin(t * 143) * shake * W * 0.003, tops[part] + h / 2 + Math.cos(t * 171) * shake * W * 0.003); g.scale(s, s); g.translate(-W / 2, -h / 2);
    const split = W * (part === 2 ? 0.02 : 0.012) * Math.max(0, 1 - since / 0.35) + shake * W * 0.004 * (1 + Math.sin(t * 60));
    if (split > 0.2) { g.save(); g.globalAlpha *= 0.85; g.fillStyle = HOT; g.translate(-split, 0); g.fill(path, 'evenodd'); g.fillStyle = '#2f7f96'; g.translate(split * 2, 0); g.fill(path, 'evenodd'); g.restore(); }
    g.fillStyle = since < 0.07 ? '#ffffff' : steel(h); g.fill(path, 'evenodd');
    shine(path, tops[part]);
    g.restore();
  }
  // IT on its plate, warning stripes grow out of it to both edges
  if (t > LANDS[1]) {
    const since = t - LANDS[1], h = small, plate = W * 0.24, left = (W - plate) / 2, open = ease(since / 0.22), y = tops[1], side = (left - gap) * open;
    g.save(); g.translate(0, y);
    for (const dir of [-1, 1]) {
      const x = dir < 0 ? left - gap - side : left + plate + gap, step = h * 0.62;
      g.save(); g.beginPath(); g.rect(x, 0, side, h); g.clip(); g.fillStyle = HOT;
      const from = dir < 0 ? left - gap : left + plate + gap;
      for (let i = -1; i * step < W; i++) { const a = from + dir * i * step; g.beginPath(); g.moveTo(a, h); g.lineTo(a + dir * step * 0.5, h); g.lineTo(a + dir * (step * 0.5 + h * 0.6), 0); g.lineTo(a + dir * h * 0.6, 0); g.fill(); }
      g.restore();
    }
    g.fillStyle = since < 0.07 ? '#ffffff' : HOT; g.fillRect(left, 0, plate, h);
    const lh = h * 0.68, tw = lh * 1.25, iw = lh * 0.42, all = iw + gap + tw;
    g.translate(left + (plate - all) / 2, (h - lh) / 2); g.fillStyle = BACK; g.fill(shape([['I', 0, iw], ['T', iw + gap, tw]], lh), 'evenodd');
    g.restore();
  }
  // Sparks fly out from under the press
  for (const s of SPARKS) {
    const p = t - s.at; if (p <= 0 || p > s.long) continue;
    const k = W / 220, x = s.x * W + s.vx * p * k, y = tops[s.part] + heights[s.part] + (s.vy * p + 420 * p * p) * k, dx = s.vx * 0.022 * k, dy = (s.vy + 840 * p) * 0.022 * k;
    g.strokeStyle = p < s.long * 0.4 ? '#fff1d6' : HOT; g.lineWidth = 0.8 * k; g.beginPath(); g.moveTo(x, y); g.lineTo(x - dx, y - dy); g.stroke();
  }
  g.restore();
}
