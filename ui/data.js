// Values the UI shows and commands of its buttons

export const values = { hp: { name: 'Hull', max: 100, value: 72 }, xp: { name: 'Experience', max: 100, value: 35 }, fuel: { name: 'Fuel', max: 170, value: 96 }, bullets: { name: 'Gun ammo loaded', max: 80, value: 52 }, rockets: { name: 'Rockets loaded', max: 6, value: 4 }, cargo: { name: 'Cargo', max: 260, value: 189 } };
export const numbers = { iron: ['Iron', 128, 999], crystal: ['Crystal', 46, 999], plasma: ['Plasma', 12, 999], dark: ['Dark matter', 3, 999], spare_bullets: ['Gun ammo in reserve', 320, 999], spare_rockets: ['Rockets in reserve', 24, 99] };

// Settings: 0 to 1, remembered in the browser
export const SETTINGS = { master: ['Master volume', 0.8], music: ['Music', 0.6], effects: ['Effects', 0.8], interface: ['Interface', 0.8], glow: ['Glow', 0.6], scanlines: ['Scanlines', 0.5] };
const SWITCHED = { fps: 0, mouse: 1 };   // switches, 0 or 1. mouse: the ship turns to the pointer, else A and D turn it
const KEY = 'voidsector-settings';
export const settings = { ...Object.fromEntries(Object.entries(SETTINGS).map(([k, [, v]]) => [k, v])), ...SWITCHED };
try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem(KEY)) ?? {})) if (k in settings && v >= 0 && v <= 1) settings[k] = v; } catch {}
export const uiVolume = () => settings.master * settings.interface;
export const musicVolume = () => settings.master * settings.music;
export const effectsVolume = () => settings.master * settings.effects;
// Sets how loud the effects are heard, 0 to 1. The master volume goes up only when it is lower than that
export function setEffectsVolume(v) {
  if (v > settings.master) setSetting('master', v);
  setSetting('effects', settings.master ? v / settings.master : 0);
}
export const onSetting = new Set();   // functions called after every change
export function setSetting(key, value) {
  settings[key] = value;
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch {}
  for (const f of onSetting) f(key);
}

// Contacts of the compass: x, y from the ship (y down, 1 = the end of its range), kind 'rock' | 'planet' | 'enemy' | 'station'. heading in radians, 0 = north
export const sample = d => Object.assign(d, {
  radio: { name: 'Rook', text: 'I had a map of this sector. Then the sector moved.', shown: 99, on: true },
  order: 'ROAM FREE',
  ally: { ours: false, at: [0.5, 0.45], r: 0.14, health: 0.8, speed: 0.7, engine: [0.5, 0.56], weapons: [{ id: 'bullets', name: 'Cannon', at: [0.45, 0.42] }, { id: 'rockets', name: 'Missile', at: [0.44, 0.47] }] },
  core: { at: 0, turn() {}, list: [{ id: 'arrow', name: 'Arrow', hp: 0.3, cargo: 0.2, fuel: 0.4, nitro: 1 }, { id: 'dart', name: 'Dart', hp: 0.4, cargo: 0.3, fuel: 0.5, nitro: 0.9 }] },
  build: { at: 1, over: -1, adds: [{ id: 'cargo', name: '+100' }], say: { text: 'PICK A PLACE' }, cost: null, items: [['Corridor', 1, 0], ['Storage', 30, 0], ['Hangar', 40, 15], ['Armoury', 25, 5], ['Mining ring', 40, 10]].map(([name, iron, crystal]) => ({ id: name, name, can: true, off: '', cost: [{ id: 'iron', have: 60, need: iron }, ...(crystal ? [{ id: 'crystal', have: 15, need: crystal }] : [])] })) },
  goal: { cost: [{ id: 'iron', have: 18, need: 30 }, { id: 'crystal', have: 10, need: 10 }], ready: false, home: null, tow: { cargo: 45 } },
  dock: { marks: [{ key: 'a', kind: 'block', name: 'Armoury', sign: 'cannon', x: 0.6, y: 0.5, w: 0.2, h: 0.36 }], lit: 'a', panel: true, title: 'Armoury', at: 1, gain: { key: 'sample', at: [0.64, 0.5], r: 0.1, from: [0.66, 0.46], list: [{ id: 'nitro', now: 215, next: 208, most: 215 }, { id: 'bullets', now: 20, next: 120, most: 120 }, { id: 'cannon', now: 0, next: 59, most: 59 }] }, rows: [{ as: 'gauge', group: 'Supplies', sign: 'bullets', name: 'Gun ammo', can: true, full: 0.4, after: 1, text: '48/120', cost: [{ id: 'iron', have: 30, need: 4 }] }, { as: 'tile', group: 'Guns', icon: 'twin', name: 'Twin cannon', can: true, note: 'Cannon', cost: [{ id: 'iron', have: 30, need: 20 }, { id: 'crystal', have: 9, need: 5 }] }, { as: 'tile', group: 'Guns', icon: 'rail', name: 'Railgun', can: false, cost: [{ id: 'crystal', have: 9, need: 20 }] }] },
  trader: { angle: 0.6, far: 480, near: false },
  trade: { title: 'Osso', icon: 'xmas-bauble', at: 1, rows: [{ as: 'good', group: 'Wing tips', icon: 'xmas-cane', name: 'Candy canes', can: true, cost: [{ id: 'iron', have: 30, need: 8 }] }, { as: 'good', group: 'Wing tips', icon: 'xmas-bauble', name: 'Baubles', can: true, count: 1, cost: [{ id: 'iron', have: 30, need: 8 }, { id: 'crystal', have: 9, need: 2 }] }, { as: 'ask', group: 'Ask', name: 'Where are you from?', cost: [], can: true }] },
  tally: [['Time', '1:12:40'], ['Distance', '84.2 km'], ['Enemies destroyed', 17], ['Ore collected', 640], ['Allies', 2], ['Base modules', 4]],
  store: { iron: 30, crystal: 9 }, stored: 39, max_store: 100,
  saved: true, title: true, studio: { t: 4.4 },
  boot: { at: [0.5, 0.45], r: 0.14, lines: [{ id: 'nitro', side: 1, dy: -18, from: [0.5, 0.56], value: 215, part: 0.54, t: 9 }, { id: 'hp', side: 1, dy: 0, from: [0.5, 0.45], value: 84, part: 0.84, t: 9 }, { id: 'fuel', side: 1, dy: 18, from: [0.5, 0.45], value: 12, part: 0.12, low: true, t: 9 }, { id: 'bullets', side: -1, dy: 0, from: [0.45, 0.42], name: 'Cannon', t: 9 }] },
  powered: true, outage: { done: 0.6, held: true, touch: false, left: 8 },
  heading: 0.7, fps: 60, abilities: { nitro: { on: true, wait: 0.7 }, light: { wait: 0 }, pulse: { wait: 0.35 }, cannon: { wait: 0 }, rockets: { wait: 0.8 } },
  contacts: [
    { x: 0.32, y: -0.38, kind: 'rock' }, { x: 0.5, y: -0.24, kind: 'rock' }, { x: -0.62, y: 0.18, kind: 'rock' }, { x: -0.2, y: 0.55, kind: 'rock' },
    { x: -0.42, y: -0.5, kind: 'enemy' }, { x: 0.58, y: 0.42, kind: 'station' }
  ]
});

