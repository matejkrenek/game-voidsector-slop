// Sprites of the game: extend({ sprites }). Ships have 32 frames = directions with their own light, see shapes.js
import { TURNS, drawShape } from './shapes.js';
import { PLAYER } from './ships.js';

const ship = (id, name, shapes, o) => {
  const shots = [], at = f => shots[f] ??= drawShape(shapes, f / TURNS * Math.PI * 2, o);
  return { id, name, frames: TURNS, icon: TURNS * 3 / 4, get w() { return at(0).width; }, get h() { return at(0).height; }, draw: (g, w, h, f) => g.drawImage(at(f), 0, 0) };
};
export default [
  ship('ship-viper', 'Viper', PLAYER.viper, { team: '#41ff7a' })
];
