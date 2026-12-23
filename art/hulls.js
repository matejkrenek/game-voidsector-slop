// Core ships. A hull is a sprite with sockets that everything else hangs on, `start` = what it flies with at the beginning. Ids are stored in builds
import { box, shapes } from './shapes.js';
import { DARK, GLASS, GOLD, HULL, PAINT, PAINT_DARK, PALE, STEEL } from './colors.js';

const ARMS = ['gun', 'rocket'];
// [id, name, kinds, place in units, how: 'both' sides, 'under' the hull]
function hull(id, name, list, sockets, start) {
  const { cell, ...picture } = shapes(list);
  return { id, name, folder: 'Hulls', part: 'hull', main: PAINT, outline: true, start, ...picture, sockets: sockets.map(([id, name, kinds, at, how]) => ({ id, name, kinds: [].concat(kinds), at: cell(at), both: how.includes('both'), under: how.includes('under') })) };
}
export default [
  hull('fighter', 'Fighter', [
    [DARK, [[2, -2], [7, 3], [7, 10], [2, 11]], 'both'],
    [HULL, [[0, -19], [3, -9], [5.500, 1], [5, 11], [-5, 11], [-5.500, 1], [-3, -9]]],
    [PAINT, [[0, -19], [2.600, -10], [-2.600, -10]]],
    [PAINT_DARK, [[3, 1], [4.700, 2], [4.300, 9], [3, 9]], 'both'],
    [STEEL, box(-2, 4, 4, 6)],
    [GLASS, [[0, -8], [2.200, -3], [1.600, 1.500], [-1.600, 1.500], [-2.200, -3]], 'lit']
  ], [
    ['wing', 'Wing', 'wing', [5.300, 2], 'both under'], ['gun', 'Side gun', 'gun', [5.300, -4], 'both under'], ['engine', 'Engine', 'engine', [0, 10], 'under'], ['top', 'Top', 'extra', [0, 6], '']
  ], { 'gun-r': 'cannon', 'gun-l': 'cannon', engine: 'cone' }),
  hull('medium', 'Medium', [
    [DARK, [[4, -9], [11, -3], [11.500, 13], [4, 16]], 'both'],
    [PAINT_DARK, [[7, -4], [10, -1.500], [10.300, 6], [7, 6]], 'both'],
    [HULL, [[-3.500, -21], [3.500, -21], [6.500, -9], [7.300, 15], [4, 18], [-4, 18], [-7.300, 15], [-6.500, -9]]],
    [PAINT, [[-3.500, -21], [3.500, -21], [4.800, -16], [-4.800, -16]]],
    [STEEL, box(-4, 5, 8, 10)],
    [PALE, box(-5.500, -1.500, 11, 1.400)],
    [GLASS, [[-2, -14], [2, -14], [3.400, -7], [2, -3.500], [-2, -3.500], [-3.400, -7]], 'lit']
  ], [
    ['wing', 'Wing', 'wing', [10, 4], 'both under'], ['nose', 'Nose gun', 'gun', [6.300, -13], 'both under'], ['side', 'Side mount', ARMS, [10.700, -4], 'both under'],
    ['engine', 'Engine', 'engine', [5, 16.500], 'both under'], ['top', 'Top', 'extra', [0, 1.500], ''], ['back', 'Back', 'extra', [0, 10], '']
  ], { 'nose-r': 'cannon', 'nose-l': 'cannon', 'engine-r': 'cone', 'engine-l': 'cone' }),
  hull('hauler', 'Hauler', [
    [DARK, [[7, -12], [15, -9], [15, 20], [7, 23]], 'both'],
    [STEEL, [[-10, -16], [10, -16], [11, 23], [8, 26], [-8, 26], [-11, 23]]],
    [HULL, [[-5, -29], [5, -29], [9.500, -23], [9.500, -13], [-9.500, -13], [-9.500, -23]]],
    [PAINT, [[-5, -29], [5, -29], [7.500, -25.300], [-7.500, -25.300]]],
    [PAINT_DARK, box(12, -6, 2.400, 9), 'both'], [GOLD, box(12, 5, 2.400, 3.400), 'both'], [PAINT_DARK, box(12, 10.500, 2.400, 7.500), 'both'],
    [PALE, box(-8, -11, 16, 2)], [PALE, box(-8, 21, 16, 2)],
    [HULL, box(-7.500, -7.500, 15, 9)], [HULL, box(-7.500, 2.200, 15, 8.500)], [HULL, box(-7.500, 11.500, 15, 8.500)],
    [GLASS, [[-5, -23], [5, -23], [6.500, -19], [4, -16.500], [-4, -16.500], [-6.500, -19]], 'lit']
  ], [
    ['wing', 'Wing', 'wing', [13.500, 9], 'both under'], ['nose', 'Nose gun', 'gun', [10, -20], 'both under'], ['side', 'Side mount', ARMS, [15, -5], 'both under'],
    ['engine', 'Side engine', 'engine', [9, 23.500], 'both under'], ['main', 'Main engine', 'engine', [0, 25.500], 'under'],
    ['front', 'Front deck', 'extra', [0, -3], ''], ['middle', 'Middle deck', 'extra', [0, 6.500], ''], ['back', 'Back deck', 'extra', [0, 15.700], '']
  ], { 'nose-r': 'cannon', 'nose-l': 'cannon', main: 'cone', middle: 'cargo' })
];
