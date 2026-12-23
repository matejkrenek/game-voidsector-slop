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
