// Movement of the ship. The ones called "loop" are meant for sfx.loop
import { soundParts } from 'engine';
const { s, tone, hiss, thump, ring, crack, notes } = soundParts;
const hold = { fade: 0, attack: 0.02 };

export default [
  s('engine-start', 'Engine on', { vary: 0.5, vol: 0.6, crush: 0.25 }, thump(110, 45, 0, 0.16, 0.8, { name: 'Ignition' }), hiss(250, 1500, 0, 0.5, 0.7, { attack: 0.16, fade: 1.2, res: 0.2 }), tone('saw', 38, 55, 0, 0.5, 0.4, { attack: 0.12, fade: 1, lp: 420, lpTo: 420, name: 'Reactor' })),
  s('engine-loop', 'Engine, loop', { vary: 0, vol: 0.5, crush: 0.25 }, hiss(520, 520, 0, 2, 0.8, { ...hold, res: 0.15, name: 'Exhaust' }), tone('saw', 55, 55, 0, 2, 0.4, { ...hold, lp: 340, lpTo: 340, name: 'Reactor' }), tone('sine', 110, 110, 0, 2, 0.15, { ...hold, vib: 0.1, vibRate: 5, name: 'Hum' })),
  s('engine-off', 'Engine off', { vary: 0.5, vol: 0.5, crush: 0.25 }, hiss(900, 120, 0, 0.45, 0.7, { fade: 1.4 }), tone('saw', 55, 28, 0, 0.5, 0.4, { fade: 1.2, lp: 380, lpTo: 150, name: 'Reactor' })),
  s('boost-start', 'Boost', { vary: 0.5, vol: 0.75, crush: 0.3 }, thump(150, 32, 0, 0.35, 1, { drive: 0.35 }), hiss(1200, 6000, 0, 0.55, 0.7, { attack: 0.05, fade: 1.6, res: 0.3 }), tone('saw', 82, 220, 0, 0.45, 0.35, { attack: 0.05, fade: 1.3, lp: 900, lpTo: 2600, name: 'Turbine' })),
  s('boost-loop', 'Boost, loop', { vary: 0, vol: 0.6, crush: 0.3 }, hiss(1500, 1500, 0, 2, 0.8, { ...hold, res: 0.2, drive: 0.25, name: 'Exhaust' }), tone('saw', 82, 82, 0, 2, 0.4, { ...hold, rough: 0.3, lp: 700, lpTo: 700, name: 'Reactor' }), tone('triangle', 330, 330, 0, 2, 0.1, { ...hold, vib: 0.2, vibRate: 7, name: 'Turbine' })),
  s('ion-loop', 'Ion drive, loop', { vary: 0, vol: 0.45, crush: 0.15 }, tone('triangle', 110, 110, 0, 2, 0.5, { ...hold, vib: 0.12, vibRate: 4, name: 'Field' }), tone('saw', 220, 220, 0, 2, 0.16, { ...hold, lp: 1300, lpTo: 1300, name: 'Coils' }), hiss(5000, 5000, 0, 2, 0.12, { ...hold, hp: 2200, name: 'Ions' })),
  s('thruster', 'Side thruster', { vary: 1, vol: 0.35, crush: 0.2 }, hiss(3800, 1600, 0, 0.13, 0.8, { attack: 0.008, fade: 1.5, hp: 600, name: 'Gas' }), thump(140, 80, 0, 0.04, 0.4, { name: 'Valve' })),
  s('dash', 'Dash', { vary: 0.8, vol: 0.65, crush: 0.25 }, hiss(7000, 600, 0, 0.28, 0.8, { attack: 0.015, res: 0.35 }), tone('square', 440, 110, 0, 0.16, 0.25, { speed: 2, lp: 2600, lpTo: 700, name: 'Pulse' }), thump(130, 45, 0, 0.18, 0.8)),
  s('brake', 'Brake', { vary: 0.5, vol: 0.5, crush: 0.25 }, hiss(3200, 400, 0, 0.35, 0.8, { attack: 0.02, fade: 1.2, hp: 200, name: 'Retro thrusters' }), tone('saw', 165, 55, 0, 0.3, 0.3, { fade: 1.3, lp: 900, lpTo: 300, name: 'Reactor' })),
  s('dock', 'Dock', { vary: 0, vol: 0.7, crush: 0.25, room: 0.25 }, hiss(2600, 700, 0, 0.3, 0.35, { attack: 0.05, hp: 500, name: 'Air' }), thump(120, 45, 0.3, 0.25, 1, { name: 'Clamps' }), ring(330, 0.3, 0.45, 0.35), notes('square', [659, 880], 0.09, 0.09, 0.16, { fade: 0.7, lp: 3000 }).map(l => ({ ...l, at: l.at + 0.5 }))),
  s('undock', 'Undock', { vary: 0, vol: 0.7, crush: 0.25, room: 0.25 }, thump(140, 60, 0, 0.14, 0.9, { name: 'Clamps' }), ring(294, 0, 0.35, 0.3), hiss(3500, 500, 0.08, 0.6, 0.6, { attack: 0.03, hp: 300, name: 'Air' })),
  s('jump-charge', 'Jump drive charges', { vary: 0, vol: 0.65, crush: 0.2, room: 0.2 }, tone('saw', 55, 440, 0, 1.8, 0.45, { attack: 1.2, fade: 0.4, rough: 0.15, lp: 400, lpTo: 4500, res: 0.3, name: 'Coils' }), tone('square', 880, 880, 0, 0.05, 0.16, { times: 9, every: 0.2, fade: 0.6, lp: 3000, name: 'Countdown' }), crack(20, 240, 0.4, 1.4, 0.35, { attack: 1, fade: 0.4, hp: 1500 })),
  s('jump', 'Jump', { vary: 0, vol: 0.85, crush: 0.25, room: 0.45, roomSize: 0.8 }, tone('saw', 110, 1760, 0, 0.35, 0.4, { attack: 0.2, fade: 0.5, lp: 1200, lpTo: 8000, name: 'Stretch' }), thump(130, 22, 0.33, 1.1, 1, { drive: 0.4 }), hiss(9000, 150, 0.33, 1, 0.8, { name: 'Tear' })),
  s('jump-arrive', 'Arrival', { vary: 0, vol: 0.75, crush: 0.25, room: 0.4, roomSize: 0.7 }, hiss(300, 7000, 0, 0.3, 0.5, { attack: 0.25, fade: 0.5, name: 'Tear' }), thump(150, 30, 0.28, 0.7, 1, { drive: 0.3 }), tone('saw', 880, 55, 0.28, 0.6, 0.3, { speed: 2, fade: 1.5, lp: 4000, lpTo: 300, name: 'Slowing down' }))
];
