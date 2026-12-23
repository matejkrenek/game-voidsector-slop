// Suns and their heat. Loops are made of tones, noise only deep below: bright noise hurts ears when it lasts
import { soundParts } from 'engine';
const { s, tone, hiss, thump, ring, crack } = soundParts;
const hold = { fade: 0, attack: 0.02 };

export default [
  // Heard from far away, the closer the louder
  s('sun-roar', 'Sun, loop', { vary: 0, vol: 0.85, crush: 0 }, tone('triangle', 41.2, 41.2, 0, 8, 0.6, { ...hold, vib: 0.35, vibRate: 0.375, name: 'Depth' }), tone('saw', 61.8, 61.8, 0, 8, 0.35, { ...hold, vib: 0.25, vibRate: 0.25, lp: 260, lpTo: 200, name: 'Body' }), tone('sine', 82.6, 82.2, 0, 8, 0.4, { ...hold, vib: 0.3, vibRate: 0.5, name: 'Swell' }), hiss(190, 150, 0, 8, 0.8, { ...hold, hp: 30, name: 'Boiling' }), hiss(420, 260, 0, 8, 0.22, { ...hold, hp: 90, name: 'Wind' })),
  s('sun-choir', 'Sun sings, loop', { vary: 0, vol: 0.4, crush: 0, room: 0.5, roomSize: 0.9 }, ...[[220, 0.25, 0.4], [261.6, 0.375, 0.28], [329.6, 0.5, 0.26], [440.6, 0.625, 0.16], [493.9, 0.25, 0.1]].map(([hz, rate, vol], i) => tone('sine', hz, hz * (i % 2 ? 1.003 : 0.997), 0, 8, vol, { ...hold, vib: 0.22, vibRate: rate, name: 'Voice ' + (i + 1) })), tone('triangle', 110, 110, 0, 8, 0.3, { ...hold, vib: 0.15, vibRate: 0.125, name: 'Ground' })),
  s('sun-rise', 'Arrival to a sun', { vary: 0, vol: 0.85, crush: 0, room: 0.6, roomSize: 1 }, thump(70, 24, 0.9, 2, 1, { name: 'Weight' }), ...[55, 110, 164.8, 220, 261.6, 329.6].map((hz, i) => tone(i < 2 ? 'saw' : 'triangle', hz * 0.985, hz, i * 0.12, 4.6 - i * 0.12, 0.34 - i * 0.03, { attack: 1.1, fade: 1.5, speed: 2, lp: 300, lpTo: 1500, vib: 0.08, vibRate: 4, name: 'Brass ' + (i + 1) })), hiss(200, 900, 0, 2.4, 0.4, { attack: 1.6, fade: 1.6, name: 'Light' })),
  // The hull
  s('heat-sizzle', 'Hot hull, loop', { vary: 0, vol: 0.55, crush: 0 }, hiss(900, 700, 0, 6, 0.3, { ...hold, hp: 250, name: 'Air' }), crack(14, 18, 0, 6, 0.35, { ...hold, lp: 1500, lpTo: 1300, name: 'Paint' }), tone('triangle', 146.8, 147.4, 0, 6, 0.3, { ...hold, vib: 0.5, vibRate: 0.5, lp: 700, lpTo: 700, name: 'Strain' }), tone('sine', 73.4, 73.4, 0, 6, 0.4, { ...hold, vib: 0.3, vibRate: 1 / 3, name: 'Hull' })),
  s('heat-alarm', 'Too hot', { vary: 0, vol: 0.5, crush: 0.1, room: 0.15 }, tone('square', 587.3, 587.3, 0, 0.1, 0.4, { fade: 0.25, lp: 2200, name: 'Low' }), tone('square', 880, 880, 0.12, 0.16, 0.4, { fade: 0.4, lp: 2400, name: 'High' }), tone('sine', 293.7, 293.7, 0, 0.26, 0.4, { fade: 0.6, name: 'Body' })),
  s('heat-creak', 'Hull creaks', { vary: 3, vol: 0.6, crush: 0.05, room: 0.35 }, tone('saw', 92, 58, 0, 0.55, 0.5, { rough: 0.9, attack: 0.08, fade: 1.2, lp: 900, lpTo: 350, name: 'Bending' }), ring(176, 0.05, 0.7, 0.22, { lp: 1600, name: 'Plate' }), thump(120, 50, 0.38, 0.16, 0.5, { name: 'Snap' })),
  s('heat-burn', 'Hull burns', { vary: 1.5, vol: 0.6, crush: 0.05 }, hiss(1500, 250, 0, 0.45, 0.6, { attack: 0.03, fade: 1.8, name: 'Flame' }), thump(130, 42, 0, 0.25, 0.7), crack(90, 20, 0.04, 0.4, 0.35, { lp: 2400 })),
  s('heat-cools', 'Hull cools down', { vary: 1, vol: 0.55, crush: 0, room: 0.3 }, hiss(2600, 300, 0, 1.6, 0.5, { attack: 0.06, fade: 1.7, hp: 200, name: 'Steam' }), tone('sine', 440, 164.8, 0, 1.3, 0.22, { fade: 1.4, name: 'Relief' }), ring(240, 0.25, 0.8, 0.16, { times: 3, every: 0.37, lp: 1800, name: 'Ticking plates' }))
];
