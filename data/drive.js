// The way home: the jump drive (the room `drive` of the player's base) is built in stages. Every stage takes a shard of the split energy, which lies in its zone (game/shards.js), and goods made of what is mined there. Ids are the stages, their order is that of the rows.
// The game is over with the last one (game/ending.js). How many of them stand is the level of the room, level 1 is the room alone (game/levels.js)
import { price, prices } from './prices.js';
import zones from './zones.js';

const stage = (id, name, zone, color, cost) => ({ id: String(id), name, zone, color, ...price(cost) });
export default {
  id: 'drive', name: 'Jump drive', one: 'Stage', note: 'Stages of the jump drive in the base. Each takes the shard of its zone and its price.',
  fields: [
    { k: 'zone', label: 'Its shard lies in the zone', type: 'select', options: zones.rows.map(z => [+z.id, z.name]) }, { k: 'color', label: 'Colour of the shard', type: 'color' }, ...prices()
  ],
  rows: [
    stage(1, 'Stage 1', 2, '#ff6fb5', { optics: 14, circuit: 12 }), stage(2, 'Stage 2', 3, '#8fd0ff', { frame: 18, alloy: 12 }), stage(3, 'Stage 3', 4, '#9dff3c', { reactor: 10, processor: 8 }),
    stage(4, 'Stage 4', 5, '#b48cff', { phase: 10, armour: 14 }), stage(5, 'Stage 5', 6, '#6fffe0', { starcore: 12 })
  ]
};
