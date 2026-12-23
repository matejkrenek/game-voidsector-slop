// Mining: the beam and drill, rocks, materials and cargo. The ones called "loop" are meant for sfx.loop
import { soundParts } from 'engine';
const { s, tone, hiss, thump, ring, crack, notes } = soundParts;
const hold = { fade: 0, attack: 0.02 };

export default [
  s('beam-start', 'Mining beam on', { vary: 0.3, vol: 0.5, crush: 0.2 }, tone('saw', 110, 220, 0, 0.22, 0.5, { attack: 0.08, fade: 0.8, lp: 700, lpTo: 2400, name: 'Beam' }), hiss(5000, 1500, 0, 0.03, 0.5, { hp: 600, name: 'Relay' })),
  s('beam-loop', 'Mining beam, loop', { vary: 0, vol: 0.45, crush: 0.25 }, tone('saw', 220, 220, 0, 2, 0.4, { ...hold, vib: 0.3, vibRate: 11, lp: 1600, lpTo: 1600, name: 'Beam' }), tone('square', 110, 110, 0, 2, 0.2, { ...hold, lp: 800, lpTo: 800, name: 'Generator' }), crack(90, 90, 0, 2, 0.45, { ...hold, lp: 3500, lpTo: 3500, name: 'Burning rock' })),
  s('beam-end', 'Mining beam off', { vary: 0.3, vol: 0.45, crush: 0.2 }, tone('saw', 220, 82, 0, 0.2, 0.5, { fade: 1.2, lp: 1800, lpTo: 400, name: 'Beam' }), hiss(3500, 900, 0.02, 0.03, 0.4, { hp: 500, name: 'Relay' })),
  s('drill-loop', 'Drill, loop', { vary: 0, vol: 0.55, crush: 0.35 }, tone('saw', 73, 73, 0, 2, 0.5, { ...hold, rough: 0.7, lp: 1100, lpTo: 1100, name: 'Motor' }), hiss(2400, 2400, 0, 2, 0.35, { ...hold, hp: 500, name: 'Grinding' }), crack(160, 160, 0, 2, 0.5, { ...hold, lp: 2200, lpTo: 2200, name: 'Stones' })),
  s('rock-hit', 'Rock hit', { vary: 2, vol: 0.5, crush: 0.3 }, thump(190, 75, 0, 0.09, 0.9), hiss(2600, 500, 0, 0.07, 0.7), crack(300, 60, 0.02, 0.14, 0.6, { lp: 2800, lpTo: 900 })),
  s('rock-crack', 'Rock cracks', { vary: 1.5, vol: 0.6, crush: 0.3 }, crack(1100, 90, 0, 0.12, 1, { hp: 500 }), thump(150, 60, 0, 0.12, 0.8), crack(240, 50, 0.1, 0.25, 0.6, { lp: 2600, lpTo: 800 })),
  s('rock-break', 'Rock falls apart', { vary: 1.2, vol: 0.75, crush: 0.35, room: 0.12 }, thump(130, 36, 0, 0.35, 1, { drive: 0.3 }), hiss(2200, 180, 0, 0.35, 0.7), crack(320, 25, 0, 0.7, 0.9, { lp: 2800, lpTo: 600 })),
  s('scan', 'Scan', { vary: 0, vol: 0.45, crush: 0.1, echo: 0.3, echoTime: 0.16 }, tone('triangle', 440, 1319, 0, 0.35, 0.5, { attack: 0.04, fade: 0.9, name: 'Sweep' }), tone('square', 1760, 1760, 0.32, 0.05, 0.14, { times: 2, every: 0.08, fade: 0.5, lp: 4500, name: 'Reading' })),
  s('scan-loop', 'Reading a fragment, loop', { vary: 0, vol: 0.3, crush: 0.15 }, tone('sine', 220, 220, 0, 2, 0.5, { ...hold, vib: 0.4, vibRate: 4, name: 'Field' }), tone('triangle', 880, 880, 0, 0.06, 0.2, { times: 8, every: 0.25, fade: 0.6, lp: 3200, name: 'Reading' })),
  s('scan-lost', 'Reading interrupted', { vary: 0, vol: 0.45, crush: 0.25 }, tone('triangle', 880, 220, 0, 0.22, 0.5, { fade: 1.1, name: 'Sweep' }), hiss(3000, 600, 0, 0.14, 0.4, { hp: 500, name: 'Noise' })),
  s('scan-done', 'Fragment read', { vary: 0, vol: 0.5, crush: 0.1, room: 0.2 }, notes('triangle', [659, 880, 1319], 0.08, 0.22, 0.45, { fade: 1.2 }), tone('square', 1760, 1760, 0.3, 0.05, 0.12, { times: 2, every: 0.08, fade: 0.5, lp: 4500, name: 'Reading' })),
  s('tractor-loop', 'Tractor beam, loop', { vary: 0, vol: 0.35, crush: 0.15 }, tone('sine', 165, 165, 0, 2, 0.7, { ...hold, vib: 0.6, vibRate: 6, name: 'Pull' }), tone('triangle', 330, 330, 0, 2, 0.2, { ...hold, vib: 0.6, vibRate: 6, name: 'Overtone' })),
  s('pickup-iron', 'Pick up iron', { vary: 0.5, vol: 0.4, crush: 0.2 }, thump(240, 130, 0, 0.05, 0.6), ring(440, 0, 0.14, 0.4), tone('square', 440, 440, 0.02, 0.07, 0.2, { fade: 0.8, lp: 2600, name: 'Beep' })),
  s('pickup-crystal', 'Pick up crystal', { vary: 0.5, vol: 0.4, crush: 0.1, room: 0.12 }, ring(1760, 0, 0.3, 0.35), notes('triangle', [1319, 1760], 0.05, 0.14, 0.4, { fade: 1.6 })),
  s('pickup-plasma', 'Pick up plasma', { vary: 0.5, vol: 0.4, crush: 0.15 }, tone('sine', 330, 880, 0, 0.17, 0.8, { vib: 0.8, vibRate: 22, fade: 1.2, name: 'Drop' }), crack(260, 60, 0, 0.14, 0.3, { hp: 1800 })),
  s('pickup-dark', 'Pick up dark matter', { vary: 0, vol: 0.6, crush: 0.2, room: 0.35, roomSize: 0.6 }, tone('sine', 220, 55, 0, 0.55, 0.9, { fade: 1.4, name: 'Pull' }), notes('triangle', [440, 523, 659, 1047], 0.07, 0.35, 0.28, { fade: 1.4 }), hiss(400, 3500, 0, 0.3, 0.25, { attack: 0.22, fade: 0.8, name: 'Breath' })),
  s('pickup-titanium', 'Pick up titanium', { vary: 0.5, vol: 0.4, crush: 0.15 }, thump(300, 170, 0, 0.04, 0.5), ring(660, 0, 0.2, 0.4), ring(990, 0.03, 0.16, 0.2)),
  s('pickup-uranium', 'Pick up uranium', { vary: 0.4, vol: 0.4, crush: 0.25 }, crack(70, 30, 0, 0.3, 0.6, { hp: 2200 }), tone('square', 220, 330, 0, 0.14, 0.25, { vib: 0.6, vibRate: 30, fade: 1, lp: 2200, name: 'Hum' })),
  s('pickup-gold', 'Pick up gold', { vary: 0.4, vol: 0.4, crush: 0.1, room: 0.1 }, ring(1175, 0, 0.22, 0.35), notes('triangle', [988, 1319], 0.06, 0.2, 0.4, { fade: 1.4 })),
  s('pickup-amber', 'Pick up blood amber', { vary: 0.3, vol: 0.5, crush: 0.2, room: 0.2 }, thump(140, 60, 0, 0.14, 0.7), notes('triangle', [330, 392, 494], 0.06, 0.28, 0.4, { fade: 1.4 })),
  s('pickup-heart', 'Pick up a heart of a star', { vary: 0, vol: 0.55, crush: 0.05, room: 0.4, roomSize: 0.7 }, tone('sine', 110, 220, 0, 0.6, 0.6, { attack: 0.05, fade: 1.4, name: 'Swell' }), notes('triangle', [659, 988, 1319, 1976], 0.08, 0.5, 0.35, { fade: 1.6 }), ring(2637, 0.3, 0.5, 0.2)),
  s('unload', 'Unload cargo', { vary: 0.8, vol: 0.45, crush: 0.25 }, thump(170, 85, 0, 0.07, 0.8, { name: 'Box' }), hiss(2600, 700, 0, 0.04, 0.5), ring(330, 0, 0.12, 0.2))
];
