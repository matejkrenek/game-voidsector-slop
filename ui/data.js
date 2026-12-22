// Values, conditions and commands of the game for the engine's UI. game/view.js fills them, `act` in the data runs what a button does
import { SHIPS } from '../game/ships.js';
import { blankStation } from '../game/station.js';
import { makeMap } from '../game/sector.js';
import { random } from '../game/rules.js';

export const values = { shield: { name: 'Shield', max: 30, value: 20 }, cargo: { name: 'Hold', max: 60, value: 24 }, station: { name: 'Station hull', max: 500, value: 420 }, charge: { name: 'Jump drive', max: 1, value: 0.4 } };
export const numbers = { sector: ['Sector', 3, 8], rerolls: ['Rerolls left', 1, 5], restock: ['Price of new goods', 8, 99], repair: ['Price of a repair', 10, 99], best: ['Best sector', 5, 8], wins: ['Times home', 1, 99], threat: ['Threat', 3, 20] };
export const texts = {
  goal: ['What to do now', 'Mine flux 1/3'], place: ['Name of the sector', 'Asteroid belt'], prompt: ['Key prompt', ''], alert: ['Alert', ''], ability: ['Name of the ability', 'Nova'], ship_name: ['Chosen ship', 'Viper'], ship_text: ['About the ship', 'Quick, honest, good at everything.'],
  ship_action: ['What can be done with the ship', 'Launch'], level_title: ['Heading of the level screen', 'Level 4'], over_title: ['End of the run', 'Ship lost'], over_text: ['How it ended', 'Your ship was destroyed'], build_text: ['About the chosen part', 'Ship hold +12'], hull_text: ['Hull in numbers', 'Hull 80 of 100']
};
export const conditions = {
  prompt: ['A prompt is shown', d => !!d.prompt], alert: ['An alert is shown', d => !!d.alert], charging: ['The drive is charging', d => d.phase === 'charge'], stationHit: ['The station is damaged', d => d.station < d.max_station - 1],
  canReroll: ['Modules can be rerolled', d => d.rerolls > 0], jumpReady: ['The station can jump', d => d.phase === 'ready'], running: ['A run is on', d => !!d.running], owned: ['The ship is owned', d => !!d.ship_owned]
};
const act = (name, id, more) => ({ name, run: d => d.act?.(id), ...more });
export const commands = {
  launch: act('Launch or buy the ship', 'launch'), prevShip: act('Previous ship', 'prevShip'), nextShip: act('Next ship', 'nextShip'),
  pick1: act('Take module 1', 'pick0'), pick2: act('Take module 2', 'pick1'), pick3: act('Take module 3', 'pick2'), reroll: act('Reroll modules', 'reroll'),
  buy1: act('Buy goods 1', 'buy0'), buy2: act('Buy goods 2', 'buy1'), buy3: act('Buy goods 3', 'buy2'), restock: act('New goods', 'restock'), fix: act('Repair the hull', 'fix'),
  dock: act('Dock', 'dock'), jump: act('Jump', 'jump'), dash: act('Dash', 'dash'), ability: act('Ability', 'ability'), quit: act('Give up the run', 'quit'), home: act('Back to the station', 'home')
};
// Sample values for the UI editor
export function sample(d) {
  const map = makeMap(random('sample'));
  Object.assign(d, {
    act: null, running: true, phase: 'charge', ship: 'viper', ship_owned: true, bank: { iron: 240, crystal: 62, plasma: 11, dark: 2 }, hold: { iron: 18, crystal: 6, plasma: 0, dark: 0 }, gain: { iron: 120, crystal: 33, plasma: 6, dark: 1 },
    parts: blankStation(), part: 'storage', map, path: ['0-0'], reach: map[0][0].next, own: { twin: 1, missiles: 3, shield: 2, crit: 1 }, cards: ['missiles', 'core', 'field'], goods: { list: [{ id: 'arc', cost: 28 }, { id: 'engine', cost: 22 }, { id: 'coils', cost: 22, sold: true }] },
    radar: { x: 0, y: 0, range: 520, dots: [[120, -90, '#ff5252'], [-200, 60, '#7dffb0']] }
  });
}
export const shipIds = Object.keys(SHIPS);
