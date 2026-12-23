// Small planets, generated sprites in the Sprites view. Made by space/planet.js, every seed gives another surface
import { SURFACES, planetSprite } from '../space/planet.js';

const planet = (id, name, size, surface, color, second, more) => ({ id, name, size, surface, color, second, cover: 0.5, craters: 0, ring: false, ringColor: '#6f6795', ...more });
export default {
  id: 'planets', name: 'Planets', one: 'Planet', folder: 'Planets', looks: 4,
  fields: [
    { k: 'size', label: 'Size', type: 'range', min: 20, max: 160, step: 2 }, { k: 'color', label: 'Colour', type: 'color' },
    { k: 'surface', label: 'Surface', type: 'select', options: Object.entries(SURFACES) },
    { k: 'second', label: 'Second colour', type: 'color', when: r => r.surface !== 'bare' }, { k: 'cover', label: 'How much of it', type: 'range', when: r => r.surface !== 'bare' },
    { k: 'craters', label: 'Craters', type: 'range', min: 0, max: 14, step: 1 }, { k: 'ring', label: 'Ring', type: 'check' }, { k: 'ringColor', label: 'Ring colour', type: 'color', when: r => r.ring }
  ],
  rows: [
    planet('jupiter', 'Jupiter', 104, 'bands', '#8a5f45', '#b98f68', { cover: 0.45, ring: true, ringColor: '#a08a70' }),
    planet('moon', 'Moon', 40, 'bare', '#364442', '#475754', { craters: 7 }), planet('forest', 'Forest', 60, 'land', '#1f454f', '#2f7350'), planet('ice', 'Ice', 52, 'caps', '#34596a', '#7ba3b0', { cover: 0.55 }),
    planet('lava', 'Lava', 48, 'cracks', '#3a2827', '#d0592a', { cover: 0.4 }), planet('desert', 'Desert', 68, 'bands', '#654a35', '#57402e', { craters: 3 }), planet('giant', 'Ringed giant', 68, 'bands', '#4b4279', '#5f528f', { ring: true })
  ],
  look: planetSprite
};
