// The ship wakes up after Continue in the main menu: it lies dark in space or in the dock, its engines turn a few times and catch, its lights and systems come on one after another and the HUD with them. How long it takes is in the Database, table Crashes, row Power outage. Any control of the ship skips it.
// When the menu has shown the game, there is no dark at the beginning: the camera flies to the sleeping ship first (own-scene.js), which is seen all the time.
// The UI reads data.boot = null | { at, r: the ship, lines: [{ id: of a sign, side: 1 on the right, dy, from: a place on the ship, name or value and part: 0 to 1, low: it is a warning, t: seconds since it came }] }, places in parts of the picture, drawn by ui/outage.js, and data.powered as in an outage (crash.js)
import { rowOf } from 'engine';
import { nameOf } from '../data/names.js';
import { heldOf } from '../ships/supplies.js';
import { placeOn } from '../ships/craft.js';
import { isRocket, weaponAt } from '../ships/weapons.js';
import { tr } from '../lang/index.js';

const EYES = 0.24, CRANKS = [0.13, 0.22, 0.31], CATCH = 0.42, FIRST = 0.45, LAST = 0.68, HUD = 0.9, BACK = 0.88;   // when what happens, in parts of the whole: the picture is light, the engines turn, they catch, the first and the last system, the HUD, the camera goes back
const CLOSE = 2.7, DARK = 0.85, LOW = 0.25, SKIP = 0.4, ROW = 18, FASTEST = 400;   // zoom at the start, how dark the ship is, supplies under this part are a warning, seconds before it can be skipped, how far signs are from each other, the speed that fills the gauge
export const SLEEP = 0.6;   // how dark the ship is when it is seen sleeping
const SEEN = 0.08;   // where it begins then
const KEYS = ['fire', 'up', 'down', 'left', 'right', 'move', 'light', 'wave', 'mine'];
const clamp = v => Math.max(0, Math.min(1, v)), ease = v => v * v * (3 - 2 * v), flicker = (time, chance) => Math.abs(Math.sin(Math.floor(time * 22) * 78.233) * 43758.5453) % 1 < chance;

