// The logo: letters made of straight strokes like on a vector display. Grid 4 x 6, pairs of digits are x y
const LETTERS = {
  V: ['0003264340'], O: ['103041453616050110'], I: ['2026', '1030', '1636'], D: ['0030414536060 0'], S: ['41301001021343453616 05'], E: ['40000646', '0333'], C: ['4130100105163645'], T: ['0040', '2026'], L: ['000646'], P: ['060030414233 03'], H: ['0006', '4046', '0343'], A: ['0602204246', '0444'], R: ['060030414233 03', '2346']
};
const paths = ch => LETTERS[ch].map(p => [...p.replace(/ /g, '').matchAll(/(\d)(\d)/g)].map(([, x, y]) => [+x, +y]));
const cached = new Map();

// One word stretched to a width
export function word(text, w, h, thick, color, k) {
  const key = [text, w, h, thick, color, k].join('|');
  if (cached.has(key)) return cached.get(key);
  if (cached.size > 12) cached.clear();
  const c = Object.assign(document.createElement('canvas'), { width: Math.ceil(w * k), height: Math.ceil(h * k) }), g = c.getContext('2d'), n = text.length;
  const gap = thick * 1.05, one = (w - gap * (n - 1)) / n, u = (one - thick) / 4, v = (h - thick) / 6;
  g.scale(k, k);
  g.lineJoin = 'miter'; g.lineCap = 'square'; g.miterLimit = 3;
  g.lineWidth = thick; g.strokeStyle = color;
  [...text].forEach((ch, i) => { for (const p of paths(ch)) { g.beginPath(); p.forEach(([x, y]) => g.lineTo(i * (one + gap) + thick / 2 + x * u, thick / 2 + y * v)); if (p[0].join() === p.at(-1).join()) g.closePath(); g.stroke(); } });
  cached.set(key, c);
  return c;
}

// VOID over SECTOR, both as wide as the box
export function drawLogo(g, b, color, time) {
  const k = g.getTransform().a, top = b.h * 0.58, low = b.h * 0.3, thick = b.h * 0.105;
  g.drawImage(word('VOID', b.w, top, thick, color, k), b.x, b.y, b.w, top);
  g.drawImage(word('SECTOR', b.w, low, thick * 0.55, color, k), b.x, b.y + b.h - low, b.w, low);
  // The beam redraws the picture from time to time
  const at = (time % 6) / 0.9;
  if (at < 1) { g.save(); g.beginPath(); g.rect(b.x + b.w * at - 14, b.y, 14, b.h); g.clip(); g.drawImage(word('VOID', b.w, top, thick, '#f0fff2', k), b.x, b.y, b.w, top); g.drawImage(word('SECTOR', b.w, low, thick * 0.55, '#f0fff2', k), b.x, b.y + b.h - low, b.w, low); g.restore(); }
}
