// Small planets, generated sprites in the Sprites view. Made by space/planet.js, every seed gives another surface
import { RARE } from './rarities.js';
import { SURFACES, planetSprite } from '../space/planet.js';

const planet = (id, name, size, surface, color, second, more) => ({ id, name, size, surface, color, second, cover: 0.5, craters: 0, ring: false, ringColor: '#6f6795', materials: { iron: 1 }, deposits: 5, common: 1, rarity: 'common', from: 0, climate: '', ...more });
export default {
  id: 'planets', name: 'Planets', one: 'Planet', folder: 'Planets', looks: 4,
  fields: [
    ...RARE,
    { k: 'size', label: 'Size', type: 'range', min: 20, max: 160, step: 2 }, { k: 'color', label: 'Colour', type: 'color' },
    { k: 'surface', label: 'Surface', type: 'select', options: Object.entries(SURFACES) },
    { k: 'second', label: 'Second colour', type: 'color', when: r => r.surface !== 'bare' }, { k: 'cover', label: 'How much of it', type: 'range', when: r => r.surface !== 'bare' },
    { k: 'craters', label: 'Craters', type: 'range', min: 0, max: 14, step: 1 }, { k: 'ring', label: 'Ring', type: 'check' }, { k: 'ringColor', label: 'Ring colour', type: 'color', when: r => r.ring },
    { k: 'materials', label: 'Materials on its ground', type: 'mix', table: 'materials' }, { k: 'deposits', label: 'Large deposits on its ground', type: 'range', max: 14, step: 1 }, { k: 'common', label: 'How often in the game, among the same rarity', type: 'range', max: 10, step: 0.1 },
    { k: 'climate', label: 'Where around a sun', type: 'select', options: [['', 'Anywhere'], ['hot', 'Near it'], ['mild', 'In the middle'], ['cold', 'Far from it']] }
  ],
  rows: [
    planet('jupiter', 'Jupiter', 104, 'bands', '#8a5f45', '#b98f68', { climate: 'cold', cover: 0.45, ring: true, ringColor: '#a08a70', materials: { plasma: 1, crystal: 1 }, deposits: 9, rarity: 'uncommon' }),
    planet('moon', 'Moon', 40, 'bare', '#364442', '#475754', { craters: 7, common: 2 }), planet('forest', 'Forest', 60, 'land', '#1f454f', '#2f7350', { climate: 'mild', materials: { iron: 2, crystal: 1 }, deposits: 6 }), planet('ice', 'Ice', 52, 'caps', '#34596a', '#7ba3b0', { climate: 'cold', cover: 0.55, materials: { crystal: 1 }, deposits: 6 }),
    planet('lava', 'Lava', 48, 'cracks', '#3a2827', '#d0592a', { climate: 'hot', cover: 0.4, materials: { plasma: 2, iron: 1 } }), planet('desert', 'Desert', 68, 'bands', '#654a35', '#57402e', { climate: 'hot', craters: 3, materials: { iron: 3, dark: 0.5 }, deposits: 7 }), planet('giant', 'Ringed giant', 68, 'bands', '#4b4279', '#5f528f', { climate: 'cold', ring: true, materials: { dark: 1, plasma: 1 }, deposits: 7, common: 1.2, rarity: 'uncommon' }),
    planet('metal', 'Metal', 58, 'plates', '#46535a', '#8fa3ad', { cover: 0.4, craters: 3, materials: { titanium: 2, iron: 1 }, deposits: 7, rarity: 'uncommon', from: 2500 }),
    planet('toxic', 'Toxic', 64, 'swirl', '#31481f', '#7fae2c', { climate: 'mild', cover: 0.4, materials: { uranium: 2, crystal: 1 }, deposits: 7, rarity: 'rare', from: 5000 }),
    planet('golden', 'Golden', 50, 'bands', '#7a5a1e', '#c9992f', { climate: 'hot', cover: 0.45, ring: true, ringColor: '#d8b45a', materials: { gold: 1 }, deposits: 6, rarity: 'rare', from: 7000 }),
    planet('shattered', 'Shattered', 76, 'plates', '#2b2024', '#e0392f', { cover: 0.75, craters: 4, materials: { amber: 2, plasma: 1 }, deposits: 8, rarity: 'epic', from: 11000 }),
    planet('dead-star', 'Dead star', 92, 'swirl', '#12262b', '#3fb8a4', { cover: 0.3, ring: true, ringColor: '#6fffe0', materials: { heart: 1, dark: 2 }, deposits: 8, rarity: 'legendary', from: 16000 }),
    // Only in the Galactic garden
    planet('coral', 'Coral', 58, 'bands', '#c25878', '#f0a08a', { ring: true, ringColor: '#f0c0b0', materials: { plasma: 1 }, common: 0, rarity: 'rare' }), planet('lagoon', 'Lagoon', 48, 'land', '#2a7fa8', '#58d0a8', { materials: { crystal: 2, iron: 1 }, common: 0, rarity: 'rare' }),
    planet('amethyst', 'Amethyst', 72, 'swirl', '#6a3fa8', '#b878e8', { cover: 0.4, materials: { crystal: 1, dark: 1 }, deposits: 7, common: 0, rarity: 'rare' }), planet('honey', 'Honey', 38, 'swirl', '#c88a30', '#f0cc68', { materials: { gold: 1, iron: 2 }, deposits: 4, common: 0, rarity: 'rare' }), planet('mint', 'Mint', 34, 'caps', '#4aa890', '#c8f0dc', { materials: { crystal: 1 }, deposits: 4, common: 0, rarity: 'rare' }),
    // Of guardians (guardians.js), there is only one of each
    planet('hive-world', 'Hive world', 72, 'cracks', '#4a3626', '#e08f24', { cover: 0.35, craters: 6, materials: { crystal: 1, plasma: 1 }, deposits: 6, common: 0, rarity: 'legendary' }),
    planet('foundry-world', 'Foundry world', 78, 'plates', '#3d3a3c', '#d8642a', { cover: 0.6, craters: 2, materials: { titanium: 1, iron: 1 }, deposits: 6, common: 0, rarity: 'legendary' }),
    planet('leviathan-world', 'Leviathan world', 88, 'swirl', '#1c3630', '#4f7f34', { cover: 0.3, materials: { uranium: 1, crystal: 1 }, deposits: 6, common: 0, rarity: 'legendary' }),
    planet('cathedral-world', 'Cathedral world', 82, 'bands', '#2e2742', '#5a4688', { cover: 0.4, craters: 5, materials: { dark: 1, gold: 1 }, deposits: 6, common: 0, rarity: 'legendary' }),
    planet('twin-world', 'Twin world', 74, 'caps', '#1f4148', '#3f8f86', { cover: 0.45, materials: { heart: 1, amber: 1 }, deposits: 6, common: 0, rarity: 'legendary' })
  ],
  look: planetSprite
};
