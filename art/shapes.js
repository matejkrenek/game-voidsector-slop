// Pictures of ships: flat shapes in local coordinates, nose up, drawn separately for every direction so the light always falls from the upper left
// Shape = { p: points, c: colour, both: also mirrored, lit: glows, no shading }. Colour 'team' and its shades are replaced by the colour of the faction
import { INK, mix, plot } from 'engine';

const flip = p => p.map(([x, y]) => [-x, y]).reverse();
const inside = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
export const TURNS = 32;
export const frameOf = a => ((Math.round(a / (Math.PI * 2) * TURNS) % TURNS) + TURNS) % TURNS;

const dye = (c, team) => c === 'team' ? team : c === 'team+' ? mix(team, '#ffffff', 0.45) : c === 'team-' ? mix(team, '#0a0c16', 0.5) : c;
// Draws the shapes turned by angle a (0 = to the right). flash = everything white
export function drawShape(shapes, a, { team = '#ffffff', scale = 1, flash = false } = {}) {
  const list = shapes.flatMap(s => s.both ? [s, { ...s, p: flip(s.p) }] : [s]).map(s => ({ ...s, c: dye(s.c, team), p: s.p.map(([x, y]) => [x * scale, y * scale]) }));
  const R = Math.ceil(Math.max(...list.flatMap(s => s.p.map(([x, y]) => Math.hypot(x, y))))) + 2, n = R * 2 + 1, turn = a + Math.PI / 2, u = Math.cos(turn), v = Math.sin(turn);
  const top = (x, y) => { const px = x - R, py = y - R, lx = px * u + py * v, ly = -px * v + py * u; for (let i = list.length - 1; i >= 0; i--) if (inside(list[i].p, lx, ly)) return i; return -1; };
  const map = new Int8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) map[y * n + x] = top(x + 0.01, y + 0.02);
  const at = (x, y) => x < 0 || y < 0 || x >= n || y >= n ? -1 : map[y * n + x];
  return plot(n, n, (x, y) => {
    const i = at(x, y);
    if (i < 0) return at(x - 1, y) >= 0 || at(x + 1, y) >= 0 || at(x, y - 1) >= 0 || at(x, y + 1) >= 0 ? flash ? '#ffffff' : INK : '';
    if (flash) return '#ffffff';
    const c = list[i].c;
    if (list[i].lit) return c;
    if (at(x - 1, y - 1) !== i || at(x, y - 1) !== i) return mix(c, '#ffffff', 0.42);
    if (at(x + 1, y + 1) !== i || at(x, y + 1) !== i) return mix(c, '#0a0c1c', 0.48);
    return c;
  });
}
