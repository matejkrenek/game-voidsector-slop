// Maneuvers of the player's ship and of allies. What each one does is in ships/moves.js, so a new row does nothing by itself
export default {
  id: 'moves', name: 'Maneuvers', one: 'Maneuver', note: 'The game knows only these three so far, a new maneuver does nothing yet.',
  fields: [
    { k: 'every', label: 'Delay between uses (s)', type: 'range', min: 0.1, max: 20, step: 0.1 }, { k: 'time', label: 'How long it takes (s), engines add to the dash', type: 'range', min: 0.1, max: 3, step: 0.05 },
    { k: 'speed', label: 'Speed (px/s)', type: 'range', max: 1500, step: 10 }, { k: 'fuel', label: 'Burns fuel × as fast as flying at full power', type: 'range', max: 50, step: 0.5 }, { k: 'kick', label: 'Shake of the camera', type: 'range' },
    { k: 'effect', label: 'Effect at the start, with its sound', type: 'effect' }, { k: 'trail', label: 'Effect while it lasts', type: 'effect' }
  ],
  rows: [
    { id: 'roll', name: 'Barrel roll', every: 0.8, time: 0.55, speed: 330, fuel: 4, kick: 0, effect: 'move-roll', trail: '' },
    { id: 'dash', name: 'Dash', every: 1, time: 0.4, speed: 560, fuel: 10, kick: 0.3, effect: 'move-dash', trail: 'trail-dash' },
    { id: 'loop', name: 'Half loop', every: 1.2, time: 0.85, speed: 170, fuel: 4, kick: 0, effect: 'move-loop', trail: '' }
  ]
};
