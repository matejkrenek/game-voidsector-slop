// Who builds in the player's base (game/robots.js): the player alone, who carries materials into outlines, and the robots of the core, an upgrade bought there level by level. Ids are the levels, they are stored in saved games
import { price, prices } from './prices.js';

const hands = r => r.id === 'hands', robots = r => !hands(r);
export default {
  id: 'robots', name: 'Robots of the base', one: 'Level', note: 'The game knows only these, a new one does nothing. A price is paid once in the core of the base.',
  fields: [
    { k: 'near', label: 'How near an outline materials fly over from the ship (px)', type: 'range', min: 10, max: 300, step: 5, when: hands }, { k: 'flow', label: 'Pieces that fly over in a second', type: 'range', min: 1, max: 100, step: 1, when: hands },
    { k: 'blow', label: 'Self-destruct of a ship without fuel counts down (s)', type: 'range', min: 1, max: 10, step: 1, when: hands },
    { k: 'glide', label: 'How near the base a ship without fuel still flies, on its reserve (px)', type: 'range', min: 0, max: 10000, step: 100, when: hands },
    { k: 'count', label: 'Robots at work', type: 'range', min: 1, max: 24, step: 1, when: robots }, { k: 'speed', label: 'Speed of building (×)', type: 'range', min: 0.2, max: 6, step: 0.1, when: robots },
    { k: 'tow', label: 'How far from the base they come for a ship without fuel (px)', type: 'range', min: 500, max: 200000, step: 500, when: robots }, ...prices().map(p => ({ ...p, when: robots }))
  ],
  rows: [
    { id: 'hands', name: 'Without robots', near: 60, flow: 16, blow: 3, glide: 2000 },
    { id: '1', name: 'Robots', count: 8, speed: 1, tow: 6000, ...price({ plate: 40, circuit: 16, cell: 6 }) },
    { id: '2', name: 'Robots II', count: 12, speed: 1.7, tow: 16000, ...price({ frame: 20, circuit: 12, optics: 6 }) },
    { id: '3', name: 'Robots III', count: 18, speed: 3, tow: 60000, ...price({ frame: 24, reactor: 8, processor: 8 }) }
  ]
};
