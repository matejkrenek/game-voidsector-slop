import SKIES from './skies.js';

// Biomes: patches of another kind of space, edited in the Biomes view (biomes/view.js). Where they lie is computed by engine/2d/biomes.js, what is in them by game/field.js.
// A biome also has the look of its space: the background (`sky`, space/background.js) and mist. Each has asteroids (`kinds`) and planets of its own, and so its own materials, whatever their rarity is elsewhere. `from` lets a biome begin only far from the start
const BASE = { first: 0, worlds: 0.05, planets: {}, mist: 0, color: '#4a6a60', color2: '#4a6a60', sky: '', light: 1, balls: 0 };
export default {
  id: 'biomes', name: 'Biomes', one: 'Biome', view: 'biomes',
  fields: [
    { k: 'common', label: 'How often, 1 = everywhere', type: 'range', max: 1 }, { k: 'size', label: 'Radius (px)', type: 'range', min: 200, max: 1400, step: 10 },
    { k: 'from', label: 'Never nearer to the start (px)', type: 'range', max: 30000, step: 100 }, { k: 'first', label: 'One is always this far from the start (px), 0 = none', type: 'range', max: 10000, step: 100 },
    { k: 'crowd', label: 'Asteroids in a square of 480 px', type: 'range', max: 200, step: 1 }, { k: 'gap', label: 'Least gap between them (px)', type: 'range', max: 80, step: 1 },
    { k: 'kinds', label: 'Kinds of asteroids', type: 'mix', table: 'asteroids', max: 5 },
    { k: 'worlds', label: 'How often a square has a planet', type: 'range', max: 1 }, { k: 'planets', label: 'Kinds of planets, none = the usual ones', type: 'mix', table: 'planets', max: 5 },
    { k: 'sky', label: 'Background, a row of Space in Sprites', type: 'select', options: [['', 'The usual one'], ...SKIES.rows.map(r => [r.id, r.name])] }, { k: 'light', label: 'Brightness of the background', type: 'range', max: 2, when: r => r.sky }, { k: 'balls', label: 'Planets in the background, of the same kinds', type: 'range', max: 8, step: 1, when: r => r.sky },
    { k: 'mist', label: 'Mist', type: 'range', max: 1 }, { k: 'color', label: 'Colour of the mist', type: 'color', when: r => r.mist > 0 }, { k: 'color2', label: 'Second colour of the mist', type: 'color', when: r => r.mist > 0 }
  ],
  rows: [
    { ...BASE, sky: 'deep', id: 'rocks', name: 'Asteroid field', common: 0.35, size: 620, from: 900, first: 1700, crowd: 110, gap: 4, kinds: { giant: 0.7, boulder: 3, rock: 3, small: 1.5, pebble: 1, iron: 1, crystal: 0.4, 'iron-crystal': 0.3 } },
    // The most beautiful place there is, one is always near
    { ...BASE, id: 'garden', name: 'Galactic garden', common: 0.1, size: 950, from: 2800, first: 4200, crowd: 9, gap: 40, kinds: { crystal: 2, plasma: 1, 'iron-crystal': 1, small: 1 }, worlds: 0.5, planets: { coral: 1, lagoon: 1, amethyst: 1, honey: 1, mint: 1 }, mist: 0.7, color: '#a03f90', color2: '#2f80b8', sky: 'garden', light: 1.2, balls: 3 },
    // The farther from the start, the rarer is what lies there
    { ...BASE, id: 'scrap', name: 'Titanium belt', common: 0.2, size: 700, from: 3000, crowd: 34, gap: 14, kinds: { titanium: 3, 'iron-titanium': 1.5, iron: 1, rock: 2, boulder: 1 }, worlds: 0.12, planets: { metal: 1 }, mist: 0.35, color: '#7f98a6', color2: '#5a6f98', sky: 'steel', balls: 1 },
    { ...BASE, id: 'fallout', name: 'Radioactive cloud', common: 0.14, size: 800, from: 6000, crowd: 26, gap: 20, kinds: { uranium: 3, pebble: 3, small: 3, rock: 1 }, worlds: 0.15, planets: { toxic: 1 }, mist: 0.8, color: '#5f9a1e', color2: '#2f7a4a', sky: 'acid', balls: 1 },
    { ...BASE, id: 'vein', name: 'Golden vein', common: 0.1, size: 520, from: 9000, crowd: 70, gap: 6, kinds: { gold: 2, 'gold-crystal': 1, crystal: 0.5, pebble: 4, small: 4 }, worlds: 0.1, planets: { golden: 1 }, mist: 0.35, color: '#a8842c', color2: '#a85a2c', sky: 'amber', balls: 1 },
    { ...BASE, id: 'graveyard', name: 'Graveyard of planets', common: 0.08, size: 900, from: 14000, crowd: 22, gap: 24, kinds: { amber: 2.5, giant: 1, boulder: 2, rock: 2, plasma: 0.7 }, worlds: 0.35, planets: { shattered: 3, lava: 1 }, mist: 0.55, color: '#8a2620', color2: '#7a3a5a', sky: 'inferno', balls: 2 },
    { ...BASE, id: 'cradle', name: 'Cradle of stars', common: 0.05, size: 640, from: 20000, crowd: 12, gap: 30, kinds: { heart: 1.5, dark: 2, 'plasma-dark': 1 }, worlds: 0.3, planets: { 'dead-star': 1 }, mist: 1, color: '#2a8f86', color2: '#3a60b0', sky: 'cradle' }
  ]
};
