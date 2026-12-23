// Numbers of a whole ship: the hull and everything fitted on it added up. They come from the Database, tables Ships and Ship parts
import { assemble, rowOf, rowsOf, spriteOf } from 'engine';
import { flightOf, hullOf, startOf } from './build.js';
import { gains, levelOf, lineOf, partAt, partOf } from './levels.js';
import { weaponAt } from './weapons.js';

const SUMS = ['mass', 'health', 'cargo', 'fuel', 'bullets', 'rockets', 'boost'], SLOWER = 0.6, WEAK = 25, EMPTY = 70;   // twice the weight = 2 ** -0.6, about two thirds of the speed
// WEAK = the pull of a ship without engines (%), EMPTY = what an empty mount for an engine counts as when the ship has others
// The row of a part with the numbers of its level, or null
export function partRow(id) {
  const rows = rowsOf('parts'), kind = spriteOf(id)?.part;
  return partAt(rows.find(r => r.part === partOf(id)) ?? rows.find(r => kind && spriteOf(r.part)?.part === kind) ?? null, lineOf(id), levelOf(id));
}
// { mass, health, cargo, fuel, bullets, rockets, boost, rated, thrust: pull of its engines, 1 = as the engines the hull starts with, turn: 1 = turns as the hull }. Both are the average of all mounts for engines and wings. Ships of enemies have none of this: null
// level(id) = levels of abilities and tools of the player, the magazines count here
export function statsOf(hull, parts, level = () => 1) {
  const [table, row] = flightOf(hull);
  if (table !== 'ships') return null;
  const mounts = assemble(hullOf(hull), parts).sockets.map(s => ({ kinds: s.kinds, row: s.part && partRow(s.part) })), all = [row, ...mounts.map(m => m.row)], ammo = gains('magazine', level('magazine'))('more');
  const wings = mounts.filter(m => m.kinds.includes('wing')), engines = mounts.filter(m => m.kinds.includes('engine')), start = startOf(hullOf(hull)), begins = assemble(hullOf(hull), start).sockets.filter(s => s.kinds.includes('engine')).map(s => s.part && partRow(s.part));
  const pull = rows => rows.some(Boolean) ? rows.reduce((sum, r) => sum + (r ? r.thrust ?? 100 : EMPTY), 0) / rows.length : WEAK;
  const sums = Object.fromEntries(SUMS.map(k => [k, Math.round(all.reduce((sum, r) => sum + (r?.[k] ?? 0), 0) * 10) / 10]));
  return { rated: row.rated, thrust: engines.length ? pull(engines.map(m => m.row)) / Math.max(EMPTY, pull(begins)) : 1, turn: 1 + wings.reduce((sum, m) => sum + (m.row?.turn ?? 0), 0) / Math.max(1, wings.length) / 100, ...sums, bullets: Math.round(sums.bullets * ammo), rockets: Math.round(sums.rockets * ammo) };
}
// What weight does to acceleration, top speed and maneuvers: 1 at the weight the hull is built for
export const lightness = (stats, mass = stats?.mass) => stats ? Math.max(0.25, Math.min(1.6, (stats.rated / Math.max(0.1, mass)) ** SLOWER)) : 1;
// The numbers of flightOf() as the ship really flies with its weight, engines and wings
export function flightWith(hull, stats, light = lightness(stats)) { const row = flightOf(hull)[1]; return { ...row, push: row.push * light * (stats?.thrust ?? 1), turn: row.turn * Math.sqrt(light) * (stats?.turn ?? 1) }; }
// What the player compares before buying a part: { hp, nitro: top speed, turn: how quickly it turns, cargo, fuel, bullets, rockets, boost: seconds of the longest dash, cannon: damage per second of all weapons }
export function abilityOf(hull, parts, level) {
  const s = statsOf(hull, parts, level), fly = flightWith(hull, s);
  return {
    hp: s.health, nitro: Math.round(fly.push / Math.max(0.2, fly.drag)), turn: Math.round(fly.turn * 10), cargo: s.cargo, fuel: s.fuel, bullets: s.bullets, rockets: s.rockets, boost: Math.round((rowOf('moves', 'dash').time + s.boost) * 10) / 10,
    cannon: Math.round(assemble(hullOf(hull), parts).marks.filter(m => m.name === 'muzzle').reduce((sum, m) => { const w = weaponAt(m); return sum + w.damage / w.every; }, 0))
  };
}
// Mounts of a ship with their place from its middle, nose to the right like its marks (wholeSprite in the engine): sockets with { at: the joint, box: what can be pointed at: the part, or a small square around an empty one }
export function mountsOf(hull, parts) {
  const root = hullOf(hull), { sockets, pieces } = assemble(root, parts), mx = (root.w - 1) >> 1, my = (root.h - 1) >> 1, turned = (x, y) => ({ x: my - y, y: x - mx });
  return sockets.map(s => {
    const p = s.part && pieces.find(p => p.path === s.path), at = turned(s.x, s.y);
    return { ...s, at, box: p ? { ...turned(p.x + (p.part.w - 1) / 2, p.y + (p.part.h - 1) / 2), w: p.part.h, h: p.part.w } : { ...at, w: 7, h: 7 } };
  });
}
