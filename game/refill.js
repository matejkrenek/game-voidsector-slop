// Shots and rockets that are left of a small enemy destroyed over a planet, where nothing else can be loaded: in an arena (arena.js) and at a base (garrison.js)
import { tr } from '../lang/index.js';
const AMMO = { bullets: 9, rockets: 1 };   // in one of them, so that nobody runs out

// times = how many times more
export const createRefill = ({ data, particles }) => (e, times = 1) => {
  const got = Object.entries(AMMO).map(([k, n]) => [k, n * times]).filter(([k]) => data['max_' + k] > 0 && data['spare_' + k] < data['max_spare_' + k]);
  for (const [k, n] of got) data['spare_' + k] = Math.min(data['max_spare_' + k], data['spare_' + k] + n);
  if (got.length) particles.say(tr('+ STŘELIVO'), e.x, e.y - 10, { color: '#ffe27a', font: 'tiny', rise: 16, life: 1.2 });
};
