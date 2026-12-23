// The ship wakes up after Continue in the main menu: it lies dark in space or in the dock, its engines turn a few times and catch, its lights and systems come on one after another and the HUD with them. How long it takes is in the Database, table Crashes, row Power outage. Any control of the ship skips it.
// The UI reads data.boot = null | { lines: [{ name, value, low: it is a warning, t: seconds since it came }] }, drawn by ui/outage.js, and data.powered as in an outage (crash.js)
import { rowOf } from 'engine';
import { heldOf } from '../ships/supplies.js';
import { isRocket } from '../ships/weapons.js';

const EYES = 0.24, CRANKS = [0.13, 0.22, 0.31], CATCH = 0.42, FIRST = 0.47, LAST = 0.8, HUD = 0.88, BACK = 0.7;   // when what happens, in parts of the whole: the picture is light, the engines turn, they catch, the first and the last system, the HUD, the camera goes back
const CLOSE = 2.7, DARK = 0.85, LOW = 0.25, SKIP = 0.4;   // zoom at the start, how dark the ship is, supplies under this part are a warning, seconds before it can be skipped
const KEYS = ['fire', 'up', 'down', 'left', 'right', 'move', 'light', 'wave', 'mine'];
const clamp = v => Math.max(0, Math.min(1, v)), ease = v => v * v * (3 - 2 * v), flicker = (time, chance) => Math.abs(Math.sin(Math.floor(time * 22) * 78.233) * 43758.5453) % 1 < chance;

export function createWaking(stage, pilot, { allies }) {
  const { camera, data, fx, input, sfx } = stage, ship = pilot.body;
  let on = false, t = 0, last = 0, long = 1, lines = [], after = null;
  const play = (id, o) => { if (id) sfx.play(id, { x: ship.x, y: ship.y, ...o }); }, part = k => { const v = clamp(k); return { value: Math.round(v * 100) + ' %', low: v < LOW }; };
  // What the ship really has
  function systems() {
    const guns = ship.marks.filter(m => m.name === 'muzzle'), engines = ship.marks.length - guns.length, rockets = guns.filter(isRocket).length, all = [
      { name: 'REACTOR', value: 'ONLINE' }, { name: 'ENGINES', value: engines ? String(engines) : 'NONE', low: !engines }, { name: 'HULL', ...part(data.hp / data.max_hp) }, { name: 'FUEL', ...part(data.fuel / data.max_fuel) },
      { name: 'WEAPONS', value: guns.length ? [guns.length - rockets && guns.length - rockets + ' GUN', rockets && rockets + ' RKT'].filter(Boolean).join(' ') : 'NONE' }, { name: 'CARGO', value: heldOf(data) + '/' + data.max_cargo }
    ];
    if (allies.crew.length) all.push({ name: 'WINGMEN', value: allies.crew.length + ' LINKED' });
    return all.map((l, i) => ({ ...l, at: FIRST + (LAST - FIRST) * i / (all.length - 1), t: -1 }));
  }
  function lights(yes, dim) { data.powered = yes; ship.dim = dim; }
  function reset() { if (!on) return; on = false; data.boot = null; ship.adrift = false; lights(true, 0); }
  function end() { const then = after; reset(); camera.zoomTo(1); then?.(); }
  data.boot = null;
  return {
    get on() { return on; },
    // Black over the picture
    get fade() { return on && t < EYES * long ? ['#000000', 1 - ease(clamp(t / long / EYES))] : null; },
    // done() = it can fly again
    begin(done) {
      const row = rowOf('impacts', 'power');
      on = true; t = last = 0; long = row.boot; after = done; lines = systems();
      ship.adrift = true; lights(false, DARK);
      data.boot = { lines: [] };
      camera.jump(ship.x, ship.y); camera.zoom = CLOSE; camera.zoomTo(CLOSE);
      sfx.prepare([row.crank, row.up, 'engine-start', 'slider-step', 'alarm-energy', 'radar-ping'].filter(Boolean));
    },
    reset,
    // After the ship and the crashes
    update(dt) {
      if (!on) return;
      last = t / long; t += dt;
      const u = t / long, now = at => last < at && u >= at, row = rowOf('impacts', 'power');
      if (u >= 1 || t > SKIP && (KEYS.some(k => input.hit(k)) || input.way === 'touch' && input.fingers.length)) return end();
      CRANKS.forEach((at, i) => { if (now(at)) { play(row.crank, { rate: 0.75 + 0.12 * i }); camera.shake(0.12); fx.play('cough', ...pilot.tailAt(), { angle: ship.rot, vx: 0, vy: 0 }); } });
      if (now(CATCH)) { play(row.up); play('engine-start'); fx.play('power-up', ship.x, ship.y, { vx: 0, vy: 0 }); camera.shake(0.3); ship.lit = 1; ship.adrift = false; }
      if (now(BACK)) camera.zoomTo(1);
      for (const l of lines) { if (now(l.at)) { l.t = 0; play(l.low ? 'alarm-energy' : 'slider-step', { vol: 0.6 }); } else if (l.t >= 0) l.t += dt; }
      if (now(HUD)) play('radar-ping', { vol: 0.6 });
      const cranks = CRANKS.some(at => u > at && u < at + 0.05);
      if (u > CATCH) ship.thrust = Math.max(ship.thrust, 0.9 * (1 - clamp((u - CATCH) / 0.2)));   // they flare up and calm down
      lights(u > HUD + 0.06 || u > HUD && flicker(stage.time, 0.6), u > CATCH ? DARK * (1 - clamp((u - CATCH) / 0.1)) * (flicker(stage.time, 0.4) ? 1 : 0.4) : cranks && flicker(stage.time, 0.5) ? DARK * 0.55 : DARK);
      data.boot = { lines: lines.filter(l => l.t >= 0) };
    }
  };
}
