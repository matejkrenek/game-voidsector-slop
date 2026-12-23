// Kinds of asteroids, generated sprites in the Sprites view. The shape is made by space/asteroid.js, every seed gives another one
import { asteroidSprite } from '../space/asteroid.js';

// How often each kind is met in space
const COMMON = { pebble: 1.5, small: 1.5, rock: 1.5, boulder: 1, giant: 0.4, iron: 5, crystal: 3, plasma: 1.5, dark: 0.7, 'iron-crystal': 2, 'plasma-dark': 0.6, rich: 0.35 };
const kind = (id, name, size, stones, materials = {}, more) => ({ id, name, size, stones, long: 1.15, corners: 9, rough: 0.14, craters: 0, ore: 0.8, common: COMMON[id] ?? 1, materials, ...more });
export default {
  id: 'asteroids', name: 'Asteroids', one: 'Asteroid', folder: 'Asteroids', looks: 6,
  fields: [
    { k: 'size', label: 'Size', type: 'range', min: 5, max: 110, step: 1 }, { k: 'stones', label: 'Joined stones', type: 'range', min: 1, max: 7, step: 1 },
    { k: 'long', label: 'Length', type: 'range', min: 1, max: 2 }, { k: 'corners', label: 'Corners', type: 'range', min: 5, max: 16, step: 1 }, { k: 'rough', label: 'Roughness', type: 'range', min: 0, max: 0.35 },
    { k: 'craters', label: 'Craters', type: 'range', min: 0, max: 12, step: 1 },
    { k: 'materials', label: 'Materials', type: 'mix', table: 'materials' }, { k: 'ore', label: 'Amount of ore', type: 'range', min: 0.1, max: 2 },
    { k: 'common', label: 'How often in the game', type: 'range', max: 10, step: 0.1 }
  ],
  rows: [
    kind('pebble', 'Pebble', 8, 1, {}, { corners: 6 }), kind('small', 'Small rock', 16, 1, {}, { corners: 7 }), kind('rock', 'Rock', 30, 3, {}, { craters: 2 }), kind('boulder', 'Boulder', 50, 4, {}, { craters: 5 }), kind('giant', 'Giant', 88, 6, {}, { craters: 9, corners: 11 }),
    kind('iron', 'Iron asteroid', 34, 3, { iron: 1 }), kind('crystal', 'Crystal asteroid', 34, 3, { crystal: 1 }, { rough: 0.2, corners: 7 }), kind('plasma', 'Plasma asteroid', 34, 3, { plasma: 1 }), kind('dark', 'Dark matter asteroid', 34, 3, { dark: 1 }, { corners: 6 }),
    kind('iron-crystal', 'Iron and crystal', 46, 4, { iron: 1, crystal: 1 }, { craters: 1 }), kind('plasma-dark', 'Plasma and dark matter', 46, 4, { plasma: 1, dark: 1 }, { craters: 1 }), kind('rich', 'Everything', 72, 6, { iron: 1, crystal: 1, plasma: 1, dark: 1 }, { craters: 2 })
  ],
  look: asteroidSprite
};
