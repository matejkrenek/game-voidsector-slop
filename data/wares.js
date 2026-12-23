// Everything that can be in the hold of a ship and in the storage of the base: materials (materials.js) and what the factory makes of them (goods.js). Amounts are data[id] and data.store[id], ids of both tables together are unique
import { rowOf, rowsOf } from 'engine';
import { nameOf } from './names.js';

export const waresOf = () => [...rowsOf('materials'), ...rowsOf('goods')];
export const wareOf = id => rowOf('materials', id) ?? rowOf('goods', id);
export const isGood = id => !!rowOf('goods', id);
export const wareName = id => { const row = wareOf(id); return row ? nameOf(isGood(id) ? 'goods' : 'materials', row) : id; };
export const pictureOf = row => row.ore || row.icon;
// What goes into one piece of a good: [[id, amount]]
export const partsOfGood = row => waresOf().map(w => [w.id, Math.round(row['from_' + w.id] ?? 0)]).filter(([, n]) => n > 0);
