// Voidsector Slop: plugs the game's content into the engine. What can be passed is described in engine/extend.js
import { start, extend } from 'engine';
import sprites from './art/sprites.js';

extend({
  project: { hide: ['model', 'world', 'cutscenes'], empty: true },
  sprites
});
start({ first: 'sprites' });
