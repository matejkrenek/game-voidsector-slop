// Blocks of buildings: what they withstand and what they shoot with. The drawings are in art/blocks.js, a block drawn in the Sprites view gets a row here by hand
import materials from './materials.js';
import weapons from './weapons.js';

const block = (id, name, health, weapon = '') => ({ id, name, part: 'block-' + id, health, weapon });
export default {
  id: 'blocks', name: 'Building blocks', one: 'Block',
  fields: [
    { k: 'part', label: 'Block', type: 'sprite' }, { k: 'health', label: 'Health', type: 'range', min: 10, max: 20000, step: 10 },
    { k: 'weapon', label: 'Weapon', type: 'select', options: [['', 'None'], ...weapons.rows.map(w => [w.id, w.name])] },
    ...materials.rows.map(m => ({ k: 'cost_' + m.id, label: 'Price: ' + m.name, type: 'range', max: 500, step: 1 }))   // so far only the Home core is built in the game (game/base.js)
  ],
  rows: [
    { ...block('home', 'Home core', 3000), cost_iron: 30, cost_crystal: 10 },
    block('core', 'Command core', 2000), block('fortress', 'Fortress core', 5000), block('ring', 'Ring core', 6000), block('nexus', 'Nexus', 15000),
    block('corridor', 'Corridor', 150), block('hall', 'Long corridor', 300), block('truss', 'Truss', 200), block('plaza', 'Crossing', 600),
    block('habitat', 'Quarters', 500), block('dome', 'Dome', 300), block('tank', 'Tank', 350), block('store', 'Storage', 400), block('reactor', 'Reactor', 900), block('factory', 'Factory', 1400), block('hangar', 'Hangar', 1600), block('dock', 'Dock', 700), block('solar', 'Solar panels', 150), block('dish', 'Antenna', 300),
    block('wall', 'Armour', 1500), block('bastion', 'Bastion', 2000), block('turret', 'Small turret', 300, 'turret'), block('cannon', 'Heavy cannon', 1200, 'rail'), block('missiles', 'Missile battery', 700, 'missile'), block('shield', 'Shield generator', 900)
  ]
};
