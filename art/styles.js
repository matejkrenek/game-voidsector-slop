// The look of ships being tuned on the fighter: a nearly black body, an edge only a little lighter (E lit, F in shade), a faint structure and the main colour just on the cockpit. Three shapes to choose from,
// not used in the game yet. Only the left half and the middle column, one letter = one pixel
const COLORS = { K: '#182b22', J: '#1e352a', L: '#243f32', M: '#2b4a3b', E: '#355a48', F: '#1f372c', P: '#3fdc78' };
const style = (id, name, half) => { const rows = half.trim().split(/\s+/).map(r => r + [...r].slice(0, -1).reverse().join('')); return { id: 'fighter-' + id, name, folder: 'Fighter styles', main: COLORS.P, colors: COLORS, rows, w: rows[0].length, h: rows.length }; };
export default [
  style('arrow', 'Arrow', `
    ......E
    ......E
    .....EE
    .....EJ
    .....EJ
    ....EEJ
    ....EJJ
    ....EMM
    ...EEJJ
    ...EJJP
    ...EJPP
    ...EJMM
    ..EEJMM
    ..EJJMM
    ..EJJJM
    ..EMMMM
    .EEKJLL
    EEKMJLL
    EKKMJMM
    EKKMJLL
    EKLMJLL
    EKLMJMM
    FFEMJLL
    ..FEJJJ
    ...FFFF`),
  style('dart', 'Dart', `
    ...........E
    ...........E
    ..........EJ
    ..........EJ
    .........EEJ
    .........EJP
    ........EEPP
    ........EJMM
    ........EJMM
    .......EEJJM
    .......EKJJJ
    ......EEKMMM
    .....EEMKJLL
    ....EEKMKJLL
    ...EEKKMKJLL
    ..EEKKKMKJMM
    .EEKKKKMKJLL
    EEKKLLLMKJLL
    EMKLKKKMKJLL
    EMEFFFEMKKJJ
    FFF...EKKMMM
    ......EKKEFF
    ......FFFF..`),
  style('claw', 'Claw', `
    ..E..........
    ..E..........
    .EEE.........
    .EME.........
    .EME.........
    .EMEE.......E
    .EMKE......EE
    .EMKE......EJ
    .EMKEE....EEP
    .EMKKE....EPP
    .FEMKEEEEEEMM
    ..EMMKKKKMJMM
    ..FEKMMKKMJJM
    ...FEKKMMMJLL
    ....FEKKKMJLL
    .....FELLMJMM
    ......EKKMJLL
    ......EKKEFJJ
    ......FFFF.FF`)
];
