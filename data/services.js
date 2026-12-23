// What the base does for a docked ship (game/dock.js): the core alone a little and for nothing, a room as much as there are materials for
import { prices } from './prices.js';

export default {
  id: 'services', name: 'Base services', one: 'Service', note: 'The game knows only these four, a new one does nothing. Prices of weapons are in Ship parts, rooms, their prices and the storage in Building blocks.',
  fields: [
    { k: 'core', label: 'The core alone fills up to (part of full), free', type: 'range', min: 0, max: 1, step: 0.05 },
    { k: 'adds', label: 'The core alone adds every time the ship comes (part of full), free', type: 'range', min: 0, max: 1, step: 0.05 },
    { k: 'per', label: 'How much a room fills for the price', type: 'range', min: 1, max: 200, step: 1 }, ...prices(), { k: 'sound', label: 'Sound', type: 'sound' }
  ],
  rows: [   // gaining health has a sound in the UI already
    { id: 'repair', name: 'Repair', core: 0, adds: 0.5, per: 10, cost_iron: 1, sound: '' }, { id: 'fuel', name: 'Fuel', core: 0.5, per: 40, cost_crystal: 1, sound: 'refuel' },
    { id: 'bullets', name: 'Gun ammo', core: 0.1, per: 20, cost_iron: 1, sound: 'ammo-load' }, { id: 'rockets', name: 'Rockets', core: 0.1, per: 2, cost_iron: 1, cost_crystal: 1, sound: 'ammo-load' }
  ]
};
