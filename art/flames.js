// Flames of engines, tips down, attached by the top middle pixel. Their ids are the names of marks on engines, see parts.js
const COLORS = { r: '#c8402c', h: '#ff7a3c', o: '#ffb35c', y: '#ffe08a', w: '#fffbe6' }, BLUE = { r: '#2c50c8', h: '#3c9cff', o: '#6ad4ff', y: '#b8f4ff', w: '#ffffff' };
const whole = rows => rows.split(' ').map(r => r + [...r].slice(0, -1).reverse().join(''));
const flame = (id, name, colors, frames) => { const f = frames.map(whole), w = f[0][0].length, h = f[0].length; return { id, name, folder: 'Flames', colors, w, h, frames: f, fps: 14, joint: [w >> 1, 0] }; };
const SMALL = ['yw hw hy .y .o .h ..', 'yw yw hw hy .y .o .h', 'hw hy .y .o .h .. ..'];
export default [
  flame('flame', 'Flame', COLORS, SMALL),
  flame('flame-ion', 'Blue flame', BLUE, SMALL),
  flame('flame-big', 'Big flame', COLORS, [
    'hoyw hoyw hoyy .hoy .hoy ..ho ..ho ...h ...r ....',
    'hoyw hoyw hoyw hoyy .hoy .hoy ..hy ..ho ...h ...r',
    'hoyw hoyy .hoy .hoy ..hy ..ho ...h ...r .... ....'
  ])
];
