// Shooting: one sound for every gun and rocket in art/parts.js, then the ones that all weapons share
import { soundParts } from 'engine';
const { s, tone, hiss, thump, ring, crack } = soundParts;

export default [
  s('shot-cannon', 'Cannon', { vary: 0.8, vol: 0.65, crush: 0.3 }, tone('square', 1320, 180, 0, 0.13, 0.45, { speed: 2, lp: 5000, lpTo: 1000, name: 'Pulse' }), thump(210, 60, 0, 0.13, 0.9, { drive: 0.25 }), hiss(5000, 700, 0, 0.05, 0.5)),
  s('shot-twin', 'Twin cannon', { vary: 0.8, vol: 0.6, crush: 0.3 }, tone('square', 1560, 260, 0, 0.09, 0.4, { speed: 2, times: 2, every: 0.065, lp: 5500, lpTo: 1300, name: 'Pulse' }), thump(230, 80, 0, 0.08, 0.7, { times: 2, every: 0.065 })),
  s('shot-gatling', 'Gatling', { vary: 1.2, vol: 0.45, crush: 0.35 }, hiss(6500, 900, 0, 0.05, 0.9, { hp: 300 }), thump(260, 95, 0, 0.055, 0.8), tone('square', 900, 420, 0, 0.03, 0.25, { lp: 4000, name: 'Bolt' })),
  s('gatling-spin', 'Gatling spins up', { vary: 0.3, vol: 0.4, crush: 0.25 }, tone('saw', 70, 330, 0, 0.55, 0.45, { attack: 0.15, fade: 0.5, rough: 0.25, lp: 700, lpTo: 2400, name: 'Motor' }), hiss(3000, 5000, 0, 0.02, 0.4, { times: 9, every: 0.06, hp: 1200, name: 'Barrels' })),
  s('shot-rail', 'Railgun', { vary: 0.4, vol: 0.85, crush: 0.25, room: 0.25 }, tone('saw', 3520, 110, 0, 0.3, 0.5, { speed: 3, lp: 9000, lpTo: 700, name: 'Slug' }), thump(170, 32, 0, 0.4, 1, { drive: 0.35 }), crack(900, 60, 0.02, 0.3, 0.4, { hp: 1800 }), ring(1760, 0.01, 0.35, 0.14)),
  s('rail-charge', 'Railgun charges', { vary: 0, vol: 0.5, crush: 0.2 }, tone('triangle', 220, 1760, 0, 0.7, 0.45, { attack: 0.4, fade: 0.4, name: 'Capacitor' }), tone('saw', 110, 440, 0, 0.7, 0.25, { attack: 0.4, fade: 0.4, lp: 600, lpTo: 3500, name: 'Coils' })),
  s('launch-missile', 'Missile', { vary: 0.8, vol: 0.65, crush: 0.3 }, thump(170, 65, 0, 0.09, 0.8, { name: 'Release' }), hiss(900, 5500, 0.04, 0.5, 0.8, { attack: 0.05, fade: 1.6, res: 0.35, name: 'Motor' }), tone('saw', 140, 330, 0.04, 0.4, 0.2, { attack: 0.03, fade: 1.4, lp: 1800, name: 'Whine' })),
  s('launch-pod', 'Rocket pod', { vary: 0.8, vol: 0.6, crush: 0.35 }, thump(220, 90, 0, 0.07, 0.7, { times: 4, every: 0.085, name: 'Tubes' }), hiss(1500, 6000, 0, 0.2, 0.7, { attack: 0.02, fade: 1.8, times: 4, every: 0.085, res: 0.3, name: 'Motors' })),
  s('launch-torpedo', 'Torpedo', { vary: 0.4, vol: 0.8, crush: 0.3, room: 0.15 }, thump(110, 36, 0, 0.3, 1, { name: 'Release', drive: 0.3 }), hiss(400, 2400, 0.1, 0.8, 0.8, { attack: 0.15, fade: 1.3, res: 0.3, name: 'Motor' }), tone('saw', 55, 110, 0.1, 0.8, 0.4, { attack: 0.15, fade: 1.2, lp: 600, lpTo: 900, name: 'Weight' })),
  s('shot-turret', 'Turret', { vary: 1, vol: 0.45, crush: 0.25 }, tone('square', 1980, 660, 0, 0.07, 0.4, { speed: 2, lp: 6000, lpTo: 2000, name: 'Pulse' }), hiss(8000, 2500, 0, 0.03, 0.4, { hp: 1500 }), thump(280, 120, 0, 0.05, 0.5)),
  s('shot-enemy', 'Enemy shot', { vary: 1, vol: 0.5, crush: 0.45 }, tone('square', 620, 196, 0, 0.14, 0.6, { lp: 2800, lpTo: 800, rough: 0.3, name: 'Pulse' }), thump(160, 70, 0, 0.08, 0.5)),
  s('lock-search', 'Lock on, searching', { vary: 0, vol: 0.4, crush: 0.1 }, tone('square', 880, 880, 0, 0.04, 0.4, { times: 3, every: 0.16, fade: 0.5, lp: 3200, name: 'Beep' })),
  s('lock-on', 'Target locked', { vary: 0, vol: 0.45, crush: 0.1 }, tone('square', 1319, 1319, 0, 0.035, 0.4, { times: 3, every: 0.055, fade: 0.4, lp: 4000, name: 'Beep' }), tone('square', 1319, 1319, 0.17, 0.16, 0.4, { fade: 0.4, lp: 4000, name: 'Hold' })),
  s('weapon-empty', 'Out of ammo', { vary: 0.4, vol: 0.5, crush: 0.2 }, hiss(4500, 1200, 0, 0.018, 0.8, { times: 2, every: 0.06, hp: 700, name: 'Click' }), thump(190, 110, 0, 0.035, 0.6, { times: 2, every: 0.06 })),
  s('weapon-ready', 'Weapon ready', { vary: 0, vol: 0.45, crush: 0.15 }, hiss(3500, 900, 0, 0.03, 0.7, { hp: 400, name: 'Breech' }), thump(180, 90, 0, 0.06, 0.6), tone('square', 880, 880, 0.06, 0.07, 0.3, { fade: 0.6, lp: 3200, name: 'Beep' })),
  s('weapon-overheat', 'Overheated', { vary: 0.3, vol: 0.5, crush: 0.25 }, hiss(7500, 1800, 0, 0.75, 0.7, { attack: 0.02, fade: 1.5, hp: 1400, name: 'Steam' }), tone('square', 330, 311, 0, 0.09, 0.35, { times: 2, every: 0.14, fade: 0.3, lp: 1800, name: 'Buzz' })),
  s('shockwave', 'Shockwave', { vary: 0.3, vol: 0.85, crush: 0.25, room: 0.3, roomSize: 0.6 }, thump(170, 26, 0, 0.75, 1, { drive: 0.4 }), hiss(6500, 220, 0, 0.6, 0.7, { attack: 0.02, fade: 1.6, res: 0.35, name: 'Wave' }), tone('triangle', 660, 82, 0, 0.55, 0.45, { speed: 2, fade: 1.6, vib: 0.3, vibRate: 14, name: 'Field' }))
];
