// Looks of light speed. How it flies is in the table Abilities, how each look is drawn in ships/light-looks.js, so a new row does nothing by itself
export default {
  id: 'jumps', name: 'Looks of light speed', one: 'Look', note: 'The game knows only these, a new one does nothing. One is drawn by chance, never the same twice in a row.',
  fields: [
    { k: 'chance', label: 'How often it comes', type: 'range', max: 10, step: 0.5 }, { k: 'light', label: 'Light colour', type: 'color' }, { k: 'deep', label: 'Deep colour', type: 'color' },
    { k: 'effect', label: 'Effect of the start, with its sound', type: 'effect' }, { k: 'arrive', label: 'Effect of the arrival, with its sound', type: 'effect' }
  ],
  rows: [
    { id: 'lines', name: 'Star lines', chance: 2, light: '#8ae0ff', deep: '#3c6cff', effect: 'light-jump', arrive: 'light-arrive' },
    { id: 'tunnel', name: 'Wormhole', chance: 2, light: '#c8a0ff', deep: '#6a3cff', effect: 'light-jump-tunnel', arrive: 'light-arrive-tunnel' },
    { id: 'bubble', name: 'Bent space', chance: 2, light: '#8affe8', deep: '#1c9c9c', effect: 'light-jump-bubble', arrive: 'light-arrive-bubble' },
    { id: 'grid', name: 'Grid', chance: 2, light: '#7af0a4', deep: '#1f9c4c', effect: 'light-jump-grid', arrive: 'light-arrive-grid' },
    { id: 'comet', name: 'Comet', chance: 2, light: '#ffb35c', deep: '#e0502a', effect: 'light-jump-comet', arrive: 'light-arrive-comet' }
  ]
};
