// What the factory of the base makes (game/factory.js). Ore is processed into materials of the first layer, those are put together into assemblies of the second one, which may need other assemblies too. Parts, rooms and upgrades are then paid with all of them.
// `from_<id>` is how much of a material (materials.js) or of another row here goes into one piece. A row may only be made from rows that stand above it. Ids are stored in saved games and used by the HUD, they must not change
import materials from './materials.js';

const good = (id, name, layer, time, color, from) => ({ id, name, layer, time, color, icon: 'good-' + id, pickup: 'part-install', ...Object.fromEntries(Object.entries(from).map(([k, n]) => ['from_' + k, n])) });
const table = {
  id: 'goods', name: 'Factory goods', one: 'Good', note: 'What the factory makes. One piece takes the ore and goods below, and the time at level 1 of the factory.',
  fields: [
    { k: 'layer', label: 'Layer', type: 'select', options: [[1, 'Processed ore'], [2, 'Assembly']] }, { k: 'time', label: 'One piece takes (s)', type: 'range', min: 1, max: 600, step: 1 },
    { k: 'color', label: 'Colour', type: 'color' }, { k: 'icon', label: 'Picture', type: 'sprite', folder: 'Goods' }, { k: 'pickup', label: 'Sound when it is moved', type: 'sound' }
  ],
  rows: [
    good('plate', 'Plate', 1, 4, '#e8a56c', { iron: 4 }), good('lens', 'Lens', 1, 5, '#66ccff', { crystal: 4 }), good('alloy', 'Titanium alloy', 1, 6, '#c9d6de', { titanium: 3, iron: 2 }),
    good('cell', 'Plasma cell', 1, 6, '#ff6fb5', { plasma: 3 }), good('rod', 'Fuel rod', 1, 8, '#9dff3c', { uranium: 3 }), good('wire', 'Gold wire', 1, 8, '#ffd23f', { gold: 3 }),
    good('fibre', 'Dark fibre', 1, 12, '#b48cff', { dark: 2 }), good('resin', 'Amber resin', 1, 12, '#ff4a4a', { amber: 2 }), good('spark', 'Star spark', 1, 20, '#6fffe0', { heart: 1 }),
    good('circuit', 'Circuit', 2, 8, '#5fe88a', { plate: 1, lens: 1 }), good('frame', 'Frame', 2, 12, '#a9b8c4', { plate: 2, alloy: 2 }), good('optics', 'Optics', 2, 12, '#8fb4ff', { lens: 2, cell: 2 }),
    good('reactor', 'Reactor', 2, 20, '#c6ff5a', { rod: 2, cell: 1, frame: 1 }), good('processor', 'Processor', 2, 20, '#ffdf70', { wire: 2, circuit: 1, optics: 1 }), good('armour', 'Armour', 2, 20, '#ff7a5a', { resin: 2, frame: 1 }),
    good('phase', 'Phase coil', 2, 30, '#c9a4ff', { fibre: 3, processor: 1 }), good('starcore', 'Star core', 2, 60, '#a8fff0', { spark: 1, reactor: 1, phase: 1 })
  ]
};
table.fields.push(...[...materials.rows, ...table.rows].map(m => ({ k: 'from_' + m.id, label: 'Takes: ' + m.name, type: 'range', max: 50, step: 1 })));
export default table;
