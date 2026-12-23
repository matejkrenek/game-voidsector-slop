// Progress: experience, levels, upgrades of the ship, rewards. Notes are from A minor and C major like the music
import { soundParts } from 'engine';
const { s, tone, hiss, thump, ring, notes } = soundParts;
const after = (at, layers) => layers.map(l => ({ ...l, at: l.at + at }));

export default [
  s('xp', 'Experience', { vary: 0.3, vol: 0.3, crush: 0.1 }, tone('square', 1047, 1319, 0, 0.045, 0.4, { fade: 0.9, lp: 4200, name: 'Blip' })),
  s('level-up', 'New level', { vary: 0, vol: 0.65, crush: 0.12, room: 0.2 }, thump(120, 45, 0, 0.22, 0.6), notes('square', [440, 523, 659, 880], 0.075, 0.12, 0.26, { fade: 0.7, lp: 3600 }), after(0.3, [523, 659, 880, 1047].map((hz, i) => tone('square', hz, hz, 0, 0.55, 0.13, { fade: 1.4, vib: 0.1, lp: 3200, lpTo: 1200, name: 'Chord ' + (i + 1) })))),
  s('upgrade-offer', 'Upgrades on offer', { vary: 0, vol: 0.5, crush: 0.15 }, hiss(900, 5500, 0, 0.18, 0.3, { attack: 0.08, hp: 600, name: 'Static' }), notes('square', [659, 523, 659], 0.09, 0.09, 0.26, { fade: 0.7, lp: 3000 })),
  s('upgrade-take', 'Upgrade taken', { vary: 0, vol: 0.65, crush: 0.15, room: 0.15 }, hiss(5200, 1000, 0, 0.025, 0.6, { hp: 500, name: 'Key' }), tone('saw', 110, 440, 0, 0.3, 0.3, { attack: 0.08, fade: 1, lp: 600, lpTo: 3200, name: 'Power' }), after(0.08, notes('square', [440, 659, 1047], 0.07, 0.16, 0.25, { fade: 1, lp: 3600 }))),
  s('part-install', 'Part installed', { vary: 0.2, vol: 0.65, crush: 0.25 }, hiss(1800, 3500, 0, 0.02, 0.5, { times: 5, every: 0.045, hp: 700, name: 'Wrench' }), thump(170, 60, 0.24, 0.16, 1, { name: 'Locks in' }), ring(392, 0.24, 0.3, 0.35), tone('square', 880, 880, 0.34, 0.09, 0.22, { fade: 0.7, lp: 3200, name: 'Beep' })),
  s('part-remove', 'Part removed', { vary: 0.2, vol: 0.6, crush: 0.25 }, thump(150, 70, 0, 0.12, 0.9, { name: 'Unlocks' }), ring(330, 0, 0.2, 0.25), hiss(3500, 1800, 0.07, 0.02, 0.5, { times: 4, every: 0.045, hp: 700, name: 'Wrench' }), hiss(2600, 600, 0.05, 0.2, 0.3, { hp: 400, name: 'Air' })),
  s('unlock', 'Something new unlocked', { vary: 0, vol: 0.6, crush: 0.1, room: 0.3, roomSize: 0.6 }, notes('square', [659, 880, 1047, 1319, 1760], 0.065, 0.2, 0.2, { fade: 1.2, lp: 4200 }), tone('triangle', 220, 220, 0, 0.7, 0.4, { fade: 1.2, name: 'Bass' })),
  s('mission-done', 'Mission complete', { vary: 0, vol: 0.65, crush: 0.12, room: 0.25 }, notes('square', [523, 523, 523, 784], 0.11, 0.1, 0.26, { fade: 0.6, lp: 3400 }), [523, 659, 784, 1047].map((hz, i) => tone('square', hz, hz, 0.46, 0.7, 0.13, { fade: 1.2, lp: 3200, lpTo: 1200, name: 'Chord ' + (i + 1) })), tone('triangle', 131, 131, 0.46, 0.7, 0.5, { fade: 1.2, name: 'Bass' })),
  s('credits', 'Credits', { vary: 0.2, vol: 0.4, crush: 0.15 }, tone('square', 880, 880, 0, 0.05, 0.35, { fade: 0.5, lp: 4000, name: 'Tone 1' }), tone('square', 1319, 1319, 0.05, 0.16, 0.35, { fade: 1.8, lp: 4000, name: 'Tone 2' }), hiss(7000, 3000, 0, 0.015, 0.4, { hp: 2000, name: 'Counter' })),
  s('repair', 'Repair', { vary: 0.2, vol: 0.5, crush: 0.2 }, hiss(6000, 3000, 0, 0.09, 0.4, { times: 3, every: 0.12, hp: 1800, name: 'Welding' }), notes('triangle', [440, 523, 659], 0.12, 0.2, 0.5, { fade: 1.2 }))
];
