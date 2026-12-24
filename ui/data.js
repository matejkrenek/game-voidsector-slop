// Values the UI shows and commands of its buttons
import { desktop, fullscreen } from 'engine';
import { telemetry } from '../game/telemetry.js';
import { language } from '../lang/index.js';
import { VERSION } from './changes.js';

export const values = { hp: { name: 'Hull', max: 100, value: 72 }, xp: { name: 'Experience', max: 100, value: 35 }, fuel: { name: 'Fuel', max: 170, value: 96 }, bullets: { name: 'Gun ammo loaded', max: 80, value: 52 }, rockets: { name: 'Rockets loaded', max: 6, value: 4 }, cargo: { name: 'Cargo', max: 260, value: 189 } };
export const numbers = { iron: ['Iron', 128, 999], crystal: ['Crystal', 46, 999], plasma: ['Plasma', 12, 999], dark: ['Dark matter', 3, 999], titanium: ['Titanium', 0, 999], uranium: ['Uranium', 0, 999], gold: ['Gold', 0, 999], amber: ['Blood amber', 0, 999], heart: ['Heart of a star', 0, 999], spare_bullets: ['Gun ammo in reserve', 320, 999], spare_rockets: ['Rockets in reserve', 24, 99] };

// Settings: 0 to 1, remembered in the browser
export const SETTINGS = { master: ['Celková hlasitost', 0.8], music: ['Hudba', 0.6], effects: ['Efekty', 0.8], interface: ['Rozhraní', 0.8], glow: ['Záře', 0.6], scanlines: ['Řádkování', 0.5] };
const SWITCHED = { fps: 0, mouse: 1, hints: 1, debug: 0, view: 0.5, telemetry: 0, asked: 0 };   // switches, 0 or 1, and view: how close the camera is in flight (game/zoom.js). mouse: the ship turns to the pointer, else A and D turn it. hints: lessons for a new player (game/lessons.js). debug: the developer mode (game/debug.js), it has no switch on the screens. telemetry: the player lets the game send what they have reached (game/telemetry.js), asked: they have answered that question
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
  radio: { name: 'Havran', text: 'Měl jsem mapu tohohle sektoru. Pak se sektor pohnul.', shown: 99, on: true },
  order: 'ROZCHOD',
  ally: { ours: false, at: [0.5, 0.45], r: 0.14, health: 0.8, speed: 0.7, engine: [0.5, 0.56], weapons: [{ id: 'bullets', name: 'Kanón', at: [0.45, 0.42] }, { id: 'rockets', name: 'Střela', at: [0.44, 0.47] }] },
  build: { at: 1, over: -1, adds: [{ id: 'cargo', name: '+100' }], say: { text: 'VYBER MÍSTO' }, cost: null, items: [['Chodba', 1, 0], ['Sklad', 30, 0], ['Hangár', 40, 15], ['Zbrojnice', 25, 5], ['Těžební prstenec', 40, 10]].map(([name, iron, crystal]) => ({ id: name, name, can: true, off: '', cost: [{ id: 'iron', have: 60, need: iron }, ...(crystal ? [{ id: 'crystal', have: 15, need: crystal }] : [])] })) },
  research: { name: 'Hangár', left: 74, part: 0.4, more: 1 }, pin: 'PŘIPNOUT', pins: [{ name: 'Kanón', cost: [{ id: 'iron', have: 9, need: 15 }], ready: false }],
  drive: { built: 2, stages: [['#ff6fb5', true], ['#8fd0ff', true], ['#9dff3c', true], ['#b48cff', false], ['#6fffe0', false]].map(([color, has]) => ({ color, has })) },
  step: { sign: 'factory', text: 'POSTAV TOVÁRNU [B]', cost: [{ id: 'iron', have: 42, need: 60 }, { id: 'crystal', have: 25, need: 25 }] },
  goal: { cost: [{ id: 'iron', have: 18, need: 30 }, { id: 'crystal', have: 10, need: 10 }], ready: false, home: null, tow: { way: 'tow', cargo: 45, left: 0 } },
  needs: [{ x: 0.3, y: 0.4, cost: [{ id: 'iron', need: 12, held: true }, { id: 'crystal', need: 5, held: false }] }],
  dock: { marks: [{ key: 'a', kind: 'block', name: 'Zbrojnice', sign: 'cannon', x: 0.6, y: 0.5, w: 0.2, h: 0.36 }], lit: 'a', panel: true, title: 'Zbrojnice', at: 1, gain: { key: 'sample', at: [0.64, 0.5], r: 0.1, from: [0.66, 0.46], list: [{ id: 'nitro', now: 215, next: 208, most: 215 }, { id: 'bullets', now: 20, next: 120, most: 120 }, { id: 'cannon', now: 0, next: 59, most: 59 }] }, rows: [{ as: 'gauge', group: 'Zásoby', sign: 'bullets', name: 'Střelivo', can: true, full: 0.4, after: 1, text: '48/120', cost: [{ id: 'iron', have: 30, need: 4 }] }, { as: 'tile', group: 'Kanóny', icon: 'twin', name: 'Dvojkanón', can: true, note: 'Kanón', cost: [{ id: 'iron', have: 30, need: 20 }, { id: 'crystal', have: 9, need: 5 }] }, { as: 'tile', group: 'Kanóny', icon: 'rail', name: 'Railgun', can: false, cost: [{ id: 'crystal', have: 9, need: 20 }] }] },
  sensor: { material: 'crystal', found: true, angle: -0.8, far: 920 }, spill: { angle: 1.2, far: 1840, n: 64 }, trail: { name: 'Kanón', angle: 2.4, far: 3100 },
  lesson: { keys: [['R', 'DRŽ A TĚŽ']], text: '', more: 'ULOMENÁ RUDA K LODI PŘILETÍ SAMA', way: null, done: false, t: 9, fade: 1 },
  actions: [{ key: 'R', text: 'TĚŽIT', fade: 1 }, { key: 'F', text: 'OBCHODOVAT', fade: 1 }, { key: 'N', text: 'NAVŠTÍVIT', fade: 1 }],
  scan: { x: 0.62, y: 0.4, r: 0.04, part: 0.6, able: true, inside: false, lost: false, web: null }, archive: { title: 'Materiály', at: 0, rows: [{ as: 'tile', icon: 'ore-iron', sign: 'iron', name: 'Železo', can: true, cost: [], about: 'Běžné' }, { as: 'tile', sign: 'unknown', name: '???', can: false, cost: [], about: 'Vytěž nebo naskenuj' }], entry: { key: 'materials/iron', icon: 'ore-iron', title: 'ŽELEZO', sub: 'Běžné', color: '#e8a56c', lines: [{ id: 'beam', name: 'Těžička', value: 'I' }, { id: 'cargo', name: 'V lodi', value: '30', side: 1 }] } }, notice: { id: 'research', title: 'VYZKOUMÁNO: KANÓN', text: '', t: 1, long: 5 },
  sun: { name: 'Výheň', color: '#ff8a30', angle: 0.4, far: 12400, said: 1 }, heat: { value: 0.62, limit: 0.5, degrees: 950, burns: true },
  zone: { id: '4', name: 'Radioaktivní mrak', said: 1, missing: ['JÁDRO ŠTÍTU II'], danger: 'RADIACE', burns: true, ahead: null },
  chart: { x: 0.3, y: 0.6, picture: null, hint: 2.4, marks: [{ x: 0.12, y: -0.2, r: 0.02, id: 'crystal', left: 1 }, { x: -0.3, y: 0.1, r: 0.02, id: 'iron', left: 0 }, { x: 0.2, y: 0.25, r: 0, id: 'fragment', left: 1 }] },
  visit: 'NAVŠTÍVIT', depth: 'NÍŽ', boss: { name: 'Královna úlu', part: 0.6, open: true, left: 0.7, word: 'ZRANITELNÁ', warns: false, t: 9 },
  trader: { angle: 0.6, far: 480, near: false, wants: 'crystal' },
  trade: { title: 'Osso', icon: 'xmas-bauble', at: 1, rows: [{ as: 'good', group: 'Konce křídel', icon: 'xmas-cane', name: 'Lízátka', can: true, cost: [{ id: 'iron', have: 30, need: 8 }] }, { as: 'good', group: 'Konce křídel', icon: 'xmas-bauble', name: 'Baňky', can: true, count: 1, cost: [{ id: 'iron', have: 30, need: 8 }, { id: 'crystal', have: 9, need: 2 }] }, { as: 'ask', group: 'Zeptat se', name: 'Odkud jsi?', cost: [], can: true }] },
  tally: [['Čas', '1:12:40'], ['Vzdálenost', '84,2 km'], ['Zničení nepřátelé', 17], ['Vytěžená ruda', 640], ['Spojenci', 2], ['Moduly základny', 4]],
  store: { iron: 30, crystal: 9 }, stored: 39, max_store: 100,
  feedback: { rates: { fun: 4, music: 5 }, topic: 'opinion', sent: false, note: '', bad: false, busy: false, boxes: {} }, asking: { text: 'BAVÍ TĚ HRA?', options: ['ANO', 'JDE TO', 'NE'], at: 0, of: 3, thanks: false, fade: 1 },
  version: VERSION, saved: true, finished: true, title: true, roll: 0.45, studio: { t: 4.4 },
  boot: { at: [0.5, 0.45], r: 0.14, lines: [{ id: 'nitro', side: 1, dy: -18, from: [0.5, 0.56], value: 215, part: 0.54, t: 9 }, { id: 'hp', side: 1, dy: 0, from: [0.5, 0.45], value: 84, part: 0.84, t: 9 }, { id: 'fuel', side: 1, dy: 18, from: [0.5, 0.45], value: 12, part: 0.12, low: true, t: 9 }, { id: 'bullets', side: -1, dy: 0, from: [0.45, 0.42], name: 'Kanón', t: 9 }] },
  powered: true, outage: { done: 0.6, held: true, touch: false, left: 8 },
  ship: { x: 0.5, y: 0.45, r: 0.06, scale: 1 / 270 }, heading: 0.7, fps: 60, abilities: { nitro: { on: true, wait: 0.7 }, light: { wait: 0 }, guard: { wait: 0 }, pulse: { wait: 0.35 }, scan: { wait: 0 }, cannon: { wait: 0 }, rockets: { wait: 0.8 } },
  contacts: [
    { x: 0.32, y: -0.38, kind: 'rock' }, { x: 0.5, y: -0.24, kind: 'rock' }, { x: -0.62, y: 0.18, kind: 'rock' }, { x: -0.2, y: 0.55, kind: 'rock' },
    { x: -0.42, y: -0.5, kind: 'enemy' }, { x: 0.58, y: 0.42, kind: 'station' }
  ]
});

