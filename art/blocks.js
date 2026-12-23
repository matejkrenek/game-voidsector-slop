// Blocks of buildings, seen from above, one square = 16 pixels (engine/2d/building.js). They leave two pixels free on each side, `link` joins them.
// Green is the default colour, a plan paints them in the colour of its faction. Ids are stored in plans, they must not change
import { COLORS } from './colors.js';
import { any, beam, box, disc, every, octagon, ring, shaped } from './shapes.js';

export const CELL = 16;
export const KINDS = { core: 'Core', hall: 'Corridor', room: 'Room', defence: 'Defence' };
const FOLDERS = { core: 'Building cores', hall: 'Corridors', room: 'Rooms', defence: 'Defences' };

// w, h in squares. more: { round, over: [pixels it reaches over on the sides, up and down], ports, marks: [[name, x, y]] }
function block(kind, id, name, w, h, paint, { round = false, over = [0, 0], ports, marks } = {}) {
  const d = shaped(w * CELL + over[0] * 2, h * CELL + over[1] * 2, round, paint);
  return { id: 'block-' + id, name, folder: FOLDERS[kind], part: kind, cells: [w, h], ...(ports && { ports }), ...d, marks: (marks ?? []).map(([name, x, y]) => ({ name, at: [x, y] })) };
}
const seams = (n, at = 0) => (u, v, d) => d > 2 && every(n, at)(v) ? 'M' : null;    // across the plating
const ribs = (n, at = 0) => (u, v, d) => d > 2 && every(n, at)(u) ? 'M' : null;     // along it

export const LINK = { id: 'block-link', name: 'Joint', folder: 'Corridors', ...shaped(8, 16, false, ({ piece, fill }) => { piece(box(0, -7, 3, 7), '#KJ'); fill('M', box(0, -4, 2, -4), box(0, 4, 2, 4)); }) };

// The Home core has a bay for every size of the ship (ships/sizes.js), all in the same squares: the larger the ship, the thinner the walls. In pixels from its middle: half = half of the width, top and bottom = where it begins and ends, pad = where the ship stands.
// The game draws the one that the ship needs (game/base.js), plans only know the first one. leaves = of the glass roof on one side, they slide over each other
export const BAYS = {
  small: { part: 'block-home', roof: 'home-roof', half: 30, top: -26, bottom: 46, pad: 8, leaves: 2 },
  middle: { part: 'block-home-middle', roof: 'home-roof-middle', half: 38, top: -32, bottom: 46, pad: 8, leaves: 2 },
  large: { part: 'block-home-large', roof: 'home-roof-large', half: 47, top: -40, bottom: 46, pad: 8, leaves: 3 }
};
const roof = ({ roof: id, half, top, bottom, leaves }, name) => {
  const w = Math.ceil(half / leaves), h = bottom - top + 1, u = (w - 1) >> 1, v = h >> 1;
  return { id, name, folder: 'Building cores', ...shaped(w, h, false, ({ piece, fill }) => { piece(box(0, -v, u, v), '#J'); for (let y = 3 - v; y < v - 3; y += 11) fill('G', box(0, y, u - 3, Math.min(y + 8, v - 3))); }) };
};
export const ROOFS = [roof(BAYS.small, 'Roof of the bay'), roof(BAYS.middle, 'Roof of the wide bay'), roof(BAYS.large, 'Roof of the largest bay')];
for (const r of ROOFS) r.colors = { ...COLORS, G: '#4c8a6424' };

// Pieces of a mining ring around a planet, laid side by side along it, the planet is below them (game/sites.js)
export const RING = [
  { id: 'ring-plate', name: 'Plate of a ring', folder: 'Mining', ...shaped(16, 9, false, ({ piece, fill }) => { piece(box(0, -4, 7, 4), '#KM'); fill('J', box(0, -1, 7, 1)); fill('L', box(3, -3, 3, 3)); }) },
  { id: 'ring-drill', name: 'Laser of a ring', folder: 'Mining', ...shaped(16, 17, false, ({ piece, fill }) => { piece(box(0, -6, 7, 5, 2), '#KMJ'); piece(box(0, 4, 2, 8), '#L'); fill('P', box(0, -3, 3, -2), box(0, 8, 0, 8)); }) },
  // For the menu of the build mode (game/builder.js)
  { id: 'ring-icon', name: 'Sign of a ring', folder: 'Mining', ...shaped(30, 30, true, ({ piece, fill }) => { piece(disc(0, 0, 7), 'KKMJ'); fill('M', disc(3, 1, 1)); piece(ring(0, 0, 11, 14), '#KM'); fill('L', box(12, 0, 13, 2)); fill('P', box(9, 0, 10, 0)); }) }
];

