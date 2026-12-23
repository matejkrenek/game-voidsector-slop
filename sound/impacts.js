// Hits and explosions
import { soundParts } from 'engine';
const { s, tone, hiss, thump, ring, crack } = soundParts;

export default [
  s('hit-enemy', 'Shot hits an enemy', { vary: 1.5, vol: 0.45, crush: 0.35 }, hiss(5500, 900, 0, 0.06, 0.8, { hp: 400 }), ring(740, 0, 0.1, 0.35), thump(230, 100, 0, 0.06, 0.6)),
  s('hit-hull', 'Own hull hit', { vary: 1, vol: 0.75, crush: 0.4 }, thump(150, 40, 0, 0.28, 1, { drive: 0.4 }), ring(294, 0, 0.3, 0.3), crack(600, 60, 0, 0.2, 0.5, { hp: 900, name: 'Picture breaks up' })),
  s('hit-shield', 'Shield hit', { vary: 1, vol: 0.55, crush: 0.15 }, tone('sine', 880, 330, 0, 0.24, 0.7, { speed: 2, name: 'Field' }), ring(1319, 0, 0.22, 0.25), hiss(6000, 1500, 0, 0.06, 0.4)),
  s('shield-down', 'Shield breaks', { vary: 0, vol: 0.7, crush: 0.25, room: 0.2 }, tone('saw', 660, 55, 0, 0.6, 0.45, { speed: 1.5, fade: 1.3, lp: 4500, lpTo: 300, name: 'Field collapses' }), crack(800, 40, 0, 0.45, 0.7, { hp: 1500 }), thump(140, 40, 0, 0.25, 0.8)),
  s('shield-up', 'Shield is back', { vary: 0, vol: 0.5, crush: 0.15, room: 0.2 }, tone('triangle', 220, 440, 0, 0.5, 0.6, { attack: 0.2, fade: 1, name: 'Field' }), tone('saw', 110, 220, 0, 0.5, 0.25, { attack: 0.2, fade: 1, lp: 500, lpTo: 2600, name: 'Coils' }), tone('square', 880, 880, 0.36, 0.1, 0.16, { lp: 3200, fade: 0.7, name: 'Beep' })),
  s('ricochet', 'Ricochet', { vary: 2, vol: 0.4, crush: 0.2 }, tone('triangle', 2200, 900, 0, 0.18, 0.5, { fade: 2, name: 'Whizz' }), hiss(9000, 3000, 0, 0.025, 0.7, { hp: 2000 })),
  s('collision', 'Collision', { vary: 1, vol: 0.8, crush: 0.4, room: 0.15 }, thump(120, 32, 0, 0.4, 1, { drive: 0.4 }), hiss(1800, 200, 0, 0.22, 0.8), ring(196, 0, 0.5, 0.35), crack(260, 40, 0.05, 0.35, 0.5, { lp: 2500, lpTo: 700 })),
  s('explosion-small', 'Small explosion', { vary: 1.5, vol: 0.7, crush: 0.4 }, thump(180, 34, 0, 0.35, 1, { drive: 0.4 }), hiss(4200, 180, 0, 0.32, 0.9), crack(300, 30, 0.03, 0.3, 0.5, { lp: 2500 })),
  s('explosion-missile', 'Missile explosion', { vary: 1, vol: 0.8, crush: 0.4, room: 0.25, roomSize: 0.5 }, thump(160, 28, 0, 0.55, 1, { drive: 0.45 }), hiss(6500, 200, 0, 0.5, 0.9), crack(450, 25, 0.04, 0.55, 0.6, { lp: 3500, lpTo: 900 })),
  s('explosion-large', 'Large ship explodes', { vary: 0.6, vol: 0.9, crush: 0.4, room: 0.45, roomSize: 0.8 }, hiss(7000, 2000, 0, 0.08, 0.8, { name: 'Flash' }), thump(150, 45, 0, 0.3, 0.8, { times: 2, every: 0.17, name: 'First blasts' }), thump(110, 20, 0.36, 1.4, 1, { drive: 0.55 }), hiss(5000, 90, 0.36, 1.3, 1), crack(400, 14, 0.4, 1.3, 0.7, { lp: 3000, lpTo: 400 })),
  s('explosion-emp', 'EMP', { vary: 0.5, vol: 0.7, crush: 0.3, room: 0.3 }, thump(130, 28, 0, 0.5, 0.9), tone('saw', 1760, 55, 0, 0.7, 0.4, { speed: 2, rough: 0.5, lp: 6000, lpTo: 400, name: 'Discharge' }), crack(1200, 60, 0.02, 0.7, 0.6, { hp: 1500 }))
];
