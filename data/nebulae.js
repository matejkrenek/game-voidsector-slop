// Nebulae, generated sprites in the Sprites view. Made by space/nebula.js, every seed gives another cloud
import { NEBULAE, nebulaSprite } from '../space/nebula.js';

const nebula = (id, name, kind, size, color, second, more) => ({ id, name, kind, size, long: 1.5, color, second, detail: 1, stars: 0.5, bright: 1, ...more });
export default {
  id: 'nebulae', name: 'Nebulae', one: 'Nebula', folder: 'Nebulae', looks: 4,
  fields: [
    { k: 'size', label: 'Size', type: 'range', min: 24, max: 200, step: 2 }, { k: 'long', label: 'Length', type: 'range', min: 1, max: 2 }, { k: 'kind', label: 'Kind', type: 'select', options: Object.entries(NEBULAE) },
    { k: 'color', label: 'Colour', type: 'color' }, { k: 'second', label: 'Second colour', type: 'color' },
    { k: 'detail', label: 'Detail', type: 'range', min: 0.4, max: 2.5 }, { k: 'stars', label: 'Stars', type: 'range', min: 0, max: 2 }, { k: 'bright', label: 'Brightness', type: 'range', min: 0.2, max: 2 }
  ],
  rows: [
    nebula('teal', 'Teal cloud', 'cloud', 130, '#2f9a9c', '#4660c0'), nebula('rose', 'Rose cloud', 'cloud', 130, '#c04a80', '#e08a50'), nebula('violet', 'Violet cloud', 'cloud', 150, '#6a48c8', '#c050a8', { detail: 0.8 }),
    nebula('threads', 'Threads', 'threads', 120, '#48b8d8', '#b05ae0', { detail: 1.2 }), nebula('shell', 'Shell', 'shell', 90, '#e05a5a', '#5a8af0', { long: 1.1, bright: 1.3 }), nebula('green', 'Green haze', 'cloud', 130, '#2f9a5c', '#2a7a90', { bright: 0.8 }),
    nebula('gold', 'Golden cloud', 'cloud', 130, '#b8842c', '#c05a38'), nebula('steel', 'Steel cloud', 'cloud', 130, '#5a7a90', '#3f5a88', { bright: 0.8 })
  ],
  look: nebulaSprite
};
