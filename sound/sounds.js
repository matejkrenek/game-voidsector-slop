// Sounds of the game by folder of the Sounds view, all computed. Format in engine/sound/synth.js. Do not change ids, edits are stored by them
import ui from './interface.js';
import movement from './movement.js';
import shooting from './shooting.js';
import impacts from './impacts.js';
import mining from './mining.js';
import progress from './progress.js';
import alerts from './alerts.js';
import base from './base.js';
import radio from './radio.js';
import rescue from './rescue.js';
import merchant from './merchant.js';
import suns from './suns.js';

export const soundFolders = { 'Interface': ui, 'Movement': movement, 'Shooting': shooting, 'Hits and explosions': impacts, 'Mining': mining, 'Progress': progress, 'Alerts': alerts, 'Base': base, 'Radio': radio, 'Rescue': rescue, 'Merchants': merchant, 'Suns': suns };

// Which sound the UI plays when. The Sounds tab of the UI view can change it
export const uiSounds = {
  common: { Buttons: { press: ['Press', 'click'], hover: ['Hover', 'hover'], tick: ['Slider step', 'slider-step'] }, Slots: { deny: ['Cannot be used', 'error'] }, 'In game': { hurt: ['Losing health', 'hit-hull'], heal: ['Gaining health', 'repair'], low: ['Low health', 'alarm-hull'], level: ['New level', 'level-up'] } },
  open: { settings: 'open-window', hud: 'open-window', talk: '', trade: '', execution: '', rescue: '', visit: '', opening: '', studio: '', menu: 'open-window', core: 'open-window', dock: 'open-window', place: '', over: '' },
  hover: ['slider', 'toggle', 'dock']
};
