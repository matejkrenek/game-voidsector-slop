// Biomes: patches of another kind of space, edited in the Biomes view (biomes/view.js). Where they lie is computed by engine/2d/biomes.js, what is in them by game/field.js.
// Materials will be rarer or richer by biome through `kinds`: each kind of asteroid has materials of its own. `from` lets a biome begin only far from the start
export default {
  id: 'biomes', name: 'Biomes', one: 'Biome', view: 'biomes',
  fields: [
    { k: 'common', label: 'How often, 1 = everywhere', type: 'range', max: 1 }, { k: 'size', label: 'Radius (px)', type: 'range', min: 200, max: 1400, step: 10 },
    { k: 'from', label: 'Never nearer to the start (px)', type: 'range', max: 30000, step: 100 }, { k: 'first', label: 'One is always this far from the start (px), 0 = none', type: 'range', max: 10000, step: 100 },
    { k: 'crowd', label: 'Asteroids in a square of 480 px', type: 'range', max: 200, step: 1 }, { k: 'gap', label: 'Least gap between them (px)', type: 'range', max: 80, step: 1 },
    { k: 'kinds', label: 'Kinds of asteroids', type: 'mix', table: 'asteroids', max: 5 }
  ],
  rows: [
    { id: 'rocks', name: 'Asteroid field', common: 0.35, size: 620, from: 900, first: 1700, crowd: 110, gap: 4, kinds: { giant: 0.7, boulder: 3, rock: 3, small: 1.5, pebble: 1, iron: 1, crystal: 0.4, 'iron-crystal': 0.3 } }
  ]
};
