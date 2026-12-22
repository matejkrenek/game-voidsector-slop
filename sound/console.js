// Sounds of the UI: relays, keys and tubes of an old military console. Format in engine/sound/synth.js
import { soundParts } from 'engine';
const { s, tone, hiss, thump, notes, crack } = soundParts;

export const soundFolders = {
  'Console': [
    s('crt-hover', 'Move to a button', { vary: 0.4, vol: 0.35, crush: 0.1 }, tone('square', 1250, 1250, 0, 0.022, 0.4, { fade: 1, lp: 4200, name: 'Blip' }), hiss(7000, 3000, 0, 0.012, 0.35, { hp: 1500, name: 'Relay' })),
    s('crt-press', 'Press a button', { vary: 0.3, vol: 0.7, crush: 0.15 }, hiss(5200, 1200, 0, 0.022, 0.7, { hp: 500, name: 'Key' }), thump(170, 80, 0, 0.05, 0.7, { name: 'Key body' }), tone('square', 880, 880, 0.025, 0.07, 0.3, { fade: 0.6, lp: 3200, name: 'Beep' })),
    s('crt-back', 'Go back', { vary: 0, vol: 0.65, crush: 0.15 }, hiss(4200, 900, 0, 0.022, 0.6, { hp: 400, name: 'Key' }), tone('square', 660, 660, 0.02, 0.055, 0.3, { fade: 0.6, lp: 3000, name: 'Beep 1' }), tone('square', 440, 440, 0.085, 0.09, 0.3, { fade: 0.8, lp: 2600, name: 'Beep 2' })),
    s('crt-open', 'Picture redraws', { vary: 0, vol: 0.4, crush: 0.2 }, hiss(900, 6500, 0, 0.13, 0.35, { attack: 0.05, hp: 700, name: 'Static' }), tone('saw', 95, 120, 0, 0.16, 0.3, { attack: 0.02, fade: 1.5, lp: 900, name: 'Hum' })),
    s('crt-start', 'Start the game', { vary: 0, vol: 0.75, crush: 0.15, room: 0.2 }, hiss(5200, 1000, 0, 0.03, 0.7, { hp: 400, name: 'Switch' }), thump(120, 40, 0, 0.25, 0.9, { name: 'Power' }), tone('saw', 55, 220, 0.03, 0.75, 0.35, { attack: 0.35, fade: 1, lp: 500, lpTo: 2600, name: 'Tube warms up' }), notes('square', [440, 660, 880], 0.09, 0.11, 0.22, { fade: 0.8, lp: 3200 }).map(l => ({ ...l, at: l.at + 0.12 }))),
    s('crt-tick', 'Slider step', { vary: 0, vol: 0.4, crush: 0 }, hiss(6000, 2500, 0, 0.01, 0.6, { hp: 1200, name: 'Detent' }), tone('square', 700, 700, 0, 0.014, 0.3, { lp: 3500, name: 'Blip' })),
    s('crt-deny', 'Not possible', { vary: 0, vol: 0.6, crush: 0.3 }, tone('square', 155, 150, 0, 0.09, 0.6, { times: 2, every: 0.13, fade: 0.3, lp: 1500, name: 'Buzz' })),
    s('crt-alarm', 'Low hull', { vary: 0, vol: 0.6, crush: 0.15 }, tone('square', 740, 740, 0, 0.14, 0.4, { times: 3, every: 0.36, fade: 0.2, lp: 2600, name: 'High' }), tone('square', 554, 554, 0.17, 0.14, 0.4, { times: 3, every: 0.36, fade: 0.2, lp: 2600, name: 'Low' })),
    s('crt-hit', 'Hull hit', { vary: 1, vol: 0.6, crush: 0.4 }, thump(130, 45, 0, 0.16, 0.9), crack(600, 60, 0, 0.16, 0.6, { hp: 900, name: 'Picture breaks up' })),
    s('crt-level', 'New level', { vary: 0, vol: 0.6, crush: 0.1, room: 0.15 }, notes('square', [523, 659, 784, 1047], 0.075, 0.12, 0.28, { fade: 0.7, lp: 3600 }))
  ]
};
// Which sound plays when. The Sounds tab of the UI view can change it
export const uiSounds = {
  common: { Buttons: { press: ['Press', 'crt-press'], hover: ['Hover', 'crt-hover'], tick: ['Slider step', 'crt-tick'] }, Slots: { deny: ['Cannot be used', 'crt-deny'] }, 'In game': { hurt: ['Losing health', 'crt-hit'], low: ['Low health', 'crt-alarm'], level: ['New level', 'crt-level'] } },
  open: { menu: 'crt-open', settings: 'crt-open', hud: 'crt-open' },
  hover: ['slider', 'toggle']
};
