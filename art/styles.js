// The look of ships being tuned on the fighter: a black body, an edge in the main colour and its structure in darker shades of it. Three shapes to choose from,
// not used in the game yet. Only the left half and the middle column, one letter = one pixel
const COLORS = { K: '#0a110e', J: '#0f1a15', L: '#15291f', M: '#193b29', P: '#3fdc78', G: '#2c7f50' };
const style = (id, name, half) => { const rows = half.trim().split(/\s+/).map(r => r + [...r].slice(0, -1).reverse().join('')); return { id: 'fighter-' + id, name, folder: 'Fighter styles', main: COLORS.P, colors: COLORS, rows, w: rows[0].length, h: rows.length }; };
export default [
  style('arrow', 'Arrow', `
    ......P
    ......P
    .....PP
    .....PJ
    .....PJ
    ....PPJ
    ....PJJ
    ....PMM
    ...PPJJ
    ...PJJG
    ...PJGG
    ...PJMM
    ..PPJMM
    ..PJJMM
    ..PJJJM
    ..PMMMM
    .PPKJLL
    PPKMJLL
    PKKMJMM
    PKKMJLL
    PKLMJLL
    PKLMJMM
    PPPMJLL
    ..PPJJJ
    ...PPPP`),
  style('dart', 'Dart', `
    ...........P
    ...........P
    ..........PJ
    ..........PJ
    .........PPJ
    .........PJG
    ........PPGG
    ........PJMM
    ........PJMM
    .......PPJJM
    .......PKJJJ
    ......PPKMMM
    .....PPMKJLL
    ....PPKMKJLL
    ...PPKKMKJLL
    ..PPKKKMKJMM
    .PPKKKKMKJLL
    PPKKLLLMKJLL
    PMKLKKKMKJLL
    PMPPPPPMKKJJ
    PPP...PKKMMM
    ......PKKPPP
    ......PPPP..`),
  style('claw', 'Claw', `
    ..P..........
    ..P..........
    .PPP.........
    .PMP.........
    .PMP.........
    .PMPP.......P
    .PMKP......PP
    .PMKP......PJ
    .PMKPP....PPG
    .PMKKP....PGG
    .PPMKPPPPPPMM
    ..PMMKKKKMJMM
    ..PPKMMKKMJJM
    ...PPKKMMMJLL
    ....PPKKKMJLL
    .....PPLLMJMM
    ......PKKMJLL
    ......PKKPPJJ
    ......PPPP.PP`)
];
