// Prices in materials: rows of the Database with fields cost_<id of a material> (prices() in data/materials.js). They are paid from the hold of the ship and then from the storage of the base, data.store
import { rowsOf } from 'engine';

// [{ id, have, need }], n = how many times
export const costOf = (row, data, n = 1) => rowsOf('materials').map(m => ({ id: m.id, have: Math.floor((data[m.id] ?? 0) + (data.store?.[m.id] ?? 0)), need: Math.round(row?.['cost_' + m.id] ?? 0) * n })).filter(c => c.need > 0);
export const canPay = cost => cost.every(c => c.have >= c.need);
export function pay(cost, data) {
  for (const { id, need } of cost) { const n = Math.min(need, data[id] ?? 0); data[id] = (data[id] ?? 0) - n; if (need > n) data.store[id] -= need - n; }
}
