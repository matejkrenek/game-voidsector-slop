// Ships: how each hull flies and what it has by itself, parts add to it (parts.js). A hull without a row flies like the first one
import { STATS } from './parts.js';

const ship = (id, name, rated, mass, health, cargo, fuel, bullets, burn = 1) => ({ id, name, hull: id, push: 280, turn: 3, drag: 1.3, brake: 5, rated, burn, mass, health, cargo, fuel, bullets, rockets: 0, boost: 0 });
export default {
  id: 'ships', name: 'Ships', one: 'Ship',
  fields: [
    { k: 'hull', label: 'Hull', type: 'sprite', folder: 'Hulls' },
    { k: 'push', label: 'Acceleration (px/s²)', type: 'range', max: 1000, step: 10 }, { k: 'turn', label: 'Turning (rad/s)', type: 'range', max: 10, step: 0.1 },
    { k: 'drag', label: 'Drag, slows the ship down', type: 'range', max: 6, step: 0.1 }, { k: 'brake', label: 'Brakes', type: 'range', max: 15, step: 0.1 },
    { k: 'rated', label: 'Flies like this at a weight of (t), heavier is slower', type: 'range', min: 1, max: 300, step: 1 }, { k: 'burn', label: 'Fuel burned at full power (per s)', type: 'range', min: 0, max: 20, step: 0.1 },
    ...STATS
  ],
  rows: [
    //                  rated mass health cargo fuel bullets burn
    ship('arrow', 'Arrow',   26, 10, 100,  60, 300, 20),
    ship('dart', 'Dart',     26, 14, 120,  80, 340, 20),
    ship('claw', 'Claw',     26, 15, 140,  80, 340, 30),
    ship('medium', 'Medium', 48, 26, 240, 160, 520, 40, 1.4),
    ship('hauler', 'Hauler', 90, 60, 420, 500, 800, 40, 2)
  ]
};
