// Builds: { id, hull, parts: { path: id of a sprite } }, plain data that can be stored. What sockets and parts are is in engine/2d/modular.js
import { assemble, fits, partsOf, spriteOf, twin } from 'engine';
import HULLS from '../art/hulls.js';

export const hulls = () => partsOf('hull');
export const hullOf = id => { const s = spriteOf(id); return s?.part === 'hull' ? s : null; };
export const isBuild = b => typeof b?.hull === 'string' && !!b.parts && typeof b.parts === 'object';
// An edited hull does not carry its start, the default one does
export const startOf = hull => hull.start ?? HULLS.find(h => h.id === hull.id)?.start ?? {};
export const starter = hull => ({ id: hull.id, hull: hull.id, parts: { ...startOf(hull) } });
const socketsOf = build => assemble(hullOf(build.hull), build.parts).sockets;
// Drops parts whose socket is gone
const tidy = build => ({ ...build, parts: Object.fromEntries(socketsOf(build).filter(s => s.part).map(s => [s.path, s.part])) });
// Fits a part (null = takes it off), with both = also on the other side
export function fit(build, path, id, both = false) {
  const next = { ...build.parts };
  for (const p of both && twin(path) ? [path, twin(path)] : [path]) if (id) next[p] = id; else delete next[p];
  return tidy({ ...build, parts: next });
}
export const choices = socket => socket.kinds.flatMap(partsOf).filter(p => fits(p, socket));
export function randomBuild(hull) {
  let build = { ...starter(hull), parts: {} };
  const seen = new Set();
  for (let s; (s = socketsOf(build).find(s => !seen.has(s.path)));) {
    seen.add(s.path);
    if (twin(s.path)) seen.add(twin(s.path));
    const list = choices(s);
    if (list.length && (s.kinds.includes('engine') || Math.random() < 0.8)) build = fit(build, s.path, list[Math.random() * list.length | 0].id, true);
  }
  return build;
}