// When an element is visible
export const conditions = { panel: ['The list in the dock is open', d => !!d.dock?.panel], stored: ['There is something in the storage of the base', d => d.stored > 0], saved: ['There is a saved game', d => !!d.saved], title: ['The title of the opening', d => !!d.title], stranger: ['Talking to a pilot not recruited yet', d => !d.ally?.ours], ours: ['Talking to a recruited pilot', d => !!d.ally?.ours], powered: ['The ship has power', d => d.powered !== false], based: ['The base stands', d => !!d.max_store], free: ['The ship has power and fuel', d => d.powered !== false && !d.goal?.tow] };

export const commands = {
  continue: { name: 'Continue the saved game' },   // game/save.js
  next: { name: 'Next line of an ally' },   // game/talk.js
  order: { name: 'Ally roams or flies with you' },   // game/allies.js
  recruit: { name: 'Recruit the pilot' },
  execute: { name: 'Execute the pilot' }, skip: { name: 'Skip the rescue' },   // game/execution.js
  build: { name: 'Build, or back to the base without fuel' }, unbuild: { name: 'Back in the build mode', run: d => { d.build?.back?.(); } },   // game/builder.js, base.js
  dock: { name: 'Do what is chosen in the dock', run: d => d.dock?.use?.() }, back: { name: 'Back in the dock', run: d => { d.dock?.back?.(); } }, leave: { name: 'Leave the dock', run: d => { d.dock?.leave?.(); } },   // game/dock.js
  trade: { name: 'Do what is chosen at a merchant', run: d => d.trade?.use?.() }, tradeBack: { name: 'Back at a merchant', run: d => { d.trade?.back?.(); } },   // game/trade.js
  prevCore: { name: 'Previous core ship', run: d => { d.core?.turn(-1); } }, nextCore: { name: 'Next core ship', run: d => { d.core?.turn(1); } },
  fps: { name: 'FPS on or off', run() { setSetting('fps', settings.fps ? 0 : 1); } },
  mouse: { name: 'Steering with the mouse on or off', run() { setSetting('mouse', settings.mouse ? 0 : 1); } },
  fullscreen: {
    name: 'Fullscreen on or off',
    run() {
      if (!document.fullscreenEnabled) return false;
      (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(e => console.error(e));
    }
  }
};
