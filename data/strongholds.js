// Outposts and bases of the enemy (game/strongholds.js). Every outpost belongs to a base: it brings ore there, and the base grows from it. How they are put together is in game/architect.js
const outpost = r => r.id === 'outpost', base = r => r.id === 'base';
export default {
  id: 'strongholds', name: 'Enemy bases', one: 'Building', note: 'The game knows only these two, a new one does nothing. Changes are seen on those that have not been met yet.',
  fields: [
    { k: 'common', label: 'Chance that a part of space has a base', type: 'range', min: 0, max: 1, step: 0.05, when: base }, { k: 'fewest', label: 'Outposts of one base, at least', type: 'range', min: 0, max: 8, step: 1, when: base }, { k: 'most', label: 'Outposts of one base, at most', type: 'range', min: 0, max: 8, step: 1, when: base },
    { k: 'least', label: 'Blocks it begins with, at least (without the core)', type: 'range', min: 0, max: 60, step: 1 }, { k: 'start', label: 'Blocks it begins with, at most', type: 'range', min: 0, max: 60, step: 1 },
    { k: 'full', label: 'Grows up to this many blocks', type: 'range', min: 1, max: 120, step: 1, when: base }, { k: 'price', label: 'Materials for one more block', type: 'range', min: 1, max: 500, step: 1, when: base }, { k: 'time', label: 'A block takes to build (s)', type: 'range', min: 0.5, max: 60, step: 0.5, when: base },
    { k: 'rate', label: 'Mines by itself in a minute, besides what its ships bring', type: 'range', min: 0, max: 200, step: 1, when: outpost }, { k: 'load', label: 'Sends a ship to the base with this much', type: 'range', min: 1, max: 500, step: 1, when: outpost }, { k: 'hold', label: 'Keeps at most', type: 'range', min: 10, max: 5000, step: 10 },
    { k: 'crew', label: 'Ships that live there', type: 'mix', table: 'enemies', max: 5 }, { k: 'ships', label: 'How many of them', type: 'range', min: 0, max: 20, step: 1 }, { k: 'every', label: 'A new ship every (s)', type: 'range', min: 1, max: 300, step: 1 }, { k: 'carrier', label: 'Carries ore to the base', type: 'select', options: [['crab', 'Crab'], ['brute', 'Brute'], ['tick', 'Tick'], ['moth', 'Moth']], when: outpost },
    { k: 'health', label: 'Health of blocks ×', type: 'range', min: 0.02, max: 5, step: 0.02 }, { k: 'damage', label: 'Damage of turrets ×', type: 'range', min: 0, max: 5, step: 0.05 },
    { k: 'loot', label: 'Materials for destroying it, besides what is stored there', type: 'mix', table: 'materials', max: 5 }, { k: 'amount', label: 'How much of them', type: 'range', min: 0, max: 2000, step: 5 }, { k: 'scrap', label: 'And for every block', type: 'range', min: 0, max: 50, step: 1 },
    { k: 'fragments', label: 'Fragments of blueprints in what is left of it, 0.6 = in six of ten', type: 'range', min: 0, max: 4, step: 0.1 }
  ],
  rows: [
    { id: 'outpost', name: 'Outpost', least: 5, start: 11, rate: 10, load: 24, hold: 120, crew: { mite: 3, tick: 3, needle: 2, moth: 1.5, crab: 1 }, ships: 4, every: 25, carrier: 'crab', health: 0.15, damage: 0.4, loot: { iron: 3, crystal: 1 }, amount: 40, scrap: 2, fragments: 0.6 },
    { id: 'base', name: 'Main base', common: 0.75, fewest: 2, most: 4, least: 12, start: 26, full: 70, price: 70, time: 9, hold: 400, crew: { tick: 2, fang: 3, shard: 2, scythe: 2, lancer: 1.5, brute: 1.5, crab: 1 }, ships: 7, every: 18, health: 0.25, damage: 0.6, loot: { iron: 3, crystal: 2, plasma: 1.2, dark: 0.4 }, amount: 160, scrap: 3, fragments: 2 }
  ]
};
