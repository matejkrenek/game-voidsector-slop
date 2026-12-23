// What every part of the player's ship adds to it. Numbers of all parts and of the hull (ships.js) are added up in ships/stats.js. A part without a row counts like the first one of its kind.
// How much slower weight makes a ship is in ships/stats.js, how a weapon shoots in weapons.js. Ids are stored in edits, they must not change
const part = (id, name, mass, health, more) => ({ id, name, part: id, mass, health, cargo: 0, fuel: 0, bullets: 0, rockets: 0, ...more });
const gun = (id, name, mass, bullets) => part(id, name, mass, 0, { bullets }), rocket = (id, name, mass, rockets) => part(id, name, mass, 0, { rockets });
export const STATS = [
  { k: 'mass', label: 'Weight (t)', type: 'range', min: 0, max: 200, step: 0.1 }, { k: 'health', label: 'Health', type: 'range', min: 0, max: 2000, step: 5 }, { k: 'cargo', label: 'Cargo space', type: 'range', min: 0, max: 2000, step: 5 },
  { k: 'fuel', label: 'Fuel tank', type: 'range', min: 0, max: 2000, step: 5 }, { k: 'bullets', label: 'Gun ammo loaded at once', type: 'range', min: 0, max: 1000, step: 1 }, { k: 'rockets', label: 'Rockets loaded at once', type: 'range', min: 0, max: 200, step: 1 }
];
export default {
  id: 'parts', name: 'Ship parts', one: 'Part', note: 'Everything fitted on a ship is added to the numbers of its hull, those are in Ships.',
  fields: [{ k: 'part', label: 'Part', type: 'sprite' }, ...STATS],
  rows: [
    gun('cannon', 'Cannon', 1, 30), gun('twin', 'Twin cannon', 1.6, 50), gun('gatling', 'Gatling', 2.5, 120), gun('rail', 'Railgun', 4, 24),
    rocket('missile', 'Missile', 1.2, 3), rocket('pod', 'Rocket pod', 2, 10), rocket('torpedo', 'Torpedo', 3.5, 4),
    part('swept', 'Swept wing', 2, 15), part('delta', 'Delta wing', 3.5, 25), part('forward', 'Forward wing', 3, 20), part('heavy', 'Gun wing', 5, 35),
    part('cone', 'Cone engine', 1.5, 0, { fuel: 20 }), part('double', 'Double engine', 2.5, 0, { fuel: 35 }), part('booster', 'Booster', 5, 0, { fuel: 80 }), part('ion', 'Ion drive', 2, 0, { fuel: 50 }),
    part('turret', 'Turret', 3, 0, { bullets: 40 }), part('shield', 'Shield core', 4, 60), part('radar', 'Radar', 1.5, 0), part('cargo', 'Cargo box', 3, 10, { cargo: 100 })
  ]
};
