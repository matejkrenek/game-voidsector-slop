// What a crash does to the player's ship, by what it hits, the outage after a hard one, and how long it takes to lose the ship (game/player.js). The size of the thing counts too, that is in game/crash.js
const thing = r => r.id !== 'power' && r.id !== 'death', power = r => r.id === 'power', death = r => r.id === 'death';
export default {
  id: 'impacts', name: 'Crashes', one: 'Crash', note: 'The game knows only these, a new one does nothing.',
  fields: [
    { k: 'safe', label: 'Nothing happens up to this speed (px/s)', type: 'range', min: 0, max: 500, step: 5, when: thing },
    { k: 'damage', label: 'Damage for every 100 px/s over that, by something huge', type: 'range', min: 0, max: 200, step: 1, when: thing },
    { k: 'most', label: 'One crash takes at most this part of the hull', type: 'range', min: 0, max: 1, step: 0.01, when: thing },
    { k: 'out', label: 'The power goes out when it takes this part of the hull', type: 'range', min: 0.01, max: 1, step: 0.01, when: thing },
    { k: 'time', label: 'Starting the engines again takes (s)', type: 'range', min: 0.1, max: 10, step: 0.1, when: power },
    { k: 'limit', label: 'Without power the ship is lost after (s)', type: 'range', min: 3, max: 60, step: 0.5, when: power },
    { k: 'boot', label: 'Waking up after Continue in the menu takes (s)', type: 'range', min: 1.5, max: 15, step: 0.1, when: power },
    { k: 'every', label: 'Delay between alarms (s)', type: 'range', min: 0.3, max: 5, step: 0.05, when: power },
    { k: 'alarm', label: 'Alarm', type: 'sound', when: power }, { k: 'crank', label: 'Starting', type: 'sound', when: power },
    { k: 'down', label: 'Power goes out', type: 'sound', when: power }, { k: 'up', label: 'Power is back', type: 'sound', when: power },
    { k: 'dying', label: 'It drifts without power before it explodes (s)', type: 'range', min: 0.5, max: 20, step: 0.5, when: death },
    { k: 'dark', label: 'Darkness before the player wakes up in the base (s)', type: 'range', min: 0.5, max: 60, step: 0.5, when: death },
    { k: 'wake', label: 'Waking up (s)', type: 'range', min: 0.5, max: 20, step: 0.5, when: death }
  ],
  rows: [
    { id: 'rock', name: 'Asteroid', safe: 70, damage: 25, most: 0.7, out: 0.25 },
    { id: 'base', name: 'Base', safe: 90, damage: 22, most: 0.7, out: 0.25 },
    { id: 'ship', name: 'Another ship', safe: 90, damage: 25, most: 0.6, out: 0.25 },
    { id: 'power', name: 'Power outage', time: 1.8, limit: 12, boot: 5.5, every: 0.95, alarm: 'alarm-power', crank: 'engine-crank', down: 'power-down', up: 'power-up' },
    { id: 'death', name: 'Ship lost', dying: 6, dark: 9, wake: 4.5 }
  ]
};
