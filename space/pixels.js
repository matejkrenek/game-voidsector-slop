// Shared by asteroids and planets: pictures as rows of letters, one letter = one pixel, '.' = nothing
export const LIGHT = [-0.55, -0.83];   // where the light comes from
export const cells = (w, h, at) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => at(x, y)));
// The same with a break after every few rows, for what is drawn as a chore of the stage. atOnce() does the whole of such work
export function* cellsOf(w, h, at) { const rows = []; for (let y = 0; y < h; y++) { rows.push(Array.from({ length: w }, (_, x) => at(x, y))); if (y % 6 === 5) yield; } return rows; }
export const atOnce = work => { let step; do step = work.next(); while (!step.done); return step.value; };
export const inside = (rows, x, y) => (rows[y]?.[x] ?? '.') !== '.';
export const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// Edge like on the ships: only a little lighter than the body, darker away from the light
export const edged = (rows, lit = 'E', shade = 'F') => rows.map((r, y) => r.map((c, x) => {
  if (c === '.') return c;
  const l = inside(rows, x - 1, y) ? 0 : 1, t = inside(rows, x, y - 1) ? 0 : 1, rt = inside(rows, x + 1, y) ? 0 : 1, b = inside(rows, x, y + 1) ? 0 : 1;
  return !(l + t + rt + b) ? c : (l - rt) * -LIGHT[0] + (t - b) * -LIGHT[1] < 0 ? shade : lit;
}));
// A dark bowl, light only on the far side of its rim
export function crater(rows, cx, cy, r, bowl, rim) {
  rows.forEach((row, y) => row.forEach((c, x) => {
    if (c === '.') return;
    const d = Math.hypot(x - cx, y - cy);
    if (d <= r) row[x] = bowl;
    else if (d <= r + 1 && (x - cx) * LIGHT[0] + (y - cy) * LIGHT[1] < -r * 0.45) row[x] = rim;
  }));
}
// Neighbours of one colour are drawn at once
export function paint(g, rows, colorOf) {
  let last = null;
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length;) {
      if (r[x] === '.') { x++; continue; }
      const from = x, color = colorOf(r[x], x, y);
      while (++x < r.length && r[x] !== '.' && colorOf(r[x], x, y) === color);
      if (color !== last) g.fillStyle = last = color;
      g.fillRect(from, y, x - from, 1);
    }
  });
}
// The rectangle that is not empty: [x, y, w, h]
export function bounds(rows) {
  const ys = rows.flatMap((r, y) => r.some(c => c !== '.') ? [y] : []), xs = rows[0].flatMap((_, x) => rows.some(r => r[x] !== '.') ? [x] : []);
  return ys.length ? [xs[0], ys[0], xs.at(-1) - xs[0] + 1, ys.at(-1) - ys[0] + 1] : [0, 0, 1, 1];
}
