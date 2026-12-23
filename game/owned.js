// Abilities the player's ship owns: at the start of a game it has none, only its engines and the mining beam, every ability is found later. One is known by the id of its row: 'shockwave', 'light' and 'guard' of the table Abilities, 'dash' of Maneuvers.
// The barrel roll and the half loop belong to flying, every ship has them. The pilot asks has() before each use (option `can` of ships/pilot.js), the HUD and the list of controls show only what is owned.
// To give the player one: owned.add('dash'). It is saved with the game
import { rowOf } from 'engine';
import { nameOf } from '../data/names.js';

export const ABILITIES = ['dash', 'light', 'guard', 'shockwave'];
export const abilityName = id => { const table = id === 'dash' ? 'moves' : 'abilities'; return nameOf(table, rowOf(table, id)); };

export function createOwned() {
  let own = new Set();
  return {
    has: id => own.has(id),
    add(id) { if (ABILITIES.includes(id)) own.add(id); },
    remove(id) { own.delete(id); },
    // Plain data for the saved game. Games saved before abilities were owned one by one had all of them
    get state() { return [...own]; },
    load(ids = ABILITIES) { own = new Set(ids.filter(id => ABILITIES.includes(id))); }
  };
}
