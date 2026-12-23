// Small enemies: hulls with their sockets and what they are built with. The numbers of each are in data/enemies.js
import { ARMS, enemyHull } from './enemy.js';

export default [
  enemyHull('mite', 'Mite', 'Enemy ships', `
    ..#...
    .##...
    .#M...
    .#M.##
    .##.#J
    ..####
    .##KJP
    ##KMPP
    #KKMPP
    ##KMJP
    .##KJJ
    ..##MM
    .##.##
    .#M...
    .##...
    ..#...`, [
    ['gun', 'Gun', ARMS, [5, 6], 'under'], ['wing', 'Wing', 'enemy-wing', [8, 8], 'both under'], ['engine', 'Engine', 'enemy-engine', [5, 11], 'under']
  ], { gun: 'enemy-spike', engine: 'enemy-vent' }),
  enemyHull('tick', 'Tick', 'Enemy ships', `
    ...##
    ..#KM
    .#KMJ
    ##KMP
    #LKPP
    ##KMP
    .#KMJ
    .##MM
    ..#KJ
    ..###`, [
    ['gun', 'Gun', ARMS, [4, 2], 'under'], ['wing', 'Wing', 'enemy-wing', [6, 5], 'both under'], ['engine', 'Engine', 'enemy-engine', [4, 8], 'under']
  ], { gun: 'enemy-spike', 'wing-r': 'enemy-fin', 'wing-l': 'enemy-fin', engine: 'enemy-vent' }),
  enemyHull('needle', 'Needle', 'Enemy ships', `
    ...#
    ...#
    ...#
    ..#J
    ..#J
    ..#P
    .##P
    .#KJ
    .#KM
    .#KL
    ##KL
    #MKL
    #MKM
    ##KJ
    .###`, [
    ['wing', 'Wing', 'enemy-wing', [5, 9], 'both under'], ['side', 'Side gun', ARMS, [6, 11], 'both under'], ['engine', 'Engine', 'enemy-engine', [3, 13], 'under']
  ], { 'wing-r': 'enemy-blade', 'wing-l': 'enemy-blade', engine: 'enemy-vent' }, [3, 0]),
  enemyHull('moth', 'Moth', 'Enemy ships', `
    .#...
    .##..
    ..#.#
    ..###
    ..#JP
    .##PP
    .#KMJ
    .#KMM
    .#LMJ
    .#KMJ
    .#LMM
    .##MJ
    ..#KJ
    ..#KM
    ..##J
    ...##`, [
    ['wing', 'Wing', 'enemy-wing', [6, 8], 'both under'], ['gun', 'Gun', ARMS, [4, 4], 'under'], ['engine', 'Engine', 'enemy-engine', [4, 14], 'under']
  ], { 'wing-r': 'enemy-membrane', 'wing-l': 'enemy-membrane', gun: 'enemy-spike', engine: 'enemy-vent' }),
  enemyHull('shard', 'Shard', 'Enemy ships', `
    ......#
    .....##
    .....#J
    ....##J
    ...##KM
    ..##KMJ
    .##KMJP
    ##KMJPP
    #LKMJPP
    ##KMJPP
    .##KMJP
    ..##KMJ
    ...#KMM
    ...#KKJ
    ...####`, [
    ['wing', 'Wing', 'enemy-wing', [9, 10], 'both under'], ['gun', 'Gun', ARMS, [6, 3], 'under'], ['engine', 'Engine', 'enemy-engine', [6, 13], 'under'], ['top', 'Top', 'enemy-extra', [6, 8], '']
  ], { 'wing-r': 'enemy-hook', 'wing-l': 'enemy-hook', gun: 'enemy-stinger', engine: 'enemy-burner' }),
  enemyHull('fang', 'Fang', 'Enemy ships', `
    ...#....
    ...#....
    ..##....
    ..#M....
    ..#J#...
    .##J#...
    .#KJ#...
    .#KJ##..
    .#KMJ#..
    ##KMJ##.
    #KKMJJ##
    #KKMKJPP
    #LKMKPPP
    #KKMKJMM
    #KKMKJLL
    ##LMKJLL
    .#KMKJMM
    .##MKJLL
    ..#MKJLL
    ..##KJJJ
    ...#####
    ...#M##.
    ...###..`, [
    ['gun', 'Gun', ARMS, [7, 12], 'under'], ['wing', 'Wing', 'enemy-wing', [12, 15], 'both under'], ['engine', 'Engine', 'enemy-engine', [10, 21], 'both under'], ['top', 'Top', 'enemy-extra', [7, 16], '']
  ], { gun: 'enemy-maw', 'engine-r': 'enemy-vent', 'engine-l': 'enemy-vent' }),
  enemyHull('crab', 'Crab', 'Enemy ships', `
    ..###.....
    .##.......
    .#M.......
    .#M#......
    .#KM#...##
    .##KM####J
    ..##KKKKMJ
    ...#KLLKMP
    ..##KKKKPP
    ..#KKLLKMJ
    ..#KKKKKMM
    ..##MMMMMJ
    ...##KKKML
    ....####KL
    .......###`, [
    ['nose', 'Nose gun', ARMS, [12, 6], 'both under'], ['wing', 'Wing', 'enemy-wing', [15, 10], 'both under'], ['engine', 'Engine', 'enemy-engine', [9, 13], 'under'], ['top', 'Top', 'enemy-extra', [9, 11], '']
  ], { 'nose-r': 'enemy-spike', 'nose-l': 'enemy-spike', engine: 'enemy-burner', top: 'enemy-spines' }),
  enemyHull('scythe', 'Scythe', 'Enemy ships', `
    .............#
    ............##
    ............#J
    ...........##P
    .........###PP
    .......###KJMM
    .....###KKMJMM
    ...###KKKKMJLL
    ..##KKKKLLMJLL
    .##KKLLLKKMJMM
    .#KKKKKKKKMJLL
    ##KLLK####MKJJ
    #KKK###..##KMM
    #KK##.....#KKK
    #K##......####
    #K#...........
    #P#...........
    ##............
    #.............`, [
    ['mid', 'Under wing', ARMS, [18, 8], 'both under'], ['engine', 'Engine', 'enemy-engine', [13, 13], 'under'], ['top', 'Top', 'enemy-extra', [13, 9], '']
  ], { 'mid-r': 'enemy-stinger', 'mid-l': 'enemy-stinger', engine: 'enemy-burner' }),
  enemyHull('lancer', 'Lancer', 'Enemy ships', `
    .....#.
    .....#.
    .....#P
    .....#.
    .....#P
    .....#.
    .....#P
    .....#J
    ....##J
    ....#MJ
    ....#MM
    ....#JJ
    ...##JM
    ...#KJL
    ...#KJL
    ..##KJM
    ..#KMJP
    .##KMPP
    .#KKMPP
    ##KKMJP
    #LKKMJJ
    #KLKMMM
    #KKLMJL
    #KKKMJL
    ##KKMJM
    .####JL
    ....#JL
    ....#JL
    ...##MM
    ..##KJJ
    ..#KKJJ
    ..#K###
    ..###..`, [
    ['wing', 'Wing', 'enemy-wing', [9, 24], 'both under'], ['side', 'Side mount', ARMS, [10, 20], 'both under'], ['engine', 'Engine', 'enemy-engine', [6, 31], 'under'], ['top', 'Top', 'enemy-extra', [6, 22], '']
  ], { 'wing-r': 'enemy-fin', 'wing-l': 'enemy-fin', engine: 'enemy-burner' }, [6, 0]),
  enemyHull('brute', 'Brute', 'Enemy ships', `
    ..#..#.......
    ..#..#.......
    ..#..#..#####
    .######.#JJJJ
    .#KMMK###JMMM
    ##KMMKKKMJPPP
    #KKMMKKKMJPPP
    #KLLLLLKMJJJJ
    #KKKKKKKMKMMM
    #KLLLLLKMJLLL
    ##KKKKKKMJLLL
    .###MMMMMJMMM
    ...#####MJLLL
    .......#MJLLL
    ......##KJMMM
    .....##KKJLLL
    .....#KKMJLLL
    .....#KKMJJJJ
    .....##KMKKKK
    ......#######
    ......#MM#...
    ......####...`, [
    ['arm', 'Arm', ARMS, [18, 5], 'both under'], ['wing', 'Wing', 'enemy-wing', [18, 16], 'both under'], ['engine', 'Engine', 'enemy-engine', [17, 20], 'both under'], ['top', 'Top', 'enemy-extra', [12, 15], '']
  ], { 'arm-r': 'enemy-rack', 'arm-l': 'enemy-rack', 'engine-r': 'enemy-vent', 'engine-l': 'enemy-vent', top: 'enemy-plates' })
];
