import { RARE } from './rarities.js';

// Materials: everything that belongs to one is paired here. Ids are stored in edits and used by the HUD, they must not change
const material = (id, name, worth, color, hard, amount, rarity, from = 0, beam = 1) => ({ id, name, worth, color, hard, amount, rarity, from, beam, ore: 'ore-' + id, oreSmall: `ore-${id}-small`, hit: 'rock-hit', breaks: 'rock-break', pickup: 'pickup-' + id, hitEffect: 'rock-hit', breakEffect: 'rock-break' });
export default {
  id: 'materials', name: 'Materials', one: 'Material',
  fields: [
    { k: 'color', label: 'Colour', type: 'color' }, ...RARE,
    { k: 'ore', label: 'Ore', type: 'sprite', folder: 'Ores' }, { k: 'oreSmall', label: 'Small ore', type: 'sprite', folder: 'Ores' },
    { k: 'hard', label: 'Toughness, 2 = mined twice as long', type: 'range', min: 0.1, max: 10, step: 0.1 }, { k: 'beam', label: 'Needs a mining beam of level', type: 'range', min: 1, max: 3, step: 1 }, { k: 'amount', label: 'Amount in a stone', type: 'range', min: 0.05, max: 5 },
    { k: 'worth', label: 'Worth to merchants, iron = 1', type: 'range', min: 0.5, max: 20, step: 0.5 },
    { k: 'hitEffect', label: 'Effect of a hit', type: 'effect' }, { k: 'breakEffect', label: 'Effect of a break', type: 'effect' },
    { k: 'hit', label: 'Hit', type: 'sound' }, { k: 'breaks', label: 'Break', type: 'sound' }, { k: 'pickup', label: 'Pick up', type: 'sound' }
  ],
  rows: [
    material('iron', 'Iron', 1, '#e8a56c', 1, 1, 'common'), material('crystal', 'Crystal', 1.5, '#66ccff', 1.4, 0.8, 'uncommon'), material('titanium', 'Titanium', 2, '#c9d6de', 1.7, 0.8, 'uncommon', 2500, 2),
    material('plasma', 'Plasma', 3, '#ff6fb5', 1.9, 0.6, 'rare', 0, 2), material('uranium', 'Uranium', 3, '#9dff3c', 2.1, 0.6, 'rare', 5000, 2), material('gold', 'Gold', 3.5, '#ffd23f', 1.6, 0.5, 'rare', 7000, 2),
    material('dark', 'Dark matter', 5, '#b48cff', 2.6, 0.4, 'epic', 0, 3), material('amber', 'Blood amber', 6, '#ff4a4a', 3, 0.4, 'epic', 11000, 3), material('heart', 'Heart of a star', 10, '#6fffe0', 4, 0.25, 'legendary', 16000, 3)
  ]
};
