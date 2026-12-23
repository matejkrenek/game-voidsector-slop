// Decorations, which merchants sell (data/decorations.js): small ones for the ship, drawn nose up, and larger ones for modules of the base. What is in pairs is drawn for the right side
// Christmas ones are here, those of other merchants in decorations-cosmic.js and decorations-homie.js
import { mirrored } from './colors.js';

// piece = drawn whole, half = its left half with the middle column. Ids begin with those of the set
export const pieces = (set, folder, colors) => {
  const make = (id, name, rows) => ({ id: set + '-' + id, name, folder, colors, w: rows[0].length, h: rows.length, turns: 64, rows });
  return { piece: (id, name, text) => make(id, name, text.trim().split(/\s+/)), half: (id, name, text) => make(id, name, mirrored(text)) };
};
// A piece from a function: at(x, y, distance) from the middle gives a letter
export const sketch = (piece, id, name, w, h, at) => piece(id, name, Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => { const x = i - (w >> 1), y = j - (h >> 1); return at(x, y, Math.hypot(x, y)); }).join('')).join(' '));

const COLORS = { R: '#e0303c', r: '#96202c', W: '#f6f8f4', w: '#bccbd0', G: '#2fa653', g: '#1d6e38', d: '#124826', Y: '#ffd65c', y: '#c8892c', B: '#8a5a34', b: '#573720', N: '#1c2a2a', C: '#6fd4ff', c: '#3a86b8', O: '#ff8a3c', P: '#ff8fae' };
const xmas = pieces('xmas', 'Christmas', COLORS), piece = (id, name, text, whole) => xmas[whole ? 'piece' : 'half'](id, name, text);
export default [
  piece('hat', 'Santa hat', `...WW.... ...WWr... ...RRr... ..RRRRr.. ..RRRRr.. .RRRRRRr. .RRRRRRr. WWWWWWWWW wWWWWWWWw`, true),
  piece('antlers', 'Antlers', `y...... y..y... y..y... yyyy... ..yyy.. ...yyy. ....yBB .....BB`),
  piece('nose', 'Red nose', `.RR RRR RRW .RR`),
  piece('wreath', 'Wreath', `..gGG .GGgR GRG.. Gg... gG... GGg.. .GRGr ..gRR ...R.`),
  piece('star', 'Star', `....Y ....Y ...YY YYYYW .yYYY ..YYY .yYYy .Yy.. .y...`),
  piece('gifts', 'Presents', `..Y.Y.... ...Y..... RRRYRRr.. RRRYRRr.. YYYYYYy.. RRRYCCWCC rrrycCWCc ...WWWWWW ...cCWCc.`, true),
  piece('bauble', 'Bauble', `..y .RR RRR RRW rRR .rR`),
  piece('cane', 'Candy cane', `.RWR. WR.RW R...R ....W ....R ....W ....R ....W`, true),
  piece('bell', 'Bell', `...R ..RY ..YY .YYY .YYW yYYY yyyy ...B`),
  // For the base
  piece('tree', 'Christmas tree', `............Y ...........YY ..........YYW ...........YY ...........GG ..........gGG .........gGGR ........gGGGG .......ggYgGG .........gGGG ........gGGGC .......gGRGGG ......gGGGGGG .....ggdggGYG .......gGGGGG ......gGCGGGG .....gGGGGGRG ....gGGGGYGGG ...gggdggGGGG .....gGGGGGGG ....gGRGGGGCG ...gGGGGGGGGG ..gGGGGCGGRGG .ggdgggdgggdg ...........bB ...........bB ........RRYRR ........RRYRR`),
  piece('snowman', 'Snowman', `.....NNNN .....NNNN .....NNNN .....RRRR ...NNNNNN ....WWWWW ...WWWNWW ...WWWWWO ...wWWNWN ....wWWWW ...RRRRRR B..wWWRRW .BWWWWWWW .WWBWWWWN .WWWWWWWW wWWWWWWWN wWWWWWWWW wWWWWWWWN .wWWWWWWW ..wwWWWWW`),
  piece('bigwreath', 'Large wreath', `......gGGG ....gGGGGG ...GGRGggG ..GGGg.... .GGGg..... .GRg...... gGG....... GGG....... GGg....... GRG....... GGG....... gGGg...... .GGG...... .GRGg..RR. ..GGGgRRRR ...GGGRRRY ....gGrRRR ......rR.R .....RR... .....R....`),
  piece('bigstar', 'Large star', `.........Y .........Y ........YY ........YY .......yYY .......yYW yYYYYYYYWW .yYYYYYWWW ..yYYYYYWW ...yYYYYYW ....YYYYYY ...yYYYYYY ...YYYYYYY ..yYYYYyYY ..YYYy...y .yYy...... .y........`),
  piece('pile', 'Pile of presents', `.......Y.Y....... ........Y........ ....GGGYYGGGg.... ....GGGYYGGGg.... ....YYYYYYYYy.... ....GGGYYGGGg.Y.Y ....gggyygggg..Y. .Y.YRRRRRCCCWWCCc ..Y.RRRRRCCCWWCCc RRRYYRRRrWWWWWWWw RRRYYRRRrCCCWWCCc YYYYYYYYyCCCWWCCc RRRYYRRRrCCCWWCCc RRRYYRRRrCCCWWCCc rrryyrrrrcccwwccc`, true),
  piece('candle', 'Candle', `...Y ..YY ..YW ..OY ...N .wWW .wWW .wWW .RRR .wWW .wWW .wWW .wWW yYYY .yyy`),
  piece('bigcane', 'Large candy cane', `...RRWW... ..RRRWWWR. .WRR..WWRR WWW....RRR WWR.....RW RRR.....WW ........WR .......WRR .......RRR .......RRW .......RWW .......WWW .......WWR .......WRR .......RRR .......RRW .......RWW .......WWW .......WWR .......WRR`, true)
];
