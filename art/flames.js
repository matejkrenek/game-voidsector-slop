// Flames of engines, tips down, attached by the top middle pixel. Their ids are the names of marks on engines, see parts.js
const COLORS = { r: '#c8402c', h: '#ff7a3c', o: '#ffb35c', y: '#ffe08a', w: '#fffbe6' }, BLUE = { r: '#2c50c8', h: '#3c9cff', o: '#6ad4ff', y: '#b8f4ff', w: '#ffffff' };
const whole = rows => rows.split(' ').map(r => r + [...r].slice(0, -1).reverse().join(''));
const flame = (id, name, colors, frames) => { const f = frames.map(whole), w = f[0][0].length, h = f[0].length; return { id, name, folder: 'Flames', colors, w, h, frames: f, fps: 14, joint: [w >> 1, 0] }; };
const SMALL = ['hyw hyw oyw hyw hoy .hy .ho .ro ..h ..r ... ...', 'hyw oyw hyw hyw hyw hoy .oy .hy .ho .ro ..h ..r', 'hyw hyw hoy hoy .hy .ho .rh ..o ..r ... ... ...'];
export default [
  flame('flame', 'Flame', COLORS, SMALL),
  flame('flame-ion', 'Blue flame', BLUE, SMALL),
  flame('flame-big', 'Big flame', COLORS, [
    'rhoyw hoyww hoyww hoyww hoyyw rhoyw .hoyw .hoyy .rhoy ..hoy ..rho ...ho ...rh ....h ....r .....',
    'rhoyw hoyww hoyww hoyww hoyww hoyyw rhoyw .hoyw .hoyw .rhoy ..hoy ..hoy ...ho ...ho ....h ....r',
    'hoyyw hoyww hoyww hoyyw rhoyw .hoyw .hoyy .rhoy ..hoy ...ho ...rh ....h ....r ..... ..... .....'
  ])
];
