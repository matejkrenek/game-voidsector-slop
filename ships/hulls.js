// Core ships. A hull is a part (see engine/2d/modular.js) with sockets that everything else hangs on. `start` = what it flies with at the beginning
import { B, DARK, GLASS, GOLD, HULL, PALE, S, STEEL, box } from './shapes.js';

const ARMS = ['gun', 'rocket'];
export const HULLS = [
  {
    id: 'fighter', name: 'Fighter',
    shapes: [
      B(DARK, [[2, -2], [6, 3], [6, 10], [2, 11]]),
      S(HULL, [[0, -19], [3, -9], [5, 1], [4.5, 11], [-4.5, 11], [-5, 1], [-3, -9]]),
      S('team', [[0, -19], [2.4, -10.500], [-2.4, -10.500]]),
      B('team-', [[2.6, 1], [4.2, 2], [3.8, 9], [2.6, 9]]),
      S(GLASS, [[0, -8], [2, -3], [1.4, 1], [-1.4, 1], [-2, -3]], { lit: true })
    ],
    sockets: [
      { id: 'wing', name: 'Wing', slot: 'wing', at: [4, 2], both: true, under: true },
      { id: 'gun', name: 'Side gun', slot: 'gun', at: [4.2, -4], both: true, under: true },
      { id: 'engine', name: 'Engine', slot: 'engine', at: [0, 10], under: true },
      { id: 'top', name: 'Top', slot: 'extra', at: [0, 5.500], scale: 0.7 }
    ],
    start: { 'gun-r': 'cannon', 'gun-l': 'cannon', engine: 'cone' }
  },
  {
    id: 'medium', name: 'Medium',
    shapes: [
      B(DARK, [[4, -9], [10, -3], [10.500, 13], [4, 16]]),
      B('team-', [[6, -4], [9, -1.500], [9.300, 6], [6, 6]]),
      S(HULL, [[-3.500, -21], [3.500, -21], [6.500, -9], [7, 15], [4, 18], [-4, 18], [-7, 15], [-6.500, -9]]),
      S('team', [[-3.500, -21], [3.500, -21], [4.800, -16], [-4.800, -16]]),
      S(STEEL, box(-3.500, 5, 7, 10)),
      S(GLASS, [[-2, -14], [2, -14], [3.200, -7], [2, -4], [-2, -4], [-3.200, -7]], { lit: true })
    ],
    sockets: [
      { id: 'wing', name: 'Wing', slot: 'wing', at: [9, 3], scale: 1.1, both: true, under: true },
      { id: 'nose', name: 'Nose gun', slot: 'gun', at: [5.500, -14], both: true, under: true },
      { id: 'side', name: 'Side mount', slot: ARMS, at: [9, -5], both: true, under: true },
      { id: 'engine', name: 'Engine', slot: 'engine', at: [4.500, 16.500], both: true, under: true },
      { id: 'top', name: 'Top', slot: 'extra', at: [0, 0.500], scale: 0.85 },
      { id: 'back', name: 'Back', slot: 'extra', at: [0, 10], scale: 0.85 }
    ],
    start: { 'nose-r': 'cannon', 'nose-l': 'cannon', 'engine-r': 'cone', 'engine-l': 'cone' }
  },
  {
    id: 'hauler', name: 'Hauler',
    shapes: [
      B(DARK, [[7, -12], [14, -9], [14, 20], [7, 23]]),
      S(STEEL, [[-9, -16], [9, -16], [10, 23], [7, 26], [-7, 26], [-10, 23]]),
      S(HULL, [[-5, -29], [5, -29], [9, -23], [9, -13], [-9, -13], [-9, -23]]),
      S('team', [[-5, -29], [5, -29], [7.200, -25.700], [-7.200, -25.700]]),
      B('team-', box(11, -6, 2.200, 9)), B(GOLD, box(11, 6, 2.200, 2.500)), B('team-', box(11, 11, 2.200, 7)),
      S(PALE, box(-7, -10, 14, 1.800)), S(PALE, box(-7, 21, 14, 1.800)),
      S(GLASS, [[-5, -23], [5, -23], [6, -19], [4, -17], [-4, -17], [-6, -19]], { lit: true })
    ],
    sockets: [
      { id: 'wing', name: 'Wing', slot: 'wing', at: [13, 9], scale: 1.15, both: true, under: true },
      { id: 'nose', name: 'Nose gun', slot: 'gun', at: [8.500, -20], scale: 1.1, both: true, under: true },
      { id: 'side', name: 'Side mount', slot: ARMS, at: [14, -5], scale: 1.15, both: true, under: true },
      { id: 'engine', name: 'Side engine', slot: 'engine', at: [8.500, 23], scale: 1.1, both: true, under: true },
      { id: 'main', name: 'Main engine', slot: 'engine', at: [0, 25], scale: 1.25, under: true },
      { id: 'front', name: 'Front deck', slot: 'extra', at: [0, -3], scale: 1.1 },
      { id: 'middle', name: 'Middle deck', slot: 'extra', at: [0, 6.500], scale: 1.1 },
      { id: 'back', name: 'Back deck', slot: 'extra', at: [0, 16], scale: 1.1 }
    ],
    start: { 'nose-r': 'cannon', main: 'cone', middle: 'cargo' }
  }
];
