// The little robots that come for a ship without fuel (game/rescue.js): tiny ships in the colors of the player's ship, nose up
import { COLORS, drawing, mirrored } from './colors.js';

const ROBOT = mirrored(`
  ....#
  ...#E
  ...#P
  .##MP
  #EML#
  #KLJK
  #.#K#
  ...#.`);
export default [{ id: 'rescue-robot', name: 'Robot', folder: 'Rescue', ...drawing(ROBOT, COLORS) }];
