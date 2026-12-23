// Data of the game. Definitions (materials, weapons, ships, their parts, fuel and ammo, abilities, tools, cutscenes) are edited in the Database view, asteroids, planets and the background of space are generated sprites in the Sprites view.
// Format in engine/lib/tables.js, the game reads it with rowOf('materials', 'iron')
import materials from './materials.js';
import goods from './goods.js';
import rarities from './rarities.js';
import weapons from './weapons.js';
import ships from './ships.js';
import sizes from './sizes.js';
import parts from './parts.js';
import supplies from './supplies.js';
import abilities from './abilities.js';
import tools from './tools.js';
import moves from './moves.js';
import blasts from './blasts.js';
import jumps from './jumps.js';
import enemies from './enemies.js';
import blocks from './blocks.js';
import upgrades from './upgrades.js';
import robots from './robots.js';
import services from './services.js';
import sites from './sites.js';
import zones from './zones.js';
import blueprints from './blueprints.js';
import strongholds from './strongholds.js';
import decorations from './decorations.js';
import impacts from './impacts.js';
import films from './films.js';
import biomes from './biomes.js';
import suns from './suns.js';
import modules from './modules.js';
import asteroids from './asteroids.js';
import planets from './planets.js';
import auroras from './auroras.js';
import galaxies from './galaxies.js';
import nebulae from './nebulae.js';
import stars from './stars.js';
import skies from './skies.js';

export const tables = [materials, goods, rarities, weapons, ships, sizes, parts, upgrades, supplies, abilities, jumps, tools, moves, blasts, impacts, enemies, blocks, strongholds, robots, services, sites, zones, blueprints, decorations, films, suns, biomes, modules, asteroids, planets, skies, auroras, galaxies, nebulae, stars];
