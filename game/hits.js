// What everybody who can be shot at shares: where a shot hits, and the health below the ship.
// A shot hits what is drawn, not a circle around it
import { spriteOf } from 'engine';

const masks = new WeakMap();
// Which points of the ship, nose to the right, are not empty
function maskOf(s) {
  const old = masks.get(s);
  if (old) return old;
  const c = document.createElement('canvas');
  c.width = s.w; c.height = s.h;
  const g = c.getContext('2d', { willReadFrequently: true });
  s.draw(g);
  const { data } = g.getImageData(0, 0, s.w, s.h);
  const mask = { w: s.w, h: s.h, reach: Math.hypot(s.w, s.h) / 2, full: (x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h && data[(y * s.w + x) * 4 + 3] > 0 };
  masks.set(s, mask);
  return mask;
}
// Where the path of a shot in this step meets the ship: [x, y] or null
export function meets(t, s) {
  const m = maskOf(spriteOf(t.sprite)), dx = s.x - s.px, dy = s.y - s.py, far = Math.hypot(dx, dy), k = far ? Math.max(0, Math.min(1, ((t.x - s.px) * dx + (t.y - s.py) * dy) / (far * far))) : 0;
  if (Math.hypot(s.px + dx * k - t.x, s.py + dy * k - t.y) > m.reach + s.r) return null;
  const c = Math.cos(t.rot), n = Math.sin(t.rot), steps = Math.max(1, Math.ceil(far + s.r)), ux = Math.cos(s.rot), uy = Math.sin(s.rot);
  for (let i = 0; i <= steps; i++) {   // from where the shot was to its tip now
    const x = s.px + (dx + ux * s.r) * i / steps, y = s.py + (dy + uy * s.r) * i / steps, u = x - t.x, v = y - t.y;
    if (m.full(Math.floor(u * c + v * n + m.w / 2), Math.floor(v * c - u * n + m.h / 2))) return [x, y];
  }
  return null;
}
// Where a round thing touches the ship: [x, y, nx, ny: the way out of it] or null. It is looked for in the middle and on two circles
export function touches(t, x, y, r) {
  const m = maskOf(spriteOf(t.sprite));
  if (Math.hypot(x - t.x, y - t.y) > m.reach + r) return null;
  const c = Math.cos(t.rot), n = Math.sin(t.rot);
  let sx = 0, sy = 0, count = 0;
  for (let i = 0; i < 33; i++) {
    const a = i * Math.PI / 8, d = i < 16 ? r : i < 32 ? r / 2 : 0, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, u = px - t.x, v = py - t.y;
    if (m.full(Math.floor(u * c + v * n + m.w / 2), Math.floor(v * c - u * n + m.h / 2))) { sx += px; sy += py; count++; }
  }
  if (!count) return null;
  sx /= count; sy /= count;
  let nx = x - sx, ny = y - sy, l = Math.hypot(nx, ny);
  if (l < 0.5) { nx = x - t.x; ny = y - t.y; l = Math.hypot(nx, ny); }   // deep inside
  return l ? [sx, sy, nx / l, ny / l] : [sx, sy, 0, -1];
}
// t: { x, y, r, health, most, shield, cover }, most and cover = when full. A ship without a shield has no cover. ink = colour of the number, without it there is only the bar
export function drawHealth(g, t, color, { ink, shield } = {}) {
  const w = Math.max(24, Math.min(60, t.r * 1.6)), x = t.x - w / 2, y = t.y + t.r + 7;
  if (!g.camera.sees(t.x, y, w)) return;
  if (t.cover) { g.rect(x, y - 3, w, 2, shield, { alpha: 0.2 }); g.rect(x, y - 3, w * t.shield / t.cover, 2, shield); }
  g.rect(x, y, w, 2, color, { alpha: 0.25 }); g.rect(x, y, w * t.health / t.most, 2, color);
  if (ink) g.text(Math.ceil(t.health + (t.shield ?? 0)), t.x, y + 10, { font: 'small', color: ink, edge: 'none', alpha: 0.9 });
}
