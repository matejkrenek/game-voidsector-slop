// Parts of bosses, nose up, wings are the right ones. Drawn by plates like the hulls in bosses.js, ids are stored in builds
import { RED, drawing, socketList } from './colors.js';
import { ARMS } from './enemy.js';
import { arch, box, fill, line, oval, plate, plated } from './plates.js';

export const BOSS_KINDS = { 'boss-gun': 'Boss gun', 'boss-rocket': 'Boss rocket', 'boss-wing': 'Boss wing', 'boss-engine': 'Boss engine', 'boss-extra': 'Boss equipment' };
const FOLDER = 'Boss parts';
// joint = row where it is attached, marks: [name, distance from the axis, y], one on each side
const part = (kind, id, name, half, h, joint, marks, steps) => ({ id: 'boss-' + id, name, folder: FOLDER, part: 'boss-' + kind, ...drawing(plated(half, h, steps), RED), joint: [half, joint], marks: marks.flatMap(([name, x, y]) => (x ? [x, -x] : [0]).map(dx => ({ name, at: [half + dx, y] }))) });
// mounts: [id, name, [x, y]] for guns of common enemies
const wing = (id, name, w, h, joint, mounts, steps) => ({ id: 'boss-' + id, name, folder: FOLDER, part: 'boss-wing', ...drawing(plated(w, h, steps, { mirror: false }), RED), joint, sockets: socketList(mounts.map(([id, name, at]) => [id, name, ARMS, at, 'under'])) });

