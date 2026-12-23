// Voidsector Slop: plugs the game's content into the engine. What can be passed is described in engine/extend.js
import { start, extend } from 'engine';
import sprites from './art/sprites.js';
import effects from './art/effects.js';
import { KINDS, MARKS } from './art/parts.js';
import { CELL, KINDS as BLOCKS, LINK } from './art/blocks.js';
import { COLORS, RED } from './art/colors.js';
import { tables } from './data/tables.js';
import { dialogues } from './data/dialogues/index.js';
import { characters } from './data/characters.js';
import { GREEN, fonts, skins } from './ui/look.js';
import { elements } from './ui/elements.js';
import { screens } from './ui/screens.js';
import * as data from './ui/data.js';
import { soundFolders, uiSounds } from './sound/sounds.js';
import { showcase } from './ships/pictures.js';
import { SONGS, SITUATIONS } from './sound/music.js';
import { makeLevels } from './ships/levels.js';
import { edits } from './data/edits.js';

extend({
  project: { hide: ['model', 'world'], empty: true, ui: 'smooth', ground: GREEN.back, showcase, sheet: { back: '#060d09', ink: GREEN.ink, main: GREEN.main, dim: GREEN.dim, line: GREEN.line, font: '"Voidsector Mono", monospace' } },
  views: [
    { id: 'cutscenes', name: 'Cutscenes', icon: 'film', root: 'cutscenes', load: () => import('./films/view.js').then(m => m.createFilmsView) },
    { id: 'game', name: 'Game', icon: 'play', root: 'game', load: () => import('./game/view.js').then(m => m.createGameView) },
    { id: 'ships', name: 'Ships', icon: 'pad', root: 'ships', load: () => import('./ships/view.js').then(m => m.createShipsView) },
    { id: 'buildings', name: 'Buildings', icon: 'cube', root: 'buildings', load: () => import('./buildings/view.js').then(m => m.createBuildingsView) },
    { id: 'biomes', name: 'Biomes', icon: 'biome', root: 'biomes', load: () => import('./biomes/view.js').then(m => m.createBiomesView) }
  ],
  edits, parts: { kinds: KINDS, marks: MARKS },
  building: { cell: CELL, kinds: BLOCKS, link: LINK.id, looks: { [RED.P]: Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [c, RED[k]])) } },
  tables, dialogues, characters, speech: { pack: './sound/voice/speech', made: './sound/voice/spoken.js', lang: 'cs', volume: data.voicesVolume }, talkActions: { shop: 'Open the shop' }, sprites, effects, soundFolders, songs: SONGS, situations: SITUATIONS,
  fonts, skins, skin: 'phosphor', elements, screens, sounds: uiSounds,
  values: data.values, numbers: data.numbers, commands: data.commands, conditions: data.conditions, sample: data.sample
});
makeLevels();
start({ first: 'game', play: 'game' });
