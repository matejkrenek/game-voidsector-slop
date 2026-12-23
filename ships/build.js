// Builds: { id, hull, parts: { path: id of a sprite } }, plain data that can be stored. What sockets and parts are is in engine/2d/modular.js
import { assemble, fits, openStore, partsOf, rowsOf, spriteOf, twin } from 'engine';
import SPRITES from '../art/sprites.js';
import { baseOf, inSize, rankOf, sized, sizedRow, sizeOf } from './sizes.js';

export const HULLS = ['hull', 'enemy-hull'];   // kinds of parts a ship is built on
export const hulls = () => HULLS.flatMap(partsOf);
// Also in another size: 'arrow@large' (sizes.js)
export const hullOf = id => { const s = spriteOf(baseOf(id)); return HULLS.includes(s?.part) ? sized(s, sizeOf(id)) : null; };
// [[folder, hulls]], ships of the player, enemies and bosses apart
export const hullGroups = () => { const by = new Map(); for (const h of hulls()) { const f = h.folder ?? 'Hulls'; by.set(f, [...(by.get(f) ?? []), h]); } return [...by]; };
// How a hull flies: [table, row of the Database]. A hull without a row flies like the first ship
export function flightOf(id) {
  for (const table of ['ships', 'enemies']) { const row = rowsOf(table).find(r => r.hull === baseOf(id)); if (row) return [table, sizedRow(row, id)]; }
  return ['ships', sizedRow(rowsOf('ships')[0], id)];
}
export const isBuild = b => typeof b?.hull === 'string' && !!b.parts && typeof b.parts === 'object';
// An edited hull does not carry its start, the default one does
export const startOf = hull => hull.start ?? SPRITES.find(h => h.id === baseOf(hull.id))?.start ?? {};
export const starter = hull => ({ id: hull.id, hull: hull.id, parts: { ...startOf(hull) } });
// The builds saved in the Ships view, a hull without one has its start
let store = null, saved = new Map();
export function openBuilds() {
  store ??= openStore(all => { saved = new Map(all.map(b => [b.id, b])); }, () => {}, 'ships', isBuild);
  return { ready: store.ready, get: hull => saved.get(hull.id) ?? starter(hull) };
}
const socketsOf = build => assemble(hullOf(build.hull), build.parts).sockets;
// Drops parts whose socket is gone. Those on mounts that only a larger hull has stay with the ship until it is that large again
const tidy = build => {
  const own = socketsOf(build), paths = new Set(own.map(s => s.path)), larger = rankOf(sizeOf(build.hull)) < 2 && Object.keys(build.parts).some(p => !paths.has(p)) ? socketsOf({ ...build, hull: inSize(build.hull, 'large') }).filter(s => !paths.has(s.path)) : [];
  return { ...build, parts: Object.fromEntries([...own, ...larger].filter(s => s.part).map(s => [s.path, s.part])) };
};
// Fits a part (null = takes it off), with both = also on the other side
export function fit(build, path, id, both = false) {
  const next = { ...build.parts };
  for (const p of both && twin(path) ? [path, twin(path)] : [path]) if (id) next[p] = id; else delete next[p];
  return tidy({ ...build, parts: next });
}
export const choices = socket => socket.kinds.flatMap(partsOf).filter(p => fits(p, socket));
// rnd = where chance comes from, random(seed) gives the same ship every time
export function randomBuild(hull, rnd = Math.random) {
  let build = { ...starter(hull), parts: {} };
  const seen = new Set();
  for (let s; (s = socketsOf(build).find(s => !seen.has(s.path)));) {
    seen.add(s.path);
    if (twin(s.path)) seen.add(twin(s.path));
    const list = choices(s);
    if (list.length && (s.kinds.some(k => k.endsWith('engine')) || rnd() < 0.8)) build = fit(build, s.path, list[rnd() * list.length | 0].id, true);
  }
  return build;
}
