// Three ways to draw the fighter, from the finest to the coarsest, to choose the look of all ships. Not used in the game, goes away once one is chosen.
// Only the left half and the middle column, one letter = one pixel (colours in colors.js)
import { LETTERS, PAINT } from './colors.js';

const style = (id, name, half) => { const rows = half.trim().split(/\s+/).map(r => r + [...r].slice(0, -1).reverse().join('')); return { id, name, folder: 'Fighter styles', main: PAINT, outline: true, colors: LETTERS, rows, w: rows[0].length, h: rows.length }; };
export default [
  style('fighter-a', 'Fighter A', `
    ........t
    ........t
    .......tt
    .......tt
    ......utt
    ......bbb
    ......bab
    ......bag
    .....bagg
    .....bagg
    .....bagg
    .....baag
    ....cbaaa
    ...ccbaaa
    ..cccbaca
    ..uccbaca
    .cutcbaca
    .cutcbaca
    .cutcbaca
    .cuccbaaa
    ..cccbaaa
    ....cbbaa
    .....ccaa
    ......ccc`),
  style('fighter-b', 'Fighter B', `
    ......t
    ......t
    .....tt
    .....tt
    .....aa
    .....ag
    ....aag
    ....aag
    ....aaa
    ..ccaaa
    .cccaac
    .tccaac
    .tccaac
    .tccaaa
    ..ccaaa
    ....aaa
    .....cc`),
  style('fighter-c', 'Fighter C', `
    ....t
    ....t
    ...aa
    ...ag
    ...ag
    ..aaa
    .caaa
    ccaaa
    tcaac
    tcaac
    .caaa
    ...cc`)
];
