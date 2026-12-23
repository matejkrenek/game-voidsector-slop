// A shard of the split energy (game/shards.js). One drawing, its light takes the colour of the row in the table Jump drive
import { COLORS, drawing } from './colors.js';

const ROWS = `
    .....##......
    ....#LL#.....
    ...#LLPP#....
    ...#LPPP#.##.
    ..#LLPPJ##LP#
    ..#LPPPJ#LPJ#
    .#LLPPPJ#PPJ#
    .#LPPPJJ#PJ#.
    ##LPPPJ##PJ#.
    #L#PPJJ#PJ#..
    #PJ#PJJ#J#...
    .#J#PJ##.#...
    ..##JJ#......
    ....##.......`.trim().split(/\s+/);
const mix = (color, to, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(color.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const shardSprite = (id, color) => ({ id, name: 'Shard', hidden: true, ...drawing(ROWS, { ...COLORS, E: mix(color, '#ffffff', 0.3), F: mix(color, '#101828', 0.65), L: mix(color, '#ffffff', 0.7), P: color, J: mix(color, '#101828', 0.45) }) });
