// Numbers of a whole ship: the hull and everything fitted on it added up. They come from the Database, tables Ships and Ship parts
import { assemble, rowOf, rowsOf, spriteOf } from 'engine';
import { flightOf, hullOf } from './build.js';
import { weaponAt } from './weapons.js';

const SUMS = ['mass', 'health', 'cargo', 'fuel', 'bullets', 'rockets', 'boost'], SLOWER = 0.6;   // twice the weight = 2 ** -0.6, about two thirds of the speed
// The row of a part, or null
export function partRow(id) {
  const rows = rowsOf('parts'), kind = spriteOf(id)?.part;
  return rows.find(r => r.part === id) ?? rows.find(r => kind && spriteOf(r.part)?.part === kind) ?? null;
}
// { mass, health, cargo, fuel, bullets, rockets, boost, rated }. Ships of enemies have none of this: null
export function statsOf(hull, parts) {
  const [table, row] = flightOf(hull);
  if (table !== 'ships') return null;
  const all = [row, ...assemble(hullOf(hull), parts).sockets.filter(s => s.part).map(s => partRow(s.part))];
  return { rated: row.rated, ...Object.fromEntries(SUMS.map(k => [k, Math.round(all.reduce((sum, r) => sum + (r?.[k] ?? 0), 0) * 10) / 10])) };
}
// What weight does to acceleration, top speed and maneuvers: 1 at the weight the hull is built for
export const lightness = (stats, mass = stats?.mass) => stats ? Math.max(0.25, Math.min(1.6, (stats.rated / Math.max(0.1, mass)) ** SLOWER)) : 1;
// The numbers of flightOf() as the ship really flies with its weight
export function flightWith(hull, light) { const row = flightOf(hull)[1]; return { ...row, push: row.push * light, turn: row.turn * Math.sqrt(light) }; }
// What the player compares before buying a part: { hp, nitro: top speed, cargo, fuel, bullets, rockets, boost: seconds of the longest dash, cannon: damage per second of all weapons }
export function abilityOf(hull, parts) {
  const s = statsOf(hull, parts), fly = flightWith(hull, lightness(s));
  return {
    hp: s.health, nitro: Math.round(fly.push / Math.max(0.2, fly.drag)), cargo: s.cargo, fuel: s.fuel, bullets: s.bullets, rockets: s.rockets, boost: Math.round((rowOf('moves', 'dash').time + s.boost) * 10) / 10,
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
