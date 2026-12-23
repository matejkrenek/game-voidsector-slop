// All sprites of the game: extend({ sprites }). Folders are those of the list in the Sprites view
import hulls from './hulls.js';
import parts from './parts.js';
import enemies from './enemies.js';
import flames from './flames.js';
import shots from './shots.js';
import ores from './ores.js';

export default [...hulls, ...parts, ...enemies, ...flames, ...shots, ...ores];
