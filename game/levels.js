// Levels of rooms in the player's base. A room begins at level 1, a higher one makes what it does stronger: a storage holds more, a sensor sees farther, a turret hurts more, a hangar and an armoury fill more for the same price, a research centre studies and a factory works faster.
// A block of the plan remembers its `level` (base.js), how much a level adds and costs is in the table Building blocks: columns `levels`, `grows`, `dearer` and `rise_` of goods
import { rowsOf } from 'engine';

const PRICES = row => Object.keys(row).filter(k => k.startsWith('cost_'));

// Levels of the jump drive are its stages, after level 1, the room alone. The table Jump drive has their prices
export const highest = row => row?.role === 'drive' ? 1 + rowsOf('drive').length : Math.max(1, row?.levels ?? 1);
// The row with its numbers at a level. It keeps its own prices and remembers the row it was made from, so it can be asked again
export function atLevel(row, level = 1) {
  if (!row) return row;
  const plain = row.plain ?? row, power = 1 + (plain.grows ?? 0) / 100 * (level - 1);
  return { ...plain, plain, level, power, storage: Math.round((plain.storage ?? 0) * power), ...(plain.role === 'sensor' && { reach: Math.round(plain.reach * power) }) };
}
// The row with the price of getting to a level from the one before it
export function raised(row, level) {
  const plain = row.plain ?? row;
  if (plain.role === 'drive') { const stage = rowsOf('drive')[level - 2] ?? {}; return { ...plain, ...Object.fromEntries([...PRICES(plain), ...PRICES(stage)].map(k => [k, stage[k] ?? 0])) }; }
  // A price of its own in goods of the factory, for rooms that are themselves paid with ore
  const own = Object.keys(plain).filter(k => k.startsWith('rise_') && plain[k] > 0);
  if (own.length) return { ...plain, ...Object.fromEntries([...PRICES(plain).map(k => [k, 0]), ...own.map(k => [k.replace('rise_', 'cost_'), Math.ceil(plain[k] * (level - 1))])]) };
  return { ...plain, ...Object.fromEntries(PRICES(plain).map(k => [k, Math.ceil(plain[k] * (plain.dearer ?? 100) / 100 * (level - 1))])) };
}
// The row with the price of one more room when the base has one already, columns `again_`
export function again(row) {
  const plain = row.plain ?? row, own = Object.keys(plain).filter(k => k.startsWith('again_') && plain[k] > 0);
  if (!own.length) return row;
  const next = { ...plain, ...Object.fromEntries([...PRICES(plain).map(k => [k, 0]), ...own.map(k => [k.replace('again_', 'cost_'), plain[k]])]) };
  return row.plain ? { ...atLevel(next, row.level) } : next;
}
// The row with everything paid for it, building and all its levels
export function paidFor(row) {
  const all = { ...(row.plain ?? row) };
  for (let level = 2; level <= (row.level ?? 1); level++) { const more = raised(row, level); for (const k of PRICES(more)) all[k] = (all[k] ?? 0) + more[k]; }
  return all;
}
