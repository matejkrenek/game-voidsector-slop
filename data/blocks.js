// Blocks of buildings: what they withstand and what they shoot with. The drawings are in art/blocks.js, a block drawn in the Sprites view gets a row here by hand
import { agains, price, prices, rises } from './prices.js';
import weapons from './weapons.js';

const block = (id, name, health, weapon = '') => ({ id, name, part: 'block-' + id, health, weapon });
const tower = (id, name, health) => ({ ...block('tower-' + id, name, health, 'tower-' + id), role: 'turret', head: 'tower-' + id, time: 4, levels: 3, grows: 50, dearer: 100, back: 50 });
// What a block does in the player's base (game/dock.js), rooms are put down in the build mode (game/builder.js)
const own = r => !!r.role, reaches = r => r.role === 'turret' || r.role === 'sensor';
export const ROLES = [['', 'Nothing yet'], ['armory', 'Armoury'], ['hangar', 'Hangar: upgrades, repairs and refuels the ship'], ['storage', 'Storage, can be built more times'], ['sensor', 'Sensor: finds a chosen material'], ['research', 'Research centre: studies blueprints'], ['factory', 'Factory: makes goods from ore'], ['turret', 'Turret: shoots at enemies by itself'], ['corridor', 'Corridor, only joins others'], ['multi', 'Multi-purpose, only for looks'], ['drive', 'Jump drive: the way home, its stages are in the table Jump drive']];
export default {
  id: 'blocks', name: 'Building blocks', one: 'Block',
  fields: [
    { k: 'part', label: 'Block', type: 'sprite' }, { k: 'health', label: 'Health', type: 'range', min: 10, max: 20000, step: 10 },
    { k: 'weapon', label: 'Weapon', type: 'select', options: [['', 'None'], ...weapons.rows.map(w => [w.id, w.name])] },
    { k: 'role', label: 'Works as, can be built by the player', type: 'select', options: ROLES },
    { k: 'time', label: 'Takes to build, a corridor each square (s)', type: 'range', min: 0.1, max: 60, step: 0.1 }, { k: 'storage', label: 'Materials it stores in the base', type: 'range', max: 5000, step: 10 },
    { k: 'head', label: 'Turns on top', type: 'sprite', folder: 'Defences', when: own }, { k: 'reach', label: 'Reach (px)', type: 'range', min: 50, max: 6000, step: 10, when: reaches }, { k: 'hears', label: 'Hears signals of blueprints so many times farther', type: 'range', min: 1, max: 20, step: 0.5, when: r => r.role === 'sensor' },
    { k: 'levels', label: 'Highest level, 1 = cannot be upgraded', type: 'range', min: 1, max: 5, step: 1, when: own }, { k: 'grows', label: 'What each level adds (%): storage, reach of a sensor, damage of a turret, supplies for the same price, speed of research and of the factory', type: 'range', min: 0, max: 300, step: 5, when: own },
    { k: 'dearer', label: 'Price of level 2 (% of the price), level 3 costs twice that and so on. Not used when level 2 has a price of its own', type: 'range', min: 0, max: 500, step: 5, when: own },
    { k: 'back', label: 'Gives back when demolished (% of the price)', type: 'range', min: 0, max: 100, step: 5 }, ...prices(), ...rises(own), ...agains(own)   // of each square of a corridor, of the Home core and of blocks with a role, a role without a price is not offered
  ],
  rows: [
    { ...block('home', 'Home core', 3000), time: 6, storage: 100, back: 50, cost_iron: 30, cost_crystal: 10 },
    { ...block('armory', 'Armoury', 900), role: 'armory', time: 4, levels: 3, grows: 50, dearer: 100, back: 50, ...price({ plate: 14, circuit: 4 }) }, { ...block('garage', 'Small garage', 900), role: 'hangar', time: 4 },
    block('core', 'Command core', 2000), block('fortress', 'Fortress core', 5000), block('ring', 'Ring core', 6000), block('nexus', 'Nexus', 15000),
    block('corridor', 'Joint', 150), { ...block('tube', 'Corridor', 150), role: 'corridor', time: 0.2, back: 50, cost_iron: 1 }, { ...block('hall', 'Long corridor', 300), role: 'corridor' }, block('truss', 'Truss', 200), { ...block('plaza', 'Crossing', 600), role: 'corridor' },
    { ...block('multi', 'Multi-purpose room', 700), role: 'multi', time: 4, back: 50, ...price({ plate: 20, lens: 4 }) }, block('rig', 'Mining rig', 1500), block('drill', 'Mining laser', 250), block('habitat', 'Quarters', 500), block('dome', 'Dome', 300), block('tank', 'Tank', 350), { ...block('store', 'Storage', 400), role: 'storage', time: 3, storage: 100, levels: 3, grows: 100, dearer: 75, back: 50, cost_iron: 30, ...price({ plate: 14 }, 'rise_') }, { ...block('lab', 'Research centre', 700), role: 'research', time: 4, levels: 3, grows: 50, dearer: 100, back: 50, cost_iron: 25, cost_crystal: 5, ...price({ plate: 10, circuit: 6 }, 'rise_') }, { ...block('reactor', 'Jump drive', 900), role: 'drive', time: 8, back: 50, ...price({ plate: 30, circuit: 12, frame: 5 }) }, { ...block('factory', 'Factory', 1400), role: 'factory', time: 6, levels: 3, grows: 50, dearer: 100, back: 50, cost_iron: 60, cost_crystal: 25, ...price({ plate: 12, circuit: 6, frame: 2 }, 'rise_'), ...price({ plate: 14, circuit: 4 }, 'again_') }, { ...block('hangar', 'Hangar', 1600), role: 'hangar', time: 5, levels: 3, grows: 50, dearer: 100, back: 50, ...price({ plate: 24, circuit: 8 }) }, block('dock', 'Dock', 700), block('solar', 'Solar panels', 150), block('dish', 'Antenna', 300),
    block('wall', 'Armour', 1500), block('bastion', 'Bastion', 2000), block('turret', 'Small turret', 300, 'turret'), block('cannon', 'Heavy cannon', 1200, 'rail'), block('missiles', 'Missile battery', 700, 'missile'), block('shield', 'Shield generator', 900),
    // Of the player's base: the sensor (game/sensor.js) and turrets (game/turrets.js)
    { ...block('sensor', 'Sensor', 400), role: 'sensor', head: 'sensor-dish', reach: 1400, hears: 5, time: 4, levels: 3, grows: 50, dearer: 100, back: 50, ...price({ plate: 12, circuit: 8 }) },
    { ...tower('gatling', 'Gatling turret', 500), reach: 230, ...price({ frame: 5, circuit: 2 }) }, { ...tower('cannon', 'Cannon turret', 700), reach: 330, ...price({ frame: 6, optics: 3 }) },
    { ...tower('missile', 'Missile turret', 600), reach: 460, ...price({ frame: 6, optics: 5, circuit: 2 }) }, { ...tower('rail', 'Rail turret', 900), reach: 580, ...price({ frame: 8, optics: 4, processor: 4 }) }
  ]
};
