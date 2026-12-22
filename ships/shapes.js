// Shared pieces for drawing hulls and parts. S = one polygon, B = also mirrored. Format in engine/2d/polygons.js
export const S = (c, p, more) => ({ c, p, ...more }), B = (c, p, more) => S(c, p, { both: true, ...more });
export const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const round = (x, y, r, n = 8) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
export const HULL = '#6b7894', DARK = '#3a4260', PALE = '#aeb9cd', STEEL = '#565e75', GLASS = '#7df0ff', HOT = '#ff8a4a', GOLD = '#e8a83c';
// Colours that a ship can change: the paint and its darker shade
export const PAINT = { team: '#3fdc78', 'team-': '#227a4c' };
