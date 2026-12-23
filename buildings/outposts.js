// Outposts of the enemy, the plans the Buildings view starts with. A line is: block, its middle x and y in squares from the middle, turn (quarters clockwise, 0 = guns up), copies.
// Copies: `sides` = also on the other side, `four` = on all four sides. Blocks two or four squares wide have a middle at .5
import { cellsOf, mirrorBlock, spriteOf } from 'engine';
import { RED } from '../art/colors.js';

export const ENEMY = RED.P;
const PLANS = [
  ['listening', 'Listening post', `core 0 0
    corridor 0 -2, dish 0 -4, turret 1 -2 0 sides
    corridor 2 0 0 sides, solar 3.5 0 1 sides
    corridor 0 2, dock 0 4`],
  ['refinery', 'Refinery', `core 0 0
    factory 0 -3, turret 0 -5, turret 3 -3 1 sides
    corridor 2 0 0 sides, tank 3.5 -0.5 0 sides, tank 3.5 1.5 0 sides, tank 3.5 3.5 0 sides, turret 5 2 1 sides
    plaza 0 3, corridor 2 3 0 sides, corridor 0 5, reactor 0 7, store 2.5 7.5 0 sides`],
  ['shipyard', 'Shipyard', `core 0 0
    hangar 0 3.5
    corridor 2 0 0 sides, plaza 4 0 0 sides, dock 4 3 0 sides, habitat 4 -2.5 0 sides
    corridor 6 0 0 sides, plaza 8 0 0 sides, dock 8 3 0 sides, turret 8 -2 0 sides, turret 10 0 1 sides
    corridor 0 -2, factory 0 -4, turret 0 -6`],
  ['fortress', 'Fortress', `fortress 0 0
    cannon 0 -4 0 four, turret 2 -3 0 four, turret 3 -2 1 four, bastion 3.5 -3.5 0 four`],
  ['ring', 'Ring station', `ring 0 0
    corridor 4 0 0 sides, dock 6 0 3 sides
    corridor 0 -4, habitat 0 -5.5, dome 2.5 -5.5 0 sides, turret 4 -5 1 sides, reactor 0 -8, turret 2 -8 1 sides
    corridor 0 4, habitat 0 5.5, store 2.5 5.5 0 sides, turret 4 5 1 sides, hangar 0 8.5`],
  // Gigantic ones
  ['citadel', 'Citadel', `nexus 0 0
    plaza 0 -5 0 four, habitat 2.5 -5 1 four, habitat -2.5 -5 1 four, tank 4.5 -4.5 0 four
    hall 0 -8 0 four, missiles 1.5 -8.5 0 four, missiles -1.5 -8.5 0 four, fortress 0 -12 0 four, cannon 0 -16 0 four, turret 2 -15 0 four, turret -2 -15 0 four
    hall 4 -12 1 four, hall -4 -12 1 four, dome 6.5 -11.5 0 four, dome -6.5 -11.5 0 four, hall 9 -12 1 four, hall -9 -12 1 four
    wall 4 -13 0 four, wall -4 -13 0 four, wall 9 -13 0 four, wall -9 -13 0 four, turret 6 -13 0 four, turret -6 -13 0 four, turret 7 -13 0 four, turret -7 -13 0 four
    reactor 12 -12 0 four, cannon 12 -15 0 four, cannon 15 -12 1 four`],
  ['stronghold', 'Stronghold', `nexus 0 0
    hall 0 -5, ring 0 -10, hall 0 -15, dish 0 -18
    corridor 4 -10 0 sides, habitat 5.5 -10 1 sides, turret 5 -12 0 sides, turret 6 -12 0 sides, corridor 7 -9 0 sides
    plaza 0 5, factory 0 8, hangar 0 11.5, corridor 3 8 0 sides, missiles 4.5 8.5 0 sides, store 4.5 10.5 0 sides
    plaza 5 0 0 sides, habitat 5 -2.5 0 sides, dome 4.5 -4.5 0 sides, habitat 5 2.5 0 sides, dock 5 5 0 sides
    hall 8 0 1 sides, fortress 12 0 0 sides, cannon 16 0 1 sides, turret 10 -3 0 sides, turret 14 -3 0 sides, turret 10 3 2 sides, turret 14 3 2 sides
    hall 12 -4 0 sides, reactor 12 -7 0 sides, solar 12 -9.5 0 sides, corridor 10 -7 0 sides, tank 8.5 -6.5 0 sides, tank 8.5 -8.5 0 sides, corridor 14 -7 0 sides, shield 16 -7 0 sides
    hall 12 4 0 sides, factory 12 7 0 sides, hangar 12 10.5 0 sides, turret 15 7 1 sides`]
];

export const plan = (id, name, text, color) => ({ id, name, color, blocks: blocks(text) });
function blocks(text) {
  return text.trim().split(/\s*[,\n]\s*/).flatMap(line => {
    const [name, cx, cy, turn = 0, how = ''] = line.split(' '), part = 'block-' + name, [w, h] = cellsOf(spriteOf(part), +turn);
    return mirrorBlock({ part, x: +cx - (w - 1) / 2, y: +cy - (h - 1) / 2, turn: +turn }, how);
  });
}
let made;
export const outposts = () => made ??= PLANS.map(([id, name, text]) => plan('outpost-' + id, name, text, ENEMY));   // only after extend(), the blocks have to be known
