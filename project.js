// Voidsector Slop: plugs the game's content into the engine and starts it on the Game view. What can be passed is described in engine/extend.js
import { start, extend } from 'engine';
import sprites from './art/sprites.js';
import effects from './art/effects.js';
import soundFolders, { uiSounds } from './sound/sounds.js';
import { SONGS, SITUATIONS } from './sound/music.js';
import skins from './ui/skins.js';
import elements from './ui/elements.js';
import screens from './ui/screens.js';
import * as data from './ui/data.js';

extend({
  project: { hide: ['model', 'world', 'cutscenes'] },
  views: [{ id: 'game', name: 'Game', icon: 'pad', root: 'game', load: () => import('./game/view.js').then(m => m.createGameView) }],
  sprites, effects, soundFolders, songs: SONGS, situations: SITUATIONS,
  skins, skin: 'terminal', elements, screens, sounds: uiSounds,
  values: data.values, numbers: data.numbers, texts: data.texts, conditions: data.conditions, commands: data.commands, sample: data.sample
});
start({ first: 'game' });
