// Default screens. User edits are in the database (collection ui) and win if they have the same VERSION; do not change screen ids
import { createElement as create, VERSION } from 'engine';

const screen = (id, name, under, ...els) => ({ id, name, under, pan: 0, music: '', v: VERSION, els: els.flat().map((e, i) => ({ id: id + 'v' + VERSION + '-' + i, ...e })) });
const E = (type, name, a, x, y, w, h, more) => create(type, { name, a, x, y, w, h, ...more });
const T = (name, a, x, y, w, h, text, font, more) => E('text', name, a, x, y, w, h, { text, font, edge: 'outline', ...more });
const B = (text, a, x, y, w, action, more) => E('button', text, a, x, y, w, 26, { text, look: 'solid', align: 0.5, action, ...more });
const list = (a, x, y, gap, items, more) => items.map(([text, action], i) => E('button', text, a, x, y + i * gap, 170, 20, { text, action, enter: 'left', ...more }));
const hint = (text, key, a, x, y, action, more) => E('button', text, a, x, y, 90, 15, { look: 'hint', text, key, action, align: a[0] === 'r' ? 1 : 0, ...more });
const GREEN = '#41ff7a', SOFT = '#c9ffd8', GOLD = '#ffd76a';
const dark = (power, more) => E('shade', 'Darkening', 'cc', 0, 0, 60, 40, { power, enter: 'fade', color: '#04080c', ...more });

