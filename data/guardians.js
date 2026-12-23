// Guardians: bosses who live on a planet of their own, one in a zone of space, and keep a shard of it. Where the planet lies and whether they have been beaten is in game/lairs.js, the arena on it in game/arena.js.
// The id is a row of Enemies, which has the ship, health and weapons. Who it is in a fight is its mechanic in game/guardians/, registered there under the same id. So a new boss is a row here, a planet of its own in Planets (never met by chance: common 0) and a mechanic. Ids are stored in saved games, they must not change
import blueprints from './blueprints.js';
import planets from './planets.js';
import zones, { NEEDS } from './zones.js';

const names = rows => rows.map(r => [r.id, r.name]);
export default {
  id: 'guardians', name: 'Guardians', one: 'Guardian', note: 'A guardian without a mechanic in the code only stands and shoots.',
  fields: [
    { k: 'zone', label: 'Lives in the zone and keeps its shard', type: 'select', options: names(zones.rows) }, { k: 'planet', label: 'Its planet', type: 'select', options: names(planets.rows) },
    { k: 'needs', label: 'The ship needs to be let in, besides what the zone wants', type: 'select', options: Object.entries(NEEDS) },
    { k: 'blueprint', label: 'Leaves this blueprint whole', type: 'select', options: names(blueprints.rows.filter(b => !b.start)) },
    { k: 'arena', label: 'Radius of the arena (px)', type: 'range', min: 300, max: 900, step: 10 }, { k: 'pillars', label: 'Rocks in it', type: 'range', max: 16, step: 1 }, { k: 'rock', label: 'Health of a rock', type: 'range', min: 20, max: 2000, step: 10 }
  ],
  rows: [
    { id: 'hive', name: 'Hive Queen', zone: '2', planet: 'hive-world', needs: 'shield-1', blueprint: 'ring', arena: 540, pillars: 7, rock: 220 },
    { id: 'foundry', name: 'Foundry Zero', zone: '3', planet: 'foundry-world', needs: 'shield-2', blueprint: 'middle', arena: 600, pillars: 7, rock: 320 },
    { id: 'leviathan', name: 'Leviathan', zone: '4', planet: 'leviathan-world', needs: 'middle', blueprint: 'light', arena: 760, pillars: 9, rock: 500 },
    { id: 'cathedral', name: 'The Cathedral', zone: '5', planet: 'cathedral-world', needs: 'shield-3', blueprint: 'large', arena: 680, pillars: 10, rock: 520 },
    { id: 'twin', name: 'Twin', zone: '6', planet: 'twin-world', needs: '', blueprint: 'light-3', arena: 620, pillars: 7, rock: 520 }
  ]
};
