import { prices } from './materials.js';

// How deep in space things lie: rings around the start. Blueprints say in which zone their fragments are (blueprints.js), here is how far it is and in what they lie there (game/finds.js). The price is that of a trail to a fragment, sold by merchants (game/trade.js).
// Ids are numbers and are used by the table Blueprints, they must not change
const zone = (id, name, from, to, wreck, station, geode, cost) => ({ id: String(id), name: id + ' ' + name, from, to, wreck, station, geode, ...Object.fromEntries(Object.entries(cost).map(([k, n]) => ['cost_' + k, n])) });
const often = (k, label) => ({ k, label, type: 'range', max: 10, step: 0.5 });
export default {
  id: 'zones', name: 'Zones', one: 'Zone', note: 'Fragments the player has already been near stay where they are, others move with the numbers.',
  fields: [
    { k: 'from', label: 'Begins this far from the start (px)', type: 'range', max: 40000, step: 100 }, { k: 'to', label: 'Ends (px)', type: 'range', max: 40000, step: 100 },
    often('wreck', 'Fragments in wrecks of ships, how often'), often('station', 'In abandoned stations'), often('geode', 'Inside of rare asteroids'), ...prices()
  ],
  rows: [
    //                               from   to  wreck station geode  a trail costs
    zone(1, 'Home',                   320,  1100, 3, 2, 0, { crystal: 10 }),
    zone(2, 'Asteroid fields',       1500,  4200, 3, 2, 1.5, { iron: 30, crystal: 15 }),
    zone(3, 'Titanium belt',         4200,  7500, 3, 2, 1.5, { titanium: 12, plasma: 8 }),
    zone(4, 'Radioactive cloud',     7500, 11000, 3, 2, 1.5, { titanium: 15, uranium: 8 }),
    zone(5, 'Graveyard of planets', 11000, 15000, 3, 2, 1.5, { uranium: 12, gold: 8 }),
    zone(6, 'Cradle of stars',      15000, 19000, 3, 2, 1.5, { gold: 12, amber: 8 })
  ]
};
