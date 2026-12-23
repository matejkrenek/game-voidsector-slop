// Mining outposts of the player, one of these plans is picked at random. Written the same way as the ones of the enemy (outposts.js)
import { plan } from './outposts.js';

const PLANS = [
  `rig 0 0, drill 1 -2 0 sides, corridor 0 -2, dish 0 -4
    corridor 2 0 0 sides, tank 3.5 0.5 0 sides
    drill 1 2 2 sides, corridor 0 2, store 0.5 3.5`,
  `rig 0 0, hall 0 -3 0 four, drill 0 -5 0 four, tank 2.5 -1.5 0 four`,
  `rig 0 0, plaza 3 0 0 sides, drill 3 -2 0 sides, drill 3 2 2 sides
    solar 5.5 0 1 sides, habitat 0 -2.5, store 0.5 2.5`
];
let made;
export const miningPlans = () => made ??= PLANS.map((text, i) => plan('mining-' + i, 'Mining outpost', text));   // only after extend(), the blocks have to be known
