// Bright stars and clusters, generated sprites in the Sprites view. Made by space/star.js
import { starSprite } from '../space/star.js';

const star = (id, name, size, color, second, more) => ({ id, name, size, rays: '4', color, second, count: 1, spread: 20, twinkle: 0.6, ...more });
export default {
  id: 'stars', name: 'Stars', one: 'Star', folder: 'Stars', looks: 6,
  fields: [
    { k: 'size', label: 'Size', type: 'range', min: 1, max: 40, step: 1 }, { k: 'rays', label: 'Rays', type: 'select', options: [['0', 'None'], ['4', 'Four'], ['8', 'Eight']] },
    { k: 'color', label: 'Colour', type: 'color' }, { k: 'second', label: 'Second colour', type: 'color' },
    { k: 'count', label: 'How many', type: 'range', min: 1, max: 40, step: 1 }, { k: 'spread', label: 'Spread', type: 'range', min: 4, max: 60, step: 1, when: r => r.count > 1 }, { k: 'twinkle', label: 'Twinkling', type: 'range', min: 0, max: 1 }
  ],
  rows: [
    star('white', 'White', 9, '#cfe6ff', '#5a80d8'), star('blue', 'Blue giant', 18, '#7ab8ff', '#4058d0', { rays: '8' }), star('red', 'Red giant', 14, '#ff9a6a', '#c03848', { twinkle: 0.4 }), star('gold', 'Gold', 11, '#ffe0a0', '#d08038'),
    star('twin', 'Twin stars', 9, '#a8e8ff', '#ffa878', { count: 2, spread: 12 }), star('cluster', 'Cluster', 7, '#bfe0ff', '#6a78e0', { count: 16, spread: 30 })
  ],
  look: starSprite
};
