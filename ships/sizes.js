// Sizes of ships (table Ship sizes): the same hull larger, drawn in pixels as small as before (enlarge in the engine). Its wings and engines grow with it, weapons and equipment do not, it only gets more mounts for them, so that it is seen how large it is.
// A hull of another size has an id of its own, 'arrow@large'. It is not a sprite in any list, hullOf() in build.js makes it. The small one is the plain hull, so older builds and games go on as they were
import { enlarge, rowOf, rowsOf } from 'engine';

const GROWS = ['wing', 'engine'], ORDER = ['small', 'middle', 'large'];
const DECK = 8, ARM = 7;   // the least distance of added mounts from others, in pixels: equipment on the axis, weapons on the sides
const PLATE = 11, SEAM = 0.7;   // how long plates of the hull are, how dark is the line between them
export const sizeRows = () => ORDER.map(id => rowOf('sizes', id)).filter(Boolean);
export const baseOf = id => String(id).split('@')[0];
export const sizeOf = id => String(id).split('@')[1] ?? 'small';
export const sizeRow = id => rowOf('sizes', sizeOf(id)) ?? rowsOf('sizes')[0];
export const inSize = (id, size) => baseOf(id) + (size === 'small' ? '' : '@' + size);
export const rankOf = size => Math.max(0, ORDER.indexOf(size));

// Plates and rows of small windows, so that the surface is not empty
const detailFor = glow => (x, y, depth, w, h, c) => {
  const u = Math.abs(x - (w - 1) / 2), bright = Math.max(...c) > 110;
  if (bright || depth < 3) return null;
  if (depth === 3 && y % 3 === 0 && y > h * 0.34 && y < h * 0.72 && Math.floor(y / PLATE) % 2) return glow;
  return y % PLATE === 5 && u > 2 || depth === 6 && y % PLATE > 5 ? c.map(v => Math.round(v * SEAM)) : null;
};
const rgb = c => /^#[0-9a-f]{6}/i.test(c ?? '') ? [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.75)) : [47, 165, 90];

// More mounts for a larger hull: on its axis for equipment, on its sides for weapons, each where the others are the furthest. The scanner has a place of its own, so it does not count
function added(s, rank) {
  const mid = (s.w - 1) >> 1, all = s.sockets.filter(o => !o.kinds.includes('scanner')), more = [];
  const put = (id, name, kinds, both, spots, least) => {
    const near = ([x, y]) => Math.min(...all.filter(o => (o.at[0] !== mid) === both).map(o => Math.hypot(o.at[0] - x, o.at[1] - y)), 99), best = spots.map(at => [at, near(at)]).sort((a, b) => b[1] - a[1])[0];
    if (!best || best[1] < least) return;
    const socket = { id, name, kinds, at: best[0], both, under: both };
    all.push(socket); more.push(socket);
  };
  const rows = Array.from({ length: s.h }, (_, y) => y), axis = rows.filter(y => y > s.h * 0.3 && y < s.h * 0.88 && s.depth(mid, y) > 4).map(y => [mid, y]);
  const sides = rows.filter(y => y > s.h * 0.25 && y < s.h * 0.8).flatMap(y => { let x = s.w - 1; while (x > mid && !s.depth(x, y)) x--; return x - mid > 3 ? [[x - 1, y]] : []; });
  for (let i = 1; i <= rank; i++) { put('deck' + i, 'Added deck', ['extra'], false, axis, DECK); put('arm' + i, 'Added mount', ['gun', 'rocket'], true, sides, ARM); }
  return more;
}
const kept = new WeakMap();
// The hull of a size, the same object until its drawing or the table changes
export function sized(hull, size) {
  const row = rowOf('sizes', size);
  if (!row || size === 'small') return hull;
  if (!kept.has(hull)) kept.set(hull, new Map());
  const mine = kept.get(hull), key = size + row.scale;
  if (!mine.has(key)) {
    const s = enlarge(hull, row.scale, { detail: detailFor(rgb(hull.main)), key: 'hull' });
    mine.set(key, { ...s, id: inSize(hull.id, size), as: part => GROWS.includes(part.part) ? enlarge(part, row.scale) : part, sockets: [...(s.sockets ?? []), ...(s.depth ? added({ ...s, sockets: s.sockets ?? [] }, rankOf(size)) : [])] });
  }
  return mine.get(key);
}
// The row of a hull as it flies and what it holds in a size
export function sizedRow(row, id) {
  const k = sizeRow(id);
  if (!k || sizeOf(id) === 'small') return row;
  const by = (v, n) => Math.round(v * n * 100) / 100, whole = (v, n) => Math.round(v * n);
  return { ...row, push: by(row.push, k.push), turn: by(row.turn, k.turn), drag: by(row.drag, k.drag), brake: by(row.brake, k.drag), burn: by(row.burn ?? 1, k.burn), rated: by(row.rated, k.weight), mass: by(row.mass, k.weight), health: whole(row.health, k.health), cargo: whole(row.cargo, k.cargo), fuel: whole(row.fuel, k.fuel), bullets: whole(row.bullets, k.bullets) };
}
