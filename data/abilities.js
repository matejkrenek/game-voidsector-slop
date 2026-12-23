// Abilities of the player's ship. What an ability does is in the code of the game (ships/pilot.js), so a new row does nothing by itself
export default {
  id: 'abilities', name: 'Abilities', one: 'Ability', note: 'The game knows only the Shockwave so far, a new ability does nothing yet.',
  fields: [
    { k: 'every', label: 'Delay between uses (s)', type: 'range', min: 0.1, max: 60, step: 0.1 }, { k: 'kick', label: 'Shake of the camera', type: 'range' },
    { k: 'radius', label: 'Reach (px)', type: 'range', min: 10, max: 600, step: 5 }, { k: 'damage', label: 'Damage', type: 'range', min: 0, max: 500, step: 1 },
    { k: 'effect', label: 'Effect, with its sound', type: 'effect' }
  ],
  rows: [{ id: 'shockwave', name: 'Shockwave', every: 1.2, kick: 0.6, radius: 115, damage: 25, effect: 'shockwave' }]
};
