// Data of the game. Definitions such as materials are edited in the Database view, asteroids and planets are generated sprites in the Sprites view. Format in engine/lib/tables.js, the game reads it with rowOf('materials', 'iron')
import materials from './materials.js';
import enemies from './enemies.js';
import asteroids from './asteroids.js';
import planets from './planets.js';

export const tables = [materials, enemies, asteroids, planets];
