// Who comes for a ship without fuel (game/rescue.js): the rescue ship and its robots. Both nose up
import { COLORS, drawing, mirrored } from './colors.js';
import { box, fill, line, plate, plated } from './plates.js';

const HOT = '#ffb03c', COAT = { ...COLORS, K: '#2a2216', J: '#3a2f1c', L: '#4a3b22', M: '#6b5426', E: '#8d7034', F: '#3a2f1c', P: HOT };   // the coat of a rescuer
const HULL = plated(30, 104, [
  plate('J', box(12, 34, 30, 92, 6), { bands: [6, 'K', 40] }),                       // pods of the engines
  plate('L', box(16, 28, 27, 60, 4), { bands: [4, 'J', 34] }),
  plate('M', [[0, 0], [5, 3], [11, 16], [14, 34], [14, 84], [10, 97], [0, 97]], { seams: [8] }),
  plate('J', [[0, 10], [5, 14], [8, 26], [0, 30]]), fill('P', [[0, 13], [3, 15], [5, 22], [0, 24]]),   // the bridge
  plate('L', box(0, 36, 9, 58, 2), { bands: [5, 'J', 39] }), fill('P', box(0, 45, 6, 47)), fill('P', box(0, 51, 6, 53)),
  plate('K', box(0, 66, 9, 95, 2)), line('E', [[0, 70], [8, 70]]), line('M', [[4, 72], [4, 94]]),        // the hatch at the back
  fill('P', box(19, 64, 24, 66)), fill('P', box(19, 69, 24, 71)), fill('P', box(19, 74, 24, 76)),
  plate('K', box(16, 88, 27, 97, 3)), fill('P', box(12, 96, 13, 97))
]);
const ROBOT = mirrored(`
  ....##
  ..##MM
  .#MMPP
  .#MPPP
  ##LMMM
  #JLLLL
  #JJLKL
  ##JJKK
  .#KJJJ
  .##KKK
  ..#.##`);
export default [
  { id: 'rescue-ship', name: 'Rescue ship', folder: 'Rescue', ...drawing(HULL, COLORS) },
  { id: 'rescue-robot', name: 'Robot', folder: 'Rescue', ...drawing(ROBOT, COAT) }
];
