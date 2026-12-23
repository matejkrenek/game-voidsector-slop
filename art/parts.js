// Parts of ships, nose up, ids are stored in builds. How they are drawn is in colors.js.
// A part made in the Sprites view works the same way, this is only what the game starts with
import { drawing, mirrored } from './colors.js';
import { BOSS_KINDS } from './boss-parts.js';
import { ENEMY_KINDS } from './enemy.js';

export const KINDS = { hull: 'Hull', gun: 'Gun', rocket: 'Rocket', wing: 'Wing', engine: 'Engine', extra: 'Equipment', scanner: 'Scanner', ...ENEMY_KINDS, ...BOSS_KINDS };
export const MARKS = { muzzle: 'Muzzle', flame: 'Flame', 'flame-big': 'Big flame', 'flame-ion': 'Blue flame' };   // flames are sprites with these ids
const FOLDERS = { gun: 'Guns', rocket: 'Rockets', engine: 'Engines', extra: 'Equipment', scanner: 'Equipment' };

// joint = row where it is attached, marks: [[name, x, y]], half = the left half and the middle column
const part = (kind, id, name, joint, marks, half) => { const d = drawing(mirrored(half)); return { id, name, folder: FOLDERS[kind], part: kind, ...d, joint: [d.w >> 1, joint], marks: marks.map(([name, x, y]) => ({ name, at: [x, y] })) }; };
// The right wing, mounts: [[id, name, pixel]]
const wing = (id, name, joint, mounts, rows) => ({ id, name, folder: 'Wings', part: 'wing', ...drawing(rows.trim().split(/\s+/)), joint, sockets: mounts.map(([id, name, at]) => ({ id, name, kinds: ['gun', 'rocket'], at, both: false, under: true })) });

export default [
  part('gun', 'cannon', 'Cannon', 6, [['muzzle', 1, 0]], '.E .E .E .M #J #L #J ##'),
  part('gun', 'twin', 'Twin cannon', 6, [['muzzle', 1, 0], ['muzzle', 3, 0]], '.E. .E. .E. .M. ##M #JL #JL ###'),
  part('gun', 'gatling', 'Gatling', 8, [['muzzle', 2, 0]], '.EM .EM .EM .## .EM .EM ##J #JP #JL ###'),
  part('gun', 'rail', 'Railgun', 9, [['muzzle', 2, 0]], '.E. .EP .E. .EP .E. .EP .E. .EP ##M #JL #JL ###'),
  part('rocket', 'missile', 'Missile', 4, [['muzzle', 2, 0]], '..P ..E .#J .#J .#L .#J ##J #.#'),
  part('rocket', 'pod', 'Rocket pod', 4, [['muzzle', 1, 0], ['muzzle', 5, 0]], '.P.P #### #KMK #JJJ #LLL #JJJ ####'),
  part('rocket', 'torpedo', 'Torpedo', 7, [['muzzle', 2, 0]], '..P .#P .#J .#J ##M #JL #JL #JJ #JL #JL ##M .#J ##J #.#'),
  part('engine', 'cone', 'Cone engine', 1, [['flame', 2, 5]], '.## .#J ##L #JL #MM'),
  part('engine', 'double', 'Double engine', 1, [['flame', 1, 6], ['flame', 7, 6]], '..### .##LL ##JMM #J##. #L#.. MMM..'),
  part('engine', 'booster', 'Booster', 1, [['flame-big', 4, 10]], '..### .##JJ ##JLL #JJLL #MPPP #JJLL #JJLL ##JLL #JMLL MMMMM'),
  part('engine', 'ion', 'Ion drive', 1, [['flame-ion', 3, 9]], '..## .#JJ .#PP ##JJ #MPP ##JJ .#PP .#JJ ..PP'),
  part('extra', 'turret', 'Turret', 6, [['muzzle', 2, 0], ['muzzle', 4, 0]], '..E. ..E. ..E. .### ##MM #JLP #JLL ##JJ .###'),
  part('extra', 'shield', 'Shield core', 3, [], '..## .#JM #JMP #MPP #JMP .#JM ..##'),
  part('extra', 'radar', 'Radar', 3, [], '#...P #J..E ##JJE .##JM ...#J ..###'),
  part('extra', 'cargo', 'Cargo box', 3, [], '#### #JMJ #JMJ #MMM #JMJ #JMJ ####'),
  part('scanner', 'scanner', 'Scanner', 2, [], '#.P ##E #JP ##M .##'),
  wing('swept', 'Swept wing', [1, 5], [['mid', 'Under wing', [5, 5]], ['tip', 'Wing tip', [9, 7]]], `
    #..........
    ##.........
    JJ##.......
    KLMJ##.....
    KLMKKJ##...
    KLMKKKKJ##.
    KLMKKKKKMP#
    KLMLLLKKMP#
    KLMKKK###P#
    #######.###`),
  wing('delta', 'Delta wing', [1, 8], [['in', 'Inner mount', [4, 8]], ['out', 'Outer mount', [9, 11]]], `
    #............
    ##...........
    J##..........
    JM##.........
    KMK##........
    KMKK##.......
    KMKKK##......
    KMKKKK##.....
    KMLLLKK##....
    KMKKKKKK##...
    KMLLLLKKM##..
    KMKKKKKKMP##.
    KMKKKKKKMPP##
    #############`),
  wing('forward', 'Forward wing', [1, 7], [['mid', 'Under wing', [5, 5]], ['tip', 'Wing tip', [10, 3]]], `
    .........##..
    .......##P##.
    .....##KMPP#.
    ...##KKKMPP#.
    .##KKKKKMPK#.
    #JMKLLLKM##..
    KLMKKKKK##...
    KLMKLL##.....
    KLMK##.......
    KLM#.........
    ###..........`),
  wing('heavy', 'Gun wing', [1, 4], [['in', 'Inner mount', [4, 3]], ['mid', 'Middle mount', [7, 3]], ['out', 'Outer mount', [10, 4]]], `
    ###..........
    JJ#######....
    KLMKKKKK#####
    KLMLLLLLMKPP#
    KLMKKKKKMKPP#
    KLMLLLLLMKPP#
    KLMKKKKK#####
    JJ#######....
    ###..........`)
];
