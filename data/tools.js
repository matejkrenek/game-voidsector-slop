// Tools of the player's ship. What a tool does is in the code of the game (game/field.js, game/scanner.js), so a new row does nothing by itself
const beam = r => r.id === 'beam', scanner = r => r.id === 'scanner';
export default {
  id: 'tools', name: 'Tools', one: 'Tool', note: 'The game knows only the Mining beam and the Scanner so far, a new tool does nothing yet.',
  fields: [
    { k: 'reach', label: 'Reach (px)', type: 'range', min: 20, max: 400, step: 5 }, { k: 'power', label: 'Power, 2 = mines twice as fast', type: 'range', min: 0.1, max: 10, step: 0.1, when: beam },
    { k: 'pull', label: 'Draws ore in from (px)', type: 'range', max: 400, step: 5, when: beam }, { k: 'time', label: 'Reads one fragment for (s)', type: 'range', min: 0.5, max: 20, step: 0.5, when: scanner }, { k: 'sight', label: 'Reads other things from (px)', type: 'range', min: 20, max: 1000, step: 10, when: scanner }, { k: 'glance', label: 'Reads one of them for (s)', type: 'range', min: 0.2, max: 10, step: 0.1, when: scanner }, { k: 'color', label: 'Colour', type: 'color' },
    { k: 'effect', label: 'Effect where it cuts, with its sound', type: 'effect', when: beam }, { k: 'on', label: 'Switched on', type: 'sound' }, { k: 'hum', label: 'Sound while it reads', type: 'sound', when: scanner }, { k: 'off', label: 'Switched off, or interrupted', type: 'sound' }, { k: 'done', label: 'A fragment has been read', type: 'sound', when: scanner }
  ],
  rows: [
    { id: 'beam', name: 'Mining beam', reach: 110, power: 1, pull: 140, color: '#3fdc78', effect: 'mining', on: 'beam-start', off: 'beam-end' },
    { id: 'scanner', name: 'Scanner', reach: 90, time: 3, sight: 200, glance: 1, color: '#5ad1ff', on: 'scan', hum: 'scan-loop', off: 'scan-lost', done: 'scan-done' }
  ]
};
