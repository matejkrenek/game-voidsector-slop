// Merchants: sleigh bells when one arrives, a till when something is sold, and a decoration being hung up
import { soundParts } from 'engine';
const { s, ring, hiss, thump, notes } = soundParts;

export default [
  s('merchant-bells', 'Merchant arrives', { vary: 0.1, vol: 0.5, crush: 0.08, room: 0.35, roomSize: 0.7 }, [0, 0.17, 0.34, 0.51, 0.76, 0.93].flatMap((at, i) => [ring(i % 2 ? 1976 : 2349, at, 0.3, 0.26, { name: 'Bell ' + (i + 1) }), hiss(9000, 6000, at, 0.05, 0.16, { hp: 4200, name: 'Jingle' })])),
  s('merchant-sale', 'Something is bought', { vary: 0, vol: 0.55, crush: 0.12, room: 0.2 }, thump(170, 80, 0, 0.06, 0.6, { name: 'Drawer' }), ring(1568, 0.05, 0.5, 0.4), ring(2093, 0.13, 0.6, 0.35), notes('square', [784, 1047], 0.08, 0.09, 0.14, { fade: 0.8, lp: 3000 })),
  s('decorate', 'Decoration is hung up', { vary: 0.4, vol: 0.5, crush: 0.08, room: 0.25 }, hiss(5200, 2600, 0, 0.05, 0.3, { hp: 900, name: 'Clip' }), ring(1760, 0.03, 0.4, 0.35), ring(2637, 0.1, 0.35, 0.2))
];
