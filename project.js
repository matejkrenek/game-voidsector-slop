// Voidsector Slop: plugs the game's content into the engine. What can be passed is described in engine/extend.js
import { start, extend } from 'engine';
import sprites from './art/sprites.js';
import effects from './art/effects.js';
import { KINDS, MARKS } from './art/parts.js';
import { tables } from './data/tables.js';
import { GREEN, fonts, skins } from './ui/look.js';
import { elements } from './ui/elements.js';
import { screens } from './ui/screens.js';
import * as data from './ui/data.js';
import { soundFolders, uiSounds } from './sound/sounds.js';
import { showcase } from './ships/pictures.js';
import { SONGS, SITUATIONS } from './sound/music.js';

extend({
  project: { hide: ['model', 'world', 'cutscenes'], empty: true, ui: 'smooth', ground: GREEN.back, showcase, sheet: { back: '#060d09', ink: GREEN.ink, main: GREEN.main, dim: GREEN.dim, line: GREEN.line, font: '"Share Tech Mono", monospace' } },
  views: [
    { id: 'game', name: 'Game', icon: 'play', root: 'game', load: () => import('./game/view.js').then(m => m.createGameView) },
    { id: 'ships', name: 'Ships', icon: 'pad', root: 'ships', load: () => import('./ships/view.js').then(m => m.createShipsView) }
  ],
  parts: { kinds: KINDS, marks: MARKS },
  tables, sprites, effects, soundFolders, songs: SONGS, situations: SITUATIONS,
  fonts, skins, skin: 'phosphor', elements, screens, sounds: uiSounds,
  values: data.values, numbers: data.numbers, commands: data.commands, sample: data.sample
});
start({ first: 'game' });
