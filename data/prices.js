// Fields for tables with things that are paid: with ore (materials.js) or with goods from the factory (goods.js). The game reads them with game/price.js
import goods from './goods.js';
import materials from './materials.js';

const all = [...materials.rows, ...goods.rows];
export const prices = () => all.map(m => ({ k: 'cost_' + m.id, label: 'Price: ' + m.name, type: 'range', max: 500, step: 1 }));
// The price of level 2 of a room, instead of a part of its own price
export const rises = when => goods.rows.map(m => ({ k: 'rise_' + m.id, label: 'Level 2 costs: ' + m.name, type: 'range', max: 500, step: 1, when }));
// The price of one more room when the base has one already
export const agains = when => goods.rows.map(m => ({ k: 'again_' + m.id, label: 'Another one costs: ' + m.name, type: 'range', max: 500, step: 1, when }));
// price({ plate: 10 }) = the columns of a price in a row
export const price = (cost, k = 'cost_') => Object.fromEntries(Object.entries(cost).map(([id, n]) => [k + id, n]));
