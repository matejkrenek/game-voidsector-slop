// Ships: how each hull flies. A hull without a row flies like the first one
const ship = (id, name) => ({ id, name, hull: id, push: 280, turn: 3, drag: 1.3, brake: 5 });
export default {
  id: 'ships', name: 'Ships', one: 'Ship',
  fields: [
    { k: 'hull', label: 'Hull', type: 'sprite', folder: 'Hulls' },
    { k: 'push', label: 'Acceleration (px/s²)', type: 'range', max: 1000, step: 10 }, { k: 'turn', label: 'Turning (rad/s)', type: 'range', max: 10, step: 0.1 },
    { k: 'drag', label: 'Drag, slows the ship down', type: 'range', max: 6, step: 0.1 }, { k: 'brake', label: 'Brakes', type: 'range', max: 15, step: 0.1 }
  ],
  rows: [ship('arrow', 'Arrow'), ship('dart', 'Dart'), ship('claw', 'Claw'), ship('medium', 'Medium'), ship('hauler', 'Hauler')]
};
