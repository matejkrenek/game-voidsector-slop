// Suns: enormous stars, each of them only once in the whole space. One lies near the start, the others some hundred kilometres from each other (game/cosmos.js). Planets, belts of asteroids and biomes lie on orbits around them.
// How they look is painted by space/sun.js, what their heat does to ships is in game/suns.js. A kilometre is 10 000 px
const sun = (id, name, r, dark, color, hot, corona, more) => ({ id, name, home: false, r, dark, color, hot, corona, grain: 1, spots: 0.4, cracks: 0, flares: 0.6, churn: 1, core: 1, heat: 1500, burns: 1, top: 5800, orbits: 8, belts: 0.25, biomes: {}, ...more });
export default {
  id: 'suns', name: 'Suns', one: 'Sun', note: 'Each one is in the whole space only once. Moving a sun or its orbits changes where planets of a saved game are.',
  fields: [
    { k: 'home', label: 'The one near the start', type: 'check' }, { k: 'r', label: 'Radius (px)', type: 'range', min: 300, max: 4000, step: 50 },
    { k: 'color', label: 'Colour', type: 'color' }, { k: 'dark', label: 'Dark places', type: 'color' }, { k: 'hot', label: 'Bright places', type: 'color' }, { k: 'corona', label: 'Corona', type: 'color' },
    { k: 'core', label: 'Light of the surface, 0 = black', type: 'range', max: 1 }, { k: 'grain', label: 'Size of the grain', type: 'range', min: 0.4, max: 3 }, { k: 'spots', label: 'Dark spots', type: 'range', max: 1 }, { k: 'cracks', label: 'Glowing cracks', type: 'range', max: 1 }, { k: 'flares', label: 'Flares', type: 'range', max: 1 }, { k: 'churn', label: 'How fast it boils', type: 'range', max: 3 },
    { k: 'heat', label: 'Its heat reaches from the surface (px)', type: 'range', min: 200, max: 4000, step: 50 }, { k: 'burns', label: 'How fast it burns ships', type: 'range', max: 4 }, { k: 'top', label: 'Temperature on the surface (°C)', type: 'range', min: 1000, max: 40000, step: 100 },
    { k: 'orbits', label: 'Orbits', type: 'range', min: 1, max: 14, step: 1 }, { k: 'belts', label: 'How many of them are belts of asteroids', type: 'range', max: 1 },
    { k: 'biomes', label: 'Biomes at home around it, not rare there', type: 'mix', table: 'biomes', max: 5 }
  ],
  rows: [
    sun('ember', 'Forge', 1200, '#8a2408', '#f07818', '#ffd87a', '#ff8a30', { home: true, orbits: 9 }),
    sun('king', 'Red King', 2600, '#4a0a0c', '#b8281c', '#ff8a5a', '#e03a24', { grain: 2.2, spots: 0.7, flares: 1, churn: 0.6, heat: 2000, burns: 0.8, top: 3400, orbits: 10, biomes: { graveyard: 3, fallout: 1, rocks: 1 } }),
    sun('lady', 'White Lady', 520, '#7aa8d8', '#d8ecff', '#ffffff', '#a8d0ff', { grain: 0.5, spots: 0, flares: 0.3, churn: 2, heat: 2400, burns: 2.2, top: 25000, orbits: 6, biomes: { cradle: 2, garden: 2 } }),
    sun('sister', 'Blue Sister', 1800, '#102a8a', '#2f7cf0', '#c8f0ff', '#4a9cff', { grain: 1.3, spots: 0.2, flares: 0.9, churn: 1.6, heat: 2200, burns: 1.6, top: 18000, orbits: 10, biomes: { garden: 3, cradle: 1, scrap: 1 } }),
    sun('venom', 'Venom', 1400, '#12400c', '#5cb81c', '#e8ff8a', '#8ae030', { spots: 0.6, flares: 0.8, heat: 1700, top: 6600, biomes: { fallout: 4, rocks: 1 } }),
    sun('eclipse', 'Black Sun', 1500, '#050308', '#1c0f2a', '#c88aff', '#a050ff', { core: 0.12, spots: 0, cracks: 0.12, flares: 1, churn: 1.4, heat: 2000, burns: 1.4, top: 12000, orbits: 9, biomes: { cradle: 3, graveyard: 1 } }),
    sun('cinder', 'Dying One', 1000, '#180c0c', '#3a1a16', '#ff9a3c', '#c8401c', { core: 0.5, spots: 0.2, cracks: 1, flares: 0.15, churn: 0.3, heat: 900, burns: 0.6, top: 1900, orbits: 7, belts: 0.5, biomes: { vein: 3, scrap: 2, rocks: 1 } })
  ]
};
