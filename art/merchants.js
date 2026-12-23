// Ships of merchants: fat, slow and patched together, each in a warm colour of its own, so that nobody takes them for an enemy or a pilot of the player. Put together from shapes, see shapes.js.
// marks are the engines, the tip of a flame from flames.js hangs on each. Who flies them is in data/merchants.js
import { any, box, disc, every, octagon, ring, shaped } from './shapes.js';

const look = (P, [K, J, L, M, E, F]) => ({ K, J, L, M, E, F, P });
const AMBER = look('#ffb84d', ['#2b2118', '#382b1e', '#453525', '#53412d', '#6b553b', '#3a2d20']), ROSE = look('#ff7f9e', ['#2a1a22', '#38222d', '#462b38', '#543544', '#6d4759', '#3a2530']), TEAL = look('#7dffd0', ['#1b2140', '#26305a', '#334074', '#46578f', '#6678b8', '#2a3360']), GOLD = look('#ffd23f', ['#24122e', '#34183f', '#481f58', '#5e2a72', '#8a6420', '#2d1638']), ICE = look('#8fd8ff', ['#18242f', '#1f2f3d', '#283b4c', '#32495d', '#456078', '#22333f']);
const CARGO = { r: '#8e3a34', b: '#35607a', g: '#4a7048', o: '#a5713a' };   // containers
const ship = (id, name, colors, w, h, engines, paint, more) => ({ id: 'merchant-' + id, name, folder: 'Merchants', ...shaped(w, h, false, paint), main: colors.P, colors: { ...colors, ...CARGO, ...more }, marks: engines.map(([name, u, y]) => [name, u, y]).flatMap(([name, u, y]) => (u ? [-u, u] : [0]).map(d => ({ name, at: [(w >> 1) + d, y] }))) });
// Containers in a row along the hull, from the middle outwards at u0 to u1
const crates = (p, u0, u1, v0, colors, size = 9) => colors.forEach((c, i) => p.piece(box(u0, v0 + i * (size + 1), u1, v0 + i * (size + 1) + size - 1), ['#', c], (u, v) => every(3, v0 + 1)(v) && u > u0 && u < u1 ? 'K' : null));

