// The ship of a new game: a random hull in the smallest size with its engines and nothing else. The player does not choose it, everything else is yet to come (abilities: owned.js)
import { partsOf, spriteOf } from 'engine';
import { startOf } from '../ships/build.js';

// Parts a hull starts with
export const kitOf = hull => Object.fromEntries(Object.entries(startOf(hull)).filter(([, id]) => spriteOf(id)?.part === 'engine'));
// A hull in the smallest size is the plain one (ships/sizes.js)
export function startShip(pilot) {
  const hulls = partsOf('hull'), hull = hulls[Math.floor(Math.random() * hulls.length)];
  pilot.ship(hull, kitOf(hull));
}
