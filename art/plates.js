// Large drawings out of layered plates: a boss has too many pixels to be typed as text. The result is rows of letters like any other drawing, see colors.js.
// A step is one of
//   plate(letter, points, { bands: [every, letter, first], seams: [x] })   with a lit edge and a shadow on what lies under it
//   fill(letter, points)   without an edge, 'P' glows
//   line(letter, points)
// Points are [x, y]. With `mirror` x is the distance from the axis, both sides are drawn at once
export const plate = (letter, points, more) => ({ kind: 'plate', letter, points, ...more });
export const fill = (letter, points) => ({ kind: 'fill', letter, points });
export const line = (letter, points) => ({ kind: 'line', letter, points });
// box with cut corners, oval, and an arch with its tip up
export const box = (x0, y0, x1, y1, cut = 0) => cut ? [[x0 ? x0 + cut : 0, y0], [x1 - cut, y0], [x1, y0 + cut], [x1, y1 - cut], [x1 - cut, y1], [x0 ? x0 + cut : 0, y1], ...(x0 ? [[x0, y1 - cut], [x0, y0 + cut]] : [])] : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const oval = (x, y, rx, ry = rx, n = 28) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 2 * Math.PI) * rx, y + Math.sin(i / n * 2 * Math.PI) * ry]);
export const arch = (x, y0, y1, half) => [[x, y0], [x + half * 0.6, y0 + half * 0.9], [x + half, y0 + half * 2], [x + half, y1], [x - half, y1], [x - half, y0 + half * 2], [x - half * 0.6, y0 + half * 0.9]];

// Where the edge of a shape crosses the height y. A place is inside when an odd number of crossings is to the right of it
const crossings = (points, y) => points.flatMap(([ax, ay], i) => { const [bx, by] = points.at(i - 1); return ay > y !== by > y ? [(bx - ax) * (y - ay) / (by - ay) + ax] : []; });
const inside = (cuts, x) => { let on = false; for (const c of cuts) if (x < c) on = !on; return on; };
// w = width of the whole, or with `mirror` the number of pixels on each side of the axis
export function plated(size, h, steps, { mirror = true } = {}) {
  const w = mirror ? size * 2 + 1 : size, grid = Array.from({ length: h }, () => Array(w).fill('.')), at = x => mirror ? Math.abs(x - size) : x;
  const put = (x, y, c) => { if (x >= 0 && x < w && y >= 0 && y < h) grid[y][x] = c; };
  for (const { kind, letter, points, bands, seams = [] } of steps) {
    if (kind === 'line') {
      points.slice(1).forEach(([bx, by], i) => {
        const [ax, ay] = points[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let s = 0; s <= n; s++) { const x = Math.round(ax + (bx - ax) * s / n), y = Math.round(ay + (by - ay) * s / n); for (const px of mirror ? [size + x, size - x] : [x]) if (grid[y]?.[px] !== undefined && grid[y][px] !== '.') put(px, y, letter); }
      });
      continue;
    }
    const on = grid.map((r, y) => { const cuts = crossings(points, y + 0.01); return cuts.length ? r.map((_, x) => inside(cuts, at(x) + 0.01)) : []; }), has = (x, y) => !!on[y]?.[x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!has(x, y)) { if (kind === 'plate' && has(x, y - 1) && grid[y][x] !== '.') grid[y][x] = 'K'; continue; }
      if (kind === 'fill') { grid[y][x] = letter; continue; }
      const low = !has(x, y + 1);
      grid[y][x] = !has(x, y - 1) || !has(x - 1, y) || !has(x + 1, y) ? 'E' : low ? 'F' : seams.includes(at(x)) ? 'K' : bands && y >= (bands[2] ?? 0) && (y - (bands[2] ?? 0)) % bands[0] === 0 ? bands[1] : letter;
    }
  }
  return grid.map(r => r.join(''));
}