export function createWaking(stage, pilot, { allies }) {
  const { camera, data, fx, input, sfx } = stage, ship = pilot.body;
  let on = false, t = 0, last = 0, long = 1, lines = [], after = null, way = null, seen = 0, dark = DARK;   // way: the flight of the camera to the ship, null = it is there, seen: seconds since the beginning
  const play = (id, o) => { if (id) sfx.play(id, { x: ship.x, y: ship.y, ...o }); }, gauge = (id, now, most) => { const part = clamp(now / Math.max(1, most)); return { id, side: 1, value: Math.ceil(now), part, low: part < LOW }; };
  // What the ship really has. mark = the part it leads from, none = the middle of the ship
  function systems() {
    const guns = ship.marks.filter(m => m.name === 'muzzle'), engine = ship.marks.find(m => m.name !== 'muzzle'), weapons = new Map(guns.map(m => [weaponAt(m).id, { id: isRocket(m) ? 'rockets' : 'bullets', side: -1, name: nameOf('weapons', weaponAt(m)), mark: m }]));
    const all = [
      { ...gauge('nitro', pilot.top, FASTEST), low: !engine, mark: engine }, gauge('hp', data.hp, data.max_hp), gauge('fuel', data.fuel, data.max_fuel), { ...gauge('cargo', heldOf(data), data.max_cargo), low: false },
      ...[...weapons.values()].slice(0, 5)
    ];
    if (allies.crew.length) all.push({ id: 'wing', side: -1, name: allies.crew.length + (allies.crew.length > 4 ? tr(' spojenců') : allies.crew.length > 1 ? tr(' spojenci') : tr(' spojenec')) });
    for (const side of [-1, 1]) all.filter(l => l.side === side).forEach((l, i, { length }) => { l.dy = (i - (length - 1) / 2) * ROW; });
    return all.map((l, i) => ({ ...l, at: FIRST + (LAST - FIRST) * i / (all.length - 1), t: -1 }));
  }
  const spot = ([x, y]) => { const p = camera.toScreen(x, y); return [p.x / camera.w, p.y / camera.h]; };
  function lights(yes, dim) { data.powered = yes; ship.dim = dim; }
  function reset() { if (!on) return; on = false; way?.cut(); way = null; data.boot = null; ship.adrift = false; lights(true, 0); }
  function end() { const then = after; reset(); camera.zoomTo(1); then?.(); }
  data.boot = null;
  return {
    get on() { return on; },
    // Black over the picture
    get fade() { return on && dark === DARK && t < EYES * long ? ['#000000', 1 - ease(clamp(t / long / EYES))] : null; },
    // done() = it can fly again. fly(zoom) = begins the flight of the camera to the ship, see wake() in own-scene.js, without it the picture opens from black
    begin(done, fly) {
      const row = rowOf('impacts', 'power');
      on = true; t = last = 0; long = row.boot; after = done; lines = systems();
      seen = 0; dark = fly ? SLEEP : DARK;
      ship.adrift = true; lights(false, dark);
      data.boot = null;
      const near = Math.min(CLOSE, camera.h * 0.27 / ship.r);   // a large ship has to fit in
      if (fly) { way = fly(near); t = last = SEEN * long; } else { camera.jump(ship.x, ship.y); camera.zoom = near; camera.zoomTo(near); }
      sfx.prepare([row.crank, row.up, 'engine-start', 'slider-step', 'alarm-energy', 'radar-ping'].filter(Boolean));
    },
    reset,
    // After the ship and the crashes
    update(dt) {
      if (!on) return;
      seen += dt;
      const skip = seen > SKIP && (KEYS.some(k => input.hit(k)) || input.way === 'touch' && input.fingers.length);
      if (way) {
        if (skip) { end(); return pilot.watch(false); }
        if (way.step(dt)) { way = null; pilot.watch(false); }
        return lights(false, dark);
      }
      last = t / long; t += dt;
      const u = t / long, now = at => last < at && u >= at, row = rowOf('impacts', 'power');
      if (u >= 1 || skip) return end();
      CRANKS.forEach((at, i) => { if (now(at)) { play(row.crank, { rate: 0.75 + 0.12 * i }); camera.shake(0.12); fx.play('cough', ...pilot.tailAt(), { angle: ship.rot, vx: 0, vy: 0 }); } });
      if (now(CATCH)) { play(row.up); play('engine-start'); fx.play('power-up', ship.x, ship.y, { vx: 0, vy: 0 }); camera.shake(0.3); ship.lit = 1; ship.adrift = false; }
      if (now(BACK)) camera.zoomTo(1);
      for (const l of lines) { if (now(l.at)) { l.t = 0; play(l.low ? 'alarm-energy' : 'slider-step', { vol: 0.6 }); } else if (l.t >= 0) l.t += dt; }
      if (now(HUD)) play('radar-ping', { vol: 0.6 });
      const cranks = CRANKS.some(at => u > at && u < at + 0.05);
      if (u > CATCH) ship.thrust = Math.max(ship.thrust, 0.9 * (1 - clamp((u - CATCH) / 0.2)));   // they flare up and calm down
      lights(u > HUD + 0.06 || u > HUD && flicker(stage.time, 0.6), u > CATCH ? dark * (1 - clamp((u - CATCH) / 0.1)) * (flicker(stage.time, 0.4) ? 1 : 0.4) : cranks && flicker(stage.time, 0.5) ? dark * 0.55 : dark);
    },
    // Before every picture, the lines stay on the ship
    draw() { if (on) data.boot = { at: spot([ship.x, ship.y]), r: ship.r * camera.zoom / camera.h, lines: lines.filter(l => l.t >= 0).map(l => ({ ...l, from: spot(l.mark ? placeOn(ship, l.mark) : [ship.x, ship.y]) })) }; }
  };
}
