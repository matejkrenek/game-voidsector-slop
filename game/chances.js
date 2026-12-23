// How often asteroids and planets are met in ordinary space: by their own number (`common`) and by their materials. In zones around the start it is as often as the rarest of its materials there (the table Zones, `ores`), and what has one that is not there is not met at all.
// Around other suns, and for planets in the part of a saved game that was known before there were zones (`then`), it counts how rare they are (the table Rarities) and how far they begin (`from`).
// Biomes have mixes of their own
import { onTable, rowOf, rowsOf } from 'engine';
import { share, zoneAt } from './zones.js';

const odds = r => rowOf('rarities', r.rarity)?.odds ?? 1;
const materials = row => Object.entries(row.materials ?? {}).filter(([, n]) => n > 0).map(([id]) => rowOf('materials', id)).filter(Boolean);
const count = {
  asteroids: row => { const all = materials(row); return { row, from: Math.max(0, ...all.map(m => m.from ?? 0)), weight: row.common * Math.min(1, ...all.map(odds)) }; },
  planets: row => ({ row, from: row.from ?? 0, weight: row.common * odds(row) })
};
const known = new Map();
onTable(() => known.clear());

// [[row, weight]] of what can be met this far from the start, for random().weighted
export function chances(table, far, then = false) {
  const zone = then ? null : zoneAt(far), key = zone ? table + '/' + zone.id : table;
  if (!known.has(key)) known.set(key, rowsOf(table).map(row => zone ? { row, from: 0, weight: (row.common ?? 0) * share(zone, row.materials) } : count[table](row)).filter(c => c.weight > 0));
  return known.get(key).filter(c => c.from <= far).map(c => [c.row, c.weight]);
}
