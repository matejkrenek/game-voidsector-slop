// Bosses. Their hulls hang on the same system as every other ship, only larger: sockets of the kinds boss-… take the parts from boss-parts.js,
// small mounts take the guns of common enemies. Drawn by plates, see plates.js. x of a socket is the distance from the axis, '-*' in start = on both sides.
// The numbers of each are in data/enemies.js
import { RED, drawing, socketList } from './colors.js';
import { ARMS } from './enemy.js';
import { arch, box, fill, line, oval, plate, plated } from './plates.js';

const boss = (id, name, half, h, steps, sockets, start) => ({
  id: 'enemy-' + id, name, folder: 'Bosses', part: 'enemy-hull', ...drawing(plated(half, h, steps), RED),
  start: Object.fromEntries(Object.entries(start).flatMap(([path, part]) => path.includes('*') ? ['r', 'l'].map(side => [path.replace('*', side), part]) : [[path, part]])),
  sockets: socketList(sockets.map(([id, name, kinds, [x, y], how = '']) => [id, name, kinds, [half + x, y], how]))
});
const GUN = 'boss-gun', WING = 'boss-wing', ENGINE = 'boss-engine', EXTRA = ['boss-extra', 'boss-rocket'];

// Segments of the abdomen from the tail up, each lies on the one behind it
const segment = (y, rx, ry) => [plate('J', oval(0, y, rx, ry), { bands: [5, 'M', y - ry + 3] }), fill('L', oval(rx * 0.55, y + ry * 0.45, 4.5, 3.5)), fill('P', oval(rx * 0.55, y + ry * 0.45, 2.6, 1.8))];
const hive = boss('hive', 'Hive Queen', 40, 128, [
  plate('K', [[0, 112], [6, 112], [3, 122], [0, 128]]),
  ...segment(108, 14, 11), ...segment(98, 22, 14), ...segment(85, 28, 16), ...segment(71, 28, 15), ...segment(58, 22, 12),
  plate('L', oval(0, 41, 21, 14), { bands: [4, 'M', 30] }), plate('J', oval(0, 40, 12, 11)), fill('P', [[0, 34], [5, 38], [5, 43], [0, 47]]), fill('J', [[0, 37], [2, 39], [2, 42], [0, 44]]),
  plate('L', [[8, 20], [15, 15], [17, 9], [13, 3], [3, 0], [13, 0], [20, 5], [22, 12], [19, 20], [11, 26]]),
  plate('J', [[0, 13], [6, 13], [15, 20], [13, 27], [6, 33], [0, 35]], { bands: [5, 'M', 17] }), plate('L', [[0, 14], [2, 15], [3, 24], [0, 33]]), fill('P', [[6, 17], [13, 21], [12, 26], [7, 23]])
], [
  ['jaw', 'Jaw gun', ARMS, [14, 8], 'both under'], ['shoulder', 'Shoulder gun', GUN, [18, 35], 'both under'], ['fore', 'Fore wing', WING, [17, 44], 'both under'], ['hind', 'Hind wing', WING, [24, 68], 'both under'],
  ['back', 'Back', EXTRA, [0, 66]], ['nest', 'Nest', EXTRA, [0, 88]], ['engine', 'Engine', ENGINE, [15, 107], 'both under']
], { 'jaw-*': 'enemy-spike', 'shoulder-*': 'boss-spitter', 'fore-*': 'boss-membrane', 'hind-*': 'boss-membrane', back: 'boss-hangar', nest: 'boss-hangar', 'engine-*': 'boss-vent' });

