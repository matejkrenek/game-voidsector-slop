// Default screens of the game. The UI view edits them, an edited one wins over these
import { createElement } from 'engine';

const make = list => list.map(([id, type, more]) => createElement(type, { id, ...more }));
const at = (a, x, y, w, h, more) => ({ a, x, y, w, h, ...more });
const back = id => [id, 'space', { name: 'Simple space', lock: true }], crt = id => [id, 'crt', { name: 'CRT screen', lock: true }];

export const screens = () => [
  {
    id: 'menu', name: 'Main menu', music: 'menu', els: make([
      back('m-space'),
      ['m-radar', 'radar', { name: 'Radar behind', ...at('rc', -40, 0, 270, 270), power: 0.35 }],
      ['m-logo', 'logo', { name: 'Logo', ...at('lc', 44, -76, 230, 104) }],
      ['m-play', 'button', { name: 'New game', text: 'NEW GAME', action: 'go:hud', ...at('lc', 44, 26, 230, 30), snd: { press: 'crt-start' }, enter: 'fade' }],
      ['m-settings', 'button', { name: 'Settings', text: 'SETTINGS', action: 'go:settings', ...at('lc', 44, 62, 230, 30), enter: 'fade' }],
      crt('m-crt')
    ])
  },
  {
    id: 'settings', name: 'Settings', music: 'menu', els: make([
      back('s-space'),
      ['s-title', 'text', { name: 'Title', text: 'SETTINGS', font: 'text', edge: 'none', ...at('cc', -115, -112, 200, 24) }],
      ['s-sound', 'text', { name: 'Sound', text: 'SOUND', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', -115, -78, 200, 14) }],
      ...['master', 'music', 'effects', 'interface'].map((value, i) => ['s-' + value, 'slider', { name: value[0].toUpperCase() + value.slice(1), value, ...at('cc', -115, -52 + i * 34, 200, 24) }]),
      ['s-display', 'text', { name: 'Display', text: 'DISPLAY', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', 115, -78, 200, 14) }],
      ...['glow', 'scanlines'].map((value, i) => ['s-' + value, 'slider', { name: value[0].toUpperCase() + value.slice(1), value, ...at('cc', 115, -52 + i * 34, 200, 24) }]),
      ['s-full', 'toggle', { name: 'Fullscreen', ...at('cc', 115, 12, 200, 16) }],
      ['s-back', 'button', { name: 'Back', text: 'BACK', font: 'small', look: 'solid', align: 0.5, key: 'Esc', action: 'go:menu', ...at('cc', -180, 100, 70, 20), snd: { press: 'crt-back' } }],
      crt('s-crt')
    ])
  },
  {
    id: 'hud', name: 'HUD', music: 'drift', els: make([
      back('h-space'),
      ['h-level', 'text', { name: 'Level', text: 'LEVEL {level}', font: 'text', edge: 'none', ...at('lt', 18, 13, 90, 17) }],
      ['h-xp', 'bar', { name: 'Experience', value: 'xp', label: '', parts: 0, ...at('lt', 18, 33, 90, 3) }],
      ...['iron', 'crystal', 'plasma', 'dark'].map((value, i) => ['h-' + value, 'material', { name: value === 'dark' ? 'Dark matter' : value[0].toUpperCase() + value.slice(1), value, ...at('rt', -18, 13 + i * 15, 112, 15) }]),
      ['h-hull', 'bar', { name: 'Hull', value: 'hp', label: 'HULL', parts: 20, ...at('lb', 18, -18, 180, 34) }],
      ['h-compass', 'compass', { name: 'Compass', ...at('cb', 0, -10, 124, 124) }],
      ['h-menu', 'button', { name: 'Back to menu', text: 'MENU', look: 'hint', key: 'Esc', action: 'go:menu', ...at('rb', -18, -16, 62, 18), snd: { press: 'crt-back' } }],
      crt('h-crt')
    ])
  }
];
