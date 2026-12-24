// Abilities the player's ship owns: at the start of a game it has none, only its engines and the mining beam, every ability is found later. One is known by the id of its row: 'shockwave', 'light' and 'guard' of the table Abilities, 'dash' of Maneuvers.
// The barrel roll and the half loop are not owned, they come with better wings and engines (trained() in ships/levels.js, asked in view.js). The pilot asks can() before each use (option `can` of ships/pilot.js), the HUD and the list of controls show only what is owned.
// To give the player one: owned.add('dash'). It is saved with the game.
// Each has a level from 1 to 3, and so do TOOLS, which every ship has: the mining beam and the magazines. What a level does is in ships/levels.js, they are bought in the hangar (dock.js): owned.raise('dash')
import { rowOf } from 'engine';
import { nameOf } from '../data/names.js';
import { TOP } from '../ships/levels.js';

export const ABILITIES = ['dash', 'light', 'guard', 'shockwave'], TOOLS = ['beam', 'magazine'];
export const abilityName = id => { const table = id === 'dash' ? 'moves' : 'abilities'; return nameOf(table, rowOf(table, id)); };

// onLevel() = a level has changed
export function createOwned(onLevel = () => {}) {
  const fresh = () => new Map(TOOLS.map(id => [id, 1])), known = id => ABILITIES.includes(id) || TOOLS.includes(id);
  let own = fresh();
  return {
    has: id => own.has(id),
    // May the pilot use it? What is not in ABILITIES is not owned: the barrel roll and the half loop depend on the parts of the ship
    can: id => !ABILITIES.includes(id) || own.has(id),
    // 0 = the ship does not have it
    level: id => own.get(id) ?? 0,
    add(id) { if (ABILITIES.includes(id) && !own.has(id)) { own.set(id, 1); onLevel(); } },
    remove(id) { if (ABILITIES.includes(id)) own.delete(id); },
    raise(id) { if (own.has(id) && own.get(id) < TOP) { own.set(id, own.get(id) + 1); onLevel(); } },
    set(id, level) { if (known(id)) { own.set(id, Math.max(1, Math.min(TOP, level))); onLevel(); } },
    // Plain data for the saved game: { id: level }. Games saved before there were levels have a list of abilities, their beam cut everything, and those saved before abilities were owned one by one had all of them
    get state() { return Object.fromEntries(own); },
    load(was = ABILITIES) {
      own = fresh();
      for (const [id, level] of Array.isArray(was) ? [...was.map(id => [id, 1]), ['beam', TOP]] : Object.entries(was)) if (known(id)) own.set(id, Math.max(1, Math.min(TOP, level)));
    }
  };
}