// Vertebrae with a glowing gap between them
const vertebra = (y, half) => [plate('K', box(0, y + 10, Math.max(3, half - 8), y + 17)), fill('P', box(0, y + 13, Math.max(2, half - 11), y + 15)), plate('J', [[0, y], [half - 4, y], [half, y + 5], [half + 3, y + 13], [half - 5, y + 11], [0, y + 12]], { bands: [4, 'M', y + 3] }), plate('L', [[0, y + 1], [3, y + 2], [2, y + 10], [0, y + 12]])];
const leviathan = boss('leviathan', 'Leviathan', 30, 128, [
  ...vertebra(110, 9), ...vertebra(96, 12), ...vertebra(82, 15), ...vertebra(68, 18), ...vertebra(54, 20), ...vertebra(40, 21),
  plate('L', [[8, 26], [14, 12], [13, 0], [19, 8], [22, 22], [19, 36], [10, 40]], { bands: [5, 'M', 12] }),
  plate('J', [[0, 12], [5, 14], [9, 22], [19, 28], [24, 38], [18, 46], [9, 49], [0, 51]], { bands: [6, 'M', 20] }),
  plate('L', [[0, 18], [3, 24], [4, 40], [0, 47]]), fill('P', [[9, 29], [16, 33], [17, 36], [11, 35]]), line('K', [[7, 40], [15, 42]])
], [
  ['maw', 'Maw', GUN, [0, 17], 'under'], ['cheek', 'Cheek gun', GUN, [20, 40], 'both under'], ['fin', 'Front fin', WING, [17, 60], 'both under'], ['mid', 'Middle fin', WING, [14, 80], 'both under'],
  ['spine', 'Spine', EXTRA, [0, 60]], ['hump', 'Hump', EXTRA, [0, 88]], ['side', 'Rib mount', ARMS, [11, 101], 'both under'], ['tail', 'Tail', ENGINE, [0, 125], 'under']
], { maw: 'boss-lance', 'cheek-*': 'boss-battery', 'fin-*': 'boss-fin', 'mid-*': 'boss-fin', spine: 'boss-turret', hump: 'boss-turret', 'side-*': 'enemy-spike', tail: 'boss-vent' });

const foundry = boss('foundry', 'Foundry Zero', 52, 104, [
  plate('K', box(8, 84, 46, 98, 3), { bands: [3, 'J', 86] }),
  plate('J', box(24, 26, 51, 90, 5), { bands: [8, 'M', 34], seams: [32, 43] }), plate('L', box(34, 38, 48, 58, 2), { seams: [38, 41, 44] }), plate('L', box(34, 66, 48, 82, 2), { bands: [4, 'K', 69] }),
  plate('L', box(27, 14, 37, 34, 2), { bands: [4, 'M', 18] }), fill('P', box(30, 17, 35, 19)), plate('L', box(40, 19, 49, 34, 2), { bands: [4, 'M', 23] }), fill('P', box(43, 22, 47, 24)),
  plate('J', box(0, 6, 16, 40, 5), { bands: [7, 'M', 13], seams: [11] }), fill('P', box(0, 11, 8, 13)), 
  plate('J', box(0, 32, 29, 94, 6), { bands: [10, 'M', 41], seams: [24] }),
  plate('K', box(0, 46, 20, 76, 4)), fill('P', box(0, 50, 16, 53)), fill('P', box(0, 57, 16, 60)), fill('P', box(0, 64, 16, 67)), fill('P', box(0, 71, 16, 73)), plate('L', box(8, 44, 11, 78))
], [
  ['prow', 'Prow gun', GUN, [0, 10], 'under'], ['deck', 'Deck gun', GUN, [32, 20], 'both under'], ['arm', 'Arm', WING, [48, 44], 'both under'], ['low', 'Lower arm', WING, [48, 74], 'both under'],
  ['roof', 'Roof', EXTRA, [0, 27]], ['store', 'Side deck', EXTRA, [40, 48], 'both'], ['engine', 'Engine', ENGINE, [34, 95], 'both under'], ['main', 'Main engine', ENGINE, [0, 91], 'under']
], { prow: 'boss-hammer', 'deck-*': 'boss-battery', 'arm-*': 'boss-crane', 'low-*': 'boss-bulwark', roof: 'boss-turret', 'store-*': 'boss-silo', 'engine-*': 'boss-vent', main: 'boss-reactor' });