// What turns on top of the turrets and the sensor of the player's base (game/turrets.js), nose up, around the middle of the drawing
const head = (id, name, w, h, muzzles, paint) => ({ id, name, folder: 'Defences', turns: 64, ...shaped(w, h, false, paint), marks: muzzles.map(at => ({ name: 'muzzle', at })) });
export const HEADS = [
  head('tower-gatling', 'Gatling turret, head', 16, 36, [[6, 0], [9, 0]], ({ piece, fill }) => { piece(box(0, -17, 2, -5), 'EL', (u, v) => every(4)(v) ? 'M' : null); piece(box(0, -5, 7, 8, 3), '#KMJL'); piece(box(4, -3, 6, 5), '#M'); fill('P', box(0, 0, 1, 2)); }),
  head('tower-cannon', 'Cannon turret, head', 22, 42, [[5, 0], [16, 0]], ({ piece, fill }) => { piece(box(4, -20, 6, -4), 'EM'); piece(box(3, -20, 7, -17), '#L'); piece(box(0, -7, 10, 10, 4), '#KMJL', (u, v, d) => d > 2 && every(5)(v) ? 'M' : null); fill('P', box(0, -3, 2, -2), box(5, -21, 5, -20)); }),
  head('tower-missile', 'Missile turret, head', 26, 26, [[2, 2], [23, 2], [8, 2], [17, 2]], ({ piece, fill }) => { piece(box(0, -8, 12, 10, 3), '#KMJ'); for (const u of [2, 8]) { piece(box(u, -11, u + 4, 3, 1), '#K'); fill('L', box(u + 1, -7, u + 3, 1)); fill('P', box(u + 2, -10, u + 2, -8)); } fill('P', box(0, 6, 3, 6)); }),
  head('tower-rail', 'Rail turret, head', 26, 64, [[12, 0]], ({ piece, fill }) => { piece(box(2, -31, 5, 0, 1), '#MJ', (u, v, d) => d && every(6)(v) ? 'K' : null); fill('P', box(0, -26, 0, -10)); piece(box(0, -8, 11, 14, 5), '#KKMJL'); piece(box(7, -4, 12, 7, 2), '#KJ'); fill('P', box(0, 0, 3, 1), box(9, 0, 9, 3)); }),
  head('sensor-dish', 'Sensor, dish', 34, 34, [], ({ piece, fill }) => { piece(box(0, -2, 3, 8, 1), '#KM'); piece((u, v) => { const d = Math.hypot(u, v + 15); return d <= 17 && d >= 12.5 && v > -11; }, '#LJ'); piece(beam(0, -1, 0, -11, 1), 'M'); fill('P', disc(0, -12, 1.4), box(0, 4, 1, 5)); })
];
// What they stand on
const mount = (r, bolts) => ({ piece, fill }) => { piece(octagon(r, 1.5), '#KKMJ'); piece(octagon(r * 0.62, 1.5), '#K'); fill('P', disc(bolts, bolts, 0.6)); };

