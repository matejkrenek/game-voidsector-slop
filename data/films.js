// Cutscenes: how long their parts take and how close the camera is. They are changed in the Cutscenes view on a timeline (films/view.js), the game reads the same numbers. How the base is built takes as long as its block says (blocks.js)
const time = (film, k, label, min = 0.1, max = 15) => ({ k, label: label + ' (s)', type: 'range', min, max, step: 0.05, when: r => r.id === film });
const number = (films, k, label, min, max, step) => ({ k, label, type: 'range', min, max, step, when: r => films.includes(r.id) });
export default {
  id: 'films', name: 'Cutscenes', one: 'Cutscene', note: 'The game knows only these, a new one does nothing.',
  fields: [
    time('opening', 'squad', 'The squad', 2), time('opening', 'hole', 'Black hole', 2), time('opening', 'jump', 'Jump', 2), time('opening', 'alone', 'Alone', 1), time('opening', 'doubles', 'The doubles', 2), time('opening', 'home', 'Way home', 2), time('opening', 'title', 'Title', 1.5),
    time('ending', 'charge', 'Shards wake up', 3), time('ending', 'jump', 'Jump', 3), time('ending', 'home', 'Home', 3), time('ending', 'title', 'Title', 1), time('ending', 'roll', 'Credits', 5, 60),
    time('execution', 'gather', 'Lining up', 1), time('execution', 'words', 'Last words', 1), time('execution', 'guns', 'Along the guns'), time('execution', 'aim', 'Aiming'), time('execution', 'fire', 'Shots'), time('execution', 'after', 'Aftermath', 1), time('execution', 'dark', 'Going dark', 0.2),
    time('rescue', 'alone', 'Alone', 0.5), time('rescue', 'robots', 'Robots', 2), time('rescue', 'tow', 'Towing', 1), time('rescue', 'home', 'To the base', 1),
    time('visit', 'dive', 'Down to the planet', 0.6), time('visit', 'air', 'In the clouds', 0.4), time('visit', 'land', 'To the ground', 0.6), time('leave', 'climb', 'Climbing', 0.4), time('leave', 'clouds', 'In the clouds', 0.3), time('leave', 'out', 'Out to space', 0.6),
    time('dock', 'land', 'Landing', 0.2), time('dock', 'turn', 'Turning', 0.4),
    time('undock', 'open', 'Roof opens', 0.1, 5), number(['undock'], 'speed', 'Speed on the way out (px/s)', 20, 300, 5),
    number(['execution', 'talk', 'dock'], 'zoom', 'Camera zoom', 1, 6, 0.1), number(['execution'], 'slow', 'Speed of time at the explosion', 0.05, 1, 0.05)
  ],
  rows: [
    // Cut to its music, bars of 3 s
    { id: 'opening', name: 'Opening', squad: 12, hole: 9, jump: 9, alone: 6, doubles: 6, home: 6, title: 4 },
    // Cut to its music, bars of 2.727 s
    { id: 'ending', name: 'Ending', charge: 120 / 11, jump: 120 / 11, home: 120 / 11, title: 60 / 11, roll: 210 / 11 },
    // Cut to its music, 72 beats a minute: the explosion is where the sixth bar begins, at 16.67 s
    { id: 'execution', name: 'Execution', gather: 10 / 3, words: 9.6 - 10 / 3, guns: 3.5, aim: 2, fire: 50 / 3 - 15.1, after: 21.8 - 50 / 3, dark: 1.5, zoom: 3.8, slow: 0.2 },
    // Cut to its music, bars of 2.5 s. Then the base takes over as in Docking
    { id: 'rescue', name: 'Rescue without fuel', alone: 1.2, robots: 3.8, tow: 2.5, home: 2 },
    // The clouds last longer when the ground is not painted in time
    { id: 'visit', name: 'Visiting a planet', dive: 1.9, air: 1.5, land: 1.9 },
    { id: 'leave', name: 'Leaving a planet', climb: 1.2, clouds: 0.9, out: 1.7 },
    { id: 'talk', name: 'Talk to an ally', zoom: 3 },
    { id: 'dock', name: 'Docking', land: 1.1, turn: 1.6, zoom: 2 },
    { id: 'undock', name: 'Leaving the base', open: 0.7, speed: 95 }
  ]
};
