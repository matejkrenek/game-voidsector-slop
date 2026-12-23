import SKIES from './skies.js';
import { RARITIES } from './rarities.js';

// Modules that biomes are put together from (game/biomes.js), edited in the Biomes view. A modular biome has one of every kind: a look (background and mist), a ground (how large and how crowded it is, bare stones) and riches (ore and planets).
// It is as rare as the rarest of its modules. Ids are stored in edits, they must not change
export const KINDS = { look: 'Looks', ground: 'Grounds', riches: 'Riches' };
const of = kind => r => r.kind === kind;
const look = (id, name, sky, color, color2, mist, rarity = 'common', more) => ({ id: 'look-' + id, kind: 'look', name, rarity, from: 0, sky, light: 1, balls: 0.2, mist, color, color2, ...more });
const ground = (id, name, radius, crowd, gap, worlds, stones, rarity = 'common') => ({ id: 'ground-' + id, kind: 'ground', name, rarity, from: 0, radius, crowd, gap, worlds, stones });
const riches = (id, name, rarity, from, share, ores, planets) => ({ id: 'riches-' + id, kind: 'riches', name, rarity, from, share, ores, planets });
export default {
  id: 'modules', name: 'Biome modules', one: 'Module', view: 'biomes',
  fields: [
    { k: 'rarity', label: 'Rarity', type: 'select', options: RARITIES.map(r => [r.id, r.name]) }, { k: 'from', label: 'Around other suns: never nearer to the start (px)', type: 'range', max: 30000, step: 100 },
    { k: 'sky', label: 'Background, a row of Space in Sprites', type: 'select', options: SKIES.rows.map(r => [r.id, r.name]), when: of('look') }, { k: 'light', label: 'Brightness of the background', type: 'range', max: 2, when: of('look') },
    { k: 'balls', label: 'Planets in the background, on one screen', type: 'range', max: 4, when: of('look') },
    { k: 'mist', label: 'Mist', type: 'range', max: 1, when: of('look') }, { k: 'color', label: 'Colour of the mist', type: 'color', when: of('look') }, { k: 'color2', label: 'Second colour of the mist', type: 'color', when: of('look') },
    { k: 'radius', label: 'Radius (px)', type: 'range', min: 400, max: 3200, step: 50, when: of('ground') }, { k: 'crowd', label: 'Asteroids in a square of 480 px', type: 'range', max: 200, step: 1, when: of('ground') }, { k: 'gap', label: 'Least gap between them (px)', type: 'range', max: 80, step: 1, when: of('ground') },
    { k: 'worlds', label: 'How often a square has a planet', type: 'range', max: 1, when: of('ground') }, { k: 'stones', label: 'Kinds of bare asteroids', type: 'mix', table: 'asteroids', max: 5, when: of('ground') },
    { k: 'share', label: 'How many asteroids have ore', type: 'range', max: 1, when: of('riches') }, { k: 'ores', label: 'Kinds of asteroids with ore', type: 'mix', table: 'asteroids', max: 5, when: of('riches') }, { k: 'planets', label: 'Kinds of planets, none = the usual ones', type: 'mix', table: 'planets', max: 5, when: of('riches') }
  ],
  rows: [
    look('polar', 'Polar', 'polar', '#2f8a6a', '#2f6a9a', 0.35), look('violet', 'Violet', 'galaxy', '#5a3fa0', '#8a4fb0', 0.4), look('rose', 'Rose', 'clouds', '#a04a78', '#6a3f98', 0.5), look('storm', 'Stormy', 'storm', '#3f5ab0', '#6a3fa8', 0.6, 'uncommon'),
    look('steel', 'Steel', 'steel', '#7f98a6', '#5a6f98', 0.35), look('acid', 'Green', 'acid', '#5f9a1e', '#2f7a4a', 0.7, 'uncommon'), look('amber', 'Golden', 'amber', '#a8842c', '#a85a2c', 0.4, 'uncommon'),
    look('inferno', 'Crimson', 'inferno', '#8a2620', '#7a3a5a', 0.6, 'uncommon'), look('rainbow', 'Rainbow', 'garden', '#a03f90', '#2f80b8', 0.7, 'rare', { light: 1.2, balls: 0.5 }), look('newborn', 'Turquoise', 'cradle', '#2a8f86', '#3a60b0', 0.9, 'rare', { balls: 0 }),
    ground('deep', 'Deep', 2600, 11, 36, 0.08, { rock: 2, small: 2, pebble: 1, boulder: 0.6 }), ground('belt', 'Belt', 2200, 32, 14, 0.05, { rock: 3, small: 2, boulder: 1.5, pebble: 1 }),
    ground('whirl', 'Whirl', 1800, 60, 12, 0.04, { pebble: 5, small: 4, rock: 0.6 }), ground('cliffs', 'Cliffs', 2300, 9, 46, 0.04, { giant: 3, boulder: 2, rock: 1 }, 'uncommon'),
    ground('maze', 'Maze', 1600, 90, 5, 0.03, { giant: 0.6, boulder: 3, rock: 3, small: 1.5, pebble: 1 }, 'uncommon'), ground('isles', 'Archipelago', 2800, 10, 36, 0.24, { rock: 2, small: 2, pebble: 1 }, 'rare'),
    riches('iron', 'Iron', 'common', 0, 0.4, { iron: 4, 'iron-crystal': 0.5 }, { moon: 1, desert: 1, forest: 1 }), riches('crystal', 'Crystals', 'common', 0, 0.4, { crystal: 4, 'iron-crystal': 1 }, { ice: 2, forest: 1 }),
    riches('titanium', 'Titanium', 'uncommon', 3000, 0.4, { titanium: 3, 'iron-titanium': 1.5 }, { metal: 1 }), riches('plasma', 'Plasma', 'uncommon', 3000, 0.35, { plasma: 3, crystal: 0.6 }, { lava: 2, jupiter: 1 }),
    riches('uranium', 'Uranium', 'rare', 6000, 0.35, { uranium: 1 }, { toxic: 1 }), riches('gold', 'Gold', 'rare', 9000, 0.3, { gold: 2, 'gold-crystal': 1 }, { golden: 1 }),
    riches('dark', 'Dark matter', 'epic', 9000, 0.3, { dark: 2, 'plasma-dark': 1 }, { giant: 1 }), riches('amber', 'Blood amber', 'epic', 14000, 0.3, { amber: 1 }, { shattered: 1 }), riches('heart', 'Hearts of stars', 'legendary', 20000, 0.25, { heart: 1, dark: 0.6 }, { 'dead-star': 1 })
  ]
};
