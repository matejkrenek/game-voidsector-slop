// Default screens of the game. They have no background, the space behind them is drawn by the game (game/view.js). The UI view edits them, an edited one wins over these
import { createElement } from 'engine';
import credits from '../data/credits.js';
import { RATED } from '../data/feedback.js';

const make = list => list.map(([id, type, more]) => createElement(type, { id, ...more }));
const at = (a, x, y, w, h, more) => ({ a, x, y, w, h, ...more });
const crt = id => [id, 'crt', { name: 'CRT screen', lock: true }];
const fps = id => [id, 'fps', { name: 'Frames per second', ...at('rb', -5, -1, 60, 10) }];   // under everything else in the corner

export const screens = () => [
  // Before everything, once (game/studio.js)
  { id: 'studio', name: 'Studio', els: make([['u-logo', 'studio', { name: 'Logo of the studio', lock: true }]]) },
  // Once before the menu, only where the game can send anything (game/telemetry.js). The first button is the one Enter presses, so nobody allows it by skipping through
  {
    id: 'consent', name: 'Consent', music: 'menu', els: make([
      ['q-panel', 'panel', { name: 'Frame', lock: true, ...at('cc', 0, 0, 392, 232) }],
      ['q-title', 'text', { name: 'Title', text: 'POMŮŽEŠ S VÝVOJEM?', font: 'text', edge: 'none', ...at('cc', 0, -94, 352, 24) }],
      ['q-why', 'text', { name: 'Why', text: 'Když mi hra pošle, kam ses v ní dostal, uvidím, kde se hráči zasekávají, a můžu to zlepšit.', font: 'small', edge: 'none', ...at('cc', 0, -60, 352, 30) }],
      ['q-what', 'text', { name: 'What', text: 'Pošle splněné cíle, ztráty lodi, oblast vesmíru, odehraný čas, jazyk hry a web, kde hraješ. Hráče rozliší náhodné číslo, jméno ani e-mail ne. Data zpracuje služba PostHog v EU.', font: 'small', tone: 'dim', edge: 'none', ...at('cc', 0, 0, 352, 74) }],
      ['q-refuse', 'button', { name: 'Refuse', text: 'NEPOVOLIT', font: 'text', look: 'solid', align: 0.5, key: 'Esc', action: 'do:refuse', ...at('cc', -92, 60, 168, 22) }],
      ['q-allow', 'button', { name: 'Allow', text: 'POVOLIT', font: 'text', look: 'solid', align: 0.5, action: 'do:allow', ...at('cc', 92, 60, 168, 22) }],
      ['q-later', 'text', { name: 'Later', text: 'Kdykoli to změníš v nastavení.', font: 'small', tone: 'dim', edge: 'none', align: 0.5, ...at('cc', 0, 92, 352, 16) }],
      crt('q-crt')
    ])
  },
  {
    id: 'menu', name: 'Main menu', music: 'menu', els: make([
      ['m-logo', 'logo', { name: 'Logo', ...at('lc', 44, -43, 146, 66) }],
      ['m-finished', 'text', { name: 'The game was finished', text: 'DOHRÁNO', show: 'finished', font: 'tiny', tone: 'dim', edge: 'none', ...at('lc', 44, 0, 146, 12) }],
      ['m-continue', 'button', { name: 'Continue', text: 'POKRAČOVAT', font: 'text', action: 'do:continue', show: 'saved', ...at('lc', 44, 18, 146, 20), snd: { press: 'start-game' }, enter: 'fade' }],
      ['m-play', 'button', { name: 'New game', text: 'NOVÁ HRA', font: 'text', action: 'go:opening', ...at('lc', 44, 42, 146, 20), snd: { press: 'start-game' }, enter: 'fade' }],
      ['m-settings', 'button', { name: 'Settings', text: 'NASTAVENÍ', font: 'text', action: 'go:settings', ...at('lc', 44, 66, 146, 20), enter: 'fade' }],
      ['m-controls', 'button', { name: 'Controls', text: 'OVLÁDÁNÍ', font: 'text', action: 'go:controls', ...at('lc', 44, 90, 146, 20), enter: 'fade' }],
      ['m-credits', 'button', { name: 'Credits', text: 'TVŮRCI', font: 'text', action: 'go:credits', ...at('lc', 44, 114, 146, 20), enter: 'fade' }],
      ['m-full', 'toggle', { name: 'Fullscreen', value: 'fullscreen', show: 'windowable', ...at('lc', 44, 142, 146, 16), enter: 'fade' }],
      // In the app: Quit is one of the buttons, so the switch is under it
      ['m-quit', 'button', { name: 'Quit', text: 'UKONČIT', font: 'text', show: 'app', action: 'do:quit', ...at('lc', 44, 138, 146, 20), snd: { press: 'back' }, enter: 'fade' }],
      ['m-full-app', 'toggle', { name: 'Fullscreen in the app', value: 'fullscreen', show: 'app', ...at('lc', 44, 164, 146, 16), enter: 'fade' }],
      ['m-version', 'button', { name: 'Version', text: 'VERZE {version}', font: 'tiny', look: 'plain', align: 1, action: 'go:changelog', ...at('rb', -12, -12, 98, 14), enter: 'fade' }],
      ['m-feedback', 'button', { name: 'Feedback', text: 'ZPĚTNÁ VAZBA', font: 'tiny', look: 'plain', align: 0.5, action: 'go:feedback', show: 'reachable', ...at('rb', -114, -12, 98, 14), enter: 'fade' }],
      fps('m-fps'),
      crt('m-crt')
    ])
  },
  // Settings and controls open from the main menu and from the menu of the game, so they have no music of their own. The game leads Back to where they were opened
  {
    id: 'settings', name: 'Settings', els: make([
      ['s-title', 'text', { name: 'Title', text: 'NASTAVENÍ', font: 'text', edge: 'none', ...at('cc', -115, -112, 200, 24) }],
      ['s-sound', 'text', { name: 'Sound', text: 'ZVUK', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', -115, -78, 200, 14) }],
      ...['master', 'music', 'effects', 'interface'].map((value, i) => ['s-' + value, 'slider', { name: value[0].toUpperCase() + value.slice(1), value, ...at('cc', -115, -52 + i * 34, 200, 24) }]),
      ['s-language', 'toggle', { name: 'Language', value: 'language', action: 'do:language', ...at('cc', -115, 78, 200, 16) }],
      ['s-display', 'text', { name: 'Display', text: 'OBRAZ', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', 115, -78, 200, 14) }],
      ...['glow', 'scanlines'].map((value, i) => ['s-' + value, 'slider', { name: value[0].toUpperCase() + value.slice(1), value, ...at('cc', 115, -52 + i * 34, 200, 24) }]),
      ['s-full', 'toggle', { name: 'Fullscreen', value: 'fullscreen', ...at('cc', 115, 12, 200, 16) }],
      ['s-fps-on', 'toggle', { name: 'Show FPS', value: 'fps', action: 'do:fps', ...at('cc', 115, 34, 200, 16) }],
      ['s-controls', 'text', { name: 'Controls', text: 'OVLÁDÁNÍ', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', 115, 56, 200, 14) }],
      ['s-mouse', 'toggle', { name: 'Steer with the mouse', value: 'mouse', action: 'do:mouse', ...at('cc', 115, 74, 200, 16) }],
      ['s-hints', 'toggle', { name: 'Lessons for a new player', value: 'hints', action: 'do:hints', ...at('cc', 115, 94, 200, 16) }],
      ['s-telemetry', 'toggle', { name: 'Sending of the progress', value: 'telemetry', show: 'measured', action: 'do:telemetry', ...at('cc', 115, 114, 200, 16) }],
      ['s-back', 'button', { name: 'Back', text: 'ZPĚT', font: 'small', look: 'solid', align: 0.5, key: 'Esc', action: 'go:menu', ...at('cc', -180, 112, 70, 20), snd: { press: 'back' } }],
      fps('s-fps'),
      crt('s-crt')
    ])
  },
  // Only what the ship can do is listed (ui/controls.js), so weapons, which can be missing, are the last
  {
    id: 'controls', name: 'Controls', els: make([
      ['k-title', 'text', { name: 'Title', text: 'OVLÁDÁNÍ', font: 'text', edge: 'none', ...at('cc', -125, -112, 220, 24) }],
      ['k-flight-title', 'text', { name: 'Flight', text: 'LET', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', -125, -78, 220, 14) }],
      ['k-flight', 'controls', { name: 'Controls of flight', of: 'flight', ...at('cc', -125, 31, 220, 187) }],
      ['k-world-title', 'text', { name: 'Base and allies', text: 'ZÁKLADNA A SPOJENCI', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', 125, -78, 220, 14) }],
      ['k-world', 'controls', { name: 'Controls of the base and allies', of: 'world', ...at('cc', 125, 6, 220, 136) }],
      ['k-weapons-title', 'text', { name: 'Weapons', text: 'ZBRANĚ', show: 'armed', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', 125, 86, 220, 14) }],
      ['k-weapons', 'controls', { name: 'Controls of weapons', of: 'weapons', ...at('cc', 125, 134, 220, 68) }],
      ['k-back', 'button', { name: 'Back', text: 'ZPĚT', font: 'small', look: 'solid', align: 0.5, key: 'Esc', action: 'go:menu', ...at('cc', -200, 137, 70, 20), snd: { press: 'back' } }],
      fps('k-fps'),
      crt('k-crt')
    ])
  },
  // Who made the game, the lines are in data/credits.js
  {
    id: 'credits', name: 'Credits', els: make([
      ['r-title', 'text', { name: 'Title', text: 'TVŮRCI', font: 'text', edge: 'none', align: 0.5, ...at('cc', 0, -120, 300, 24) }],
      ...credits.flatMap(([what, who], i) => [
        ['r-what-' + i, 'text', { name: what, text: what, font: 'tiny', tone: 'dim', edge: 'none', align: 0.5, ...at('cc', 0, -92 + i * 30, 340, 14) }],
        ['r-who-' + i, 'text', { name: who, text: who, font: 'text', edge: 'none', align: 0.5, ...at('cc', 0, -79 + i * 30, 340, 16) }]
      ]),
      ['r-back', 'button', { name: 'Back', text: 'ZPĚT', font: 'small', look: 'solid', align: 0.5, key: 'Esc', action: 'go:menu', ...at('cc', 0, 134, 70, 20), snd: { press: 'back' } }],
      fps('r-fps'),
      crt('r-crt')
    ])
  },
  // Every version of the game and what was new in it, from data/changelog.js. Opened by the version in the main menu
  {
    id: 'changelog', name: 'Changes', els: make([
      ['v-title', 'text', { name: 'Title', text: 'CO JE NOVÉHO', font: 'text', edge: 'none', align: 0.5, ...at('cc', 0, -130, 300, 24) }],
      ['v-list', 'changes', { name: 'List of changes', ...at('cc', 0, 2, 440, 224) }],
      ['v-back', 'button', { name: 'Back', text: 'ZPĚT', font: 'small', look: 'solid', align: 0.5, key: 'Esc', action: 'go:menu', ...at('cc', 0, 138, 70, 20), snd: { press: 'back' } }],
      fps('v-fps'),
      crt('v-crt')
    ])
  },
  // What the player thinks of the game (game/feedback.js), opened from the main menu beside the version. Nothing has to be filled in but one thing
  {
    id: 'feedback', name: 'Feedback', els: make([
      ['f-panel', 'panel', { name: 'Frame', lock: true, ...at('cc', 2, -3, 556, 306) }],
      ['f-title', 'text', { name: 'Title', text: 'ZPĚTNÁ VAZBA', font: 'text', edge: 'none', align: 0.5, ...at('cc', 0, -140, 300, 24) }],
      ['f-rate', 'text', { name: 'Ratings', text: 'OHODNOŤ, CO CHCEŠ (5 = NEJLEPŠÍ)', show: 'writing', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', -145, -108, 230, 14) }],
      ...Object.keys(RATED).map((value, i) => ['f-' + value, 'rating', { name: 'Rating: ' + value, value, show: 'writing', ...at('cc', -145, -84 + i * 25, 230, 18) }]),
      ['f-topic', 'topic', { name: 'What the message is', show: 'writing', ...at('cc', 130, -98, 270, 34) }],
      ['f-text', 'field', { name: 'Message', value: 'text', action: 'do:write', show: 'writing', ...at('cc', 130, -27, 270, 100) }],
      ['f-mail-label', 'text', { name: 'E-mail', text: 'E-MAIL, JEN KDYŽ CHCEŠ ODPOVĚĎ', show: 'writing', font: 'tiny', tone: 'dim', edge: 'none', ...at('cc', 130, 33, 270, 14) }],
      ['f-mail', 'field', { name: 'E-mail', value: 'mail', action: 'do:write', show: 'writing', ...at('cc', 130, 50, 270, 18) }],
      ['f-what', 'text', { name: 'What is sent', text: 'Uvidí to jen vývojář. S formulářem se pošle verze hry, jazyk, prohlížeč, velikost okna, web, odehraný čas, cíl a oblast. Data zpracuje služba PostHog v EU.', show: 'writing', font: 'micro', tone: 'dim', edge: 'none', ...at('cc', 130, 87, 270, 48) }],
      ['f-note', 'note', { name: 'What is wrong', show: 'writing', ...at('cc', -145, 124, 230, 24) }],
      ['f-thanks', 'text', { name: 'Thanks', text: 'DÍKY, DORAZILO TO', show: 'thanked', font: 'big', edge: 'none', align: 0.5, ...at('cc', 0, -20, 400, 26) }],
      ['f-thanks-more', 'text', { name: 'Thanks, more', text: 'Pomáháš hru zlepšit.', show: 'thanked', font: 'small', tone: 'dim', edge: 'none', align: 0.5, ...at('cc', 0, 8, 400, 16) }],
      ['f-send', 'button', { name: 'Send', text: 'ODESLAT', show: 'writing', font: 'small', look: 'solid', align: 0.5, action: 'do:send', ...at('cc', 215, 130, 100, 20) }],
      ['f-back', 'button', { name: 'Back', text: 'ZPĚT', font: 'small', look: 'solid', align: 0.5, key: 'Esc', action: 'go:menu', ...at('cc', 30, 130, 70, 20), snd: { press: 'back' } }],
      fps('f-fps'),
      crt('f-crt')
    ])
  },
  // The menu of the game, which goes on behind it, its music muffled
  {
    id: 'pause', name: 'Menu in the game', els: make([
      ['p-title', 'text', { name: 'Title', text: 'MENU', font: 'title', edge: 'none', ...at('lc', 44, -62, 200, 34) }],
      ['p-continue', 'button', { name: 'Continue', text: 'POKRAČOVAT', font: 'text', key: 'Esc', action: 'go:hud', ...at('lc', 44, -22, 146, 20), enter: 'fade' }],
      ['p-settings', 'button', { name: 'Settings', text: 'NASTAVENÍ', font: 'text', action: 'go:settings', ...at('lc', 44, 26, 146, 20), enter: 'fade' }],
      ['p-controls', 'button', { name: 'Controls', text: 'OVLÁDÁNÍ', font: 'text', action: 'go:controls', ...at('lc', 44, 50, 146, 20), enter: 'fade' }],
      ['p-archive', 'button', { name: 'Archive', text: 'DATABÁZE', font: 'text', action: 'go:archive', ...at('lc', 44, 2, 146, 20), enter: 'fade' }],
      ['p-menu', 'button', { name: 'Main menu', text: 'HLAVNÍ MENU', font: 'text', action: 'go:menu', ...at('lc', 44, 74, 146, 20), snd: { press: 'back' }, enter: 'fade' }],
      ['p-tally', 'tally', { name: 'Statistics', ...at('rc', -44, 19, 190, 102) }],
      fps('p-fps'),
      crt('p-crt')
    ])
  },
  // What the player has discovered (game/archive.js), opened from the menu of the game or by its key in flight
  {
    id: 'archive', name: 'Archive', els: make([
      ['a-list', 'dock', { name: 'List', of: 'archive', action: 'do:archive', ...at('lt', 18, 38, 250, 300) }],
      ['a-entry', 'entry', { name: 'What is known', ...at('rt', -4, 38, 346, 300) }],
      ['a-back', 'button', { name: 'Back', text: 'ZPĚT', look: 'hint', key: 'Esc', action: 'do:archiveBack', ...at('lt', 18, 13, 62, 15), snd: { press: 'back' } }],
      ['a-close', 'button', { name: 'Close', text: 'ZAVŘÍT', look: 'hint', key: 'I', action: 'go:hud', ...at('lt', 92, 13, 74, 15), snd: { press: 'back' } }],
      ['a-pin', 'button', { show: 'pinnable', name: 'Pin the recipe', text: '{pin}', look: 'hint', key: 'P', action: 'do:pin', ...at('lt', 178, 13, 80, 15) }],
      ['a-notice', 'notice', { name: 'Notice of a blueprint', ...at('ct', 60, 4, 240, 30) }],
      fps('a-fps'),
      crt('a-crt')
    ])
  },
  // The film before a new game (game/opening.js), the flight begins right after it
  {
    id: 'opening', name: 'Opening', music: 'exile', els: make([
      ['i-bars', 'bars', { name: 'Film bars', lock: true, top: 44, bottom: 84 }],
      ['i-radio', 'message', { name: 'What is said', font: 'text', back: 0, ...at('cb', 0, -14, 440, 58) }],
      ['i-title', 'logo', { name: 'Title', show: 'title', ...at('cc', 0, -20, 230, 104) }],
      ['i-skip', 'button', { name: 'Skip', text: 'PŘESKOČIT', look: 'hint', key: 'Esc', action: 'go:hud', ...at('rt', -12, 8, 96, 15), snd: { press: 'back' } }],
      crt('i-crt')
    ])
  },
  // The film at the end of the game (game/ending.js), with the credits in it. After it comes the main menu
  {
    id: 'ending', name: 'Ending', music: 'ending', els: make([
      ['e-bars', 'bars', { name: 'Film bars', lock: true, top: 44, bottom: 84 }],
      ['e-radio', 'message', { name: 'What is said', font: 'text', back: 0, ...at('cb', 0, -14, 440, 58) }],
      ['e-title', 'logo', { name: 'Title', show: 'title', ...at('cc', 0, -20, 230, 104) }],
      ['e-roll', 'roll', { name: 'Credits', ...at('cc', 0, -20, 420, 232) }],
      ['e-skip', 'button', { name: 'Skip', text: 'PŘESKOČIT', look: 'hint', key: 'Esc', action: 'go:menu', ...at('rt', -12, 8, 96, 15), snd: { press: 'back' } }],
      crt('e-crt')
    ])
  },
  // Level and compass are hidden for now, the eye in the UI view shows them again. Esc works without a hint on the screen
  {
    id: 'hud', name: 'HUD', music: 'drift', els: make([
      ['h-level', 'text', { show: 'powered', name: 'Level', hide: true, text: 'ÚROVEŇ {level}', font: 'text', edge: 'none', ...at('lt', 18, 13, 90, 17) }],
      ['h-xp', 'bar', { show: 'powered', name: 'Experience', hide: true, value: 'xp', parts: 0, ...at('lt', 18, 33, 90, 3) }],
      ['h-needs', 'needs', { show: 'powered', name: 'What outlines need', lock: true }],
      ['h-ways', 'ways', { show: 'powered', name: 'Ways around the ship', lock: true }],
      ['h-build', 'button', { show: 'free', name: 'Build', text: 'STAVĚT', look: 'hint', key: 'B', action: 'do:build', ...at('lt', 18, 13, 62, 15), snd: { press: 'click' } }],
      ['h-goal', 'goal', { show: 'powered', name: 'Way to the base', ...at('lt', 18, 35, 60, 12) }],
      ['h-step', 'step', { show: 'powered', name: 'Current goal', ...at('ct', 0, 8, 240, 24) }],
      ['h-tow', 'tow', { show: 'powered', name: 'Out of fuel: robots or self-destruct', action: 'do:home', ...at('cc', 0, 52, 200, 28) }],
      ['h-trader', 'trader', { show: 'powered', name: 'Merchant nearby', ...at('lt', 90, 51, 120, 12) }],
      ['h-sensor', 'sensor', { show: 'powered', name: 'What the sensor has found', ...at('lt', 84, 35, 120, 12) }],
      ['h-spill', 'spill', { show: 'powered', name: 'Way to lost cargo', ...at('lt', 170, 51, 90, 12) }],
      ['h-trail', 'trail', { show: 'powered', name: 'Way to a fragment', ...at('lt', 18, 67, 160, 12) }],
      ['h-research', 'research', { show: 'powered', name: 'Running research', ...at('lt', 18, 84, 200, 16) }],
      ['h-pins', 'pins', { show: 'powered', name: 'Pinned recipes', ...at('lt', 18, 86, 200, 95) }],
      ['h-sun', 'sun', { show: 'powered', name: 'The nearest sun', ...at('lt', 18, 51, 120, 12) }],
      ['h-sun-name', 'sunname', { show: 'powered', name: 'Name of a sun near the ship', ...at('ct', 0, 62, 300, 30) }],
      ['h-burning', 'burning', { show: 'powered', name: 'The hull burns', ...at('cc', 0, -58, 160, 16) }],
      ['h-zone-name', 'zonename', { show: 'powered', name: 'Name of a zone the ship came into', ...at('ct', 0, 98, 300, 30) }],
      ['h-gate', 'gate', { show: 'powered', name: 'What the ship lacks in a zone', ...at('cc', 0, -36, 300, 14) }],
      ['h-hold', 'hold', { show: 'powered', name: 'Materials and cargo', ...at('rt', -18, 13, 200, 11) }],
      ['h-drive', 'drive', { show: 'powered', name: 'Stages of the jump drive', ...at('rt', -18, 39, 140, 11) }],
      ['h-chart', 'chart', { show: 'powered', name: 'Map of a planet', ...at('rt', -18, 54, 84, 84) }],
      // Fuel over the hull on the left, ammo on the right, under it what the ship can do
      ['h-hull', 'bar', { show: 'powered', name: 'Hull', value: 'hp', parts: 0, ...at('lb', 18, -14, 104, 9) }],
      ['h-fuel', 'bar', { show: 'powered', name: 'Fuel', value: 'fuel', parts: 0, ...at('lb', 18, -26, 104, 9) }],
      ['h-heat', 'heat', { show: 'powered', name: 'Heat of the hull', ...at('lb', 18, -38, 104, 9) }],
      ['h-zone', 'zone', { show: 'powered', name: 'Zone of space', ...at('lb', 18, -50, 104, 9) }],
      ['h-ammo', 'ammo', { show: 'powered', name: 'Ammo', ...at('rb', -18, -36, 70, 24) }],
      ['h-abilities', 'abilities', { show: 'powered', name: 'Abilities', ...at('rb', -18, -12, 156, 18) }],
      ['h-compass', 'compass', { show: 'powered', name: 'Compass', hide: true, ...at('cb', 0, -12, 80, 80) }],
      // The actions draw both keys of a planet, the buttons only listen to them
      ['h-actions', 'actions', { show: 'powered', name: 'What can be done here', ...at('cb', 0, -70, 440, 15) }],
      ['h-visit', 'button', { show: 'visit', name: 'Visit the planet', text: '{visit}', look: 'none', key: 'N', action: 'do:visit', ...at('cb', 0, -70, 0, 0), snd: { press: 'click' } }],
      ['h-depth', 'button', { show: 'depth', name: 'Lower or higher over the planet', text: '{depth}', look: 'none', key: 'X', action: 'do:depth', ...at('cb', 0, -52, 0, 0), snd: { press: 'click' } }],
      ['h-radio', 'message', { show: 'powered', name: 'Radio of allies', ...at('cb', 0, -14, 300, 48) }],
      ['h-outage', 'outage', { name: 'Power outage', lock: true }],
      ['h-boot', 'boot', { name: 'Systems of a waking ship', lock: true }],
      ['h-menu', 'button', { name: 'Menu', text: 'MENU', look: 'none', key: 'Esc', action: 'go:pause', ...at('rb', 0, 0, 0, 0), snd: { press: 'back' } }],
      ['h-archive', 'button', { name: 'Archive', text: 'DATABÁZE', look: 'none', key: 'I', action: 'go:archive', ...at('rb', 0, 0, 0, 0), snd: { press: 'click' } }],
      ['h-scan', 'scan', { show: 'powered', name: 'Scanning', lock: true }],
      ['h-boss', 'boss', { show: 'powered', name: 'Health of a guardian', ...at('ct', 0, 10, 200, 32) }],
      ['h-lesson', 'lesson', { show: 'powered', name: 'Lesson for a new player', ...at('cb', 0, -92, 360, 33) }],
      ['h-asking', 'asking', { show: 'powered', name: 'Short questions', ...at('rc', -18, 0, 172, 106) }],
      ...['1', '2', '3', '4'].map(key => ['h-reply-' + key, 'button', { show: 'asked', name: 'Answer ' + key, text: key, look: 'none', key, action: 'do:reply', ...at('rc', 0, 0, 0, 0) }]),
      ['h-notice', 'notice', { name: 'Notice of a blueprint', ...at('ct', 0, 34, 240, 30) }],
      fps('h-fps'),
      crt('h-crt')
    ])
  },
  // The ship stands in the base (game/dock.js), the game goes on behind it. W works without a hint
  {
    id: 'dock', name: 'Dock', music: 'docked', els: make([
      ['d-yard', 'yard', { name: 'What can be pointed at', lock: true, action: 'do:dock' }],
      ['d-needs', 'needs', { name: 'What outlines need', lock: true }],
      ['d-gain', 'gain', { name: 'What it adds', lock: true }],
      ['d-tree', 'tree', { name: 'Tree of a recipe', lock: true, ...at('rt', -18, 64, 330, 262) }],
      ['d-list', 'dock', { name: 'List', action: 'do:dock', show: 'panel', ...at('lt', 18, 80, 264, 236) }],
      ['d-store', 'hold', { name: 'Storage of the base', of: 'base', ...at('rt', -18, 13, 200, 11) }],
      ['d-hold', 'hold', { name: 'Materials and cargo', ...at('rt', -18, 38, 200, 11) }],
      ['d-hull', 'bar', { name: 'Hull', value: 'hp', parts: 0, ...at('lb', 18, -14, 104, 9) }],
      ['d-fuel', 'bar', { name: 'Fuel', value: 'fuel', parts: 0, ...at('lb', 18, -26, 104, 9) }],
      ['d-ammo', 'ammo', { name: 'Ammo', ...at('rb', -18, -14, 70, 24) }],
      ['d-back', 'button', { name: 'Back', text: 'ZPĚT', look: 'hint', key: 'Esc', action: 'do:back', ...at('lt', 18, 13, 62, 15), snd: { press: 'back' } }],
      ['d-build', 'button', { name: 'Build', text: 'STAVĚT', look: 'hint', key: 'B', action: 'do:build', ...at('lt', 104, 13, 62, 15), snd: { press: 'click' } }],
      ['d-leave', 'button', { name: 'Leave', text: 'ODLETĚT', look: 'none', key: 'W', action: 'do:leave', ...at('lt', 0, 0, 0, 0), snd: { press: 'back' } }],
      ['d-pin', 'button', { show: 'pinnable', name: 'Pin the recipe', text: '{pin}', look: 'hint', key: 'P', action: 'do:pin', ...at('lt', 190, 13, 80, 15) }],
      ['d-step', 'step', { name: 'Current goal', ...at('ct', 0, 32, 240, 24) }],
      ['d-lesson', 'lesson', { name: 'Lesson for a new player', ...at('cb', 0, -10, 360, 33) }],
      ['d-notice', 'notice', { name: 'Notice of a blueprint', ...at('ct', 0, 58, 240, 30) }],
      fps('d-fps'),
      crt('d-crt')
    ])
  },
  // The build mode (game/builder.js), in flight and in the dock
  {
    id: 'build', name: 'Build', els: make([
      ['b-needs', 'needs', { name: 'What outlines need', lock: true }],
      ['b-builder', 'builder', { name: 'What can be built', lock: true }],
      ['b-store', 'hold', { name: 'Storage of the base', of: 'base', show: 'based', ...at('rt', -18, 13, 200, 11) }],
      ['b-hold', 'hold', { name: 'Materials and cargo', ...at('rt', -18, 38, 200, 11) }],
      ['b-back', 'button', { name: 'Back', text: 'ZPĚT', look: 'hint', key: 'Esc', action: 'do:unbuild', ...at('lt', 18, 13, 62, 15), snd: { press: 'back' } }],
      ['b-pin', 'button', { show: 'pinnable', name: 'Pin the recipe', text: '{pin}', look: 'hint', key: 'P', action: 'do:pin', ...at('lt', 104, 13, 80, 15) }],
      ['b-lesson', 'lesson', { name: 'Lesson for a new player', ...at('ct', 0, 66, 360, 33) }],
      ['b-notice', 'notice', { name: 'Notice of a blueprint', ...at('ct', 0, 34, 240, 30) }],
      fps('b-fps'),
      crt('b-crt')
    ])
  },
  {
    id: 'over', name: 'Game over', music: 'deep', els: make([
      ['o-title', 'text', { name: 'Title', text: 'KONEC HRY', font: 'title', align: 0.5, edge: 'none', ...at('cc', 0, -30, 300, 34) }],
      ['o-again', 'button', { name: 'New game', text: 'NOVÁ HRA', font: 'text', look: 'solid', align: 0.5, action: 'do:again', ...at('cc', 0, 14, 130, 20), snd: { press: 'start-game' } }],
      ['o-menu', 'button', { name: 'Menu', text: 'MENU', font: 'text', look: 'solid', align: 0.5, key: 'Esc', action: 'go:menu', ...at('cc', 0, 40, 130, 20), snd: { press: 'back' } }],
      crt('o-crt')
    ])
  },
  // Talking to an ally (game/talk.js), the game goes on behind it. It has no music, what plays in the game goes on
  {
    id: 'talk', name: 'Talk', els: make([
      ['t-bars', 'bars', { name: 'Film bars', lock: true }],
      ['t-ally', 'ally', { name: 'About the ally', lock: true }],
      ['t-radio', 'message', { name: 'What it says', font: 'text', back: 0, ...at('cb', 0, -14, 440, 58) }],
      ['t-order', 'button', { name: 'Roam or form up', text: '{order}', look: 'hint', key: 'G', action: 'do:order', show: 'ours', ...at('rt', -160, 8, 74, 15) }],
      ['t-recruit', 'button', { name: 'Recruit', text: 'NAVERBOVAT', look: 'hint', key: 'E', action: 'do:recruit', show: 'stranger', ...at('lt', 104, 8, 88, 15) }],
      ['t-execute', 'button', { name: 'Execute', text: 'POPRAVIT', look: 'hint', key: 'X', skin: 'danger', action: 'do:execute', ...at('lt', 12, 8, 76, 15) }],
      ['t-next', 'button', { name: 'Next', text: 'DALŠÍ', look: 'hint', key: 'F', action: 'do:next', ...at('rt', -94, 8, 58, 15) }],
      ['t-close', 'button', { name: 'Close', text: 'ZAVŘÍT', look: 'hint', key: 'Esc', action: 'go:hud', ...at('rt', -12, 8, 74, 15), snd: { press: 'back' } }],
      crt('t-crt')
    ])
  },
  // Talking to a merchant (game/trade.js): what they sell and what can be asked
  {
    id: 'trade', name: 'Trade', music: 'shop', els: make([
      ['v-bars', 'bars', { name: 'Film bars', lock: true }],
      ['v-list', 'dock', { name: 'List', of: 'trade', action: 'do:trade', ...at('lt', 18, 38, 264, 232) }],
      ['v-store', 'hold', { name: 'Storage of the base', of: 'base', show: 'stored', ...at('rt', -18, 59, 200, 11) }],
      ['v-hold', 'hold', { name: 'Materials and cargo', ...at('rt', -18, 34, 200, 11) }],
      ['v-radio', 'message', { name: 'What it says', font: 'text', back: 0, ...at('cb', 0, -14, 440, 58) }],
      ['v-back', 'button', { name: 'Back', text: 'ZPĚT', look: 'hint', key: 'Esc', action: 'do:tradeBack', ...at('lt', 18, 8, 62, 15), snd: { press: 'back' } }],
      ['v-next', 'button', { name: 'Next', text: 'DALŠÍ', look: 'hint', key: 'F', action: 'do:next', ...at('rt', -12, 8, 58, 15) }],
      crt('v-crt')
    ])
  },
  // The way home without fuel (game/rescue.js), it starts its music itself
  {
    id: 'rescue', name: 'Rescue', els: make([
      ['r-bars', 'bars', { name: 'Film bars', lock: true, top: 44, bottom: 84 }],
      ['r-skip', 'button', { name: 'Skip', text: 'PŘESKOČIT', look: 'hint', key: 'Esc', action: 'do:skip', ...at('rt', -12, 8, 96, 15), snd: { press: 'back' } }],
      crt('r-crt')
    ])
  },
  // The way down to a planet and back (game/visit.js)
  {
    id: 'visit', name: 'Visit', els: make([
      ['y-bars', 'bars', { name: 'Film bars', lock: true, top: 30, bottom: 30 }],
      ['y-skip', 'button', { name: 'Skip', text: 'PŘESKOČIT', look: 'hint', key: 'Esc', action: 'do:skip', ...at('rt', -12, 8, 96, 15), snd: { press: 'back' } }],
      crt('y-crt')
    ])
  },
  // The film of an execution (game/execution.js), cut to its music, which it starts itself
  {
    id: 'execution', name: 'Execution', els: make([
      ['x-bars', 'bars', { name: 'Film bars', lock: true, top: 44, bottom: 84 }],
      ['x-radio', 'message', { name: 'What is said', font: 'text', back: 0, ...at('cb', 0, -14, 440, 58) }],
      ['x-skip', 'button', { name: 'Skip', text: 'PŘESKOČIT', look: 'hint', key: 'Esc', action: 'go:hud', ...at('rt', -12, 8, 96, 15), snd: { press: 'back' } }],
      crt('x-crt')
    ])
  }
];
