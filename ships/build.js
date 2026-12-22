// Builds: { id, hull, parts: { path: id of a part } }, plain data that can be stored. A build becomes a ship through createShip
import { assemble, fits, solid, twin } from 'engine';
import { HULLS } from './hulls.js';
import { PARTS } from './parts.js';
import { PAINT } from './shapes.js';

const parts = new Map(PARTS.map(p => [p.id, p]));
export const partOf = id => parts.get(id);
export const hullOf = id => HULLS.find(h => h.id === id);
export const isBuild = b => !!hullOf(b?.hull) && !!b.parts && typeof b.parts === 'object';
export const starter = hull => ({ id: hull.id, hull: hull.id, parts: { ...hull.start } });

// { body for g.solid, sockets, points }
export function createShip(build) {
  const { shapes, sockets, points } = assemble(hullOf(build.hull), build.parts, partOf);
  return { body: solid(shapes, PAINT), sockets, points };
}
const socketsOf = build => assemble(hullOf(build.hull), build.parts, partOf).sockets;
// Drops parts whose socket is gone
const tidy = build => ({ ...build, parts: Object.fromEntries(socketsOf(build).filter(s => s.part).map(s => [s.path, s.part])) });
// Fits a part (null = takes it off), with both = also on the other side
export function fit(build, path, id, both = false) {
  const next = { ...build.parts };
  for (const p of both && twin(path) ? [path, twin(path)] : [path]) if (id) next[p] = id; else delete next[p];
  return tidy({ ...build, parts: next });
}
export const choices = socket => PARTS.filter(p => fits(p, socket));
export function randomBuild(hull) {
  let build = { ...starter(hull), parts: {} };
  const seen = new Set();
  for (let s; (s = socketsOf(build).find(s => !seen.has(s.path)));) {
    seen.add(s.path);
    if (twin(s.path)) seen.add(twin(s.path));
    const list = choices(s);
    if (s.slot.includes('engine') || Math.random() < 0.8) build = fit(build, s.path, list[Math.random() * list.length | 0].id, true);
  }
  return build;
}
