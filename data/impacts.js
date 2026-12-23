// What a crash does to the player's ship, by what it hits, and the outage after a hard one. The size of the thing counts too, that is in game/crash.js
const thing = r => r.id !== 'power';
export default {
  id: 'impacts', name: 'Crashes', one: 'Crash', note: 'The game knows only these, a new one does nothing.',
  fields: [
    { k: 'safe', label: 'Nothing happens up to this speed (px/s)', type: 'range', min: 0, max: 500, step: 5, when: thing },
    { k: 'damage', label: 'Damage for every 100 px/s over that, by something huge', type: 'range', min: 0, max: 200, step: 1, when: thing },
    { k: 'most', label: 'One crash takes at most this part of the hull', type: 'range', min: 0, max: 1, step: 0.01, when: thing },
    { k: 'out', label: 'The power goes out when it takes this part of the hull', type: 'range', min: 0.01, max: 1, step: 0.01, when: thing },
    { k: 'time', label: 'Starting the engines again takes (s)', type: 'range', min: 0.1, max: 10, step: 0.1, when: r => !thing(r) },
    { k: 'every', label: 'Delay between alarms (s)', type: 'range', min: 0.3, max: 5, step: 0.05, when: r => !thing(r) },
    { k: 'alarm', label: 'Alarm', type: 'sound', when: r => !thing(r) }, { k: 'crank', label: 'Starting', type: 'sound', when: r => !thing(r) },
    { k: 'down', label: 'Power goes out', type: 'sound', when: r => !thing(r) }, { k: 'up', label: 'Power is back', type: 'sound', when: r => !thing(r) }
  ],
  rows: [
    { id: 'rock', name: 'Asteroid', safe: 70, damage: 25, most: 0.7, out: 0.25 },
    { id: 'base', name: 'Base', safe: 90, damage: 22, most: 0.7, out: 0.25 },
    { id: 'ship', name: 'Another ship', safe: 90, damage: 25, most: 0.6, out: 0.25 },
    { id: 'power', name: 'Power outage', time: 1.8, every: 0.95, alarm: 'alarm-power', crank: 'engine-crank', down: 'power-down', up: 'power-up' }
  ]
};
