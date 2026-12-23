// Data of the game, edited in the Database view. Format in engine/lib/tables.js, the game reads it with rowOf('materials', 'iron')
import materials from './materials.js';
import asteroids from './asteroids.js';
import planets from './planets.js';

export const tables = [materials, asteroids, planets];
