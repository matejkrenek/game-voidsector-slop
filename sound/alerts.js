// Alerts: what the instruments of the ship report
import { soundParts } from 'engine';
const { s, tone, hiss, thump, notes } = soundParts;

export default [
  s('alarm-hull', 'Low hull', { vary: 0, vol: 0.6, crush: 0.15 }, tone('square', 740, 740, 0, 0.14, 0.4, { times: 3, every: 0.36, fade: 0.2, lp: 2600, name: 'High' }), tone('square', 554, 554, 0.17, 0.14, 0.4, { times: 3, every: 0.36, fade: 0.2, lp: 2600, name: 'Low' })),
  s('alarm-missile', 'Incoming missile', { vary: 0, vol: 0.5, crush: 0.15 }, tone('square', 1245, 1245, 0, 0.05, 0.45, { times: 6, every: 0.085, fade: 0.2, lp: 4000, name: 'Beep' })),
  s('alarm-energy', 'Low energy', { vary: 0, vol: 0.5, crush: 0.2 }, tone('square', 330, 330, 0, 0.12, 0.4, { fade: 0.4, lp: 2200, name: 'High' }), tone('square', 220, 220, 0.15, 0.22, 0.4, { fade: 0.6, lp: 1800, name: 'Low' }), tone('saw', 110, 55, 0, 0.4, 0.25, { fade: 1, lp: 600, name: 'Power drops' })),
  s('alarm-power', 'No power', { vary: 0, vol: 0.55, crush: 0.15, room: 0.2 }, tone('square', 932, 932, 0, 0.11, 0.4, { times: 2, every: 0.17, fade: 0.2, lp: 2600, name: 'Beep' }), tone('sine', 466, 466, 0, 0.11, 0.4, { times: 2, every: 0.17, fade: 0.3, name: 'Body' })),
  s('alarm-hit', 'Hard hit', { vary: 0, vol: 0.45, crush: 0.15 }, tone('square', 740, 740, 0.25, 0.09, 0.4, { times: 3, every: 0.15, fade: 0.2, lp: 2600, name: 'Beep' })),
  s('power-down', 'Power goes out', { vary: 0, vol: 0.8, crush: 0.15, room: 0.3 }, tone('saw', 220, 27.5, 0.1, 1.3, 0.45, { speed: 1.6, fade: 1, lp: 1800, lpTo: 120, name: 'Reactor dies' }), tone('sine', 660, 55, 0.1, 1.1, 0.3, { speed: 1.6, fade: 1.2, name: 'Turbine stops' }), thump(120, 40, 0.1, 0.25, 0.8, { name: 'Breaker' })),
  s('power-up', 'Power is back', { vary: 0, vol: 0.75, crush: 0.1, room: 0.25 }, thump(110, 42, 0, 0.35, 1, { name: 'Ignition' }), tone('saw', 55, 165, 0, 0.8, 0.35, { attack: 0.15, fade: 1.1, lp: 400, lpTo: 1700, name: 'Reactor' }), notes('square', [523, 784], 0.1, 0.12, 0.18, { fade: 0.7, lp: 3000 }).map(l => ({ ...l, at: l.at + 0.45 }))),
  s('radar-ping', 'Radar ping', { vary: 0, vol: 0.4, crush: 0.05, echo: 0.35, echoTime: 0.24, room: 0.25 }, tone('sine', 1319, 1310, 0, 0.35, 0.7, { fade: 3, name: 'Ping' }), hiss(3000, 1200, 0, 0.02, 0.3, { hp: 800, name: 'Relay' })),
  s('contact-enemy', 'Enemy on radar', { vary: 0, vol: 0.5, crush: 0.15 }, tone('square', 880, 880, 0, 0.06, 0.4, { times: 2, every: 0.09, fade: 0.3, lp: 3000, name: 'Beep' }), tone('square', 622, 622, 0.19, 0.16, 0.4, { fade: 0.5, lp: 2600, name: 'Warning' })),
  s('contact-boss', 'Something huge approaches', { vary: 0, vol: 0.8, crush: 0.3, room: 0.4, roomSize: 0.8 }, tone('saw', 82, 78, 0, 0.55, 0.6, { times: 2, every: 0.75, attack: 0.05, fade: 0.4, lp: 1400, lpTo: 500, name: 'Horn' }), tone('square', 123, 117, 0, 0.55, 0.3, { times: 2, every: 0.75, attack: 0.05, fade: 0.4, lp: 1200, lpTo: 500, name: 'Fifth' }), thump(80, 26, 0, 0.6, 0.8, { times: 2, every: 0.75 })),
  s('message', 'Incoming message', { vary: 0, vol: 0.45, crush: 0.15 }, hiss(4500, 2500, 0, 0.09, 0.3, { hp: 900, name: 'Radio' }), notes('square', [1047, 784, 1047], 0.06, 0.05, 0.3, { fade: 0.5, lp: 3400 }).map(l => ({ ...l, at: l.at + 0.08 }))),
  s('cargo-full', 'Cargo full', { vary: 0, vol: 0.5, crush: 0.2 }, thump(140, 70, 0, 0.1, 0.8), notes('square', [440, 440, 330], 0.1, 0.08, 0.32, { fade: 0.5, lp: 2600 })),
  s('ship-lost', 'Ship lost', { vary: 0, vol: 0.75, crush: 0.25, room: 0.4, roomSize: 0.7 }, notes('square', [440, 415, 330, 220], 0.24, 0.4, 0.28, { fade: 1.1, lp: 2200 }), tone('saw', 110, 27.5, 0, 1.5, 0.5, { fade: 1, lp: 900, lpTo: 120, name: 'Power dies' }), hiss(5000, 300, 0.95, 0.6, 0.4, { name: 'Picture goes out' }))
];
