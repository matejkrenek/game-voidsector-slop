// Sizes of the player's ships: every core ship can be built in each of them (ships/sizes.js). The numbers multiply those of the hull (ships.js), what is fitted on it adds the same as on a small one.
// A price is paid once in the hangar, from then on the ship can be rebuilt to that size and to smaller ones for nothing. Ids are stored in saved games, they must not change
import { price, prices } from './prices.js';

const times = (k, label) => ({ k, label: label + ' (×)', type: 'range', min: 0.1, max: 8, step: 0.05 });
const size = (id, name, scale, weight, health, cargo, fuel, bullets, push, turn, drag, burn, more) => ({ id, name, scale, weight, health, cargo, fuel, bullets, push, turn, drag, burn, ...more });
export default {
  id: 'sizes', name: 'Ship sizes', one: 'Size', note: 'The game knows only these three. Two is the most that fits into the bay of the base.',
  fields: [
    { k: 'scale', label: 'How large (×)', type: 'range', min: 1, max: 2, step: 0.05 },
    times('weight', 'Weight, also in crashes'), times('health', 'Health'), times('cargo', 'Cargo space'), times('fuel', 'Fuel tank'), times('bullets', 'Gun ammo'),
    times('push', 'Acceleration'), times('turn', 'Turning'), times('drag', 'Drag and brakes, less = it glides longer'), times('burn', 'Fuel burned'), ...prices()
  ],
  rows: [
    //                         scale weight health cargo fuel bullets push turn drag burn
    size('small', 'Light',        1,   1,   1,   1,   1,   1,   1,    1,    1,    1),
    size('middle', 'Expedition',  1.5, 2,   1.6, 2,   1.8, 1.5, 0.82, 0.75, 0.8,  1.2, price({ frame: 14, circuit: 8, reactor: 4 })),
    size('large', 'Colossus',     2,   4,   2.5, 4,   3.2, 2,   0.65, 0.52, 0.62, 1.5, price({ frame: 24, armour: 8, reactor: 6, processor: 6, phase: 3 }))
  ]
};
