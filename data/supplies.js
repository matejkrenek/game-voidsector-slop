// What a ship flies and shoots on. How much of it fits in is given by the hull and parts (ships.js, parts.js), how fast it goes by ships.js, moves.js and weapons.js. What it does is in ships/supplies.js
const ammo = r => r.id !== 'fuel';
export default {
  id: 'supplies', name: 'Fuel and ammo', one: 'Supply', note: 'The game knows only these three, a new one does nothing.',
  fields: [
    { k: 'warn', label: 'Warns below this part of the tank', type: 'range', min: 0, max: 1, step: 0.01, when: r => !ammo(r) }, { k: 'alarm', label: 'Warning', type: 'sound', when: r => !ammo(r) },
    { k: 'time', label: 'Reloading takes (s)', type: 'range', min: 0, max: 10, step: 0.1, when: ammo }, { k: 'spare', label: 'Full reloads on board', type: 'range', min: 0, max: 50, step: 1, when: ammo },
    { k: 'empty', label: 'Nothing to shoot', type: 'sound', when: ammo }, { k: 'start', label: 'Reloading starts', type: 'sound', when: ammo }, { k: 'done', label: 'Reloaded', type: 'sound', when: ammo }
  ],
  rows: [
    { id: 'fuel', name: 'Fuel', warn: 0.25, alarm: 'alarm-energy' },
    { id: 'bullets', name: 'Gun ammo', time: 1.2, spare: 5, empty: 'weapon-empty', start: 'unload', done: 'weapon-ready' },
    { id: 'rockets', name: 'Rockets', time: 2.4, spare: 5, empty: 'weapon-empty', start: 'unload', done: 'weapon-ready' }
  ]
};
