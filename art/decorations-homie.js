// Decorations of the homie merchant: gold, ice, chrome and bass. The first three hang on chains (make: 'chain' in data/decorations.js). See decorations.js
import { pieces, sketch } from './decorations.js';

const { piece, half } = pieces('homie', 'Homie', { Y: '#ffd23f', y: '#b9791f', W: '#fffbe8', C: '#9ff0ff', c: '#3f9ed0', N: '#0c0c12', K: '#343844', k: '#1f222b', S: '#c9d2e0', s: '#7c879c', M: '#b45cff', m: '#6a2ea8', R: '#ff3b5c', G: '#4dff88', g: '#1f9a4c' });
const cone = d => d < 0.24 ? 'S' : d < 0.34 ? 'N' : d < 0.78 ? 'k' : d < 0.9 ? 'K' : 'Y';   // of a speaker, d = 0 to 1 from its middle

export default [
  half('lock', 'Padlock', `.SS .S. YYY YWY YYN yyy`),
  piece('medal', 'Dollar medallion', `..YYY.. .YyWyY. YyWWWyY YyWyyyY YyWWWyY YyyyWyY YyWWWyY .YyWyY. ..YYY..`),
  piece('gem', 'Diamond', `.CCCCC. CWWCCCc CWCCCcc CCCCCcc .cCWcc. ..cCc.. ...c...`),
  half('cap', 'Snapback', `..yyy .yYYY .yyyy mMMMM MMMYY MMYMM MMMMY mMMMM .mmmm`),
  piece('shades', 'Gold shades', `YYYYYYYYYYY .cWCc.cWCc. .cCcc.cCcc. ..cc...cc..`),
  piece('grill', 'Gold grill', `.YYYYYYY. YWyYWyYWY YYyYYyYYY yyyyyyyyy YWyYCyYWY .YyYYyYY.`),
  half('crown', 'Crown', `R...C Y...Y YY.YY YYYYY YRYCY yYYYY yyyyy`),
  half('boombox', 'Boombox', `..SSSS ..S... KKKKKK KSSKYY SkkSKG SkkSKR KSSKKK kkkkMC`),
  piece('rim', 'Chrome spinner', `..SSS.. .SkWkS. SkkWkkS SWWYWWS SkkWkkS .SkWkS. ..SSS..`),
  piece('dollar', 'Dollar sign', `..W.. .YYYY YYY.. .YYy. ..YYY YYYY. ..y..`),
  // For the base
  sketch(piece, 'stack', 'Speaker stack', 19, 31, (x, y) => {
    if (Math.abs(x) === 9 || Math.abs(y) === 15) return 'y';
    for (const [v, r] of [[-10, 3.4], [-1, 5], [8.5, 6.2]]) { const d = Math.hypot(x, y - v) / r; if (d <= 1) return cone(d); }
    return Math.abs(x) === 7 && Math.abs(y) === 13 ? 'S' : 'K';
  }),
  half('bust', 'Golden homie', `......YYY ....YYYYY ...YWYYYY ...WYYYYY ..YYYYYYY ..NNNNNNN ..NNWNNNY ..YNNNNYY ..yYYYYYY ...yYYYYY ...yYYWWW ....yYYYY .....yYYY ...yyYYYY .yYYSYYYY yYYYYSYYY yYYYYYSSS yYYYYYYCC yyYYYYYCC .yyyyyyyy .KKKKKKKK KKKKKKKKK KKKKKKKYY KKKKKKKKK`),
  sketch(piece, 'disco', 'Disco ball', 21, 25, (x, y) => {
    const v = y - 2, d = Math.hypot(x, v);
    if (d > 9.6) return x === 0 && y < -7 ? 's' : '.';
    const a = Math.round(Math.asin(Math.max(-1, Math.min(1, x / Math.sqrt(Math.max(1, 96 - v * v))))) * 4), b = Math.floor((v + 12) / 3), n = (a * 7 + b * 5 + 70) % 11;
    return (v + 12) % 3 === 0 ? 'K' : n === 0 ? 'M' : n === 3 ? 'C' : n === 6 ? 'R' : n % 3 === 1 ? 'W' : d > 7.6 ? 's' : 'S';
  }),
  piece('neon', 'Neon dollar', `......GG...... ......GG...... ...GGGGGGGG... ..GGWWWWWWGG.. .GGWWGGGGWWGG. .GWWG.GG.GWWG. .GWWG.GG..GG.. .GWWG.GG...... .GGWWGGGGG.... ..GGWWWWWWGG.. ....GGGGGWWGG. ......GG.GWWG. ..GG..GG.GWWG. .GWWG.GG.GWWG. .GGWWGGGGWWGG. ..GGWWWWWWGG.. ...GGGGGGGG... ......GG...... ......GG...... .....KKKK..... ....KKKKKK....`),
  sketch(piece, 'sub', 'Subwoofer', 15, 17, (x, y) => { const d = Math.hypot(x, y + 1) / 6; return Math.abs(x) === 7 || Math.abs(y) === 8 ? 'm' : d <= 1 ? cone(d) : y === 7 ? 'M' : 'K'; }),
  piece('bars', 'Gold bars', `.....YYYYYY..... ....YWWYYYYy.... ....yyyyyyyy.... ..YYYYYY.YYYYY.. .YWWYYYYyWWYYYy. .yyyyyyyyyyyyyy. .YYYYY.YYYY.YYYY YWYYYYyWYYYyWYYy yyyyyyyyyyyyyyyy`),
  // Not drawn on anything, only what the shop shows
  sketch(piece, 'links', 'Giant gold chain', 15, 15, (x, y) => { const d = Math.hypot(x, y); return d > 7.4 || d < 4.4 ? '.' : Math.cos(Math.atan2(y, x) * 9) > 0 ? d > 6.6 || d < 5.2 ? 'y' : 'Y' : d > 6.8 || d < 5 ? '.' : 'W'; }),
  piece('ingot', 'Gold roof', `...YYYYYYYYY. ..YWWWYYYYYy. .YWWYYYYYYyy. YYYYYYYYYyyy. yyyyyyyyyyy.. yyyyyyyyyy...`),
  piece('spray', 'Spray can', `...SS.... ...SS.M.. ..KKKK..C .sSSSSs.. .MMMMMm.. .MCCCMm.. .MMRCMm.. .MRRRMm.. .MMMMMm.. .MYYMMm.. .MMMMMm.. .sSSSSs..`)
];