export default () => [
  screen('hud', 'Flight', '',
    E('shade', 'Red edges', 'cc', 0, 0, 60, 40, { color: '#a3121c', power: 0.8, vignette: true, show: 'low', idle: 'pulse' }),
    E('bar', 'Hull', 'lt', 8, 8, 132, 15, { value: 'hp', color: '#ff5c5c', label: '{hp}' }),
    E('bar', 'Shield', 'lt', 8, 24, 104, 10, { value: 'shield', color: '#5fd0ff' }),
    E('bar', 'Hold', 'lt', 8, 40, 82, 8, { value: 'cargo', color: '#c9a27c' }),
    T('Hold in numbers', 'lt', 94, 37, 70, 13, '{cargo}/{max_cargo}', 'digits'),
    E('materials', 'In the hold', 'lt', 8, 51, 160, 14, { from: 'hold' }),
    T('Goal', 'ct', 0, 4, 300, 19, '{goal}', 'big', { align: 0.5, color: GREEN }),
    E('bar', 'Jump drive', 'ct', 0, 25, 170, 9, { value: 'charge', color: GREEN, show: 'charging' }),
    E('bar', 'Station', 'ct', 0, 36, 120, 8, { value: 'station', color: '#ffaa00', show: 'stationHit' }),
    T('Alert', 'ct', 0, 58, 420, 28, '{alert}', 'title', { align: 0.5, color: '#ffaa00', show: 'alert' }),
    T('Boss name', 'cb', 0, -66, 260, 13, '{boss_name}', 'text', { align: 0.5, show: 'boss' }),
    E('bar', 'Boss', 'cb', 0, -54, 260, 11, { value: 'boss', color: '#d08cff', show: 'boss' }),
    T('Sector', 'rt', -8, 5, 200, 14, '{sector}/8 {place}', 'text', { align: 1, color: SOFT }),
    T('Threat', 'rt', -8, 19, 120, 13, 'Threat {threat}', 'small', { align: 1, tone: 'dim' }),
    E('materials', 'Stored', 'rt', -8, 34, 170, 14, { from: 'bank', align: 1 }),
    E('radar', 'Radar', 'rb', -8, -12, 88, 88),
    E('modules', 'Modules', 'lb', 8, -28, 180, 20, { cols: 10 }),
    T('Level', 'lb', 8, -6, 60, 13, 'Level {level}', 'digits', { color: '#8affb0' }),
    E('slot', 'Dash', 'cb', -23, -14, 30, 30, { icon: 'model:mod-engine', cd: 'cd2', key: 'Space', action: 'do:dash' }),
    E('slot', 'Ability', 'cb', 23, -14, 30, 30, { icon: 'icon:star', cd: 'cd3', key: 'E', action: 'do:ability' }),
    T('Prompt', 'cc', 0, 62, 260, 19, '{prompt}', 'big', { align: 0.5, color: GOLD, show: 'prompt', idle: 'float' }),
    E('button', 'Dock', 'cc', 0, 84, 80, 15, { look: 'hint', text: 'Dock', key: 'F', align: 0.5, action: 'do:dock', show: 'prompt' }),
    E('bar', 'Experience', 'cb', 0, 0, 640, 4, { value: 'xp', color: '#41ff7a', wide: true }),
    hint('Pause', 'Esc', 'rb', -104, -10, 'go:pause')
  ),
  screen('level', 'New module', '', dark(0.62), E('shade', 'Edges', 'cc', 0, 0, 60, 40, { power: 0.9, vignette: true, enter: 'fade' }),
    T('Heading', 'ct', 0, 28, 400, 28, '{level_title}', 'title', { align: 0.5, color: GREEN, enter: 'pop' }),
    T('Sub', 'ct', 0, 58, 300, 14, 'Choose a module', 'text', { align: 0.5, tone: 'dim', enter: 'fade' }),
    [0, 1, 2].map(n => E('module', 'Module ' + (n + 1), 'cc', (n - 1) * 154, -2, 140, 170, { from: 'cards', n, key: String(n + 1), action: 'do:pick' + (n + 1), enter: 'up' })),
    E('modules', 'Modules', 'cb', 0, -18, 200, 40, { cols: 12, enter: 'fade' }),
    hint('Reroll ({rerolls})', 'R', 'rb', -8, -8, 'do:reroll', { show: 'canReroll', w: 120 })
  ),
  screen('dock', 'Docked', '', dark(0.7), E('panel', 'Window', 'cc', 0, 4, 600, 306, { enter: 'up' }),
    T('Heading', 'cc', -196, -126, 180, 28, 'Docked', 'title', { color: GREEN, enter: 'pop' }),
    E('materials', 'Stored', 'cc', 190, -126, 190, 14, { from: 'bank', align: 1 }),
    [0, 1, 2].map(n => E('module', 'Goods ' + (n + 1), 'cc', -219 + n * 143, -4, 140, 176, { from: 'goods', n, key: String(n + 1), action: 'do:buy' + (n + 1), enter: 'up' })),
    B('Repair {repair}', 'cc', 225, -76, 126, 'do:fix'), T('Hull', 'cc', 225, -54, 132, 14, '{hull_text}', 'small', { align: 0.5, tone: 'dim' }),
    B('Restock {restock}', 'cc', 225, -28, 126, 'do:restock'),
    B('Jump', 'cc', 225, 40, 126, 'do:jump', { color: '#2f8a4e', show: 'jumpReady', key: 'J', idle: 'float' }),
    B('Undock', 'cc', 225, 72, 126, 'go:hud', { key: 'F' }),
    E('modules', 'Modules', 'cc', -180, 118, 200, 20, { cols: 12 }), hint('Back', 'Esc', 'cc', 246, 128, 'go:hud')
  ),
  screen('map', 'Star map', '', dark(0.93), T('Heading', 'ct', 0, 14, 400, 28, 'Star map', 'title', { align: 0.5, color: GREEN, enter: 'pop' }), E('starmap', 'Map', 'cc', 0, 8, 590, 230, { enter: 'fade' }), E('materials', 'Stored', 'rb', -10, -10, 190, 14, { from: 'bank', align: 1 }), E('modules', 'Modules', 'lb', 10, -10, 200, 20, { cols: 12 })),
  screen('pause', 'Pause', '', dark(0.5), dark(0.9, { side: 'l' }),
    T('Heading', 'lc', 52, -84, 300, 56, 'Pause', 'huge', { color: GREEN, enter: 'left' }),
    list('lc', 60, -28, 24, [['Continue', 'go:hud'], ['How to play', 'go:help'], ['Give up the run', 'do:quit']]),
    E('modules', 'Modules', 'lc', 60, 70, 200, 40, { cols: 10, enter: 'fade' }), hint('Back', 'Esc', 'rb', -8, -8, 'go:hud')
  ),
  screen('help', 'How to play', '', dark(0.75), E('panel', 'Window', 'cc', 0, 0, 500, 290, { enter: 'up' }), T('Heading', 'cc', 0, -118, 400, 28, 'How to play', 'title', { align: 0.5, color: GREEN }),
    T('Text', 'cc', 0, 4, 450, 206, 'Mine the glowing green rocks for flux cells and bring them to the station. With enough flux the jump drive starts charging: protect the station until it is ready, then dock and jump. Eight jumps lead home.\n\nMove: WASD   Aim: mouse   Shoot: left button\nMining beam: right button or Q   Dash: Space or Shift\nAbility: E   Dock: F   Pause: Esc\n\nOre fills your hold and is safe only after you unload it at the station. It pays for repairs and modules on the way, and for new parts of the station between runs. The longer you stay, the more of them come.', 'text', { edge: 'shadow', valign: 0 }),
    hint('Back', 'Esc', 'cc', 196, 128, 'do:home')),
  screen('menu', 'Main menu', '', dark(0.8, { side: 'l' }),
    T('Game title', 'lc', 38, -112, 420, 56, 'Voidsector', 'huge', { color: GREEN, enter: 'left' }),
    T('Subtitle', 'lc', 42, -76, 300, 14, 'Mine. Build. Find the way home.', 'text', { color: SOFT, enter: 'left' }),
    list('lc', 56, -38, 25, [['Fly', 'go:hangar'], ['Station', 'go:build'], ['How to play', 'go:help']]),
    E('materials', 'Stored', 'lb', 40, -34, 200, 14, { from: 'bank' }), T('Record', 'lb', 40, -14, 300, 14, 'Best sector {best}   Home {wins}x', 'small', { tone: 'dim' })
  ),
  screen('hangar', 'Hangar', '', dark(0.6), E('panel', 'Window', 'cc', 0, 0, 470, 270, { enter: 'up' }),
    T('Heading', 'cc', 0, -112, 300, 28, 'Hangar', 'title', { align: 0.5, color: GREEN, enter: 'pop' }),
    E('ship', 'Ship', 'cc', -124, -16, 130, 130, { enter: 'pop' }), E('button', 'Previous', 'cc', -206, -16, 24, 26, { text: '-', look: 'solid', align: 0.5, action: 'do:prevShip', key: 'A' }), E('button', 'Next', 'cc', -42, -16, 24, 26, { text: '+', look: 'solid', align: 0.5, action: 'do:nextShip', key: 'D' }),
    T('Name', 'cc', 98, -70, 200, 28, '{ship_name}', 'title', { color: SOFT }), T('About', 'cc', 98, -38, 200, 28, '{ship_text}', 'text', { tone: 'dim', valign: 0 }), T('Ability', 'cc', 98, -10, 200, 14, 'Ability: {ability}', 'text', { color: GOLD }),
    E('shipstats', 'Numbers', 'cc', 90, 48, 184, 94), B('{ship_action}', 'cc', -124, 86, 130, 'do:launch', { color: '#2f8a4e', key: 'Enter' }), hint('Back', 'Esc', 'cc', 180, 120, 'go:menu')
  ),
  screen('build', 'Station', '', dark(0.6), E('panel', 'Window', 'cc', 0, 4, 590, 306, { enter: 'up' }),
    T('Heading', 'cc', -174, -126, 220, 28, 'Station', 'title', { color: GREEN, enter: 'pop' }), E('materials', 'Stored', 'cc', 176, -126, 210, 14, { from: 'bank', align: 1 }),
    E('builder', 'Builder', 'cc', 0, 12, 556, 226), T('About', 'cc', -120, 134, 316, 14, '{build_text}', 'text', { color: SOFT }), hint('Back', 'Esc', 'cc', 236, 137, 'go:menu')
  ),
  screen('over', 'End of the run', '', dark(0.7), E('panel', 'Window', 'cc', 0, 10, 330, 190, { enter: 'up' }),
    T('Heading', 'cc', 0, -106, 560, 56, '{over_title}', 'huge', { align: 0.5, color: GREEN, enter: 'down' }), T('Reason', 'cc', 0, -62, 300, 14, '{over_text}', 'text', { align: 0.5, tone: 'dim' }),
    [['Sector', '{sector}'], ['Kills', '{kills}'], ['Level', '{level}'], ['Time', '{time}']].flatMap(([k, v], i) => [T(k, 'cc', -108 + i * 72, -38, 70, 13, k, 'small', { align: 0.5, tone: 'dim' }), T(k + ' value', 'cc', -108 + i * 72, -20, 70, 19, v, 'num', { align: 0.5 })]),
    T('Stored', 'cc', 0, 8, 300, 13, 'Brought to the station', 'small', { align: 0.5, tone: 'dim' }), E('materials', 'Gained', 'cc', 0, 24, 240, 14, { from: 'gain', align: 0.5 }), E('modules', 'Modules', 'cc', 16, 50, 220, 20, { cols: 13 }),
    B('To the station', 'cc', 0, 84, 160, 'do:home', { key: 'Enter' })
  )
];
