// Materials: everything that belongs to one is paired here. Ids are stored in edits and used by the HUD, they must not change
const material = (id, name, color) => ({ id, name, color, ore: 'ore-' + id, oreSmall: `ore-${id}-small`, hit: 'rock-hit', breaks: 'rock-break', pickup: 'pickup-' + id, hitEffect: '', breakEffect: '' });
export default {
  id: 'materials', name: 'Materials', one: 'Material',
  fields: [
    { k: 'color', label: 'Colour', type: 'color' },
    { k: 'ore', label: 'Ore', type: 'sprite', folder: 'Ores' }, { k: 'oreSmall', label: 'Small ore', type: 'sprite', folder: 'Ores' },
    { k: 'hitEffect', label: 'Effect of a hit', type: 'effect' }, { k: 'breakEffect', label: 'Effect of a break', type: 'effect' },
    { k: 'hit', label: 'Hit', type: 'sound' }, { k: 'breaks', label: 'Break', type: 'sound' }, { k: 'pickup', label: 'Pick up', type: 'sound' }
  ],
  rows: [material('iron', 'Iron', '#e8a56c'), material('crystal', 'Crystal', '#66ccff'), material('plasma', 'Plasma', '#ff6fb5'), material('dark', 'Dark matter', '#b48cff')]
};
