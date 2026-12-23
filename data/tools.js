// Tools of the player's ship. What a tool does is in the code of the game (game/field.js), so a new row does nothing by itself
export default {
  id: 'tools', name: 'Tools', one: 'Tool', note: 'The game knows only the Mining beam so far, a new tool does nothing yet.',
  fields: [
    { k: 'reach', label: 'Reach (px)', type: 'range', min: 20, max: 400, step: 5 }, { k: 'power', label: 'Power, 2 = mines twice as fast', type: 'range', min: 0.1, max: 10, step: 0.1 },
    { k: 'pull', label: 'Draws ore in from (px)', type: 'range', max: 400, step: 5 }, { k: 'color', label: 'Colour', type: 'color' },
    { k: 'effect', label: 'Effect where it cuts, with its sound', type: 'effect' }, { k: 'on', label: 'Switched on', type: 'sound' }, { k: 'off', label: 'Switched off', type: 'sound' }
  ],
  rows: [{ id: 'beam', name: 'Mining beam', reach: 110, power: 1, pull: 140, color: '#3fdc78', effect: 'mining', on: 'beam-start', off: 'beam-end' }]
};
