// Materials: everything that belongs to one is paired here. Ids are stored in edits and used by the HUD, they must not change
const material = (id, name, color, hard, amount, made) => ({ id, name, color, hard, amount, made, ore: 'ore-' + id, oreSmall: `ore-${id}-small`, hit: 'rock-hit', breaks: 'rock-break', pickup: 'pickup-' + id, hitEffect: 'rock-hit', breakEffect: 'rock-break' });
// Fields for tables with things that are paid with materials. The game reads them with game/price.js
export const prices = () => table.rows.map(m => ({ k: 'cost_' + m.id, label: 'Price: ' + m.name, type: 'range', max: 500, step: 1 }));
const table = {
  id: 'materials', name: 'Materials', one: 'Material',
  fields: [
    { k: 'color', label: 'Colour', type: 'color' },
    { k: 'ore', label: 'Ore', type: 'sprite', folder: 'Ores' }, { k: 'oreSmall', label: 'Small ore', type: 'sprite', folder: 'Ores' },
    { k: 'hard', label: 'Toughness, 2 = mined twice as long', type: 'range', min: 0.1, max: 10, step: 0.1 }, { k: 'amount', label: 'Amount in a stone', type: 'range', min: 0.05, max: 5 },
    { k: 'made', label: 'A factory makes in a minute, 0 = it cannot', type: 'range', max: 120, step: 1 },
    { k: 'hitEffect', label: 'Effect of a hit', type: 'effect' }, { k: 'breakEffect', label: 'Effect of a break', type: 'effect' },
    { k: 'hit', label: 'Hit', type: 'sound' }, { k: 'breaks', label: 'Break', type: 'sound' }, { k: 'pickup', label: 'Pick up', type: 'sound' }
  ],
  rows: [material('iron', 'Iron', '#e8a56c', 1, 1, 12), material('crystal', 'Crystal', '#66ccff', 1.4, 0.8, 8), material('plasma', 'Plasma', '#ff6fb5', 1.9, 0.6, 4), material('dark', 'Dark matter', '#b48cff', 2.6, 0.4, 2)]
};
export default table;
