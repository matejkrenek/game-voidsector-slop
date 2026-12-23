// Blocks of buildings: what they withstand and what they shoot with. The drawings are in art/blocks.js, a block drawn in the Sprites view gets a row here by hand
import { prices } from './materials.js';
import weapons from './weapons.js';

const block = (id, name, health, weapon = '') => ({ id, name, part: 'block-' + id, health, weapon });
// What a block does in the player's base (game/dock.js)
export const ROLES = [['', 'Nothing yet'], ['armory', 'Armoury'], ['garage', 'Garage'], ['hangar', 'Hangar, sells parts of the ship'], ['factory', 'Factory, makes materials'], ['storage', 'Storage, can be built more times']];
export default {
  id: 'blocks', name: 'Building blocks', one: 'Block',
  fields: [
    { k: 'part', label: 'Block', type: 'sprite' }, { k: 'health', label: 'Health', type: 'range', min: 10, max: 20000, step: 10 },
    { k: 'weapon', label: 'Weapon', type: 'select', options: [['', 'None'], ...weapons.rows.map(w => [w.id, w.name])] },
    { k: 'role', label: 'Works as, can be built in the dock', type: 'select', options: ROLES },
    { k: 'time', label: 'Takes to build (s)', type: 'range', min: 0.5, max: 60, step: 0.5 }, { k: 'storage', label: 'Materials it stores in the base', type: 'range', max: 5000, step: 10 },
    ...prices()   // of the Home core and of blocks with a role, others are not built in the game yet
  ],
  rows: [
    { ...block('home', 'Home core', 3000), time: 6, storage: 100, cost_iron: 30, cost_crystal: 10 },
    { ...block('armory', 'Armoury', 900), role: 'armory', time: 4, cost_iron: 25, cost_crystal: 5 }, { ...block('garage', 'Garage', 900), role: 'garage', time: 4, cost_iron: 20, cost_crystal: 10 },
    block('core', 'Command core', 2000), block('fortress', 'Fortress core', 5000), block('ring', 'Ring core', 6000), block('nexus', 'Nexus', 15000),
    block('corridor', 'Corridor', 150), block('hall', 'Long corridor', 300), block('truss', 'Truss', 200), block('plaza', 'Crossing', 600),
    block('habitat', 'Quarters', 500), block('dome', 'Dome', 300), block('tank', 'Tank', 350), { ...block('store', 'Storage', 400), role: 'storage', time: 3, storage: 100, cost_iron: 30 }, block('reactor', 'Reactor', 900), { ...block('factory', 'Factory', 1400), role: 'factory', time: 6, cost_iron: 50, cost_crystal: 20 }, { ...block('hangar', 'Hangar', 1600), role: 'hangar', time: 5, cost_iron: 40, cost_crystal: 15 }, block('dock', 'Dock', 700), block('solar', 'Solar panels', 150), block('dish', 'Antenna', 300),
    block('wall', 'Armour', 1500), block('bastion', 'Bastion', 2000), block('turret', 'Small turret', 300, 'turret'), block('cannon', 'Heavy cannon', 1200, 'rail'), block('missiles', 'Missile battery', 700, 'missile'), block('shield', 'Shield generator', 900)
  ]
};