const tower = (x, y0, y1, half) => [plate('J', arch(x, y0, y1, half), { bands: [9, 'M', y0 + half * 2 + 2] }), fill('P', arch(x, y0 + half * 2 + 3, y0 + half * 2 + 15, 1.6)), fill('P', arch(x, y0 + half * 2 + 21, y0 + half * 2 + 33, 1.6))];
const cathedral = boss('cathedral', 'The Cathedral', 38, 128, [
  plate('K', box(4, 104, 32, 121, 3), { seams: [9, 14, 19, 24, 28] }),
  ...tower(32, 48, 112, 5), ...tower(22, 28, 116, 6),
  plate('L', [[0, 0], [2, 8], [6, 20], [14, 40], [17, 52], [17, 118], [0, 122]], { bands: [11, 'M', 34] }),
  plate('J', [[0, 14], [4, 26], [10, 42], [12, 54], [12, 112], [0, 116]], { seams: [0] }), fill('P', arch(0, 24, 42, 2.2)),
  plate('K', oval(0, 60, 11)), ...Array.from({ length: 5 }, (_, i) => fill('P', oval(Math.sin(i * Math.PI / 4) * 7, 60 - Math.cos(i * Math.PI / 4) * 7, 2.1))), fill('P', oval(0, 60, 2.8)),
  fill('P', arch(6, 80, 104, 1.6)), fill('P', arch(0, 76, 104, 1.6))
], [
  ['altar', 'Altar', GUN, [0, 16], 'under'], ['spire', 'Spire gun', GUN, [22, 44], 'both under'], ['wing', 'Buttress', WING, [34, 68], 'both under'], ['low', 'Lower buttress', WING, [34, 105], 'both under'],
  ['choir', 'Choir', EXTRA, [22, 104], 'both'], ['nave', 'Nave', EXTRA, [0, 94]], ['pipe', 'Organ pipe', ENGINE, [20, 118], 'both under'], ['main', 'Main organ', ENGINE, [0, 118], 'under']
], { altar: 'boss-lance', 'spire-*': 'boss-spitter', 'wing-*': 'boss-buttress', 'low-*': 'boss-buttress', nave: 'boss-ward', 'pipe-*': 'boss-vent', main: 'boss-reactor' });

// A fortress around a captured star: spikes in eight directions, a ring and the star
const turned = (points, a, y) => points.map(([x, v]) => [x * Math.cos(a) - v * Math.sin(a), y + x * Math.sin(a) + v * Math.cos(a)]);
const spike = (a, long, half) => plate('L', turned([[0, -long], [half * 0.5, -long * 0.8], [half, -30], [-half, -30], [-half * 0.5, -long * 0.8]], a, 62), { bands: [6, 'M', 1] });
const star = boss('star', 'Last Star', 60, 125, [
  spike(0, 62, 8), spike(Math.PI, 62, 8), spike(Math.PI / 4, 58, 9), spike(Math.PI * 3 / 4, 58, 9), spike(Math.PI / 2, 60, 8),
  plate('J', oval(0, 62, 43, 43, 16), { bands: [7, 'M', 24] }), plate('L', oval(0, 62, 34, 34, 16)), plate('K', oval(0, 62, 27, 27, 32)),
  fill('P', oval(0, 62, 19)), fill('J', oval(0, 62, 15)), fill('P', oval(0, 62, 11)),
  ...[0, 1, 2, 3, 4].map(i => plate('L', turned([[-3, -35], [3, -35], [2, -17], [-2, -17]], i * Math.PI / 4, 62))),
  ...[0.5, 1.5, 2.5, 3.5].map(i => fill('P', turned([[-4, -39], [4, -39], [4, -37], [-4, -37]], i * Math.PI / 4, 62)))
], [
  ['heart', 'Heart', EXTRA, [0, 62]], ['top', 'Top gun', GUN, [15, 24], 'both under'], ['side', 'Side gun', GUN, [36, 38], 'both under'], ['ring', 'Ring', EXTRA, [27, 35], 'both'], ['low', 'Lower ring', EXTRA, [27, 89], 'both'],
  ['spike', 'Upper spike', WING, [38, 50], 'both under'], ['under', 'Lower spike', WING, [38, 76], 'both under'], ['engine', 'Engine', ENGINE, [17, 100], 'both under']
], { heart: 'boss-ward', 'top-*': 'boss-battery', 'side-*': 'boss-spitter', 'ring-*': 'boss-turret', 'low-*': 'boss-silo', 'spike-*': 'boss-blade', 'under-*': 'boss-blade', 'engine-*': 'boss-reactor' });

export default [hive, leviathan, foundry, cathedral, star];
