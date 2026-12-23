// Decorations of the ordinary merchant: what stands in gardens and on shelves everywhere, only from between galaxies. See decorations.js
import { pieces, sketch } from './decorations.js';

const { piece, half } = pieces('cosmic', 'Cosmic', { V: '#b48cff', v: '#4c3688', C: '#6ff2ff', c: '#2f8fb0', G: '#8dff6a', g: '#3c9a4a', M: '#ff6fd8', m: '#a03a90', W: '#f6f8ff', w: '#a9b6d0', N: '#0d0b1c', n: '#241f48', Y: '#ffd65c', y: '#c8892c', K: '#77829c', k: '#454d64', R: '#ff5a5a', P: '#ff9ac2', p: '#d0608f', B: '#4a7be0', O: '#ff8a3c' });
// Two arms of a galaxy: how bright it is at x, y from its middle, 0 to 1
const arms = (x, y, r) => { const d = Math.hypot(x, y); return d > r ? 0 : (0.5 + 0.5 * Math.cos(Math.atan2(y, x) * 2 - d * 1.1)) * (1 - d / r * 0.5) + (d < r * 0.22 ? 1 : 0); };
const spark = (x, y) => (x * 73 + y * 151 + x * y * 31) % 17 === 0;

export default [
  half('antennae', 'Alien antennae', `.GG... GGW... GGG... .g.... .g.... ..g... ..gg.. ...ggg ....gg`),
  piece('eye', 'Third eye', `..www.. .wWWWw. wWVVVWw WWVNVWW wWVVVWw .wWWWw. ..www..`),
  piece('planet', 'Ringed planet', `...VVVVV... ..VWVVVVv.. ..MMMMMMm.. yYYYYYYYYYy ..VVVVVvv.. ..MMMMmmm.. ...vvvvv...`),
  sketch(piece, 'hole', 'Pocket black hole', 11, 11, (x, y, d) => d > 5.2 ? '.' : d < 2.3 ? 'N' : d < 3.3 ? 'W' : d < 4.3 ? Math.atan2(y, x) > 0.4 ? 'O' : 'Y' : (x + y) % 2 ? 'O' : '.'),
  half('saucer', 'Toy saucer', `.....CC ....CCW ....CCC ..KKKKK .KKKKKK KKYKKRK .kkkkkk ...GkGk`),
  half('comet', 'Comets', `.CC CWW CWW .CC .cC ..c ..c`),
  half('shard', 'Moon crystals', `..M .MW .MM MMW mMM .mM`),
  // For the base
  half('gnome', 'Astro gnome', `........R .......RR .......RR ......RRR ......RRR .....RRRR .....RRRR ....RRRRR ...CCCCCC ..CCPPPPP ..CPPPPPP ..CPPNPPP ..CPPPPPp ..CPWWWWW ..CCWWWWW ...CWWWWW ...BWWWWW ..BBBWWWW .BBBBBWWW .BBBBBWWW PPBBBBBWW PPBYYYYYY ...BBBBBB ...BBBBBB ...BBBB.. ...kkkk.. ..kkkkk..`),
  piece('flamingo', 'Space flamingo', `...CCCCC..... ..CPPPPCC.... .CPPNPPPC.... .YYPPPPPC.... NYCCCPPPC.... .....PPPC.... ....PPPC..... ...PPP....... ...PPP....... ...PPPP.PPP.. ...PPPPPPPPP. ....PPPPpPPPP ....PPPppPPpP .....PPPPPpp. ......PPPp... .......y..... .......y.y... .......yyy... .......y..... .......y..... .......y..... .....ggggg... ....ggGGggg..`),
  half('lava', 'Lava lamp', `...KKK ...KKK ..vvvv ..vvMM ..vMMM .vvvMM .vvvvv .vMMvv vvMMMv vvMMMv vvvMvv vvvvvv vvvvMM vvvMMM .vMMMM .MMMMM ..kKKK .kkKKK kkkKKK`),
  sketch(piece, 'galaxy', 'Galaxy in a jar', 21, 25, (x, y) => {
    const v = y + 2, d = Math.hypot(x, v);
    if (d <= 9.6) { const a = arms(x, v * 1.3, 8); return d > 8.6 ? 'c' : x < -3 && v < -4 && d > 6.6 ? 'W' : a > 1 ? 'W' : a > 0.7 ? 'M' : a > 0.45 ? 'V' : spark(x + 20, y + 20) ? 'C' : 'n'; }
    return y > 7 && Math.abs(x) <= y - 3 && y < 12 ? y === 8 ? 'Y' : 'y' : '.';
  }),
  piece('tentacle', 'Potted tentacle', `....GGG..... ...GGgGG.... ..GGg.gGG... ..GG...GG... ..GG........ ..GGg...GGG. ...GGg.GGgGG ...GGGgGG..G ....GGGGg... ....GGGG.... ...gGPGGg... ...GGGPGG... ..gGPGGGGg.. ..GGGGPGGG.. .MMMMMMMMMM. .MWMMMMMMMm. ..MMMMMMMm.. ..mMMMMMMm.. ..mmMMMMmm..`),
  half('torch', 'Plasma torch', `...C ..CC ..CW .CWW .CWW ..CW .KKK .kKk ..Kk ..Kk ..Kk ..Kk ..Kk .KKk .kkk`),
  half('monolith', 'Monolith', `.kkkk kKNNN KNNNN KNNCC KNNCN KNNNN KNNNC KNNCC KNNNN KNNCN KNNNC KNNNN KNNCC KNNNN KNNNN kkkkk`),
  // Not drawn on anything, only what the shop shows
  sketch(piece, 'night', 'Starry roof', 13, 13, (x, y) => Math.abs(x) + Math.abs(y) > 10 ? '.' : spark(x + 9, y + 9) ? 'W' : (x + y * 2 + 40) % 9 < 3 ? 'v' : 'n'),
  sketch(piece, 'dust', 'Moon dust', 13, 9, (x, y) => y < Math.abs(x) * 0.8 - 3 ? '.' : spark(x + 8, y + 9) ? 'W' : y < Math.abs(x) * 0.8 - 1.6 ? 'w' : (x + y + 20) % 5 ? 'K' : 'k')
];
