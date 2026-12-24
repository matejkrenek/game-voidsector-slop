// Maneuvers of the player's ship and of allies. What each one does is in ships/moves.js, so a new row does nothing by itself
// The player's ship can do some of them only with a better part (`part` and `level`, see trained() in ships/levels.js): the barrel roll with better wings, the half loop with better engines. The dash is an ability with a blueprint of its own. Allies and enemies know all of them
export default {
  id: 'moves', name: 'Maneuvers', one: 'Maneuver', note: 'The game knows only these three so far, a new maneuver does nothing yet.',
  fields: [
    { k: 'part', label: 'The player needs a better part', type: 'select', options: [['', 'No'], ['wing', 'Wings'], ['engine', 'Engines']] }, { k: 'level', label: 'Level of that part, one is enough', type: 'range', min: 1, max: 3, step: 1, when: r => !!r.part },
    { k: 'every', label: 'Delay between uses (s)', type: 'range', min: 0.1, max: 20, step: 0.1 }, { k: 'time', label: 'How long it takes (s), engines add to the dash', type: 'range', min: 0.1, max: 3, step: 0.05 },
    { k: 'speed', label: 'Speed (px/s)', type: 'range', max: 1500, step: 10 }, { k: 'fuel', label: 'Burns fuel × as fast as flying at full power', type: 'range', max: 50, step: 0.5 }, { k: 'kick', label: 'Shake of the camera', type: 'range' },
    { k: 'effect', label: 'Effect at the start, with its sound', type: 'effect' }, { k: 'trail', label: 'Effect while it lasts', type: 'effect' }
  ],
  rows: [
    { id: 'roll', name: 'Barrel roll', part: 'wing', level: 2, every: 0.8, time: 0.55, speed: 330, fuel: 4, kick: 0, effect: 'move-roll', trail: '' },
    { id: 'dash', name: 'Dash', part: '', every: 1, time: 0.4, speed: 560, fuel: 10, kick: 0.3, effect: 'move-dash', trail: 'trail-dash' },
    { id: 'loop', name: 'Half loop', part: 'engine', level: 2, every: 1.2, time: 0.85, speed: 170, fuel: 4, kick: 0, effect: 'move-loop', trail: '' }
  ]
};
