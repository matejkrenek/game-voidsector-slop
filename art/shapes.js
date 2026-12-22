// Pictures from flat polygons, for large pieces such as hulls and wings. Shape: [colour, points, how]: 'both' = also mirrored, 'lit' = no shading.
// Units are SCALE pixels, nose up, light from the upper left
import { mix, plot } from 'engine';

export const SCALE = 1.5;
const inside = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
export const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

// { w, h, draw, cell: place in units -> pixel }
export function shapes(list) {
  const all = list.flatMap(([color, p, how = '']) => (how.includes('both') ? [p, p.map(([x, y]) => [-x, y])] : [p]).map(q => ({ color, lit: how.includes('lit'), p: q.map(([x, y]) => [x * SCALE, y * SCALE]) })));
  const xs = all.flatMap(s => s.p.map(q => q[0])), ys = all.flatMap(s => s.p.map(q => q[1])), left = Math.floor(Math.min(...xs)), top = Math.floor(Math.min(...ys)), w = Math.ceil(Math.max(...xs)) - left + 1, h = Math.ceil(Math.max(...ys)) - top + 1;
  let picture = null;
  const at = (x, y) => { for (let i = all.length - 1; i >= 0; i--) if (inside(all[i].p, x + left + 0.01, y + top + 0.01)) return i; return -1; };
  const make = () => plot(w, h, (x, y) => {
    const i = at(x, y);
    if (i < 0) return '';
    const { color, lit } = all[i];
    if (lit) return at(x - 1, y - 1) !== i ? mix(color, '#ffffff', 0.6) : color;
    if (at(x, y - 1) !== i || at(x - 1, y) !== i) return mix(color, '#ffffff', 0.38);
    if (at(x, y + 1) !== i || at(x + 1, y) !== i) return mix(color, '#0a0c1c', 0.5);
    return color;
  });
  return { w, h, draw: g => g.drawImage(picture ??= make(), 0, 0), cell: ([x, y]) => [Math.round(x * SCALE) - left, Math.round(y * SCALE) - top] };
}
