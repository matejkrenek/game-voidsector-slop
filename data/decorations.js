// Decorations: merchants sell them (game/trade.js), each merchant those of its kind (merchants.js). They are put on the ship and the base in the dock (game/decor.js) and do nothing but look good
import { prices } from './materials.js';
import { KINDS } from './merchants.js';

// Where one can be. Places of the ship: nose, top, wing (both tips), chain (across the hull), around. Of the base: module (each has its own), gate (both sides), walls, roof
export const PLACES = [['nose', 'Ship: nose'], ['top', 'Ship: top'], ['wing', 'Ship: wing tips'], ['chain', 'Ship: on a chain'], ['around', 'Ship: all around'], ['module', 'Base: on a module'], ['gate', 'Base: beside the gate'], ['walls', 'Base: along the walls'], ['roof', 'Base: on the roofs']];
const MAKES = [['sprite', 'A picture'], ['lights', 'Fairy lights'], ['snow', 'Snow'], ['chain', 'A chain'], ['cover', 'Paint over the roofs']];
// spin = turns per second. A chain is made of colours 1 and 2 and its picture hangs on it, around the walls of the base it has none. Paint is made of colours 1 to 3 in patches and of dots of colour 4. The shop and the dock show the picture of anything that has one
const item = (id, name, place, cost, more, kind = 'xmas') => ({ id, name, kind, place, make: 'sprite', sprite: kind + '-' + id, spin: 0, ...cost, ...more });
const cosmic = (id, name, place, cost, more) => item(id, name, place, cost, more, 'cosmic'), homie = (id, name, place, cost, more) => item(id, name, place, cost, more, 'homie');
const colors = (...list) => Object.fromEntries(list.map((c, i) => ['color' + (i + 1), c])), lights = (...list) => ({ make: 'lights', sprite: '', ...colors(...list) });
const iron = (n, crystal = 0, plasma = 0) => ({ cost_iron: n, cost_crystal: crystal, cost_plasma: plasma });
export default {
  id: 'decorations', name: 'Decorations', one: 'Decoration', note: 'Merchants sell them, each its own kind. They only look good, on the ship or the base.',
  fields: [
    { k: 'kind', label: 'Sold by', type: 'select', options: KINDS.map(k => [k.id, k.name]) },
    { k: 'place', label: 'Belongs to', type: 'select', options: PLACES }, { k: 'make', label: 'Is', type: 'select', options: MAKES },
    { k: 'sprite', label: 'Picture', type: 'sprite', folder: 'Christmas', when: r => r.make !== 'lights' && r.make !== 'snow' }, { k: 'glow', label: 'Shines (px)', type: 'range', max: 60, step: 1, when: r => r.make === 'sprite' }, { k: 'spin', label: 'Turns per second', type: 'range', max: 3, step: 0.1, when: r => r.make === 'sprite' },
    ...[1, 2, 3, 4].map(i => ({ k: 'color' + i, label: 'Colour ' + i, type: 'color', when: r => r.make === 'lights' || r.make === 'cover' || r.make === 'chain' && i < 3 || i === 1 && r.glow > 0 })),
    ...prices()
  ],
  rows: [
    item('hat', 'Santa hat', 'nose', iron(10, 2)), item('antlers', 'Antlers', 'nose', iron(12)), item('nose', 'Red nose', 'nose', iron(4, 4), { glow: 12, color1: '#ff3040' }),
    item('wreath', 'Wreath', 'top', iron(8, 2)), item('star', 'Star', 'top', iron(6, 6), { glow: 12, color1: '#ffd65c' }), item('gifts', 'Presents', 'top', iron(12, 4)),
    item('bauble', 'Baubles', 'wing', iron(8, 2)), item('cane', 'Candy canes', 'wing', iron(8, 2)), item('bell', 'Bells', 'wing', iron(10, 3)),
    item('party', 'Party lights', 'around', iron(10, 8), { make: 'lights', sprite: '', color1: '#ff4050', color2: '#ffd65c', color3: '#3fe07a', color4: '#5ab8ff' }),
    item('warm', 'Warm lights', 'around', iron(10, 6), { make: 'lights', sprite: '', color1: '#ffc46a', color2: '#ffe2a8', color3: '#ffc46a', color4: '#ffe2a8' }),
    item('tree', 'Christmas tree', 'module', iron(30, 10), { glow: 26, color1: '#ffd65c' }), item('snowman', 'Snowman', 'module', iron(20, 8)), item('bigwreath', 'Large wreath', 'module', iron(20, 5)),
    item('bigstar', 'Large star', 'module', iron(20, 12), { glow: 30, color1: '#ffd65c' }), item('pile', 'Pile of presents', 'module', iron(30, 8)),
    item('candle', 'Candles', 'gate', iron(12, 4), { glow: 16, color1: '#ffb35c' }), item('bigcane', 'Large canes', 'gate', iron(14, 4)),
    item('garland', 'Party garland', 'walls', iron(30, 20), { make: 'lights', sprite: '', color1: '#ff4050', color2: '#ffd65c', color3: '#3fe07a', color4: '#5ab8ff' }),
    item('candlelit', 'Warm garland', 'walls', iron(30, 15), { make: 'lights', sprite: '', color1: '#ffc46a', color2: '#ffe2a8', color3: '#ffc46a', color4: '#ffe2a8' }),
    item('snow', 'Snow', 'roof', iron(20, 20), { make: 'snow', sprite: '' }),
    // The ordinary merchant
    cosmic('antennae', 'Alien antennae', 'nose', iron(10, 2), { glow: 10, color1: '#8dff6a' }), cosmic('eye', 'Third eye', 'nose', iron(8, 6), { glow: 10, color1: '#b48cff' }),
    cosmic('planet', 'Ringed planet', 'top', iron(12, 4)), cosmic('hole', 'Pocket black hole', 'top', iron(10, 8, 2), { glow: 16, color1: '#ff8a3c', spin: 0.3 }), cosmic('saucer', 'Toy saucer', 'top', iron(14, 2)),
    cosmic('comet', 'Comets', 'wing', iron(8, 4), { glow: 9, color1: '#6ff2ff' }), cosmic('shard', 'Moon crystals', 'wing', iron(4, 8)),
    cosmic('stardust', 'Stardust', 'around', iron(8, 8), lights('#ffffff', '#9fc8ff', '#ffffff', '#6f8fff')), cosmic('nebula', 'Nebula lights', 'around', iron(10, 8), lights('#b48cff', '#ff6fd8', '#6ff2ff', '#7a5cff')),
    cosmic('gnome', 'Astro gnome', 'module', iron(25, 5)), cosmic('flamingo', 'Space flamingo', 'module', iron(20, 8)), cosmic('lava', 'Lava lamp', 'module', iron(20, 10), { glow: 24, color1: '#ff6fd8' }),
    cosmic('galaxy', 'Galaxy in a jar', 'module', iron(20, 15, 3), { glow: 28, color1: '#b48cff' }), cosmic('tentacle', 'Potted tentacle', 'module', iron(25, 6)),
    cosmic('torch', 'Plasma torches', 'gate', iron(12, 6), { glow: 18, color1: '#6ff2ff' }), cosmic('monolith', 'Monoliths', 'gate', iron(30, 4), { glow: 12, color1: '#6ff2ff' }),
    cosmic('aurora', 'Aurora garland', 'walls', iron(30, 20), lights('#3fffa8', '#6ff2ff', '#7a8cff', '#b48cff')),
    cosmic('runway', 'Runway lights', 'walls', iron(25, 12), lights('#6ff2ff', '#ffffff', '#6ff2ff', '#3f8cff')),
    cosmic('night', 'Starry roofs', 'roof', iron(20, 25), { make: 'cover', ...colors('#5a48c8', '#3a5ad0', '#8a48b8', '#ffffff') }), cosmic('dust', 'Moon dust', 'roof', iron(30, 10), { make: 'cover', ...colors('#b8c0d0', '#98a2b8', '#ccd2de', '#ffffff') }),
    // The homie merchant
    homie('lock', 'Cuban link', 'chain', iron(20, 4), { make: 'chain', ...colors('#ffd23f', '#b9791f') }), homie('medal', 'Dollar chain', 'chain', iron(30, 8), { make: 'chain', ...colors('#ffd23f', '#fff2b0') }), homie('gem', 'Iced out chain', 'chain', iron(20, 20, 4), { make: 'chain', ...colors('#e8f6ff', '#7cc8f0') }),
    homie('cap', 'Snapback', 'nose', iron(10, 2)), homie('shades', 'Gold shades', 'nose', iron(12, 4)), homie('grill', 'Gold grill', 'nose', iron(16, 4)),
    homie('crown', 'Crown', 'top', iron(20, 8)), homie('boombox', 'Boombox', 'top', iron(16, 6)),
    homie('rim', 'Chrome spinners', 'wing', iron(18, 4), { spin: 0.8 }), homie('dollar', 'Dollar signs', 'wing', iron(12, 4)),
    homie('underglow', 'Underglow', 'around', iron(10, 10), lights('#b45cff', '#ff3bd0', '#b45cff', '#5a6cff')), homie('ice', 'Iced out', 'around', iron(10, 20), lights('#ffffff', '#9ff0ff', '#ffffff', '#d8f8ff')),
    homie('stack', 'Speaker stack', 'module', iron(35, 8)), homie('bust', 'Golden homie', 'module', iron(50, 10)), homie('disco', 'Disco ball', 'module', iron(20, 16), { glow: 34, color1: '#d08cff' }),
    homie('neon', 'Neon dollar', 'module', iron(20, 14), { glow: 30, color1: '#4dff88' }), homie('sub', 'Subwoofers', 'gate', iron(20, 6)), homie('bars', 'Gold bars', 'gate', iron(40, 4)),
    homie('links', 'Giant gold chain', 'walls', iron(60, 15), { make: 'chain', ...colors('#ffd23f', '#b9791f') }), homie('strip', 'Purple neon', 'walls', iron(25, 20), lights('#b45cff', '#ff3bd0', '#b45cff', '#5a6cff')),
    homie('ingot', 'Gold roofs', 'roof', iron(80, 20), { make: 'cover', ...colors('#ffc62e', '#e0a020', '#ffd860', '#fffbe8') }), homie('spray', 'Graffiti roofs', 'roof', iron(25, 20), { make: 'cover', ...colors('#b45cff', '#ff3b7c', '#30c8d8', '#ffe14d') })
  ]
};
