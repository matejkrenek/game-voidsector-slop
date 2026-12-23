// Merchants: travellers in a galaxy that is not theirs, friendly to everybody. What they say is in dialogues/merchant.js under the same id, how they fly in game/merchants.js, what can be done with them in game/trade.js. voice = its pitch
// kind = what it sells: decorations of the same kind (decorations.js). ring = its lights go around a round ship
export const KINDS = [
  { id: 'cosmic', name: 'Ordinary merchant', arrives: 'merchant-hum', lights: ['#7dffd0', '#b48cff', '#6ff2ff', '#ff6fd8'] },
  { id: 'xmas', name: 'Christmas merchant', arrives: 'merchant-bells', lights: ['#ff4050', '#ffd65c', '#3fe07a', '#5ab8ff'] },
  { id: 'homie', name: 'Homie merchant', arrives: 'merchant-horn', lights: ['#ffd23f', '#b45cff', '#ffd23f', '#ff3bd0'] }
];
export default [
  { id: 'zib', kind: 'cosmic', name: 'Zib', sprite: 'merchant-saucer', voice: 1.18, ring: true },
  { id: 'osso', kind: 'xmas', name: 'Osso', sprite: 'merchant-barge', voice: 0.78 },
  { id: 'quill', kind: 'xmas', name: 'Auntie Quill', sprite: 'merchant-shop', voice: 1.32 },
  { id: 'tamm', kind: 'xmas', name: 'Brother Tamm', sprite: 'merchant-pilgrim', voice: 0.95 },
  { id: 'quasar', kind: 'homie', name: 'Big Quasar', sprite: 'merchant-lowrider', voice: 0.7 }
];