// When an element is visible
export const conditions = { reachable: ['Answers of the player can be sent from here', () => telemetry.reachable], writing: ['The form Feedback has not been sent yet', d => !d.feedback?.sent], thanked: ['The form Feedback has been sent', d => !!d.feedback?.sent], asked: ['There are short questions in the HUD', d => !!d.asking && !d.asking.thanks], measured: ['The game can send what the player has reached', () => telemetry.able], windowable: ['The browser can show the whole screen', () => fullscreen.able && !desktop], app: ['The game runs as an app, not in a browser', () => !!desktop], armed: ['The ship has a weapon or the shockwave', d => ['pulse', 'cannon', 'rockets'].some(id => d.abilities?.[id])], panel: ['The list in the dock is open', d => !!d.dock?.panel], stored: ['There is something in the storage of the base', d => d.stored > 0], saved: ['There is a saved game', d => !!d.saved], finished: ['The saved game was finished', d => !!d.saved && !!d.finished], title: ['The title of the opening', d => !!d.title], stranger: ['Talking to a pilot not recruited yet', d => !d.ally?.ours], ours: ['Talking to a recruited pilot', d => !!d.ally?.ours], powered: ['The ship has power', d => d.powered !== false], based: ['The base stands', d => !!d.max_store], free: ['The ship has power and fuel and is in space', d => d.powered !== false && d.goal?.tow?.way !== 'tow' && !d.surface], visit: ['A planet can be visited or left', d => !!d.visit], pinnable: ['A recipe that can be pinned is chosen', d => !!d.pin], depth: ['Over a planet, it can fly lower or higher', d => !!d.depth] };

