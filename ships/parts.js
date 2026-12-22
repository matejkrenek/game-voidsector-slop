// Everything that can be fitted to a ship. A new part = one row, its origin is the place where it is attached and it points up.
// slot decides where it fits, sockets carry more parts, points.muzzle = where shots start, points.exhaust = [x, y, width] of a flame
import { B, DARK, GLASS, GOLD, HOT, HULL, PALE, S, STEEL, box, round } from './shapes.js';

const mount = (id, x, y, name) => ({ id, name, slot: ['gun', 'rocket'], at: [x, y], under: true });
export const SLOTS = { gun: 'Guns', rocket: 'Rockets', wing: 'Wings', engine: 'Engines', extra: 'Equipment' };
export const PARTS = [
  // Guns
  { id: 'cannon', name: 'Cannon', slot: 'gun', points: { muzzle: [[0, -8.500]] }, shapes: [S(PALE, box(-0.8, -8.500, 1.600, 7)), S(STEEL, box(-1.700, -3, 3.400, 6)), S('team', box(-1.700, 1, 3.400, 1.200), { flat: true })] },
  { id: 'twin', name: 'Twin cannon', slot: 'gun', points: { muzzle: [[-1.700, -9], [1.700, -9]] }, shapes: [B(PALE, box(1, -9, 1.500, 8)), S(DARK, box(-3, -3, 6, 6.500)), S('team', box(-1.500, -2, 3, 4))] },
  { id: 'gatling', name: 'Gatling', slot: 'gun', points: { muzzle: [[0, -10.500]] }, shapes: [B(STEEL, box(0.9, -10, 1.100, 9)), S(PALE, box(-0.6, -10.500, 1.200, 9)), S(DARK, box(-2.400, -7.500, 4.800, 1.500)), S(HULL, [[-2.500, -2], [2.500, -2], [3, 3], [1.500, 5], [-1.500, 5], [-3, 3]]), S(GOLD, box(-1.200, 0, 2.400, 2.600))] },
  { id: 'rail', name: 'Railgun', slot: 'gun', points: { muzzle: [[0, -15]] }, shapes: [S('#c58cff', box(-0.6, -13.500, 1.200, 12), { lit: true }), B(PALE, [[0.7, -15], [2.200, -13], [2.200, 0], [0.7, 0]]), S(DARK, box(-3, -2, 6, 7)), S('team', [[-1.800, -1], [1.800, -1], [0, 3.500]])] },
  // Rockets
  { id: 'missile', name: 'Missile', slot: 'rocket', points: { muzzle: [[0, -9]] }, shapes: [B(DARK, [[1, 2], [3.500, 5], [3.500, 7], [1, 6]]), S(PALE, [[0, -9], [1.500, -5.500], [1.500, 6], [-1.500, 6], [-1.500, -5.500]]), S(HOT, [[0, -9], [1.500, -5.500], [-1.500, -5.500]]), S(STEEL, box(-1.500, 0, 3, 1.200), { flat: true })] },
  { id: 'pod', name: 'Rocket pod', slot: 'rocket', points: { muzzle: [[-1.500, -5], [1.500, -5]] }, shapes: [B(HOT, [[1.500, -7], [2.500, -5], [2.500, -4], [0.5, -4], [0.5, -5]]), S(STEEL, [[-3.300, -4.500], [3.300, -4.500], [3.300, 5], [2, 6.500], [-2, 6.500], [-3.300, 5]]), S('team-', box(-3.300, -0.5, 6.600, 2.400))] },
  { id: 'torpedo', name: 'Torpedo', slot: 'rocket', points: { muzzle: [[0, -13]] }, shapes: [B('team-', [[2, 4], [5, 8], [5, 10], [2, 9]]), S(HULL, [[-1.500, -13], [1.500, -13], [2.700, -9.500], [2.700, 9], [-2.700, 9], [-2.700, -9.500]]), S(GOLD, box(-2.700, -7, 5.400, 1.600), { flat: true }), S(HOT, box(-0.9, -11.500, 1.800, 2.600), { lit: true })] },
  // Wings, drawn for the right side
  { id: 'swept', name: 'Swept wing', slot: 'wing', sockets: [mount('mid', 7, 3, 'Under wing'), mount('tip', 14.500, 8.500, 'Wing tip')], shapes: [S(DARK, [[-1, -6], [15, 7], [15, 12], [-1, 8]]), S('team', [[9, 2.200], [15, 7], [15, 12], [9, 10.400]]), S(HULL, [[0, -3], [7, 2.600], [7, 8], [0, 6]])] },
  { id: 'delta', name: 'Delta wing', slot: 'wing', sockets: [mount('in', 6, 0, 'Inner mount'), mount('out', 13, 5, 'Outer mount')], shapes: [S(HULL, [[-1, -13], [19, 9], [17, 11], [-1, 9]]), S('team', [[13, 2.500], [19, 9], [17, 11], [12, 10.500]]), S('team-', [[1, -6.500], [10, 3.500], [9, 7.500], [1, 7]])] },
  { id: 'forward', name: 'Forward wing', slot: 'wing', sockets: [mount('mid', 8, -5, 'Under wing'), mount('tip', 14.500, -10, 'Wing tip')], shapes: [S(STEEL, [[-1, -2], [14, -13], [16, -12], [15, -5], [9, 3], [-1, 8]]), S('team', [[10.500, -10.400], [14, -13], [16, -12], [15, -5], [12.200, -1.300]]), S(HULL, [[0, 0], [8, -5.500], [7, 2], [0, 5.500]])] },
  { id: 'heavy', name: 'Gun wing', slot: 'wing', sockets: [mount('in', 4.500, -3, 'Inner mount'), mount('mid', 9.500, -2, 'Middle mount'), mount('out', 14.500, -1, 'Outer mount')], shapes: [S(DARK, [[-1, -5], [17, -2], [17, 6], [-1, 9]]), S(HULL, [[0, -3], [12, -1], [12, 5], [0, 7]]), S('team', box(13, -1.400, 3, 6.800)), S(PALE, box(3, 1, 7, 1.400))] },
  // Engines
  { id: 'cone', name: 'Cone engine', slot: 'engine', points: { exhaust: [[0, 5, 2.400]] }, shapes: [S(STEEL, [[-2, -2], [2, -2], [3, 5], [-3, 5]]), S(HOT, box(-2, 4, 4, 1), { lit: true })] },
  { id: 'double', name: 'Double engine', slot: 'engine', points: { exhaust: [[-2.600, 6, 2], [2.600, 6, 2]] }, shapes: [B(STEEL, [[1.200, 0], [4, 0], [4.800, 6], [0.6, 6]]), B(HOT, box(1.300, 5, 2.800, 1), { lit: true }), S('team-', box(-4, -2, 8, 4))] },
  { id: 'booster', name: 'Booster', slot: 'engine', points: { exhaust: [[0, 9, 4]] }, shapes: [B(DARK, box(2.500, -2, 2.200, 8)), S(HULL, [[-3, -3], [3, -3], [3.500, 4], [5, 9], [-5, 9], [-3.500, 4]]), S(GOLD, box(-3.200, 1, 6.400, 1.300), { flat: true }), S(HOT, box(-3.500, 7.800, 7, 1.200), { lit: true })] },
  { id: 'ion', name: 'Ion drive', slot: 'engine', points: { exhaust: [[0, 7, 3, 'blue']] }, shapes: [B('team', [[2.500, -1], [5.500, 3], [5.500, 8], [3.500, 7]]), S(PALE, [[-2.500, -2], [2.500, -2], [3.200, 6], [-3.200, 6]]), S(GLASS, box(-2.200, 0.5, 4.400, 1), { lit: true }), S(GLASS, box(-2.200, 3, 4.400, 1), { lit: true })] },
  // Equipment
  { id: 'turret', name: 'Turret', slot: 'extra', points: { muzzle: [[-1.300, -8], [1.300, -8]] }, shapes: [S(DARK, round(0, 0, 4.600)), B(PALE, box(0.7, -8, 1.300, 7)), S('team', [[-2.200, -2.500], [2.200, -2.500], [3, 2], [-3, 2]])] },
  { id: 'shield', name: 'Shield core', slot: 'extra', shapes: [S(STEEL, round(0, 0, 4.500, 6)), S(DARK, round(0, 0, 3, 6)), S(GLASS, round(0, 0, 1.900, 6), { lit: true })] },
  { id: 'radar', name: 'Radar', slot: 'extra', shapes: [S(DARK, box(-1.500, -1, 3, 5)), S(PALE, [[-5, -3], [-3, -1], [3, -1], [5, -3], [4, 1], [-4, 1]]), S(HOT, round(0, -2.500, 0.9, 6), { lit: true })] },
  { id: 'cargo', name: 'Cargo box', slot: 'extra', shapes: [S(GOLD, box(-5, -3.800, 10, 7.600)), B(DARK, box(2.300, -3.800, 1.100, 7.600), { flat: true }), S(PALE, box(-1.200, -1.200, 2.400, 2.400))] }
];
