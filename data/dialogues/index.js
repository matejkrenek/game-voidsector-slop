// The tree of everything that is said, edited in the Story view. Format in engine/story/dialogues.js. One file = one root
import allies from './allies.js';
import enemies from './enemies.js';
import landmarks from './landmarks.js';
import merchants from './merchant.js';
import story from './story.js';

export const dialogues = [allies, enemies, merchants, story, landmarks];
