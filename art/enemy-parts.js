// Parts of enemies, nose up, shared by small ones and bosses. The last value of a muzzle is its effect, which also says how it shoots (ships/weapons.js)
import { ARMS, enemyPart, enemyWing } from './enemy.js';

export default [
  enemyPart('gun', 'spike', 'Spike gun', 4, [['muzzle', 1, 0, 'fire-cannon']], '.E .E .M #J #L ##'),
  enemyPart('gun', 'stinger', 'Stinger', 7, [['muzzle', 1, 0, 'fire-rail']], '.E .P .E .P .E .E #J #L ##'),
  enemyPart('gun', 'maw', 'Maw', 5, [['muzzle', 2, 1, 'fire-turret']], '#.. #.. ##P #JP #JJ .##'),
  enemyPart('rocket', 'rack', 'Rocket rack', 4, [['muzzle', 1, 0, 'fire-pod'], ['muzzle', 3, 0, 'fire-pod']], '.P. ### #J# #L# #J# ###'),
  enemyPart('engine', 'vent', 'Vent', 1, [['flame', 2, 5]], '.## #JM #KJ #PP .##'),
  enemyPart('engine', 'burner', 'Burner', 1, [['flame', 1, 6], ['flame', 5, 6]], '.### ##JM #KPP #KJJ #M## #M#.'),
  enemyPart('extra', 'eye', 'Eye', 2, [], '.## #KP #PP #KP .##'),
  enemyPart('extra', 'spines', 'Spines', 2, [], '#..# ##.M .##J #.#J ..##'),
  enemyPart('extra', 'plates', 'Armor plates', 3, [], '### #MM #KJ ### #MM #KJ ###'),
  enemyWing('fin', 'Fin', [1, 2], [], `
    ##...
    KM#..
    KMK#.
    KMKM#
    ##P#.
    .##..`),
  enemyWing('blade', 'Blade wing', [1, 3], [['tip', 'Under wing', ARMS, [5, 5], 'under']], `
    #.........
    ##........
    KM##......
    KMKK##....
    KMLLKK##..
    KMKKKKKM#.
    #####KKMP#
    ....###MP#
    ......##M#
    ........##`),
  enemyWing('hook', 'Hook wing', [1, 6], [['tip', 'Under wing', ARMS, [5, 4], 'under']], `
    .......##
    ......##.
    .....#M#.
    ...##KM#.
    .##KKKM#.
    JKLLKKP#.
    KMKKK##..
    KM###....
    ##.......`),
  enemyWing('membrane', 'Membrane wing', [1, 4], [['tip', 'Under wing', ARMS, [6, 4], 'under']], `
    ....#####..
    ..##KKKKM#.
    ##KLLLLKKM#
    KMKKKKKKPM#
    KMLLLLKKKM#
    KMKKKKKM##.
    ##MMMMM##..
    KMKKK##....
    KMLLKM#....
    ##KKKM#....
    .#####.....`)
];
