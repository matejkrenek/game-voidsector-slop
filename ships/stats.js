// Numbers of a whole ship: the hull and everything fitted on it added up. They come from the Database, tables Ships and Ship parts
import { assemble, rowsOf, spriteOf } from 'engine';
import { flightOf, hullOf } from './build.js';

const SUMS = ['mass', 'health', 'cargo', 'fuel', 'bullets', 'rockets'], SLOWER = 0.6;   // twice the weight = 2 ** -0.6, about two thirds of the speed
// The row of a part, or null
export function partRow(id) {
  const rows = rowsOf('parts'), kind = spriteOf(id)?.part;
  return rows.find(r => r.part === id) ?? rows.find(r => kind && spriteOf(r.part)?.part === kind) ?? null;
}
// { mass, health, cargo, fuel, bullets, rockets, rated }. Ships of enemies have none of this: null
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
