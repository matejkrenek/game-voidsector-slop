// Shared by asteroids and planets: pictures as rows of letters, one letter = one pixel, '.' = nothing
export const LIGHT = [-0.55, -0.83];   // where the light comes from
export const cells = (w, h, at) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => at(x, y)));
export const inside = (rows, x, y) => (rows[y]?.[x] ?? '.') !== '.';
export const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// Edge like on the ships: only a little lighter than the body, darker away from the light
export const edged = (rows, lit = 'E', shade = 'F') => rows.map((r, y) => r.map((c, x) => {
  const open = (dx, dy) => inside(rows, x + dx, y + dy) ? 0 : 1, l = open(-1, 0), t = open(0, -1), rt = open(1, 0), b = open(0, 1);
  return c === '.' || !(l + t + rt + b) ? c : (l - rt) * -LIGHT[0] + (t - b) * -LIGHT[1] < 0 ? shade : lit;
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
export function paint(g, rows, colorOf) { rows.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') { g.fillStyle = colorOf(c, x, y); g.fillRect(x, y, 1, 1); } })); }
// The rectangle that is not empty: [x, y, w, h]
export function bounds(rows) {
  const ys = rows.flatMap((r, y) => r.some(c => c !== '.') ? [y] : []), xs = rows[0].flatMap((_, x) => rows.some(r => r[x] !== '.') ? [x] : []);
  return ys.length ? [xs[0], ys[0], xs.at(-1) - xs[0] + 1, ys.at(-1) - ys[0] + 1] : [0, 0, 1, 1];
}
