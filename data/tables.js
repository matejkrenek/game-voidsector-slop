// Data of the game. Definitions (materials, weapons, ships, abilities) are edited in the Database view, asteroids and planets are generated sprites in the Sprites view.
// Format in engine/lib/tables.js, the game reads it with rowOf('materials', 'iron')
import materials from './materials.js';
import weapons from './weapons.js';
import ships from './ships.js';
import abilities from './abilities.js';
import enemies from './enemies.js';
import blocks from './blocks.js';
import asteroids from './asteroids.js';
import planets from './planets.js';

export const tables = [materials, weapons, ships, abilities, enemies, blocks, asteroids, planets];
