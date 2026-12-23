// Higher levels of parts of the ship and of what it can do. Everything has three: the first is the part itself or what the ability begins with, each of the others is a row here. How they are counted is in ships/levels.js
// Parts share a level by what they are for, so all guns have one row for level 2. A level is bought in the hangar once its blueprint is known (`opens: 'upgrade'` in blueprints.js), a part for every mount again, the rest once.
// All numbers say how much the level differs from the first one, they are not added to those of the level before. Ids are stored in saved games, they must not change: of what, a dash, the level
import { price, prices } from './prices.js';

// What has levels: [name, what it is: 'part' of the ship, 'ability' to be found first, 'tool' that every ship has]
export const LINES = {
  gun: ['Guns and turrets', 'part'], rocket: ['Rockets', 'part'], wing: ['Wings', 'part'], engine: ['Engines', 'part'], shield: ['Shield core', 'part'], cargo: ['Cargo box', 'part'], scanner: ['Scanner', 'part'],
  shockwave: ['Shockwave', 'ability'], dash: ['Dash', 'ability'], light: ['Light speed', 'ability'], guard: ['Crash guard', 'ability'], beam: ['Mining beam', 'tool'], magazine: ['Magazines', 'tool']
};
const is = (...ids) => r => ids.includes(r.of), part = r => LINES[r.of]?.[1] === 'part', percent = (k, label, when, max = 300) => ({ k, label: label + ' (%)', type: 'range', max, step: 5, when });
const row = (of, level, more) => ({ id: of + '-' + level, name: LINES[of][0] + ' ' + 'I'.repeat(level), of, level, ...more });
export default {
  id: 'upgrades', name: 'Upgrades', one: 'Upgrade', note: 'How much a level differs from level 1. The game knows only these levels, a new row does nothing.',
  fields: [
    { k: 'of', label: 'Of what', type: 'select', options: Object.entries(LINES).map(([id, [name]]) => [id, name]) }, { k: 'level', label: 'Level', type: 'range', min: 2, max: 3, step: 1 },
    percent('more', 'Adds more: health, cargo, fuel, ammo, seconds of the dash', r => part(r) || r.of === 'magazine'), percent('mass', 'Weighs more', part),
    percent('thrust', 'Engine is stronger', is('engine')), percent('turn', 'Ship turns faster', is('wing')),
    percent('damage', 'Damage, power of the beam', is('gun', 'rocket', 'shockwave', 'beam')), percent('reach', 'Reach, length of the dash and of light speed, how soon the guard sees', is('scanner', 'shockwave', 'dash', 'light', 'guard', 'beam')),
    percent('quick', 'Faster: shooting, reading, reloading, ready again', r => !is('wing', 'engine', 'shield', 'cargo', 'beam', 'dash')(r)), percent('thrift', 'Burns less fuel', is('light'), 90),
    { k: 'count', label: 'Dashes in a row', type: 'range', min: 1, max: 5, step: 1, when: is('dash') },
    { ...percent('dearer', 'Costs also this much of the price of the part', part), max: 500 }, ...prices()
  ],
  rows: [
    row('gun', 2, { damage: 30, quick: 10, more: 25, mass: 10, dearer: 100, ...price({ frame: 4, optics: 3 }) }), row('gun', 3, { damage: 70, quick: 25, more: 60, mass: 20, dearer: 150, ...price({ processor: 3, phase: 2 }) }),
    row('rocket', 2, { damage: 30, quick: 10, more: 35, mass: 10, dearer: 100, ...price({ frame: 4, optics: 3 }) }), row('rocket', 3, { damage: 70, quick: 25, more: 70, mass: 20, dearer: 150, ...price({ armour: 4, processor: 3 }) }),
    row('wing', 2, { more: 40, turn: 12, dearer: 100, ...price({ frame: 4, circuit: 2 }) }), row('wing', 3, { more: 100, turn: 25, dearer: 150, ...price({ armour: 6, processor: 2 }) }),
    row('engine', 2, { thrust: 12, more: 25, mass: 5, dearer: 100, ...price({ frame: 3, reactor: 2 }) }), row('engine', 3, { thrust: 26, more: 60, mass: 10, dearer: 150, ...price({ reactor: 3, phase: 2 }) }),
    row('shield', 2, { more: 60, mass: 10, dearer: 100, ...price({ frame: 3, optics: 4 }) }), row('shield', 3, { more: 150, mass: 20, dearer: 150, ...price({ armour: 5, phase: 3 }) }),
    row('cargo', 2, { more: 50, mass: 15, dearer: 100, ...price({ frame: 5 }) }), row('cargo', 3, { more: 120, mass: 30, dearer: 150, ...price({ frame: 5, processor: 2 }) }),
    row('scanner', 2, { reach: 40, quick: 40, ...price({ frame: 1, optics: 4, circuit: 2 }) }), row('scanner', 3, { reach: 100, quick: 120, ...price({ optics: 4, processor: 3 }) }),
    row('shockwave', 2, { damage: 50, reach: 30, quick: 20, ...price({ frame: 4, optics: 4 }) }), row('shockwave', 3, { damage: 120, reach: 65, quick: 50, ...price({ reactor: 5, armour: 4, phase: 2 }) }),
    row('dash', 2, { count: 2, reach: 15, ...price({ frame: 3, reactor: 2 }) }), row('dash', 3, { count: 3, reach: 30, ...price({ reactor: 4, phase: 4 }) }),
    row('light', 2, { reach: 50, thrift: 25, quick: 25, ...price({ reactor: 6, processor: 5 }) }), row('light', 3, { reach: 125, thrift: 50, quick: 60, ...price({ starcore: 5, phase: 3, armour: 4 }) }),
    row('guard', 2, { reach: 25, quick: 50, ...price({ frame: 3, circuit: 4 }) }), row('guard', 3, { reach: 50, quick: 150, ...price({ processor: 3, reactor: 2 }) }),
    row('beam', 2, { damage: 40, reach: 15, ...price({ plate: 12, circuit: 6 }) }), row('beam', 3, { damage: 100, reach: 35, ...price({ frame: 8, reactor: 5, processor: 5 }) }),
    row('magazine', 2, { more: 30, quick: 25, ...price({ frame: 3, circuit: 3 }) }), row('magazine', 3, { more: 75, quick: 60, ...price({ reactor: 2, processor: 3 }) })
  ]
};
