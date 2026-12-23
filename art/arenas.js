// What guardians have in their arenas (game/guardians/), nose up, drawn by plates like their hulls (bosses.js). Ids are stored in edits
import { RED, drawing } from './colors.js';
import { box, fill, line, oval, plate, plated } from './plates.js';

const thing = (id, name, half, h, steps) => ({ id: 'arena-' + id, name, folder: 'Arenas', turns: 64, ...drawing(plated(half, h, steps), RED) });
export default [
  // --- The Foundry: a place to build on, what stands there and the frame of what does not yet
  thing('pad', 'Building place', 23, 47, [plate('K', oval(0, 23, 23.5, 23.5, 8)), plate('J', oval(0, 23, 19, 19, 8)), fill('K', oval(0, 23, 14, 14, 8)), line('M', [[0, 9], [0, 37]]), line('M', [[0, 23], [14, 23]]), fill('P', box(16, 21, 19, 26)), fill('P', box(0, 4, 3, 6)), fill('P', box(0, 41, 3, 43))]),
  thing('tower', 'Tower', 14, 29, [plate('K', box(0, 0, 15, 29, 5)), plate('J', oval(0, 14, 13, 13, 8), { bands: [5, 'M', 4] }), plate('L', oval(0, 14, 8.5)), fill('K', oval(0, 14, 5.5)), fill('P', box(10, 12, 12, 17))]),
  thing('gun', 'Gun of a tower', 7, 25, [plate('M', box(2, 0, 5, 14)), fill('P', box(2, 0, 5, 2)), plate('J', oval(0, 16, 7.5, 8, 12)), plate('L', oval(0, 16, 4.5)), fill('P', oval(0, 16, 2.4))]),
  thing('nest', 'Drone works', 16, 31, [plate('J', box(0, 0, 17, 31, 4), { bands: [6, 'M', 4], seams: [12] }), plate('L', box(0, 3, 11, 28, 2)), fill('K', box(0, 6, 9, 20)), fill('P', box(0, 8, 7, 9)), fill('P', box(0, 12, 7, 13)), fill('P', box(0, 16, 7, 17)), plate('M', box(0, 22, 6, 26))]),
  thing('frame', 'Building site', 14, 29, [line('M', [[0, 0]]), ...[0, 7, 14, 21].map(y => plate('M', box(0, y, 14, y + 2))), ...[0, 6, 12].map(x => plate('L', box(x, 0, x + 2, 29))), plate('M', box(0, 27, 14, 29))]),
  // --- The Leviathan: a link of its body, a gland on it, open and closed, with its mouth up
  thing('spine', 'Link of the body', 22, 47, [plate('K', box(0, 38, 9, 47)), plate('J', [[0, 2], [14, 3], [20, 10], [23, 24], [17, 34], [9, 41], [0, 42]], { bands: [6, 'M', 8] }), fill('K', [[12, 14], [18, 18], [17, 26], [12, 22]]), plate('L', [[0, 0], [5, 4], [6, 20], [3, 36], [0, 40]]), fill('P', box(0, 36, 6, 38)), line('P', [[10, 12], [15, 13]])]),
  thing('gland', 'Open gland', 12, 23, [plate('J', oval(0, 13, 12.5, 10.5, 12)), fill('K', oval(0, 10, 9, 7.5, 12)), fill('P', oval(0, 9, 6.5, 5.5, 12)), plate('L', [[8, 0], [12, 4], [12, 12], [9, 10]])]),
  thing('gland-shut', 'Closed gland', 11, 21, [plate('K', oval(0, 12, 11, 9.5, 12)), plate('L', oval(0, 11, 9, 8, 12), { bands: [4, 'M', 5], seams: [0] }), line('K', [[0, 4], [0, 14]])]),
  // --- The Cathedral: what feeds its dome, seen from above
  thing('source', 'Source of light', 18, 37, [plate('K', oval(0, 18, 18.5, 18.5, 8)), ...[0, 1].map(i => plate('L', i ? box(0, 0, 4, 37) : box(0, 15, 19, 22))), plate('J', oval(0, 18, 14, 14, 8), { bands: [5, 'M', 6] }), plate('L', oval(0, 18, 9, 9, 8)), fill('P', oval(0, 18, 5.5))])
];
