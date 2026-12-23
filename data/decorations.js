// Christmas decorations: merchants sell them (game/trade.js), they are put on the ship and the base in the dock (game/decor.js) and do nothing but look good
import { prices } from './materials.js';

// Where one can be. Places of the ship: nose, top, wing (both tips), around. Of the base: module (each has its own), gate (both sides), walls, roof
export const PLACES = [['nose', 'Ship: nose'], ['top', 'Ship: top'], ['wing', 'Ship: wing tips'], ['around', 'Ship: all around'], ['module', 'Base: on a module'], ['gate', 'Base: beside the gate'], ['walls', 'Base: along the walls'], ['roof', 'Base: on the roofs']];
const MAKES = [['sprite', 'A picture'], ['lights', 'Fairy lights'], ['snow', 'Snow']];
const item = (id, name, place, cost, more) => ({ id, name, place, make: 'sprite', sprite: 'xmas-' + id, ...cost, ...more });
const iron = (n, crystal = 0, plasma = 0) => ({ cost_iron: n, cost_crystal: crystal, cost_plasma: plasma });
export default {
  id: 'decorations', name: 'Decorations', one: 'Decoration', note: 'Merchants sell them. They only look good, on the ship or the base.',
  fields: [
    { k: 'place', label: 'Belongs to', type: 'select', options: PLACES }, { k: 'make', label: 'Is', type: 'select', options: MAKES },
    { k: 'sprite', label: 'Picture', type: 'sprite', folder: 'Christmas', when: r => r.make === 'sprite' }, { k: 'glow', label: 'Shines (px)', type: 'range', max: 60, step: 1, when: r => r.make === 'sprite' },
    ...[1, 2, 3, 4].map(i => ({ k: 'color' + i, label: 'Colour ' + i, type: 'color', when: r => r.make === 'lights' || i === 1 && r.glow > 0 })),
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
    item('snow', 'Snow', 'roof', iron(20, 20), { make: 'snow', sprite: '' })
  ]
};
