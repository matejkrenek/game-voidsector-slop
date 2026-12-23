// Abilities of the player's ship. What an ability does is in the code of the game (ships/pilot.js, ships/light.js, ships/guard.js), so a new row does nothing by itself
const light = r => r.id === 'light', guard = r => r.id === 'guard', wave = r => !light(r) && !guard(r);
export default {
  id: 'abilities', name: 'Abilities', one: 'Ability', note: 'The game knows only the Shockwave, Light speed and the Crash guard so far, a new ability does nothing yet. How light speed looks is in Looks of light speed.',
  fields: [
    { k: 'every', label: 'Delay between uses (s)', type: 'range', min: 0.1, max: 60, step: 0.1 }, { k: 'kick', label: 'Shake of the camera', type: 'range' },
    { k: 'radius', label: 'Reach (px)', type: 'range', min: 10, max: 600, step: 5, when: wave }, { k: 'damage', label: 'Damage', type: 'range', min: 0, max: 500, step: 1, when: wave },
    { k: 'push', label: 'Pushes asteroids away, small ones more', type: 'range', max: 20000, step: 100, when: wave },
    { k: 'charge', label: 'Charging takes (s)', type: 'range', min: 0.2, max: 6, step: 0.1, when: light }, { k: 'time', label: 'Lasts at most (s)', type: 'range', min: 0.5, max: 30, step: 0.5, when: light },
    { k: 'speed', label: 'Speed (px/s)', type: 'range', min: 500, max: 12000, step: 100, when: light }, { k: 'fuel', label: 'Burns fuel × as fast as flying at full power', type: 'range', max: 50, step: 0.5, when: light },
    { k: 'react', label: 'Time it gives the pilot before the crash (s)', type: 'range', min: 0.3, max: 4, step: 0.1, when: guard }, { k: 'slow', label: 'Slows down to (px/s)', type: 'range', min: 20, max: 200, step: 5, when: guard }, { k: 'least', label: 'Helps when the crash would take at least this part of the hull', type: 'range', min: 0, max: 1, step: 0.01, when: guard },
    { k: 'effect', label: 'Effect, with its sound', type: 'effect', when: r => wave(r) || guard(r) }, { k: 'jets', label: 'Effect while it slows down', type: 'effect', when: guard },
    { k: 'charging', label: 'Sound of charging', type: 'sound', when: light }, { k: 'humming', label: 'Sound of the flight', type: 'sound', when: light }
  ],
  rows: [
    { id: 'shockwave', name: 'Shockwave', every: 1.2, kick: 0.6, radius: 115, damage: 25, push: 4200, effect: 'shockwave' },
    { id: 'light', name: 'Light speed', every: 6, kick: 0.6, charge: 1.4, time: 4, speed: 5200, fuel: 10, charging: 'light-charge', humming: 'light-loop' },
    { id: 'guard', name: 'Crash guard', every: 6, kick: 0.2, react: 1.1, slow: 65, least: 0.01, effect: 'guard', jets: 'guard-jets' }
  ]
};
