// The radio of allies: a mumbling voice, one sound is one syllable (game/radio.js puts them together), and the switch of the transmitter
import { soundParts } from 'engine';
const { s, voice, hiss, tone } = soundParts;
const say = (id, name, from, to, len, mouth, mouthTo) => s(id, name, { vary: 0.6, vol: 0.55, crush: 0.35 }, voice(from, to, 0, len, 0.9, mouth, mouthTo, { attack: 0.015, fade: 0.8, rough: 0.3, lp: 2100, lpTo: 1500, hp: 420, drive: 0.35 }), hiss(3200, 2400, 0, len, 0.1, { hp: 1000, fade: 0.6, name: 'Static' }));

export default [
  say('radio-voice-a', 'Mumbling, low', 128, 112, 0.13, 0.1, 0.35),
  say('radio-voice-b', 'Mumbling, nasal', 142, 150, 0.11, 0.7, 0.45),
  say('radio-voice-c', 'Mumbling, open', 136, 118, 0.15, 0.4, 0.15),
  s('radio-on', 'Radio on', { vary: 0, vol: 0.45, crush: 0.25 }, hiss(5200, 2600, 0, 0.12, 0.5, { hp: 900, name: 'Squelch' }), tone('square', 1175, 1175, 0.02, 0.045, 0.2, { fade: 0.6, lp: 3200, name: 'Beep' })),
  s('radio-off', 'Radio off', { vary: 0, vol: 0.45, crush: 0.25 }, tone('square', 784, 784, 0, 0.045, 0.2, { fade: 0.6, lp: 2800, name: 'Beep' }), hiss(3800, 900, 0.03, 0.14, 0.5, { hp: 700, name: 'Squelch' }))
];
