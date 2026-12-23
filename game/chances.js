// How often asteroids and planets are met in ordinary space: by their own number (`common`), by their rarity (the table Rarities) and by the distance from the start. An asteroid takes both from its materials: it is as rare as the rarest of them and begins where the last of them does.
// Biomes have mixes of their own, rarity does not count there
import { onTable, rowOf, rowsOf } from 'engine';

const odds = r => rowOf('rarities', r.rarity)?.odds ?? 1;
const materials = row => Object.entries(row.materials ?? {}).filter(([, n]) => n > 0).map(([id]) => rowOf('materials', id)).filter(Boolean);
const count = {
  asteroids: row => { const all = materials(row); return { row, from: Math.max(0, ...all.map(m => m.from ?? 0)), weight: row.common * Math.min(1, ...all.map(odds)) }; },
  planets: row => ({ row, from: row.from ?? 0, weight: row.common * odds(row) })
};
const known = new Map();
onTable(() => known.clear());

// [[row, weight]] of what can be met this far from the start, for random().weighted
export function chances(table, far) {
  if (!known.has(table)) known.set(table, rowsOf(table).map(count[table]).filter(c => c.weight > 0));
  return known.get(table).filter(c => c.from <= far).map(c => [c.row, c.weight]);
}
