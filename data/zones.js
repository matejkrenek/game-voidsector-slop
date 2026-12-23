import { prices } from './prices.js';

// How deep in space things lie: rings around the start, from the calm home to the cradle of stars. Everything that depends on how far the player is comes from here: ore and planets (game/chances.js), biomes (game/biomes.js), crews and strength of the enemy (game/strongholds.js), what the ship needs there (game/gates.js) and fragments of blueprints (game/finds.js), whose zone is in the table Blueprints.
// Ids are numbers and are used by the table Blueprints, they must not change. The last zone has no end
const zone = (id, name, from, till, { ores, biomes = {}, crew = {}, guards = {}, find, trail, ...more }) => ({
  id: String(id), name: id + ' ' + name, from, till, needs: '', danger: '', hurts: 0, tough: 1, fierce: 1, ...more, ores, biomes, crew, guards,
  wreck: find[0], station: find[1], geode: find[2], planet: find[3], ...Object.fromEntries(Object.entries(trail).map(([k, n]) => ['cost_' + k, n]))
});
const often = (k, label) => ({ k, label, type: 'range', max: 10, step: 0.5 });
// What a ship can need. Which part of it that is, is in game/gates.js
export const NEEDS = { '': 'Nothing', weapon: 'A weapon', 'shield-1': 'Shield core', 'shield-2': 'Shield core II', 'shield-3': 'Shield core III', middle: 'Expedition size' };
export const DANGERS = { '': 'None', enemies: 'Enemies', dust: 'Dust', radiation: 'Radiation', heat: 'Heat', wind: 'Star wind' };
const options = all => Object.entries(all);
export default {
  id: 'zones', name: 'Zones', one: 'Zone', note: 'Where the player has already been, planets, biomes and fragments stay as they are.',
  fields: [
    { k: 'from', label: 'Begins this far from the start (px)', type: 'range', max: 60000, step: 100 },
    { k: 'needs', label: 'The ship needs there, and in all farther ones', type: 'select', options: options(NEEDS) }, { k: 'danger', label: 'What is dangerous without it', type: 'select', options: options(DANGERS) }, { k: 'hurts', label: 'Takes this part of the hull in a second', type: 'range', max: 0.2, step: 0.005 },
    { k: 'ores', label: 'Materials of asteroids and planets, also what the enemy has', type: 'mix', table: 'materials', max: 2 }, { k: 'biomes', label: 'Biomes, all together 4 = everywhere', type: 'mix', table: 'biomes', max: 4 },
    { k: 'crew', label: 'Ships of enemy outposts', type: 'mix', table: 'enemies', max: 5 }, { k: 'guards', label: 'Ships of enemy bases', type: 'mix', table: 'enemies', max: 5 }, { k: 'tough', label: 'Health and drops of the enemy ×', type: 'range', min: 0.2, max: 6, step: 0.1 }, { k: 'fierce', label: 'Damage of the enemy ×', type: 'range', min: 0.2, max: 6, step: 0.1 },
    { k: 'till', label: 'Fragments lie up to (px)', type: 'range', max: 60000, step: 100 }, often('wreck', 'Fragments in wrecks of ships, how often'), often('station', 'In abandoned stations'), often('geode', 'Inside of rare asteroids'), often('planet', 'On planets'), ...prices()
  ],
  rows: [
    //                               from    till: of fragments
    zone(1, 'Home',                     0,  1100, { ores: { iron: 1, crystal: 0.8 }, find: [3, 2, 0, 0], trail: { crystal: 10 } }),
    zone(2, 'Asteroid fields',       2000,  4800, {
      needs: 'weapon', danger: 'enemies', ores: { iron: 0.7, crystal: 0.8, plasma: 0.4, titanium: 0.4 }, biomes: { rocks: 1.4, mix: 1.4, garden: 0.4 },
      crew: { mite: 4, tick: 3, needle: 1 }, guards: { mite: 2, tick: 3, fang: 1.5, moth: 1, crab: 1 }, find: [3, 2, 1.5, 2], trail: { iron: 30, crystal: 15 }
    }),
    zone(3, 'Titanium belt',         7000,  9800, {
      needs: 'shield-1', danger: 'dust', hurts: 0.03, tough: 1.3, fierce: 1.2, ores: { iron: 0.4, crystal: 0.5, plasma: 0.3, titanium: 1, uranium: 0.3 }, biomes: { scrap: 2.6, mix: 0.6 },
      crew: { tick: 2, needle: 3, moth: 2, crab: 1 }, guards: { fang: 3, shard: 2, crab: 2, needle: 1 }, find: [3, 2, 1.5, 2], trail: { titanium: 12, plasma: 8 }
    }),
    zone(4, 'Radioactive cloud',    14000, 16700, {
      needs: 'shield-2', danger: 'radiation', hurts: 0.03, tough: 1.7, fierce: 1.4, ores: { iron: 0.3, crystal: 0.5, plasma: 0.3, titanium: 0.4, uranium: 0.8, gold: 0.6 }, biomes: { fallout: 2.2, vein: 1, mix: 0.3 },
      crew: { moth: 2, shard: 3, fang: 2, crab: 1 }, guards: { fang: 3, scythe: 2, lancer: 1, shard: 2 }, find: [3, 2, 1.5, 2], trail: { titanium: 15, uranium: 8 }
    }),
    zone(5, 'Graveyard of planets', 23000, 25700, {
      needs: 'middle', danger: 'heat', hurts: 0.035, tough: 2.3, fierce: 1.7, ores: { iron: 0.3, crystal: 0.4, plasma: 0.3, titanium: 0.3, uranium: 0.3, gold: 0.3, dark: 0.6, amber: 0.5 }, biomes: { graveyard: 2.6, garden: 0.3, mix: 0.6 },
      crew: { shard: 2, scythe: 3, fang: 2, lancer: 1 }, guards: { scythe: 3, lancer: 2, brute: 3 }, find: [3, 2, 1.5, 2], trail: { uranium: 12, gold: 8 }
    }),
    zone(6, 'Cradle of stars',      33000, 36000, {
      needs: 'shield-3', danger: 'wind', hurts: 0.04, tough: 3, fierce: 2, ores: { iron: 0.2, crystal: 0.4, plasma: 0.3, titanium: 0.3, uranium: 0.3, gold: 0.3, dark: 0.6, amber: 0.4, heart: 0.35 }, biomes: { cradle: 2.6, mix: 0.6 },
      crew: { scythe: 3, lancer: 3, brute: 2 }, guards: { brute: 3, lancer: 3, scythe: 2 }, find: [3, 2, 1.5, 2], trail: { gold: 12, amber: 8 }
    })
  ]
};
