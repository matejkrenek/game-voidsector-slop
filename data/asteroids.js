// Kinds of asteroids, generated sprites in the Sprites view. The shape is made by space/asteroid.js, every seed gives another one
import { asteroidSprite } from '../space/asteroid.js';

// How often each kind is met in space among those of the same rarity, which it has from its materials (game/chances.js)
const COMMON = { pebble: 1.5, small: 1.5, rock: 1.5, boulder: 1, giant: 0.4, iron: 5, crystal: 6, plasma: 6, dark: 7, 'iron-crystal': 4, 'plasma-dark': 6, rich: 3.5, titanium: 5, uranium: 5, gold: 4, amber: 7, heart: 6, 'iron-titanium': 3, 'gold-crystal': 2 };
const kind = (id, name, size, stones, materials = {}, more) => ({ id, name, size, stones, long: 1.15, corners: 9, rough: 0.14, craters: 0, ore: 0.8, common: COMMON[id] ?? 1, materials, ...more });
export default {
  id: 'asteroids', name: 'Asteroids', one: 'Asteroid', folder: 'Asteroids', looks: 6,
  fields: [
    { k: 'size', label: 'Size', type: 'range', min: 5, max: 110, step: 1 }, { k: 'stones', label: 'Joined stones', type: 'range', min: 1, max: 7, step: 1 },
    { k: 'long', label: 'Length', type: 'range', min: 1, max: 2 }, { k: 'corners', label: 'Corners', type: 'range', min: 5, max: 16, step: 1 }, { k: 'rough', label: 'Roughness', type: 'range', min: 0, max: 0.35 },
    { k: 'craters', label: 'Craters', type: 'range', min: 0, max: 12, step: 1 },
    { k: 'materials', label: 'Materials', type: 'mix', table: 'materials' }, { k: 'ore', label: 'Amount of ore', type: 'range', min: 0.1, max: 2 },
    { k: 'common', label: 'How often in the game, among the same rarity', type: 'range', max: 10, step: 0.1 }
  ],
  rows: [
    kind('pebble', 'Pebble', 8, 1, {}, { corners: 6 }), kind('small', 'Small rock', 16, 1, {}, { corners: 7 }), kind('rock', 'Rock', 30, 3, {}, { craters: 2 }), kind('boulder', 'Boulder', 50, 4, {}, { craters: 5 }), kind('giant', 'Giant', 88, 6, {}, { craters: 9, corners: 11 }),
    kind('iron', 'Iron asteroid', 34, 3, { iron: 1 }), kind('crystal', 'Crystal asteroid', 34, 3, { crystal: 1 }, { rough: 0.2, corners: 7 }), kind('plasma', 'Plasma asteroid', 34, 3, { plasma: 1 }), kind('dark', 'Dark matter asteroid', 34, 3, { dark: 1 }, { corners: 6 }),
    kind('iron-crystal', 'Iron and crystal', 46, 4, { iron: 1, crystal: 1 }, { craters: 1 }), kind('plasma-dark', 'Plasma and dark matter', 46, 4, { plasma: 1, dark: 1 }, { craters: 1 }), kind('rich', 'Everything', 72, 6, { iron: 1, crystal: 1, plasma: 1, dark: 1 }, { craters: 2 }),
    kind('titanium', 'Titanium asteroid', 36, 3, { titanium: 1 }, { corners: 6, rough: 0.08 }), kind('uranium', 'Uranium asteroid', 32, 4, { uranium: 1 }, { rough: 0.22 }), kind('gold', 'Gold asteroid', 28, 3, { gold: 1 }), kind('amber', 'Blood amber asteroid', 38, 4, { amber: 1 }, { rough: 0.25, corners: 6 }), kind('heart', 'Heart of a star', 30, 2, { heart: 1 }, { corners: 12, rough: 0.05, ore: 0.6 }),
    kind('iron-titanium', 'Iron and titanium', 58, 5, { iron: 1, titanium: 1 }, { craters: 2 }), kind('gold-crystal', 'Gold and crystal', 42, 4, { gold: 1, crystal: 1 }),
    // Never met by chance, a fragment of a blueprint is inside (game/finds.js). Its ore is soft, so that every beam gets in
    kind('geode', 'Geode', 54, 5, { crystal: 1 }, { long: 1.05, corners: 14, rough: 0.05, ore: 1.6, common: 0 })
  ],
  look: asteroidSprite
};
