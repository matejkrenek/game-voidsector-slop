// Interface: relays, keys and tubes of an old military console. The first ones replace the sounds of the engine with the same id
import { soundParts } from 'engine';
const { s, tone, hiss, thump, notes } = soundParts;

export default [
  s('hover', 'Move to a button', { vary: 0.4, vol: 0.35, crush: 0.1 }, tone('square', 1319, 1319, 0, 0.022, 0.4, { fade: 1, lp: 4200, name: 'Blip' }), hiss(7000, 3000, 0, 0.012, 0.35, { hp: 1500, name: 'Relay' })),
  s('click', 'Press a button', { vary: 0.3, vol: 0.7, crush: 0.15 }, hiss(5200, 1200, 0, 0.022, 0.7, { hp: 500, name: 'Key' }), thump(170, 80, 0, 0.05, 0.7, { name: 'Key body' }), tone('square', 880, 880, 0.025, 0.07, 0.3, { fade: 0.6, lp: 3200, name: 'Beep' })),
  s('confirm', 'Confirm', { vary: 0, vol: 0.65, crush: 0.15 }, hiss(5200, 1200, 0, 0.022, 0.6, { hp: 500, name: 'Key' }), notes('square', [659, 880], 0.075, 0.09, 0.3, { fade: 0.7, lp: 3200 })),
  s('back', 'Go back', { vary: 0, vol: 0.65, crush: 0.15 }, hiss(4200, 900, 0, 0.022, 0.6, { hp: 400, name: 'Key' }), tone('square', 659, 659, 0.02, 0.055, 0.3, { fade: 0.6, lp: 3000, name: 'Beep 1' }), tone('square', 440, 440, 0.085, 0.09, 0.3, { fade: 0.8, lp: 2600, name: 'Beep 2' })),
  s('error', 'Not possible', { vary: 0, vol: 0.6, crush: 0.3 }, tone('square', 155, 150, 0, 0.09, 0.6, { times: 2, every: 0.13, fade: 0.3, lp: 1500, name: 'Buzz' })),
  s('open-window', 'Picture redraws', { vary: 0, vol: 0.4, crush: 0.2 }, hiss(900, 6500, 0, 0.13, 0.35, { attack: 0.05, hp: 700, name: 'Static' }), tone('saw', 95, 120, 0, 0.16, 0.3, { attack: 0.02, fade: 1.5, lp: 900, name: 'Hum' })),
  s('close-window', 'Picture goes out', { vary: 0, vol: 0.4, crush: 0.2 }, hiss(6500, 700, 0, 0.12, 0.35, { hp: 500, name: 'Static' }), tone('sine', 1400, 90, 0, 0.13, 0.35, { speed: 3, name: 'Beam collapses' })),
  s('slider-step', 'Slider step', { vary: 0, vol: 0.4, crush: 0 }, hiss(6000, 2500, 0, 0.01, 0.6, { hp: 1200, name: 'Detent' }), tone('square', 700, 700, 0, 0.014, 0.3, { lp: 3500, name: 'Blip' })),
  s('start-game', 'Start the game', { vary: 0, vol: 0.75, crush: 0.15, room: 0.2 }, hiss(5200, 1000, 0, 0.03, 0.7, { hp: 400, name: 'Switch' }), thump(120, 40, 0, 0.25, 0.9, { name: 'Power' }), tone('saw', 55, 220, 0.03, 0.75, 0.35, { attack: 0.35, fade: 1, lp: 500, lpTo: 2600, name: 'Tube warms up' }), notes('square', [440, 659, 880], 0.09, 0.11, 0.22, { fade: 0.8, lp: 3200 }).map(l => ({ ...l, at: l.at + 0.12 })))
];