export default [
  // The base of the player begins with it (game/base.js knows where its bay is). A ship flies in from below
  block('core', 'home', 'Home core', 7, 7, ({ piece, fill, dot }) => {
    piece(box(0, -27, 31, 48), 'KKKJ', (u, v, d) => d > 2 && (every(12, 8)(v) || every(10)(u)) ? 'K' : null);
    piece(ring(0, 8, 20, 22), 'M');
    piece(box(0, -53, 50, -27, 12), '#KKMJJL', (u, v, d) => d > 4 && every(8, 4)(u) ? 'M' : null);
    piece(box(30, -42, 53, 50, 7), '#KKMJL', (u, v, d) => d > 3 && every(9, 8)(v) ? 'M' : null);
    piece(disc(0, -40, 11), '#KMJ');
    piece(box(37, -30, 47, -14, 3), '#KMK');
    for (const v of [-4, 14]) piece(box(37, v, 47, v + 13, 2), '#KJ', seams(4, v + 2));
    piece(disc(42, 40, 5), '#KM');
    fill('P', disc(0, -40, 4), box(40, -23, 44, -22), box(30, -20, 30, -12), box(30, 36, 30, 48), disc(42, 40, 1.4));
    dot('P', [22, -40], [23, -40], [26, -40], [27, -40], [51, 0], [51, 1], [51, 22], [51, 23]);
  }, { ports: 'new' }),
  // The same core with thinner walls, for larger ships
  block('core', 'home-middle', 'Home core, wide bay', 7, 7, ({ piece, fill, dot }) => {
    piece(box(0, -33, 39, 48), 'KKKJ', (u, v, d) => d > 2 && (every(12, 8)(v) || every(13)(u)) ? 'K' : null);
    piece(ring(0, 8, 28, 30), 'M');
    piece(box(0, -53, 50, -33, 10), '#KKMJJL', (u, v, d) => d > 4 && every(8, 4)(u) ? 'M' : null);
    piece(box(38, -44, 53, 50, 5), '#KKMJL', (u, v, d) => d > 3 && every(9, 8)(v) ? 'M' : null);
    piece(disc(0, -43, 8), '#KMJ');
    for (const v of [-30, -10, 10]) piece(box(42, v, 49, v + 14, 2), '#KJ', seams(4, v + 2));
    piece(disc(46, 40, 4), '#KM');
    fill('P', disc(0, -43, 3), box(44, -23, 47, -22), box(38, -26, 38, -16), box(38, 36, 38, 48), disc(46, 40, 1.2));
    dot('P', [18, -43], [19, -43], [22, -43], [23, -43], [51, 0], [51, 1], [51, 22], [51, 23]);
  }, { ports: 'new' }),
  block('core', 'home-large', 'Home core, largest bay', 7, 7, ({ piece, fill, dot }) => {
    piece(box(0, -41, 48, 48), 'KKKJ', (u, v, d) => d > 2 && (every(12, 8)(v) || every(16)(u)) ? 'K' : null);
    piece(ring(0, 8, 36, 38), 'M');
    piece(box(0, -53, 51, -41, 5), '#KMJL', (u, v, d) => d > 3 && every(8, 4)(u) ? 'M' : null);
    piece(box(47, -48, 53, 50, 2), '#KMJ', (u, v, d) => d > 1 && every(9, 8)(v) ? 'M' : null);
    piece(box(0, -50, 7, -44, 2), '#KJ');
    fill('P', box(0, -48, 4, -46), box(47, -34, 47, -20), box(47, 34, 47, 48));
    dot('P', [16, -47], [17, -47], [20, -47], [21, -47], [51, 0], [51, 1], [51, 22], [51, 23]);
  }, { ports: 'new' }),
  // --- Cores
  block('core', 'core', 'Command core', 3, 3, ({ piece, fill, dot }) => {
    piece(octagon(21), '#KMJJL', (u, v, d) => d > 2 && v === 0 ? 'M' : null);
    piece(octagon(11), '#KMK');
    fill('P', box(0, 0, 4, 1), box(0, 0, 3, 3));
    dot('P', [17, 5], [17, 6]);
  }, { round: true }),
  block('core', 'fortress', 'Fortress core', 5, 5, ({ piece, fill, dot }) => {
    piece(octagon(37), '#KKMJJL', (u, v, d) => d > 4 && every(6, 2)(u) ? 'M' : null);
    piece(octagon(21), '#KMJ', (u, v, d) => d > 2 && v === 0 ? 'M' : null);
    piece(octagon(11), '#KMK');
    piece(disc(23, 23, 4), '#KJ');
    fill('P', box(0, 0, 5, 1), box(0, 0, 3, 3), box(23, 23, 23, 23));
    dot('P', [32, 6], [32, 7], [32, 8], [32, 9]);
  }, { round: true }),
  block('core', 'ring', 'Ring core', 7, 7, ({ piece, fill, dot }) => {
    piece(box(14, 0, 44, 3), '#KM');
    piece(ring(0, 0, 38, 50), '#KMJL', (u, v, d) => { const a = Math.atan2(v, u) * 24 / Math.PI; return d > 2 && Math.abs(a - Math.round(a)) < 0.12 ? 'M' : null; });
    piece(box(44, 0, 53, 10, 2), '#KMJ', ribs(3, 50));
    piece(disc(31.5, 31.5, 8), '#KMJ');
    piece(disc(0, 0, 19), '#KMJJL', (u, v, d) => d > 3 && u === v ? 'M' : null);
    piece(disc(0, 0, 9), '#KMJ');
    fill('P', ring(0, 0, 2, 3.6), disc(31.5, 31.5, 1), box(49, 0, 50, 4));
    dot('P', [43, 13], [43, 14], [41, 19], [41, 20], [14, 5], [14, 6], [25, 0], [32, 0]);
  }, { round: true }),
  // The heart of a gigantic outpost
  block('core', 'nexus', 'Nexus', 7, 7, ({ piece, fill, dot }) => {
    piece(octagon(53, 1.5), '#KKMJJL', (u, v, d) => d > 4 && (every(7, 4)(u) || u > 40 && every(8, 4)(v)) ? 'M' : null);
    piece(octagon(38), 'KKKMJ', (u, v, d) => d > 3 && v < 2 ? 'L' : null);
    piece(octagon(31), '#KMJJL', (u, v, d) => d > 3 && every(5, 0)(u) ? 'M' : null);
    piece(disc(35, 35, 7), '#KMJ');
    piece(octagon(18), '#KKM');
    piece(octagon(13), '#J');
    fill('P', ring(0, 0, 7, 10), box(0, 0, 3, 3), disc(35, 35, 1.6), box(47, 0, 48, 6));
    dot('P', [48, 14], [48, 15], [48, 20], [48, 21], [27, 8], [27, 9]);
  }, { round: true }),

  // The heart of the player's mining outposts, nothing like the core of the base
  block('core', 'rig', 'Mining rig', 3, 3, ({ piece, fill, dot }) => {
    piece(any(beam(0, 0, 20, 20, 3), box(0, 0, 22, 4)), '#KM');
    piece(ring(0, 0, 13, 18), '#KMJ', (u, v, d) => d > 1 && every(4)(u) ? 'M' : null);
    piece(disc(0, 0, 11), '#K');
    piece(any(beam(0, 0, 9, 0, 1.6), beam(0, 0, 6.5, 6.5, 1.6)), 'L');
    piece(disc(0, 0, 5), '#J');
    fill('P', disc(0, 0, 2.2), ring(0, 0, 9.6, 10));
    dot('P', [18, 18], [21, 0], [21, 1]);
  }, { round: true }),

  // --- Corridors
  block('hall', 'corridor', 'Corridor', 1, 1, ({ piece, fill }) => { piece(octagon(5, 1.7), '#KJ'); fill('P', box(0, 0, 0, 0)); }, { round: true }),
  block('hall', 'hall', 'Long corridor', 1, 3, ({ piece, dot }) => { piece(box(0, -21, 4, 21), '#KJ', (u, v) => every(6)(v) ? 'M' : null); dot('P', [2, -15], [2, 15], [2, -3], [2, 3]); }, { ports: 'ns' }),
  // Tiles of corridors in the player's base, they lead only to some sides, the way between two rooms is put together from them (game/plan.js)
  block('hall', 'tube', 'Tube', 1, 1, ({ piece, fill }) => { piece(box(0, -7, 3, 7), '#KJ'); fill('P', box(0, 0, 0, 0)); }, { ports: 'ns' }),
  block('hall', 'bend', 'Tube, bend', 1, 1, ({ piece }) => { piece(octagon(4, 1.6), '#KJ'); }, { round: true, ports: 'ne' }),
  block('hall', 'tee', 'Tube, three ways', 1, 1, ({ piece, fill }) => { piece(octagon(5, 1.6), '#KMJ'); fill('P', box(0, 0, 0, 0)); }, { round: true, ports: 'nes' }),
  block('hall', 'cross', 'Tube, four ways', 1, 1, ({ piece, fill }) => { piece(octagon(5, 1.6), '#KMJ'); fill('P', box(0, 0, 1, 0)); }, { round: true }),
  block('hall', 'truss', 'Truss', 1, 3, ({ piece, fill }) => {
    piece(any(...[-20, -10, 0, 10].map(v => any(beam(0, v, 5, v + 5, 0.7), beam(5, v + 5, 0, v + 10, 0.7)))), 'M');
    piece(any(box(4, -21, 6, 21), box(0, -21, 6, -19), box(0, 19, 6, 21)), '#K');
  }, { ports: 'ns' }),
  block('hall', 'plaza', 'Crossing', 3, 3, ({ piece, fill, dot }) => {
    piece(box(0, 0, 21, 5), '#KM', ribs(5));
    piece(octagon(14, 1.5), '#KMJ');
    piece(octagon(6), '#K');
    fill('P', box(0, 0, 1, 1));
    dot('P', [10, 4], [10, 5]);
  }, { round: true }),

  // --- Rooms
  // The ones that serve the ship in the dock, what they do is their role in data/blocks.js
  block('room', 'armory', 'Armoury', 3, 3, ({ piece, fill, dot }) => {
    piece(box(0, -21, 21, 21, 4), '#KKMJ', (u, v, d) => d > 3 && every(6)(u) ? 'M' : null);
    piece(box(0, -17, 18, -2, 1), '#K');
    for (const u of [1, 7, 13]) { piece(box(u, -14, u + 3, -4, 1), 'MJL'); fill('P', box(u + 1, -15, u + 2, -13)); }
    piece(disc(0, 10, 8), '#KMJ');
    fill('P', disc(0, 10, 1.6)); fill('K', box(4, 9, 5, 11));
    piece(box(12, 3, 18, 9, 1), '#JL'); piece(box(12, 11, 18, 17, 1), '#JL');
    dot('P', [15, 6], [15, 14]);
  }),
  block('room', 'garage', 'Garage', 4, 3, ({ piece, fill, dot }) => {
    piece(box(0, -21, 29, 21, 5), '#KKMJL', (u, v, d) => d > 4 && every(7, 2)(v) ? 'M' : null);
    piece(box(0, -15, 14, 15, 1), '#K', (u, v, d) => d && (every(5)(u) || every(6)(v)) ? 'J' : null);
    piece(beam(13, -9, 5, -3, 1.6), '#M'); piece(beam(13, 9, 5, 3, 1.6), '#M');
    for (const v of [-10, 9]) { piece(disc(22, v, 6), '#KMJ'); fill('P', disc(22, v, 1.6)); }
    fill('P', box(4, -3, 5, -2), box(4, 2, 5, 3));
    dot('P', [17, -1], [17, 0], [27, -1], [27, 0]);
  }),
  // What it does is chosen in the dock: four bays that can be fitted out for anything
  block('room', 'multi', 'Multi-purpose room', 3, 3, ({ piece, fill, dot }) => {
    piece(box(0, -21, 21, 21, 4), '#KKMJ');
    for (const v of [-17, 4]) piece(box(4, v, 17, v + 13, 2), '#KJ', (u, w, d) => d > 1 && every(4)(u) ? 'L' : null);
    piece(disc(0, 0, 6), '#KM');
    fill('P', disc(0, 0, 2), box(10, -11, 11, -10), box(10, 10, 11, 11));
    dot('P', [20, 0], [0, -19], [0, 19]);
  }),
  // Studies blueprints (game/blueprints.js): a projector in the middle, a bench with a screen on each side
  block('room', 'lab', 'Research centre', 3, 3, ({ piece, fill, dot }) => {
    piece(box(0, -21, 21, 21, 6), '#KKMJ', (u, v, d) => d > 3 && every(7, 3)(v) ? 'M' : null);
    piece(disc(0, -2, 12), '#KMK');
    piece(ring(0, -2, 7, 8), 'L');
    piece(any(beam(0, -2, 0, -9, 0.6), beam(0, -2, 6, 2, 0.6)), 'M');
    fill('P', disc(0, -2, 2.4));
    for (const v of [-15, 9]) { piece(box(13, v, 18, v + 7, 1), '#JL'); fill('P', box(15, v + 2, 16, v + 5)); }
    piece(box(0, 13, 8, 18, 1), '#KJ', (u, v, d) => d && every(3)(u) ? 'L' : null);
    dot('P', [20, -1], [20, 0]);
  }),
  // Mines asteroids around an outpost, the laser points up
  block('room', 'drill', 'Mining laser', 1, 1, ({ piece, fill }) => { piece(octagon(6, 1.6), '#KM'); piece(box(0, -12, 1, -2), 'EL'); piece(box(3, -10, 4, 0), '#K'); fill('P', box(0, -12, 0, -11), box(0, 1, 1, 2)); }, { over: [0, 6] }),
  block('room', 'habitat', 'Quarters', 3, 2, ({ piece, dot, fill }) => {
    piece(box(0, -13, 21, 13, 4), '#KMJL', seams(5));
    fill('K', box(0, -1, 17, 0));
    dot('P', ...[4, 5, 9, 10, 14, 15].flatMap(u => [[u, -7], [u, 7]]));
  }),
  block('room', 'dome', 'Dome', 2, 2, ({ piece, fill }) => {
    piece(octagon(13, 1.7), '#KM');
    piece(disc(0, 0, 10), '#MJL', (u, v, d) => d > 1 && (u === v || v === 0) ? 'M' : null);
    fill('P', disc(0, 0, 1.4));
  }, { round: true }),
  block('room', 'tank', 'Tank', 2, 2, ({ piece, fill }) => {
    piece(disc(0, 0, 13), '#KMJJL', (u, v, d) => d > 2 && v === 0 ? 'M' : null);
    piece(disc(0, 0, 4), '#KJ');
    fill('P', disc(0, 0, 1));
  }, { round: true }),
  block('room', 'store', 'Storage', 2, 2, ({ piece, fill }) => {
    piece(box(0, -13, 13, 13, 1), '#KJ');
    for (const v of [-10, 2]) piece(box(2, v, 10, v + 8), 'MJL', (u, w, d) => every(3, 2)(u) ? 'K' : null);
    fill('P', box(12, 0, 12, 0), box(12, -1, 12, -1));
  }),
  block('room', 'reactor', 'Reactor', 3, 3, ({ piece, fill, dot }) => {
    piece(box(0, 0, 21, 9, 2), '#KM', ribs(4, 1));
    piece(disc(0, 0, 18), '#KKMJ');
    piece(ring(0, 0, 9, 12), '#K');
    fill('P', disc(0, 0, 5.4));
    fill('M', box(3, 3, 9, 3), box(0, 0, 0, 0));
    dot('P', [15, 0], [14, 6]);
  }, { round: true }),
  block('room', 'factory', 'Factory', 5, 3, ({ piece, fill, dot }) => {
    piece(box(0, -21, 37, 21, 6), '#KKMJL', (u, v, d) => d > 3 && every(8, 4)(u) ? 'M' : null);
    piece(box(0, -13, 13, 13, 3), '#KMJ', seams(4));
    for (const v of [-10, 10]) { piece(disc(25, v, 6), '#KMK'); fill('P', disc(25, v, 1.4)); }
    fill('P', box(0, -1, 8, 0));
    dot('P', [33, -3], [33, -2], [33, 2], [33, 3]);
  }),
  // Ships land in it, the open side is down
  block('room', 'hangar', 'Hangar', 5, 4, ({ piece, fill, dot }) => {
    piece(box(0, -29, 37, -10, 5), '#KKMJL', (u, v, d) => d > 3 && every(7)(u) ? 'M' : null);
    piece(box(22, -18, 37, 29, 4), '#KMJL', seams(6));
    piece(box(0, -11, 21, 24), 'KJ', (u, v) => v > -9 && (u === 14 || every(8, 2)(v) && u < 14) ? 'K' : null);
    fill('P', box(0, -24, 9, -23), box(20, 19, 20, 24), box(0, -6, 0, -3), box(0, 3, 0, 6), box(0, 12, 0, 15), box(1, -5, 1, -4), box(1, 4, 1, 5), box(1, 13, 1, 14));
    dot('P', [29, 24], [30, 24], [31, 24]);
  }, { ports: 'new' }),
  // Arms that hold a ship, the open side is down
  block('room', 'dock', 'Dock', 3, 3, ({ piece, fill }) => {
    piece(box(0, -21, 21, -10, 3), '#KMJ', ribs(5));
    piece(box(14, -12, 20, 21, 2), '#KMJ', (u, v, d) => d > 1 && every(5)(v) ? 'M' : null);
    for (const v of [-2, 12]) piece(box(10, v - 2, 15, v + 2), '#J');
    fill('P', box(0, -12, 4, -11), box(10, -3, 10, -1), box(10, 11, 10, 13));
  }, { ports: 'new' }),
  block('room', 'solar', 'Solar panels', 3, 2, ({ piece, fill, dot }) => {
    piece(box(0, -14, 1, 13), '#M');
    piece(box(3, -13, 21, 6), '#K', (u, v) => every(6, 3)(u) || every(5, -13)(v) ? 'M' : null);
    piece(box(0, 5, 7, 13, 2), '#KJ');
    fill('P', box(0, 9, 2, 9));
    dot('P', [21, -13]);
  }, { ports: 's' }),
  block('room', 'dish', 'Antenna', 3, 3, ({ piece, fill }) => {
    piece(octagon(20, 1.6), '#KM', (u, v, d) => d > 2 && (every(6)(u) || every(6)(v)) ? 'J' : null);
    piece(disc(0, 0, 16), '#MLJJK', (u, v, d) => d > 1 && (u === 0 || v === 0) ? 'M' : null);
    piece(disc(0, 0, 3), '#J');
    fill('P', box(0, 0, 0, 0));
  }, { round: true }),

  block('room', 'sensor', 'Sensor', 2, 2, ({ piece, fill }) => { piece(box(0, 0, 13, 5, 1), '#KM'); piece(disc(0, 0, 11), '#KMJ', (u, v, d) => d > 1 && v === 0 ? 'M' : null); fill('P', disc(12, 0, 1)); }, { round: true }),
  // Of the player's base, their heads turn
  block('defence', 'tower-gatling', 'Gatling turret', 2, 2, mount(12, 7), { round: true }),
  block('defence', 'tower-cannon', 'Cannon turret', 2, 2, mount(14, 8), { round: true }),
  block('defence', 'tower-missile', 'Missile turret', 2, 2, ({ piece, fill }) => { piece(box(0, 0, 14, 14, 3), '#KKMJ'); piece(box(0, 0, 9, 9, 2), '#K'); fill('P', disc(12, 12, 0.6)); }, { round: true }),
  block('defence', 'tower-rail', 'Rail turret', 3, 3, ({ piece, fill }) => { piece(octagon(21, 1.5), '#KKMJJL', (u, v, d) => d > 3 && every(5)(u) ? 'M' : null); piece(disc(0, 0, 13), '#KMK'); fill('P', disc(14, 14, 1), box(19, 0, 19, 3)); }, { round: true }),
  // --- Defences, guns point up
  block('defence', 'wall', 'Armour', 3, 1, ({ piece, dot }) => { piece(box(0, -6, 22, 6, 2), '#KMML', ribs(7, 4)); dot('P', [18, 0]); }),
  block('defence', 'bastion', 'Bastion', 2, 2, ({ piece, fill }) => { piece(octagon(14, 1.55), '#KKMJ'); piece(octagon(6), '#M'); fill('P', box(0, 0, 0, 1)); }, { round: true }),
  block('defence', 'turret', 'Small turret', 1, 1, ({ piece, fill }) => {
    piece(octagon(6, 1.6), '#K');
    piece(box(1, -14, 2, -3), 'E');
    piece(disc(0, 0, 4), '#JL');
    fill('P', box(0, 0, 0, 1), box(2, -14, 2, -14));
  }, { over: [0, 7], marks: [['muzzle', 5, 1], ['muzzle', 10, 1]] }),
  block('defence', 'cannon', 'Heavy cannon', 3, 3, ({ piece, fill }) => {
    piece(octagon(21), '#KKMJ');
    for (const u of [4]) piece(box(u, -34, u + 4, -4), '#K', (_, v) => every(6)(v) ? 'M' : null);
    piece(box(0, -11, 12, 10, 4), '#KMJL', seams(5));
    fill('P', box(5, -34, 7, -33), box(0, 0, 4, 1), box(17, 0, 17, 3));
  }, { over: [0, 12], marks: [['muzzle', 17, 2], ['muzzle', 30, 2]] }),
  block('defence', 'missiles', 'Missile battery', 2, 2, ({ piece, fill }) => {
    piece(box(0, -13, 13, 13, 3), '#KMJ');
    for (const u of [1, 7]) for (const v of [-10, 1]) { piece(box(u, v, u + 4, v + 8), '#K'); fill('P', box(u + 2, v + 2, u + 2, v + 4)); fill('L', box(u + 2, v + 5, u + 2, v + 6)); }
  }, { marks: [['muzzle', 6, 8], ['muzzle', 12, 8], ['muzzle', 19, 8], ['muzzle', 25, 8]] }),
  block('defence', 'shield', 'Shield generator', 3, 3, ({ piece, fill }) => {
    piece(octagon(20, 1.5), '#KM');
    piece(beam(0, 0, 14, 14, 2.4), '#J');
    piece(ring(0, 0, 13, 16), '#J');
    piece(disc(0, 0, 8), '#KMJ');
    fill('P', disc(0, 0, 3), disc(14, 14, 1), box(18, 0, 18, 3));
  }, { round: true })
];
