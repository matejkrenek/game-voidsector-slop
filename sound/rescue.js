// The rescue of a ship without fuel (game/rescue.js)
import { soundParts } from 'engine';
const { s, tone, hiss, thump, ring, notes } = soundParts;

export default [
  s('rescue-arrive', 'Robots fly in', { vary: 0, vol: 0.5, crush: 0.2, room: 0.25 }, tone('saw', 220, 520, 0, 1.7, 0.3, { attack: 0.9, fade: 1, lp: 700, lpTo: 2600, name: 'Little engines' }), tone('square', 331, 740, 0.15, 1.5, 0.14, { attack: 0.8, fade: 1, lp: 2200, name: 'More of them' }), hiss(900, 4200, 0.1, 1.7, 0.3, { attack: 1, fade: 1.2, name: 'Flames' })),
  s('robot-chirp', 'Robot speaks', { vary: 2, vol: 0.4, crush: 0.3 }, notes('square', [1175, 880, 1397, 1047], 0.06, 0.055, 0.3, { fade: 0.6, lp: 4200 }), tone('square', 1568, 1976, 0.26, 0.09, 0.25, { fade: 0.8, lp: 4600, name: 'Question' })),
  s('robot-grip', 'Robot grabs', { vary: 0.8, vol: 0.6, crush: 0.2 }, thump(170, 60, 0, 0.14, 1, { name: 'Claws' }), ring(420, 0, 0.28, 0.35), tone('saw', 180, 90, 0.05, 0.16, 0.25, { fade: 0.8, lp: 1400, name: 'Servo' })),
  s('tow-cable', 'Tow cable', { vary: 0.4, vol: 0.6, crush: 0.15, room: 0.2 }, thump(150, 60, 0, 0.12, 0.9, { name: 'Shot' }), hiss(5200, 1800, 0, 0.4, 0.4, { attack: 0.02, fade: 1, name: 'Unwinds' }), ring(600, 0.4, 0.35, 0.35), thump(130, 50, 0.4, 0.16, 0.9, { name: 'Catches' })),
  s('tow-pull', 'Tow begins', { vary: 0, vol: 0.9, crush: 0.15, room: 0.35, roomSize: 0.7 }, thump(110, 30, 0, 0.9, 1, { drive: 0.35, name: 'Jerk' }), tone('saw', 55, 110, 0, 1.6, 0.45, { attack: 0.1, fade: 1.2, lp: 500, lpTo: 1800, name: 'Engines' }), hiss(600, 3200, 0, 1.4, 0.6, { attack: 0.1, fade: 1.4, name: 'Flames' }), ring(196, 0, 0.7, 0.3))
];
