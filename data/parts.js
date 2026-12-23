// What every part of the player's ship adds to it. Numbers of all parts and of the hull (ships.js) are added up in ships/stats.js. A part without a row counts like the first one of its kind.
// `thrust` is how hard an engine pulls, 100 = the ship flies by the numbers of its hull, an engine with more has to pull its own weight too.
// How much slower weight makes a ship is in ships/stats.js, higher levels of parts are in upgrades.js, how a weapon shoots in weapons.js. Ids are stored in edits, they must not change
import { price, prices } from './prices.js';

const part = (id, name, mass, health, more) => ({ id, name, part: id, mass, health, back: 50, cargo: 0, fuel: 0, bullets: 0, rockets: 0, boost: 0, ...more });
// Weapons are sold in the armoury, the scanner in the core, other parts in the hangar. A price is for both sides, a part without one is not sold
const gun = (id, name, mass, bullets, price) => part(id, name, mass, 0, { bullets, ...price }), rocket = (id, name, mass, rockets, price) => part(id, name, mass, 0, { rockets, ...price });
export const STATS = [
  { k: 'mass', label: 'Weight (t)', type: 'range', min: 0, max: 200, step: 0.1 }, { k: 'health', label: 'Health', type: 'range', min: 0, max: 2000, step: 5 }, { k: 'cargo', label: 'Cargo space', type: 'range', min: 0, max: 2000, step: 5 },
  { k: 'fuel', label: 'Fuel tank', type: 'range', min: 0, max: 2000, step: 5 }, { k: 'bullets', label: 'Gun ammo loaded at once', type: 'range', min: 0, max: 1000, step: 1 }, { k: 'rockets', label: 'Rockets loaded at once', type: 'range', min: 0, max: 200, step: 1 },
  { k: 'boost', label: 'The dash can last longer by (s)', type: 'range', min: 0, max: 5, step: 0.1 }
];
export default {
  id: 'parts', name: 'Ship parts', one: 'Part', note: 'Everything fitted on a ship is added to the numbers of its hull, those are in Ships.',
  fields: [{ k: 'part', label: 'Part', type: 'sprite' }, ...STATS, { k: 'thrust', label: 'Pull of an engine (%), the average of all engine mounts counts, against the engines the hull starts with', type: 'range', max: 400, step: 5 }, { k: 'back', label: 'Gives back when taken off (% of the price)', type: 'range', min: 0, max: 100, step: 5 }, ...prices()],
  rows: [
    gun('cannon', 'Cannon', 1, 30, price({ plate: 10, lens: 2 })), gun('twin', 'Twin cannon', 1.6, 50, price({ plate: 12, circuit: 3 })), gun('gatling', 'Gatling', 2.5, 120, price({ plate: 14, circuit: 5 })), gun('rail', 'Railgun', 4, 24, price({ frame: 6, optics: 4, processor: 3 })),
    rocket('missile', 'Missile', 1.2, 3, price({ plate: 8, circuit: 3 })), rocket('pod', 'Rocket pod', 2, 10, price({ frame: 4, circuit: 3 })), rocket('torpedo', 'Torpedo', 3.5, 4, price({ frame: 4, optics: 4 })),
    part('swept', 'Swept wing', 2, 15, price({ plate: 16, circuit: 2 })), part('delta', 'Delta wing', 3.5, 25, price({ frame: 5, circuit: 2 })), part('forward', 'Forward wing', 3, 20, price({ frame: 4, circuit: 3 })), part('heavy', 'Gun wing', 5, 35, price({ frame: 8, circuit: 4 })),
    part('cone', 'Cone engine', 1.5, 0, { thrust: 100, fuel: 20, boost: 0.2, ...price({ plate: 4 }) }), part('double', 'Double engine', 2.5, 0, { thrust: 130, fuel: 35, boost: 0.4, ...price({ plate: 12, circuit: 4 }) }), part('booster', 'Booster', 5, 0, { thrust: 165, fuel: 80, boost: 1.2, ...price({ frame: 5, reactor: 2 }) }), part('ion', 'Ion drive', 2, 0, { thrust: 150, fuel: 50, boost: 0.8, ...price({ frame: 4, reactor: 3, processor: 2 }) }),
    part('turret', 'Turret', 3, 0, { bullets: 40, ...price({ frame: 4, optics: 4 }) }), part('shield', 'Shield core', 4, 60, price({ optics: 6, circuit: 3 })), part('radar', 'Radar', 1.5, 0), part('cargo', 'Cargo box', 3, 10, { cargo: 100, ...price({ plate: 20 }) }),
    part('scanner', 'Scanner', 0.5, 0, { cost_iron: 10 })
  ]
};
