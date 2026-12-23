// Blueprints: what the player has to find, scan and study before it can be built or bought (game/blueprints.js). What no blueprint opens is known to everybody (corridors, the engine every ship starts with).
// Large things are in more fragments, each in another place. `zone` is how deep in space they lie (the table Zones), 1 is around the start, game/finds.js places its fragments by it. Ids are stored in saved games, they must not change
import abilities from './abilities.js';
import blocks from './blocks.js';
import moves from './moves.js';
import parts from './parts.js';
import robots from './robots.js';
import sites from './sites.js';
import sizes from './sizes.js';
import upgrades, { LINES } from './upgrades.js';
import zones from './zones.js';

// What a blueprint can open, `thing` is then the id of a row of that table
export const OPENS = { room: ['A room of the base', blocks.rows.filter(r => r.role && r.role !== 'corridor' || r.id === 'home')], part: ['A part of the ship', parts.rows], ability: ['An ability of the ship', [...moves.rows.filter(r => r.id === 'dash'), ...abilities.rows]], size: ['A size of the ship', sizes.rows], site: ['A mining site', sites.rows], robots: ['Robots of the base', robots.rows.filter(r => r.id === '1')], upgrade: ['A higher level of parts or abilities', upgrades.rows] };
// The column with the thing has the name of its kind, so that each has a list of its own
const opens = (id, name, kind, thing, zone, pieces, time, more) => ({ id, name, opens: kind, [kind]: thing, zone, pieces, time, ...more });
// Levels of parts and abilities (upgrades.js), each has a blueprint of its own
const level = (of, n, zone, time) => opens(`${of}-${n}`, `${LINES[of][0]} ${'I'.repeat(n)}`, 'upgrade', `${of}-${n}`, zone, 2, time);
const known = (id, name, kind, thing) => opens(id, name, kind, thing, 1, 1, 10, { start: true });
export default {
  id: 'blueprints', name: 'Blueprints', one: 'Blueprint', note: 'One thing needs one blueprint at most. What no blueprint opens can be built from the start.',
  fields: [
    { k: 'opens', label: 'Opens', type: 'select', options: Object.entries(OPENS).map(([id, [name]]) => [id, name]) }, ...Object.entries(OPENS).map(([k, [label, rows]]) => ({ k, label, type: 'select', options: rows.map(r => [r.id, r.name]), when: r => r.opens === k })),
    { k: 'start', label: 'Known from the start', type: 'check' }, { k: 'pieces', label: 'Fragments, each in another place', type: 'range', min: 1, max: 6, step: 1, when: r => !r.start },
    { k: 'time', label: 'Research takes, at level 1 (s)', type: 'range', min: 5, max: 1800, step: 5, when: r => !r.start }, { k: 'zone', label: 'Lies in the zone', type: 'select', options: zones.rows.map(z => [+z.id, z.name]), when: r => !r.start }
  ],
  rows: [
    known('home', 'Home core', 'room', 'home'), known('store', 'Storage', 'room', 'store'), known('scanner', 'Scanner', 'part', 'scanner'), known('lab', 'Research centre', 'room', 'lab'),
    //                                                      zone pieces time
    opens('cannon', 'Cannon', 'part', 'cannon',                1, 2, 40), opens('armory', 'Armoury', 'room', 'armory',            1, 2, 60), opens('factory', 'Factory', 'room', 'factory',         1, 3, 120),
    opens('dash', 'Dash', 'ability', 'dash',                   2, 2, 60), opens('hangar', 'Hangar', 'room', 'hangar',            2, 3, 90), opens('robots', 'Robots', 'robots', '1',              2, 3, 150),
    opens('shield', 'Shield core', 'part', 'shield',           2, 2, 90), opens('guard', 'Crash guard', 'ability', 'guard',      2, 2, 90), opens('shockwave', 'Shockwave', 'ability', 'shockwave', 2, 2, 120),
    opens('twin', 'Twin cannon', 'part', 'twin',               2, 2, 60), opens('gatling', 'Gatling', 'part', 'gatling',        2, 2, 90), opens('missile', 'Missile', 'part', 'missile',        2, 2, 90),
    opens('swept', 'Swept wing', 'part', 'swept',              2, 1, 60), opens('double', 'Double engine', 'part', 'double',    2, 2, 60), opens('cargo', 'Cargo box', 'part', 'cargo',          2, 1, 60),
    opens('sensor', 'Sensor', 'room', 'sensor',                2, 2, 90), opens('drive', 'Jump drive', 'room', 'reactor',            2, 3, 180), opens('multi', 'Multi-purpose room', 'room', 'multi', 2, 1, 30),
    opens('ring', 'Mining ring', 'site', 'ring',               3, 3, 180), opens('outpost', 'Mining outpost', 'site', 'outpost', 3, 3, 180),
    opens('tower-gatling', 'Gatling turret', 'room', 'tower-gatling', 3, 2, 120), opens('tower-cannon', 'Cannon turret', 'room', 'tower-cannon', 3, 2, 150), opens('tower-missile', 'Missile turret', 'room', 'tower-missile', 3, 3, 180),
    opens('turret', 'Turret of a ship', 'part', 'turret',      3, 2, 120), opens('pod', 'Rocket pod', 'part', 'pod',            3, 2, 120), opens('torpedo', 'Torpedo', 'part', 'torpedo',       3, 3, 180),
    opens('delta', 'Delta wing', 'part', 'delta',              3, 2, 90), opens('forward', 'Forward wing', 'part', 'forward',   3, 2, 90), opens('heavy', 'Gun wing', 'part', 'heavy',           3, 3, 150), opens('booster', 'Booster', 'part', 'booster', 3, 2, 150),
    opens('light', 'Light speed', 'ability', 'light',          4, 3, 300), opens('middle', 'Expedition size', 'size', 'middle', 4, 3, 240), opens('ion', 'Ion drive', 'part', 'ion',              4, 3, 180), opens('rail', 'Railgun', 'part', 'rail', 4, 3, 240), opens('tower-rail', 'Rail turret', 'room', 'tower-rail', 4, 3, 240),
    opens('large', 'Colossus size', 'size', 'large',           5, 3, 360),
    // Higher levels           zone time
    level('beam', 2,             2,  90), level('beam', 3,      5, 300),
    level('gun', 2,              3, 150), level('gun', 3,       5, 300), level('rocket', 2, 3, 150), level('rocket', 3,  5, 300), level('magazine', 2,  3, 120), level('magazine', 3,  4, 240),
    level('engine', 2,           3, 150), level('engine', 3,    5, 300), level('wing', 2,   3, 120), level('wing', 3,    5, 270), level('shield', 2,    3, 150), level('shield', 3,    5, 300),
    level('cargo', 2,            3, 120), level('cargo', 3,     4, 240), level('scanner', 2, 3, 120), level('scanner', 3, 4, 240),
    level('dash', 2,             3, 150), level('dash', 3,      5, 300), level('shockwave', 2, 3, 180), level('shockwave', 3, 5, 330), level('guard', 2,   3, 120), level('guard', 3,     4, 240),
    level('light', 2,            5, 330), level('light', 3,     6, 420)
  ]
};
