// Default screens of the game. They have no background, the space behind them is drawn by the game (game/view.js). The UI view edits them, an edited one wins over these
import { createElement } from 'engine';

const make = list => list.map(([id, type, more]) => createElement(type, { id, ...more }));
const at = (a, x, y, w, h, more) => ({ a, x, y, w, h, ...more });
const crt = id => [id, 'crt', { name: 'CRT screen', lock: true }];
const fps = id => [id, 'text', { name: 'Frames per second', text: '{fps} FPS', font: 'tiny', tone: 'dim', edge: 'none', align: 0.5, ...at('ct', 0, 8, 60, 12) }];

export const screens = () => [
  {
    id: 'menu', name: 'Main menu', music: 'menu', els: make([
      ['m-logo', 'logo', { name: 'Logo', ...at('lc', 44, -43, 146, 66) }],
      ['m-play', 'button', { name: 'New game', text: 'NEW GAME', font: 'text', action: 'go:hud', ...at('lc', 44, 18, 146, 20), snd: { press: 'start-game' }, enter: 'fade' }],
      ['m-settings', 'button', { name: 'Settings', text: 'SETTINGS', font: 'text', action: 'go:settings', ...at('lc', 44, 42, 146, 20), enter: 'fade' }],
      fps('m-fps'),
      crt('m-crt')
    ])
  },
  {
    id: 'settings', name: 'Settings', music: 'menu', els: make([
      ['s-title', 'text', { name: 'Title', text: 'SETTINGS', font: 'text', edge: 'none', ...at('cc', -115, -112, 200, 24) }],
      ['s-sound', 'text', { name: 'Sound', text: 'SOUND', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', -115, -78, 200, 14) }],
      ...['master', 'music', 'effects', 'interface'].map((value, i) => ['s-' + value, 'slider', { name: value[0].toUpperCase() + value.slice(1), value, ...at('cc', -115, -52 + i * 34, 200, 24) }]),
      ['s-display', 'text', { name: 'Display', text: 'DISPLAY', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', 115, -78, 200, 14) }],
      ...['glow', 'scanlines'].map((value, i) => ['s-' + value, 'slider', { name: value[0].toUpperCase() + value.slice(1), value, ...at('cc', 115, -52 + i * 34, 200, 24) }]),
      ['s-full', 'toggle', { name: 'Fullscreen', ...at('cc', 115, 12, 200, 16) }],
      ['s-back', 'button', { name: 'Back', text: 'BACK', font: 'small', look: 'solid', align: 0.5, key: 'Esc', action: 'go:menu', ...at('cc', -180, 100, 70, 20), snd: { press: 'back' } }],
      fps('s-fps'),
      crt('s-crt')
    ])
  },
  // Level and compass are hidden for now, the eye in the UI view shows them again. Esc works without a hint on the screen
  {
    id: 'hud', name: 'HUD', music: 'drift', els: make([
      ['h-level', 'text', { name: 'Level', hide: true, text: 'LEVEL {level}', font: 'text', edge: 'none', ...at('lt', 18, 13, 90, 17) }],
      ['h-xp', 'bar', { name: 'Experience', hide: true, value: 'xp', label: '', parts: 0, ...at('lt', 18, 33, 90, 3) }],
      ...['iron', 'crystal', 'plasma', 'dark'].map((value, i) => ['h-' + value, 'material', { name: value === 'dark' ? 'Dark matter' : value[0].toUpperCase() + value.slice(1), value, ...at('rt', -18, 13 + i * 15, 112, 15) }]),
      ['h-hull', 'bar', { name: 'Hull', value: 'hp', label: 'HULL', parts: 20, ...at('lb', 18, -16, 104, 20) }],
      // Fuel over the hull on the left, ammo on the right, cargo under the materials
      ['h-fuel', 'bar', { name: 'Fuel', value: 'fuel', label: 'FUEL', parts: 20, ...at('lb', 18, -42, 104, 20) }],
      ['h-cargo', 'stock', { name: 'Cargo', value: 'cargo', ...at('rt', -18, 77, 112, 15) }],
      ['h-bullets', 'stock', { name: 'Gun ammo', value: 'bullets', ...at('rb', -18, -31, 112, 15) }],
      ['h-rockets', 'stock', { name: 'Rockets', value: 'rockets', ...at('rb', -18, -16, 112, 15) }],
      ['h-compass', 'compass', { name: 'Compass', hide: true, ...at('cb', 0, -12, 80, 80) }],
      ['h-menu', 'button', { name: 'Back to menu', text: 'MENU', look: 'none', key: 'Esc', action: 'go:menu', ...at('rb', 0, 0, 0, 0), snd: { press: 'back' } }],
      fps('h-fps'),
      crt('h-crt')
    ])
  }
];
