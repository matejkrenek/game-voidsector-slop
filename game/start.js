// The start of a new game: the player chooses the core ship and its size (ships/sizes.js), a random small one is offered first. The core flies with its engines and nothing else, everything else is yet to come.
// The ship already hangs in space where the game begins, the screen Core (ui/screens.js) lies over it. data.core = { list: [{ id, name, hp, cargo, fuel, nitro, turn, mounts: 0 to 1 of the best in any size }] in the chosen size, at, turn(by), sizes: [names], size: the chosen one, grow(by) }
import { partsOf, spriteOf } from 'engine';
import { nameOf } from '../data/names.js';
import { hullOf, startOf } from '../ships/build.js';
import { inSize, sizeRows } from '../ships/sizes.js';
import { flightWith, lightness, mountsOf, statsOf } from '../ships/stats.js';

const ZOOM = 1.9, SPIN = 0.35, IDLING = 0.45, LOW = 18;   // of the camera, turns of the ship in rad/s, how much its engines burn, how far under it the camera looks, so that its name fits below. The camera is the same for all sizes
const STEEP = 0.5;   // bars of what grows with the size are drawn by a root, otherwise small ships would have next to nothing
export const kitOf = hull => Object.fromEntries(Object.entries(startOf(hull)).filter(([, id]) => spriteOf(id)?.part === 'engine'));

export function createStart(stage, pilot) {
  const { data, camera } = stage;
  let hulls = [], sizes = [], all = [], size = 0, on = false;
  function numbers(hull, id) {
    const stats = statsOf(id, kitOf(hull)), fly = flightWith(id, lightness(stats));
    return { id: hull.id, name: nameOf('ships', hull), hp: stats.health, cargo: stats.cargo, fuel: stats.fuel, nitro: fly.push / Math.max(0.2, fly.drag), turn: fly.turn, mounts: mountsOf(id, kitOf(hull)).length };
  }
  function pick(at) {
    data.core.at = (at + hulls.length) % hulls.length;
    const hull = hullOf(inSize(hulls[data.core.at].id, sizes[size].id));
    pilot.ship(hull, kitOf(hull));
  }
  data.core = null;
  return {
    get on() { return on; },
    open() {
      hulls = partsOf('hull');
      sizes = sizeRows(); size = 0;
      all = sizes.map(s => hulls.map(h => numbers(h, inSize(h.id, s.id))));
      for (const k of ['hp', 'cargo', 'fuel', 'nitro', 'turn', 'mounts']) { const list = all.flat(), most = Math.max(0.01, ...list.map(c => c[k])); for (const c of list) c[k] = (c[k] / most) ** (['hp', 'cargo', 'fuel'].includes(k) ? STEEP : 1); }
      data.core = {
        list: all[0], at: 0, sizes: sizes.map(s => nameOf('sizes', s)), size: 0,
        turn(by) { pick(data.core.at + by); pilot.body.lit = 1; },
        // The ends do not meet: larger is up, smaller is down
        grow(by) { const to = Math.max(0, Math.min(sizes.length - 1, size + by)); if (to === size) return false; size = data.core.size = to; data.core.list = all[to]; pick(data.core.at); pilot.body.lit = 1; return true; }
      };
      pick(Math.floor(Math.random() * hulls.length));
      on = true;
      camera.zoom = ZOOM; camera.zoomTo(ZOOM);
      camera.follow({ x: 0, y: LOW }, { smooth: 0 });
    },
    // The game goes on from here with the chosen ship
    launch() { if (!on) return; on = false; camera.zoomTo(1); pilot.watch(false); },
    leave() { on = false; },
    // After pilot.update
    update(dt) { const { body } = pilot; Object.assign(body, { x: 0, y: 0, vx: 0, vy: 0, bx: 0, by: 0, rot: body.rot + SPIN * dt, thrust: IDLING }); }
  };
}
