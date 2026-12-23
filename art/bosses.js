// Bosses: hulls with their sockets and what they are built with. The numbers of each are in data/enemies.js
import { ARMS, enemyHull } from './enemy.js';

export default [
  enemyHull('warden', 'Warden', 'Bosses', `
    ...............###
    ..............##JJ
    ..............#JJJ
    .............##JPP
    .....#.......#JPPP
    .....#......##JMMM
    ....###.....#KJJMM
    ....#M#....##KMMMM
    ...##M##...#KKMJJJ
    ...#KMK#####KKMJLL
    ..##KMKKKKKKKKMJLL
    ..#KKMKLLLLLLKMJMM
    .##KKMKKKKKKKKMJLL
    .#KLKMKLLLLLLKMJLL
    .#KLKMKKKKKKKKMJMM
    ##KLKMMMMMMMMMMJJJ
    #KKLKMKKKPPPKKMKKK
    #KKLKMKKPPPPPKMJJJ
    #KKLKMKKKPPPKKMJLL
    ##KLKMMMMMMMMMMJLL
    .#KLKMKKKKKKKKMJMM
    .#KKKMKLLLLLLKMJLL
    .##KKMKKKKKKKKMJLL
    ..#KKMKLLLLLLKMJMM
    ..##KM###KKKKKMJLL
    ...#KM#.###KKKMJLL
    ...#KM#...##KKMJJJ
    ...##M#....#KKMKKK
    ....#M#....#KMMMMM
    ....###....#KKKJJJ
    .....#....##KKJ###
    .....#....#KKKK#..
    ..........######..`, [
    ['nose', 'Nose gun', ARMS, [22, 8], 'both under'], ['side', 'Side mount', ARMS, [28, 11], 'both under'], ['wing', 'Wing', 'enemy-wing', [34, 17], 'both under'], ['engine', 'Engine', 'enemy-engine', [22, 31], 'both under'], ['top', 'Top', 'enemy-extra', [17, 11], ''], ['back', 'Back', 'enemy-extra', [17, 23], '']
  ], { 'nose-r': 'enemy-maw', 'nose-l': 'enemy-maw', 'side-r': 'enemy-rack', 'side-l': 'enemy-rack', 'engine-r': 'enemy-burner', 'engine-l': 'enemy-burner', top: 'enemy-plates', back: 'enemy-plates' })
];