export const commands = {
  continue: { name: 'Continue the saved game' },   // game/save.js
  next: { name: 'Next line of an ally' },   // game/talk.js
  order: { name: 'Ally roams or flies with you' },   // game/allies.js
  recruit: { name: 'Recruit the pilot' },
  execute: { name: 'Execute the pilot' }, skip: { name: 'Skip the rescue or the flight to a planet' },   // game/execution.js
  visit: { name: 'Visit the planet, or leave it' }, depth: { name: 'Lower or higher over the planet' },   // game/visit.js
  build: { name: 'Build' }, home: { name: 'Without fuel: call the robots, or self-destruct' }, unbuild: { name: 'Back in the build mode', run: d => { d.build?.back?.(); } },   // game/builder.js, base.js
  dock: { name: 'Do what is chosen in the dock', run: d => d.dock?.use?.() }, back: { name: 'Back in the dock', run: d => { d.dock?.back?.(); } }, leave: { name: 'Leave the dock', run: d => { d.dock?.leave?.(); } },   // game/dock.js
  again: { name: 'New game without the opening' },   // game/view.js
  trade: { name: 'Do what is chosen at a merchant', run: d => d.trade?.use?.() }, tradeBack: { name: 'Back at a merchant', run: d => { d.trade?.back?.(); } },   // game/trade.js
  archive: { name: 'Do what is chosen in the archive', run: d => d.archive?.use?.() }, archiveBack: { name: 'Back in the archive' },   // game/archive.js
  pin: { name: 'Pin the chosen recipe, or take it off' },   // game/pins.js
  quit: { name: 'End the app', run: () => desktop?.quit() },
  fps: { name: 'FPS on or off', run() { setSetting('fps', settings.fps ? 0 : 1); } },
  mouse: { name: 'Steering with the mouse on or off', run() { setSetting('mouse', settings.mouse ? 0 : 1); } },
  hints: { name: 'Lessons for a new player on or off', run() { setSetting('hints', settings.hints ? 0 : 1); } },
  telemetry: { name: 'Sending of what the player has reached on or off', run: () => telemetry.answer(!settings.telemetry) },   // game/telemetry.js
  write: { name: 'Write into a field of the form Feedback' }, send: { name: 'Send the form Feedback' }, reply: { name: 'Answer a short question by the key of the button' },   // game/view.js
  allow: { name: 'Allow sending of what the player has reached' }, refuse: { name: 'Refuse it' },   // game/view.js
  language: { name: 'The next language', run: () => language.next() }   // lang/index.js
};
