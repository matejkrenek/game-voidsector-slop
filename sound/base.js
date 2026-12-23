// The base: putting it down, building, its roof and the turntable. Docking itself is in movement.js
import { soundParts } from 'engine';
const { s, tone, hiss, thump, ring, notes } = soundParts;

export default [
  s('base-place', 'Base is put down', { vary: 0, vol: 0.7, crush: 0.15, room: 0.25 }, thump(110, 40, 0, 0.35, 1, { name: 'Anchor' }), tone('saw', 55, 165, 0, 0.7, 0.3, { attack: 0.2, fade: 1.2, lp: 400, lpTo: 1800, name: 'Field' }), notes('square', [440, 659], 0.1, 0.12, 0.2, { fade: 0.8, lp: 3000 })),
  s('base-weld', 'Welding', { vary: 1, vol: 0.35, crush: 0.15 }, hiss(4200, 2200, 0, 0.12, 0.45, { attack: 0.01, hp: 1200, name: 'Arc' }), ring(520, 0.02, 0.18, 0.2), thump(150, 80, 0, 0.06, 0.4, { name: 'Plate' })),
  s('base-done', 'Base is finished', { vary: 0, vol: 0.7, crush: 0.1, room: 0.35, roomSize: 0.7 }, thump(100, 32, 0, 0.6, 1, { name: 'Reactor starts' }), tone('saw', 55, 110, 0, 1.4, 0.25, { attack: 0.3, fade: 1.2, lp: 500, lpTo: 1600, name: 'Power' }), notes('square', [440, 523, 659, 880], 0.12, 0.2, 0.2, { fade: 0.9, lp: 3200 }), [440, 659, 880].map((hz, i) => tone('square', hz, hz, 0.5, 0.9, 0.11, { fade: 1.3, lp: 2800, lpTo: 1000, name: 'Chord ' + (i + 1) }))),
  s('gate-open', 'Roof opens', { vary: 0.2, vol: 0.6, crush: 0.2, room: 0.2 }, thump(130, 60, 0, 0.12, 0.8, { name: 'Lock' }), hiss(2600, 900, 0.03, 0.3, 0.35, { attack: 0.03, hp: 400, name: 'Air' }), tone('saw', 70, 105, 0.06, 0.55, 0.35, { attack: 0.08, fade: 0.6, lp: 500, lpTo: 900, name: 'Motor' }), thump(110, 50, 0.62, 0.16, 0.7, { name: 'Stop' })),
  s('gate-close', 'Roof closes', { vary: 0.2, vol: 0.6, crush: 0.2, room: 0.2 }, tone('saw', 105, 70, 0, 0.6, 0.35, { attack: 0.06, fade: 0.5, lp: 900, lpTo: 450, name: 'Motor' }), thump(140, 42, 0.6, 0.28, 1, { name: 'Shut' }), ring(262, 0.6, 0.4, 0.25), hiss(1800, 500, 0.62, 0.25, 0.3, { hp: 300, name: 'Air' })),
  s('refuel', 'Refuelling', { vary: 0.2, vol: 0.55, crush: 0.15, room: 0.15 }, thump(140, 70, 0, 0.1, 0.8, { name: 'Coupling' }), hiss(500, 1500, 0.08, 0.8, 0.4, { attack: 0.1, fade: 0.7, res: 0.3, name: 'Flow' }), tone('triangle', 82, 165, 0.08, 0.8, 0.4, { attack: 0.1, fade: 0.8, name: 'Tank fills' }), thump(120, 60, 0.88, 0.1, 0.6, { name: 'Release' })),
  s('ammo-load', 'Ammunition loaded', { vary: 0.3, vol: 0.55, crush: 0.2 }, hiss(2400, 1400, 0, 0.03, 0.5, { times: 6, every: 0.07, hp: 600, name: 'Belt' }), thump(150, 60, 0.44, 0.14, 1, { name: 'Lock' }), ring(440, 0.44, 0.2, 0.2)),
  s('turntable', 'Turntable', { vary: 0.2, vol: 0.45, crush: 0.15 }, tone('triangle', 82, 98, 0.2, 1.3, 0.5, { attack: 0.2, fade: 0.8, name: 'Motor' }), hiss(500, 700, 0.2, 1.3, 0.25, { attack: 0.2, fade: 0.8, name: 'Bearings' }), thump(130, 60, 1.5, 0.12, 0.7, { name: 'Stop' }))
];
