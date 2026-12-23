// Ways in which a ship is destroyed. What happens in each is in ships/blast.js, so a new row does nothing by itself
export default {
  id: 'blasts', name: 'Explosions of ships', one: 'Explosion', note: 'The game knows only these, a new one does nothing. One is drawn by chance, never the same twice in a row.',
  fields: [
    { k: 'small', label: 'How often small ships end like this', type: 'range', max: 10, step: 0.5 }, { k: 'large', label: 'How often large ships end like this', type: 'range', max: 10, step: 0.5 },
    { k: 'lead', label: 'Seconds before the main explosion, large ships take longer', type: 'range', max: 4, step: 0.05 }, { k: 'speed', label: 'How fast the pieces fly', type: 'range', min: 0.1, max: 3, step: 0.05 },
    { k: 'kick', label: 'Shake of the camera', type: 'range' }, { k: 'effect', label: 'Main explosion, with its sound', type: 'effect' }, { k: 'begins', label: 'Sound at the beginning', type: 'sound' }
  ],
  rows: [
    { id: 'burst', name: 'Burst', small: 3, large: 1, lead: 0, speed: 1, kick: 0.8, effect: 'blast', begins: '' },
    { id: 'chain', name: 'Chain of explosions', small: 2, large: 4, lead: 0.9, speed: 1, kick: 0.9, effect: 'blast', begins: '' },
    { id: 'core', name: 'Reactor collapses', small: 1.5, large: 3, lead: 0.95, speed: 1.6, kick: 1, effect: 'blast-core', begins: 'core-collapse' },
    { id: 'split', name: 'Breaks in two', small: 2, large: 3, lead: 0, speed: 0.8, kick: 0.6, effect: 'blast', begins: 'hull-snap' },
    { id: 'tumble', name: 'Spins out of control', small: 2.5, large: 0.5, lead: 1.1, speed: 1.1, kick: 0.8, effect: 'blast', begins: '' },
    { id: 'dust', name: 'Falls to dust', small: 1.5, large: 1.5, lead: 0.85, speed: 1, kick: 0.4, effect: 'blast-dust', begins: 'hull-dust' }
  ]
};