export default [
  part('gun', 'battery', 'Triple battery', 6, 20, 15, [['muzzle', 0, 0], ['muzzle', 4, 2]], [plate('M', box(3, 2, 6, 14)), plate('M', box(0, 0, 2, 14)), plate('J', box(0, 10, 7, 20, 2), { bands: [4, 'M', 13] }), fill('P', box(0, 15, 3, 17))]),
  part('gun', 'spitter', 'Plasma spitter', 6, 22, 16, [['muzzle', 0, 1]], [plate('L', [[2, 5], [3, 0], [6, 5], [6, 12], [2, 12]]), fill('P', oval(0, 6, 2.2, 3)), plate('J', oval(0, 15, 6.5, 6.5)), fill('P', oval(0, 15, 2.6))]),
  part('gun', 'lance', 'Beam lance', 7, 38, 30, [['muzzle', 0, 0]], [plate('L', [[2, 0], [5, 6], [5, 26], [2, 26]], { bands: [5, 'K', 8] }), fill('P', box(0, 3, 2, 26)), plate('J', box(0, 22, 8, 38, 3), { bands: [4, 'M', 26] }), fill('P', box(0, 28, 4, 31))]),
  part('gun', 'hammer', 'Siege hammer', 9, 32, 25, [['muzzle', 0, 0]], [plate('J', box(0, 0, 8, 7, 1)), fill('K', box(0, 0, 4, 4)), plate('L', box(0, 6, 6, 22), { bands: [4, 'M', 9] }), plate('J', box(0, 18, 10, 32, 3), { bands: [4, 'M', 22], seams: [6] }), fill('P', box(0, 24, 5, 27))]),
  part('engine', 'vent', 'Vent engine', 7, 17, 2, [['flame-big', 0, 14]], [plate('J', box(0, 0, 6, 8, 2), { bands: [3, 'M', 3] }), plate('L', [[0, 6], [5, 6], [8, 17], [0, 17]], { bands: [3, 'K', 9] }), fill('P', box(0, 13, 4, 16))]),
  part('engine', 'reactor', 'Reactor engine', 13, 24, 3, [['flame-big', 0, 21], ['flame-big', 8, 19]], [plate('L', [[5, 9], [11, 9], [13, 21], [4, 21]], { bands: [3, 'K', 12] }), plate('J', box(0, 0, 12, 13, 3), { bands: [4, 'M', 3] }), fill('P', box(0, 5, 7, 8)), plate('L', [[0, 11], [4, 11], [5, 24], [0, 24]], { bands: [3, 'K', 14] })]),
  part('extra', 'turret', 'Heavy turret', 7, 21, 13, [['muzzle', 3, 0]], [plate('M', box(2, 0, 5, 12)), plate('J', oval(0, 13, 7.6, 7.6, 12)), plate('L', oval(0, 13, 4.5)), fill('P', oval(0, 13, 2.2))]),
  part('extra', 'hangar', 'Hangar', 9, 15, 7, [], [plate('L', [[0, 0], [6, 0], [10, 7], [6, 15], [0, 15]]), fill('K', [[0, 3], [5, 3], [7, 7], [5, 12], [0, 12]]), fill('P', box(0, 4, 5, 5)), fill('P', box(0, 7, 7, 8)), fill('P', box(0, 10, 5, 11))]),
  part('rocket', 'silo', 'Missile silo', 6, 15, 7, [['muzzle', 3, 4], ['muzzle', 3, 10]], [plate('L', box(0, 0, 7, 15, 2)), fill('K', box(1, 2, 6, 7)), fill('K', box(1, 8, 6, 13)), fill('P', oval(3, 4, 1.6)), fill('P', oval(3, 10, 1.6))]),
  part('extra', 'ward', 'Ward', 9, 19, 9, [], [plate('L', oval(0, 9, 9.6, 9.6, 8)), fill('K', oval(0, 9, 7, 7, 8)), fill('P', oval(0, 9, 5.5, 5.5, 8)), plate('J', [[0, 3], [3, 9], [0, 16]])]),
  wing('membrane', 'Membrane wing', 60, 36, [1, 26], [['tip', 'Wing tip', [40, 12]]], [
    plate('K', [[0, 22], [16, 11], [38, 3], [60, 0], [56, 11], [45, 21], [34, 23], [27, 32], [14, 30], [0, 31]]),
    line('M', [[1, 26], [28, 20], [46, 20]]), line('M', [[1, 27], [16, 25], [27, 31]]), line('M', [[20, 14], [57, 9]]), fill('P', oval(46, 9, 3.2, 2)), fill('P', oval(35, 13, 3.2, 2)), fill('P', oval(24, 17, 3.2, 2)),
    plate('L', [[0, 20], [16, 9], [38, 1], [60, 0], [40, 6], [18, 14], [0, 27]])]),
  wing('fin', 'Fin', 34, 32, [1, 9], [['mid', 'Fin mount', [14, 13]]], [plate('J', [[0, 2], [10, 5], [22, 13], [34, 32], [20, 25], [10, 20], [0, 18]], { bands: [4, 'M', 7] }), plate('L', [[0, 1], [11, 4], [23, 12], [34, 32], [20, 17], [10, 10], [0, 7]]), line('P', [[8, 15], [16, 18], [22, 23]])]),
  wing('crane', 'Crane claw', 38, 54, [1, 44], [['joint', 'Elbow mount', [26, 34]]], [
    plate('J', [[18, 14], [23, 0], [24, 14], [27, 20], [20, 22]]), plate('J', [[38, 12], [32, 0], [32, 13], [28, 20], [35, 22]]), plate('L', box(20, 18, 35, 28, 3)), fill('P', box(24, 21, 31, 24)),
    plate('J', [[23, 27], [32, 27], [32, 42], [26, 49], [0, 51], [0, 40], [19, 38]], { bands: [5, 'M', 31] }), plate('L', oval(26, 40, 5.5)), fill('P', oval(26, 40, 2.2))]),
  wing('bulwark', 'Bulwark', 24, 38, [1, 19], [['top', 'Upper mount', [14, 6]], ['low', 'Lower mount', [14, 22]]], [plate('K', box(0, 13, 14, 25)), plate('J', [[8, 4], [17, 0], [24, 7], [24, 31], [17, 38], [8, 34]], { bands: [6, 'M', 5], seams: [12] }), fill('P', box(18, 10, 21, 28)), fill('J', box(18, 18, 21, 20))]),
  wing('buttress', 'Flying buttress', 32, 42, [1, 26], [['pin', 'Pinnacle mount', [25, 14]]], [
    plate('L', [[0, 18], [10, 16], [22, 22], [22, 30], [12, 24], [0, 26]], { bands: [4, 'M', 20] }), plate('J', [[0, 30], [9, 28], [22, 34], [22, 39], [10, 34], [0, 35]]),
    plate('J', arch(26, 0, 42, 5), { bands: [8, 'M', 14] }), fill('P', arch(26, 15, 30, 1.7))]),
  wing('blade', 'Star blade', 42, 20, [1, 10], [['mid', 'Blade mount', [14, 7]]], [plate('J', [[0, 2], [12, 0], [42, 10], [12, 20], [0, 17]], { bands: [5, 'M', 5] }), plate('L', [[0, 7], [14, 6], [34, 10], [14, 14], [0, 13]]), fill('P', [[3, 9], [14, 8], [26, 10], [14, 12], [3, 11]])])
];
