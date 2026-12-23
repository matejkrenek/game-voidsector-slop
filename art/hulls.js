// Core ships. A hull is a sprite with sockets that everything else hangs on, `start` = what it flies with at the beginning. Ids are stored in builds
import { drawing, mirrored, socketList } from './colors.js';

const ARMS = ['gun', 'rocket'];
const hull = (id, name, half, sockets, start) => ({ id, name, folder: 'Hulls', part: 'hull', start, ...drawing(mirrored(half)), sockets: socketList(sockets) });
export default [
  hull('arrow', 'Arrow', `
    ......#
    ......#
    .....##
    .....#J
    .....#J
    ....##J
    ....#JJ
    ....#MM
    ...##JJ
    ...#JJP
    ...#JPP
    ...#JMM
    ..##JMM
    ..#JJMM
    ..#JJJM
    ..#MMMM
    .##KJLL
    ##KMJLL
    #KKMJMM
    #KKMJLL
    #KLMJLL
    #KLMJMM
    ###MJLL
    ..##JJJ
    ...####`, [
    ['wing', 'Wing', 'wing', [10, 18], 'both under'], ['gun', 'Side gun', 'gun', [10, 15], 'both under'], ['engine', 'Engine', 'engine', [6, 23], 'under'], ['top', 'Top', 'extra', [6, 19], ''], ['scan', 'Scanner', 'scanner', [6, 13], '']
  ], { 'gun-r': 'cannon', 'gun-l': 'cannon', engine: 'cone' }),
  hull('dart', 'Dart', `
    ...........#
    ...........#
    ..........#J
    ..........#J
    .........##J
    .........#JP
    ........##PP
    ........#JMM
    ........#JMM
    .......##JJM
    .......#KJJJ
    ......##KMMM
    .....##MKJLL
    ....##KMKJLL
    ...##KKMKJLL
    ..##KKKMKJMM
    .##KKKKMKJLL
    ##KKLLLMKJLL
    #MKLKKKMKJLL
    #M#####MKKJJ
    ###...#KKMMM
    ......#KK###
    ......####..`, [
    ['mid', 'Under wing', ARMS, [16, 14], 'both under'], ['tip', 'Wing tip', ARMS, [21, 17], 'both under'], ['engine', 'Engine', 'engine', [14, 21], 'both under'], ['top', 'Top', 'extra', [11, 16], ''], ['scan', 'Scanner', 'scanner', [11, 10], '']
  ], { 'mid-r': 'cannon', 'mid-l': 'cannon', 'engine-r': 'cone', 'engine-l': 'cone' }),
  hull('claw', 'Claw', `
    ..#..........
    ..#..........
    .###.........
    .#M#.........
    .#M#.........
    .#M##.......#
    .#MK#......##
    .#MK#......#J
    .#MK##....##P
    .#MKK#....#PP
    .##MK######MM
    ..#MMKKKKMJMM
    ..##KMMKKMJJM
    ...##KKMMMJLL
    ....##KKKMJLL
    .....##LLMJMM
    ......#KKMJLL
    ......#KK##JJ
    ......####.##`, [
    ['claw', 'Claw gun', 'gun', [22, 4], 'both under'], ['mid', 'Inner mount', ARMS, [17, 11], 'both under'], ['engine', 'Engine', 'engine', [16, 17], 'both under'], ['top', 'Top', 'extra', [12, 14], ''], ['scan', 'Scanner', 'scanner', [12, 7], '']
  ], { 'claw-r': 'cannon', 'claw-l': 'cannon', 'engine-r': 'cone', 'engine-l': 'cone' }),
  hull('medium', 'Medium', `
    ......###
    .....##JJ
    .....#JJJ
    .....#JMM
    ....##JPP
    ....#JPPP
    ....#JMMM
    ....#JJMM
    ...##MMMM
    .###KJLLL
    ##KMKJLLL
    #KKMKJMMM
    #KKMKJLLL
    #LLMKJLLL
    #KKMKJLLL
    #KKMKJMMM
    #LLMKJLLL
    #KKMKJLLL
    #KKMKJLLL
    ##KMKJMMM
    .##MKJLLL
    ..#MKJJJJ
    ..##KKMMM
    ...#KK###
    ...####..`, [
    ['wing', 'Wing', 'wing', [14, 14], 'both under'], ['nose', 'Nose gun', 'gun', [12, 6], 'both under'], ['side', 'Side mount', ARMS, [15, 11], 'both under'],
    ['engine', 'Engine', 'engine', [12, 23], 'both under'], ['top', 'Top', 'extra', [8, 11], ''], ['back', 'Back', 'extra', [8, 18], ''], ['scan', 'Scanner', 'scanner', [8, 6], '']
  ], { 'nose-r': 'cannon', 'nose-l': 'cannon', 'engine-r': 'cone', 'engine-l': 'cone' }),
  hull('hauler', 'Hauler', `
    ......######
    .....##JJJJJ
    .....#JPPPPP
    ....##JPPPPP
    ....#JJMMMMM
    ....#JJJMMMM
    ....##MMMMMM
    ..####KKKKKK
    .##KKMMMMMMM
    ##LKMJJJJJJJ
    #KLKMJLLLLLL
    #KLKMJLLLLLL
    #KLKMJLLLLLL
    #KLKMJLLLLLL
    #MMKMJJJJJJJ
    #KLKMKKKKKKK
    #KLKMJJJJJJJ
    #KLKMJLLLLLL
    #KLKMJLLLLLL
    #MMKMJLLLLLL
    #KLKMJLLLLLL
    #KLKMJJJJJJJ
    #KLKMKKKKKKK
    #KLKMJJJJJJJ
    #MMKMJLLLLLL
    #KLKMJLLLLLL
    #KLKMJLLLLLL
    ##LKMJLLLLLL
    .##KMJJJJJJJ
    ..##MMMMMMMM
    ...#KKKKKKKK
    ...##KK##KKK
    ....####.###`, [
    ['wing', 'Wing', 'wing', [20, 20], 'both under'], ['nose', 'Nose gun', 'gun', [18, 6], 'both under'], ['side', 'Side mount', ARMS, [21, 11], 'both under'],
    ['engine', 'Side engine', 'engine', [17, 31], 'both under'], ['main', 'Main engine', 'engine', [11, 31], 'under'],
    ['front', 'Front deck', 'extra', [11, 11], ''], ['middle', 'Middle deck', 'extra', [11, 18], ''], ['back', 'Back deck', 'extra', [11, 25], ''], ['scan', 'Scanner', 'scanner', [11, 5], '']
  ], { 'nose-r': 'cannon', 'nose-l': 'cannon', main: 'cone', middle: 'cargo' })
];
