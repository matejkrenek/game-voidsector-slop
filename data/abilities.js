// Abilities of the player's ship. What an ability does is in the code of the game (ships/pilot.js, ships/light.js), so a new row does nothing by itself
const wave = r => r.id !== 'light', light = r => !wave(r);
export default {
  id: 'abilities', name: 'Abilities', one: 'Ability', note: 'The game knows only the Shockwave and Light speed so far, a new ability does nothing yet.',
  fields: [
    { k: 'every', label: 'Delay between uses (s)', type: 'range', min: 0.1, max: 60, step: 0.1 }, { k: 'kick', label: 'Shake of the camera', type: 'range' },
    { k: 'radius', label: 'Reach (px)', type: 'range', min: 10, max: 600, step: 5, when: wave }, { k: 'damage', label: 'Damage', type: 'range', min: 0, max: 500, step: 1, when: wave },
    { k: 'push', label: 'Pushes asteroids away, small ones more', type: 'range', max: 20000, step: 100, when: wave },
    { k: 'charge', label: 'Charging takes (s)', type: 'range', min: 0.2, max: 6, step: 0.1, when: light }, { k: 'time', label: 'Lasts at most (s)', type: 'range', min: 0.5, max: 30, step: 0.5, when: light },
    { k: 'speed', label: 'Speed (px/s)', type: 'range', min: 500, max: 12000, step: 100, when: light }, { k: 'fuel', label: 'Burns fuel × as fast as flying at full power', type: 'range', max: 50, step: 0.5, when: light },
    { k: 'effect', label: 'Effect, with its sound', type: 'effect' }, { k: 'arrive', label: 'Effect at the end', type: 'effect', when: light },
    { k: 'charging', label: 'Sound of charging', type: 'sound', when: light }, { k: 'humming', label: 'Sound of the flight', type: 'sound', when: light }
  ],
  rows: [
    { id: 'shockwave', name: 'Shockwave', every: 1.2, kick: 0.6, radius: 115, damage: 25, push: 4200, effect: 'shockwave' },
    { id: 'light', name: 'Light speed', every: 6, kick: 0.6, charge: 1.4, time: 4, speed: 5200, fuel: 10, effect: 'light-jump', arrive: 'light-arrive', charging: 'light-charge', humming: 'light-loop' }
  ]
};
