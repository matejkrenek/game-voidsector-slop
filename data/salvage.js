// What wrecks are taken apart into (game/salvage.js): a row for every kind of section (space/sections.js), z1 to z6 = what one gives by the zone the wreck lies in. Ids are used by the code, they must not change.
// Goods of a wreck are worth about one full hold of ore near home and up to three far away, but they take only a few places in the hold
import zones from './zones.js';

const row = (id, name, color, time, ...gives) => ({ id, name, color, time, ...Object.fromEntries(gives.map((g, i) => ['z' + (i + 1), g])) }), core = r => r.id === 'core', HOT = '#ff9a3c';
export default {
  id: 'salvage', name: 'Salvage', one: 'Section', note: 'What the mining beam cuts out of wrecks. The game knows only these sections, a new row does nothing.',
  fields: [
    { k: 'beam', label: 'Needs a mining beam of level', type: 'range', min: 1, max: 3, step: 1 }, { k: 'time', label: 'The least time to cut one off (s), larger ones take longer', type: 'range', min: 0.2, max: 10, step: 0.1 }, { k: 'color', label: 'Colour of the cut', type: 'color' },
    ...zones.rows.map(z => ({ k: 'z' + z.id, label: 'Gives in zone ' + z.name, type: 'mix', table: 'goods', max: 10 })),
    { k: 'fuse', label: 'Explodes after (s)', type: 'range', min: 1, max: 30, step: 0.5, when: core }, { k: 'reach', label: 'Explosion reaches (px)', type: 'range', min: 20, max: 400, step: 5, when: core }, { k: 'damage', label: 'Damage in its middle', type: 'range', max: 500, step: 5, when: core }
  ],
  rows: [
    row('wing', 'Wing', HOT, 0.9,   { plate: 1 }, { plate: 2 },   { alloy: 2 },   { alloy: 2 },   { frame: 1 },                { armour: 1 }),
    row('gun', 'Weapon', HOT, 0.9,  { lens: 1 },  { circuit: 1 }, { circuit: 1 }, { optics: 1 },  { optics: 1 },               { optics: 1 }),
    row('engine', 'Engine', HOT, 0.9, { plate: 1 }, { cell: 2 },  { cell: 2 },    { rod: 2 },     { rod: 3 },                  { rod: 3 }),
    row('gear', 'Equipment', HOT, 0.9, { lens: 1 }, { circuit: 1 }, { circuit: 1 }, { optics: 1 }, { optics: 1 },              { processor: 1 }),
    row('hull', 'Half of the hull', HOT, 0.9, { plate: 2 }, { plate: 3 }, { frame: 1 }, { frame: 1 }, { frame: 1 },            { armour: 1 }),
    row('core', 'Reactor', '#9dff3c', 0.9, { cell: 2 }, { frame: 1 }, { rod: 4 }, { reactor: 1 }, { reactor: 1, processor: 1 }, { phase: 1 })
  ].map(r => ({ beam: 2, ...r, ...r.id === 'core' ? { fuse: 6, reach: 95, damage: 45 } : {} }))
};
