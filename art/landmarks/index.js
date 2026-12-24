// Drawings of large places on planets, one file per kind. What each of them is in the game is in data/landmarks.js, game/landmarks.js puts them there.
// { id, w, h: px of the low map, make(o, ground): the drawing in relief (space/relief.js), ground = tones of the planet. If it wants: over(o): a second one above the ship, live(g, p, t): what moves there, p(u, v) = a place of the drawing in the world, pads: [[x, y]] where enemies start }
import bones from './bones.js';
import enemies from './enemies.js';
import humans from './humans.js';
import monuments from './monuments.js';

export const LANDMARKS = new Map([...humans, ...monuments, ...enemies, ...bones].map(d => [d.id, d]));
