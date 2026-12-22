// Voidsector Slop: plugs the game's content into the engine. What can be passed is described in engine/extend.js
import { start, extend } from 'engine';
import sprites from './art/sprites.js';
import { KINDS, MARKS } from './art/parts.js';

extend({
  project: { hide: ['model', 'world', 'cutscenes'], empty: true },
  views: [{ id: 'ships', name: 'Ships', icon: 'pad', root: 'ships', load: () => import('./ships/view.js').then(m => m.createShipsView) }],
  parts: { kinds: KINDS, marks: MARKS },
  sprites
});
start({ first: 'ships' });
