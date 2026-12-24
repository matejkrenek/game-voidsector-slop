// All sprites of the game: extend({ sprites }). Folders are those of the list in the Sprites view
import hulls from './hulls.js';
import parts from './parts.js';
import enemyHulls from './enemy-hulls.js';
import bosses from './bosses.js';
import enemyParts from './enemy-parts.js';
import bossParts from './boss-parts.js';
import flames from './flames.js';
import shots from './shots.js';
import ores from './ores.js';
import goods from './goods.js';
import rescue from './rescue.js';
import merchants from './merchants.js';
import decorations from './decorations.js';
import cosmic from './decorations-cosmic.js';
import homie from './decorations-homie.js';
import fragments from './fragments.js';
import arenas from './arenas.js';
import blocks, { HEADS, LINK, RING, ROOFS } from './blocks.js';
import { dressed } from './block-looks.js';

export default [...hulls, ...parts, ...enemyHulls, ...bosses, ...enemyParts, ...bossParts, ...flames, ...shots, ...ores, ...goods, ...rescue, ...merchants, ...decorations, ...cosmic, ...homie, ...fragments, ...arenas, ...dressed([...blocks, ...HEADS, LINK, ...ROOFS]), ...RING];
