// What mines by itself and sends everything to the base (game/sites.js): rings around planets and outposts among asteroids. What they mine depends on where they stand
import { price, prices } from './prices.js';

const ring = r => r.id === 'ring', outpost = r => r.id === 'outpost';
export default {
  id: 'sites', name: 'Mining sites', one: 'Site', note: 'The game knows only these two, a new one does nothing.',
  fields: [
    { k: 'rate', label: 'Mines in a minute (each ring)', type: 'range', min: 1, max: 200, step: 1 }, { k: 'hold', label: 'Keeps at most, while the base is full (each ring)', type: 'range', min: 5, max: 1000, step: 5 },
    { k: 'trip', label: 'Sends robots to the base every (s)', type: 'range', min: 3, max: 120, step: 1 }, { k: 'speed', label: 'Speed of the robots (px/s)', type: 'range', min: 40, max: 600, step: 10 },
    { k: 'most', label: 'Rings around one planet', type: 'range', min: 1, max: 5, step: 1, when: ring }, { k: 'reach', label: 'How far it reaches for ore (px)', type: 'range', min: 80, max: 600, step: 10, when: outpost },
    { k: 'time', label: 'Takes to build (s)', type: 'range', min: 0.5, max: 60, step: 0.5 }, { k: 'back', label: 'Gives back when demolished (% of the price)', type: 'range', min: 0, max: 100, step: 5 }, ...prices()
  ],
  rows: [
    { id: 'ring', name: 'Mining ring', rate: 8, hold: 40, trip: 15, speed: 160, most: 3, time: 6, back: 50, ...price({ frame: 8, circuit: 4, optics: 2 }) },
    { id: 'outpost', name: 'Mining outpost', rate: 10, hold: 60, trip: 18, speed: 160, reach: 260, time: 7, back: 50, ...price({ frame: 10, circuit: 6 }) }
  ]
};
