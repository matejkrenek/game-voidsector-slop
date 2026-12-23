// The start of a new game: the player chooses the core ship, a random one is offered first. The core flies with its engines and nothing else, everything else is yet to come.
// The ship already hangs in space where the game begins, the screen Core (ui/screens.js) lies over it. data.core = { list: [{ id, name, hp, cargo, fuel, nitro: 0 to 1 of the best }], at, turn(by) }
import { partsOf, spriteOf } from 'engine';
import { nameOf } from '../data/names.js';
import { startOf } from '../ships/build.js';
import { flightWith, lightness, statsOf } from '../ships/stats.js';

const ZOOM = 3, SPIN = 0.35, IDLING = 0.45, LOW = 11;   // of the camera, turns of the ship in rad/s, how much its engines burn, how far under it the camera looks, so that its name fits below
export const kitOf = hull => Object.fromEntries(Object.entries(startOf(hull)).filter(([, id]) => spriteOf(id)?.part === 'engine'));

export function createStart(stage, pilot) {
  const { data, camera } = stage;
  let hulls = [], on = false;
  function numbers(hull) {
    const stats = statsOf(hull.id, kitOf(hull)), fly = flightWith(hull.id, lightness(stats));
    return { id: hull.id, name: nameOf('ships', hull), hp: stats.health, cargo: stats.cargo, fuel: stats.fuel, nitro: fly.push / Math.max(0.2, fly.drag) };
  }
  function pick(at) {
    data.core.at = (at + hulls.length) % hulls.length;
    const hull = hulls[data.core.at];
    pilot.ship(hull, kitOf(hull));
  }
  data.core = null;
  return {
    get on() { return on; },
    open() {
      hulls = partsOf('hull');
      const list = hulls.map(numbers);
      for (const k of ['hp', 'cargo', 'fuel', 'nitro']) { const most = Math.max(1, ...list.map(c => c[k])); for (const c of list) c[k] /= most; }
      data.core = { list, at: 0, turn: by => { pick(data.core.at + by); pilot.body.lit = 1; } };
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
