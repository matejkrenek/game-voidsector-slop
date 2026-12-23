// Walls of buildings that the ship bumps into (base.js, sites.js): boxes [left, top, right, bottom] from the middle of the building
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// at = { x, y } of the building, r = size of the ship, hit(speed, x, y, nx, ny) = what the blow does to it
export function bump(ship, at, walls, r, hit) {
  for (const [l, t, right, b] of walls) {
    const x = ship.x - at.x, y = ship.y - at.y, cx = clamp(x, l, right), cy = clamp(y, t, b);
    let nx = x - cx, ny = y - cy, d = Math.hypot(nx, ny), deep = r - d;
    if (deep <= 0) continue;
    if (!d) { const [least, u, v] = [[x - l, -1, 0], [right - x, 1, 0], [y - t, 0, -1], [b - y, 0, 1]].sort((p, q) => p[0] - q[0])[0]; nx = u; ny = v; deep = r + least; } else { nx /= d; ny /= d; }
    ship.x += nx * deep; ship.y += ny * deep;
    const into = ship.vx * nx + ship.vy * ny;
    if (into >= 0) continue;
    for (const [a, b] of [['vx', 'vy'], ['bx', 'by']]) { const v = Math.min(0, ship[a] * nx + ship[b] * ny) * 1.3; ship[a] -= nx * v; ship[b] -= ny * v; }
    hit(-into, ship.x - nx * r, ship.y - ny * r, nx, ny);
  }
}
// Where on the way dx, dy (0 to 1) something of size r meets one of the walls, Infinity = nowhere. x, y = from the middle of the building
export function wayTo(x, y, dx, dy, walls, r) {
  let best = Infinity;
  for (const [l, t, right, b] of walls) {
    let from = 0, to = 1;
    for (const [p, d, a, z] of [[x, dx, l - r, right + r], [y, dy, t - r, b + r]]) {
      if (!d) { if (p <= a || p >= z) to = -1; continue; }
      const u = (a - p) / d, v = (z - p) / d;
      from = Math.max(from, Math.min(u, v)); to = Math.min(to, Math.max(u, v));
    }
    if (from <= to) best = Math.min(best, from);
  }
  return best;
}
