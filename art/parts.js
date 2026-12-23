// Parts of ships: small ones as text, one letter = one pixel (colours in colors.js), only the left half and the middle column. Nose up, ids are stored in builds.
// A part made in the Sprites view works the same way, this is only what the game starts with
import { box, shapes } from './shapes.js';
import { DARK, HULL, LETTERS, PAINT, PAINT_DARK, PALE, STEEL } from './colors.js';

export const KINDS = { hull: 'Hull', gun: 'Gun', rocket: 'Rocket', wing: 'Wing', engine: 'Engine', extra: 'Equipment' };
export const MARKS = { muzzle: 'Muzzle', flame: 'Flame', 'flame-big': 'Big flame', 'flame-ion': 'Blue flame' };   // flames are sprites with these ids
const FOLDERS = { gun: 'Guns', rocket: 'Rockets', engine: 'Engines', extra: 'Equipment' };

const whole = rows => rows.trim().split(/\s+/).map(r => r + [...r].slice(0, -1).reverse().join(''));
// marks: [[name, x, y]], joint = row where it is attached
const part = (kind, id, name, joint, marks, half) => { const rows = whole(half), mid = rows[0].length >> 1; return { id, name, folder: FOLDERS[kind], part: kind, main: PAINT, outline: true, colors: LETTERS, rows, w: rows[0].length, h: rows.length, joint: [mid, joint], marks: marks.map(([name, x, y]) => ({ name, at: [x, y] })) }; };
const mount = (id, name, at) => ({ id, name, kinds: ['gun', 'rocket'], at, both: false, under: true });
function wing(id, name, list, mounts) {
  const { cell, ...picture } = shapes(list);
  return { id, name, folder: 'Wings', part: 'wing', main: PAINT, outline: true, ...picture, joint: cell([0, 2]), sockets: mounts.map(([id, name, at]) => mount(id, name, cell(at))) };
}

export default [
  part('gun', 'cannon', 'Cannon', 8, [['muzzle', 2, 0]], '.bc .wa .ba .ba .ba .ba cba caa ctl cuu .cc'),
  part('gun', 'twin', 'Twin cannon', 9, [['muzzle', 1, 0], ['muzzle', 7, 0]], '.bc.. .wa.. .ba.. .ba.. .ba.. .ba.. .ba.. cbacc cattl cattt cauut .cccc'),
  part('gun', 'gatling', 'Gatling', 11, [['muzzle', 3, 0]], '.b.w .b.b .a.b cccc .b.b .b.b .a.b cccc .b.b sbaa saay sayy sayd .sss'),
  part('gun', 'rail', 'Railgun', 14, [['muzzle', 3, 0]], '.b.. .w.p .b.p .b.w .b.p .b.p .b.w .b.p .b.p .b.w .bap cbap cbaa cstt csut csuu .ccc'),
  part('rocket', 'missile', 'Missile', 7, [['muzzle', 2, 0]], '..o .oh .hh .bw .ab .ab .cc .ab .ab .ab cab cab c.s'),
  part('rocket', 'pod', 'Rocket pod', 6, [['muzzle', 2, 0], ['muzzle', 6, 0]], '.oo.. .hh.. sccsc sbass sabaa uttll uuttt sabaa saaaa saaaa .ssss'),
  part('rocket', 'torpedo', 'Torpedo', 9, [['muzzle', 3, 0]], '..oh ..hh .bww .abw yyyy ddyy .abw .abw .abw .abw .utl .uut .abw cabw caab caab c.ss'),
  part('engine', 'cone', 'Cone engine', 1, [['flame', 3, 6]], '.ccc .sab .sab cccc csab csab hhoo'),
  part('engine', 'double', 'Double engine', 1, [['flame', 2, 8], ['flame', 8, 8]], '..uuuu .utttl .uuttt csaacc .sab.. .sab.. .ccc.. csabc. csabc. hooh..'),
  part('engine', 'booster', 'Booster', 2, [['flame-big', 6, 11]], '...cccc c.csabb ccsaabb csyyyyy csddyyy ccsaabb c.csabb ..csabb .cssabb .csaabb cssaabb hhhoooo'),
  part('engine', 'ion', 'Ion drive', 1, [['flame-ion', 5, 9]], '...ccc ..csab ..iggg t.csab tuiggg ttcsab utiggg .ucsab ..csab ..iigg'),
  part('extra', 'turret', 'Turret', 7, [['muzzle', 3, 0], ['muzzle', 7, 0]], '...w.. ...b.. ...b.. ...b.. ..caac .cuttt cuttll cutttt cuuttt .cuuuu ..cccc'),
  part('extra', 'shield', 'Shield core', 5, [], '...ccc ..cbbb .cbass cbasii cbsigg casigw cassgg casssi .cassi ..caaa ...ccc'),
  part('extra', 'radar', 'Radar', 4, [], 'w.....h ba....h bba...s .bbabbb ..aaaaa ....cbb ....saa ...csss ...cccc'),
  part('extra', 'cargo', 'Cargo box', 5, [], 'dddddddd dyycyyyy dyycyooo dyycybbb dyycyabw dyycyabb dyycyaaa dyycyyyy dyycyyyy dddddddd'),
  // Wings, the right one
  wing('swept', 'Swept wing', [[DARK, [[-2, -6], [15, 7], [15, 12], [-2, 8]]], [HULL, [[-2, -3.500], [7.500, 3], [7.500, 8], [-2, 6]]], [PAINT, [[9.500, 2.800], [15, 7], [15, 12], [9.500, 10.400]]]], [['mid', 'Under wing', [6, 3]], ['tip', 'Wing tip', [14, 8]]]),
  wing('delta', 'Delta wing', [[HULL, [[-2, -13], [19, 9], [17, 12], [-2, 9]]], [PAINT_DARK, [[1, -6], [10.500, 4], [9.500, 7.500], [1, 7]]], [PAINT, [[13, 2.700], [19, 9], [17, 12], [12, 11]]]], [['in', 'Inner mount', [6, 0]], ['out', 'Outer mount', [13.500, 6]]]),
  wing('forward', 'Forward wing', [[STEEL, [[-2, -2], [14, -13], [17, -12], [16, -4], [9, 4], [-2, 8]]], [HULL, [[-2, 0], [8, -5.500], [7, 2.500], [-2, 6]]], [PAINT, [[10.500, -10.600], [14, -13], [17, -12], [16, -4], [12, 0.500]]]], [['mid', 'Under wing', [7, -3]], ['tip', 'Wing tip', [14.500, -8]]]),
  wing('heavy', 'Gun wing', [[DARK, [[-2, -5], [19, -2], [19, 6.500], [-2, 9]]], [HULL, [[-2, -3], [13, -1], [13, 5], [-2, 7]]], [PALE, box(1, 1, 10, 1.600)], [PAINT, box(14.500, -1.500, 3.500, 7)]], [['in', 'Inner mount', [4, -2]], ['mid', 'Middle mount', [10, -1]], ['out', 'Outer mount', [16, 0]]])
];
