// Small planets, generated sprites in the Sprites view. Made by space/planet.js, every seed gives another surface
import { SURFACES, planetSprite } from '../space/planet.js';

const planet = (id, name, size, surface, color, second, more) => ({ id, name, size, surface, color, second, cover: 0.5, craters: 0, ring: false, ringColor: '#6f6795', materials: { iron: 1 }, deposits: 5, common: 1, ...more });
export default {
  id: 'planets', name: 'Planets', one: 'Planet', folder: 'Planets', looks: 4,
  fields: [
    { k: 'size', label: 'Size', type: 'range', min: 20, max: 160, step: 2 }, { k: 'color', label: 'Colour', type: 'color' },
    { k: 'surface', label: 'Surface', type: 'select', options: Object.entries(SURFACES) },
    { k: 'second', label: 'Second colour', type: 'color', when: r => r.surface !== 'bare' }, { k: 'cover', label: 'How much of it', type: 'range', when: r => r.surface !== 'bare' },
    { k: 'craters', label: 'Craters', type: 'range', min: 0, max: 14, step: 1 }, { k: 'ring', label: 'Ring', type: 'check' }, { k: 'ringColor', label: 'Ring colour', type: 'color', when: r => r.ring },
    { k: 'materials', label: 'Materials to mine', type: 'mix', table: 'materials' }, { k: 'deposits', label: 'Places to mine', type: 'range', max: 14, step: 1 }, { k: 'common', label: 'How often in the game', type: 'range', max: 10, step: 0.1 }
  ],
  rows: [
    planet('jupiter', 'Jupiter', 104, 'bands', '#8a5f45', '#b98f68', { cover: 0.45, ring: true, ringColor: '#a08a70', materials: { plasma: 1, crystal: 1 }, deposits: 9, common: 0.5 }),
    planet('moon', 'Moon', 40, 'bare', '#364442', '#475754', { craters: 7, common: 2 }), planet('forest', 'Forest', 60, 'land', '#1f454f', '#2f7350', { materials: { iron: 2, crystal: 1 }, deposits: 6 }), planet('ice', 'Ice', 52, 'caps', '#34596a', '#7ba3b0', { cover: 0.55, materials: { crystal: 1 }, deposits: 6 }),
    planet('lava', 'Lava', 48, 'cracks', '#3a2827', '#d0592a', { cover: 0.4, materials: { plasma: 2, iron: 1 } }), planet('desert', 'Desert', 68, 'bands', '#654a35', '#57402e', { craters: 3, materials: { iron: 3, dark: 0.5 }, deposits: 7 }), planet('giant', 'Ringed giant', 68, 'bands', '#4b4279', '#5f528f', { ring: true, materials: { dark: 1, plasma: 1 }, deposits: 7, common: 0.6 })
  ],
  look: planetSprite
};