export default [
  // A long barge with two rows of containers
  ship('barge', 'Caravan', AMBER, 45, 69, [['flame-big', 7, 68], ['flame', 14, 63]], p => {
    p.piece(box(11, 22, 17, 30, 1), ['#', 'K']);
    p.piece(box(0, -26, 11, 30, 2), ['#', 'J', 'K']);
    crates(p, 10, 21, -21, ['r', 'b', 'o', 'g', 'b']);
    p.piece(box(0, -22, 7, 28, 2), ['#', 'L', 'J'], (u, v) => every(10, -21)(v) ? 'M' : null);
    p.piece(any(box(0, -33, 9, -23, 4), box(0, -28, 12, -21, 2)), ['#', 'M', 'L']);
    p.fill('P', box(0, -29, 6, -28)); p.fill('K', box(0, -26, 8, -26));
    p.piece(box(4, 28, 10, 33, 1), ['#', 'K']);
    p.fill('P', box(3, -14, 3, 22)); p.dot('P', [21, -17], [21, 13]);
  }),
  // A round shop with a glass dome, stalls around it
  ship('shop', 'Tea house', ROSE, 55, 57, [['flame-big', 6, 56], ['flame', 17, 50]], p => {
    p.piece(box(3, 17, 9, 27, 1), ['#', 'K']); p.piece(box(14, 12, 20, 21, 2), ['#', 'K', 'J']);
    p.piece(box(17, -8, 26, 6, 3), ['#', 'L', 'J'], (u, v) => every(4, -6)(v) ? 'M' : null);
    p.piece(disc(0, 0, 21), ['#', 'L', 'J', 'J', 'K'], (u, v, d) => d === 4 && (u === 0 || v === 0 || u === Math.abs(v)) ? 'J' : null);
    p.piece(ring(0, 0, 13, 15), ['M', 'M']); p.fill('P', ring(0, 0, 11.4, 11.6));
    p.piece(disc(0, 0, 8), ['#', 'P', 'M', 'L']); p.dot('E', [2, -3], [3, -2]);
    p.piece(box(0, -28, 6, -19, 3), ['#', 'M', 'L']); p.fill('P', box(0, -25, 3, -24));
    p.dot('P', [24, -5], [24, 3], [24, -1]);
  }),
  // A tanker with two large spheres, an old monk lives in its nose
  ship('pilgrim', 'Pilgrim', ICE, 41, 75, [['flame-big', 0, 74], ['flame', 10, 68]], p => {
    p.piece(box(0, -30, 4, 34, 1), ['#', 'J', 'K']);
    p.piece(box(8, 20, 13, 31, 1), ['#', 'K']); p.piece(box(0, 24, 12, 32, 2), ['#', 'L', 'J']);
    for (const v of [-9, 12]) { p.piece(disc(0, v, 14), ['#', 'M', 'L', 'J', 'J']); p.piece(ring(0, v, 8, 9), ['K', 'K']); p.fill('P', disc(0, v, 2)); p.dot('E', [6, v - 9], [7, v - 8], [5, v - 10]); }
    p.piece(any(box(0, -37, 5, -24, 3), box(0, -29, 9, -23, 2)), ['#', 'M', 'L']);
    p.fill('P', box(0, -33, 2, -31)); p.piece(box(13, -2, 20, 5, 1), ['#', 'K', 'J']); p.dot('P', [18, 1], [18, 2]);
  }),
  // A flying saucer, the most ordinary ship there is where it comes from
  ship('saucer', 'Saucer', TEAL, 59, 59, [['flame', 9, 56], ['flame-big', 0, 58]], p => {
    p.piece(any(box(0, 22, 4, 28, 1), box(7, 20, 11, 27, 1)), ['#', 'K']);
    p.piece(disc(0, 0, 26), ['#', 'L', 'J', 'J', 'K', 'J'], (u, v, d) => d === 5 && (u === 0 || v === 0 || u === Math.abs(v)) ? 'K' : null);
    p.piece(ring(0, 0, 17, 20), ['L', 'M']);
    p.piece(disc(0, 0, 12), ['#', 'M', 'L']); p.fill('P', ring(0, 0, 10.2, 10.6));
    p.piece(disc(0, -1, 7), ['E', 'J', 'K']); p.fill('M', any(disc(0, -1, 5), box(0, 3, 2, 5))); p.fill('K', box(1, -3, 3, 1)); p.fill('P', box(2, -2, 3, 0));   // somebody with large eyes sits inside
    p.piece(box(0, -28, 2, -23), ['#', 'M']); p.dot('P', [0, -28], [0, -27]);
  }),
  // A lowrider: a long hood with a chain on it, wire wheels and a trunk full of speakers
  ship('lowrider', 'Lowrider', GOLD, 43, 77, [['flame-big', 7, 74], ['flame', 13, 72]], p => {
    for (const v of [-23, 20]) { p.piece(box(15, v - 6, 20, v + 6, 2), ['P', 'K']); p.fill('E', box(17, v - 4, 18, v + 4)); p.fill('P', box(17, v - 1, 18, v + 1)); }
    p.piece(any(box(0, -36, 13, 35, 3), box(0, -30, 16, 32, 3)), ['#', 'M', 'L']);
    p.fill('E', box(16, -14, 16, 11)); p.fill('P', box(3, -36, 10, -36), box(0, -35, 11, -35));   // trims and the bumper
    p.fill('J', box(5, -32, 5, -13), box(11, -32, 11, -13));
    p.piece(box(0, -13, 12, -6, 2), ['E', 'r', 'r']); p.piece(box(0, 9, 11, 14, 2), ['E', 'r', 'r']);   // windows
    p.piece(box(0, -5, 12, 8, 1), ['K', 'J', 'M']); p.fill('P', box(0, -3, 0, 6));
    p.piece(box(0, 16, 14, 32, 2), ['E', 'K']);
    p.piece(disc(7, 24, 6), ['P', 'K', 'J', 'J', 'K', 'E']);   // the speakers
    p.fill('P', (u, v) => v > -30 && ring(0, -30, 9.6, 10.6)(u, v) && (u + v) % 2 === 0, disc(0, -18, 2));   // the chain
    p.fill('K', disc(0, -18, 0.5));
  }, { r: '#27506b' })
];
