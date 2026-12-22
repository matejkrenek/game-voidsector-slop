// What lasts between runs: materials, the station, owned ships and records. Database collection `progress`, record `captain`
import { openStore } from 'engine';
import { MATERIALS, PARTS, GRID, blankStation } from '../game/station.js';
import { SHIPS } from '../game/ships.js';

const blank = () => ({ id: 'captain', bank: { iron: 60, crystal: 15, plasma: 0, dark: 0 }, station: blankStation(), ships: ['viper'], ship: 'viper', best: 0, wins: 0, runs: 0, kills: 0 });
const valid = d => d?.id === 'captain' && !!d.bank && Array.isArray(d.station) && Array.isArray(d.ships);
const clean = d => {
  const b = { ...blank(), ...structuredClone(d) };
  for (const k of Object.keys(MATERIALS)) b.bank[k] = Math.max(0, Math.floor(Number(b.bank[k]) || 0));
  b.station = b.station.filter(p => (p.id === 'core' || PARTS[p.id]) && p.x >= 0 && p.y >= 0 && p.x < GRID.w && p.y < GRID.h);
  if (!b.station.some(p => p.id === 'core')) b.station = blankStation();
  b.ships = b.ships.filter(id => SHIPS[id]);
  if (!b.ships.includes('viper')) b.ships.unshift('viper');
  if (!SHIPS[b.ship]) b.ship = 'viper';
  return b;
};
// onChange is called when a stored game arrives from the database
export function openSave(onChange) {
  let now = blank(), ready = false;
  const store = openStore(list => { if (list[0]) now = clean(list[0]); if (ready) onChange(); }, () => {}, 'progress', valid);
  ready = true;
  return { get now() { return now; }, save() { store.save(now); } };
}
