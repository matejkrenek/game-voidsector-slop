// Light speed, an ability of the player's ship: the drive charges while the ship still flies as usual, then it shoots forward so fast that stars turn into lines, and at the end it stops almost at once. Numbers are in the Database, table Abilities.
// The same key stops it, so do the brakes, an empty tank and the end of its time; while it charges, the key or a blow calls it off. In flight it only bends its course a little and passes everything (pilot.move is 'light').
// Here is what happens and when, music and the HUD follow the phases. How it looks is in light-looks.js, there are several looks and each flight has one
import { effectOf, rowOf } from 'engine';
import { createLook, lookEffects } from './light-looks.js';

const CATCH = 0.22, STOP = 0.35, EXIT = 1.25;   // seconds it takes to get to the full speed and out of it, the speed it comes out with against the top one of the ship
const SOON = 0.4;   // this long before the start others are told, so that they can leave with it
const STEER = 0.22, AHEAD = 62, FAR = 0.8, CLOSE = 1.22;   // how much it obeys the keys, how far in front of the ship the camera looks, its zoom in flight and at the end of charging
const DAZE = [0.75, 0.45], FADES = 2.6;   // how bright the picture flashes at the start and at the end, how fast it fades
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lightRow = () => rowOf('abilities', 'light');
export const lightEffects = lookEffects;
export const lightSounds = () => [lightRow().charging, lightRow().humming].filter(Boolean);

// rowNow() = its row, with the numbers of its level
// tell(what, look): 'soon' it is about to start, 'end' it is over or was called off after 'soon', look = its row of Looks of light speed. watch() = gives the camera back
// zoom() = the usual zoom of the camera
export function createLight(ship, stage, { tell = () => {}, watch, rowNow = lightRow, zoom = () => 1 }) {
  const { camera, fx } = stage, eye = { x: 0, y: 0, px: 0, py: 0 }, look = createLook(ship, stage);
  let phase = null, t = 0, ready = 0, told = false, from = 0, off = { x: 0, y: 0 }, flash = 0;   // phase: null, 'charge', 'fly', 'stop'. from = the speed before the start, off = the camera from the ship
  const flying = () => phase === 'fly' || phase === 'stop';
  const show = (id, o) => { if (id && effectOf(id)) fx.play(id, ship.x, ship.y, { angle: ship.rot, scale: Math.max(1, ship.r / 20), ...o }); };
  function go(to) { phase = to; t = 0; if (to === 'charge') look.next(); }
  function over() { if (told) { told = false; tell('end', look.row); } }
  function start(row) {
    go('fly');
    from = Math.max(0, ship.bx * Math.cos(ship.rot) + ship.by * Math.sin(ship.rot));
    off = { x: camera.x - ship.x, y: camera.y - ship.y };
    flash = DAZE[0];
    show(look.row.effect);
    camera.shake(row.kick); camera.zoomTo(FAR * zoom());
  }
  function end(row) {
    phase = null; ready = stage.time + row.every;
    flash = DAZE[1];
    show(look.row.arrive, { vx: ship.bx * 0.4, vy: ship.by * 0.4 });
    camera.shake(row.kick * 0.8); camera.zoom *= 1.12; camera.zoomTo(zoom()); watch();
    over();
  }
  // How far the phase is: charging 0 to 1, the flight as strong as it is fast
  const strength = () => phase === 'charge' ? clamp(t / rowNow().charge) : phase === 'fly' ? clamp(t / CATCH) : phase ? 1 - clamp(t / STOP) : 0;
  const api = {
    get phase() { return phase; },
    get flying() { return flying(); },
    // So fast that nothing around can be seen
    get blind() { return phase === 'fly'; },
    // Seconds of charging that are left before the start, 0 when nothing charges
    get left() { return phase === 'charge' ? Math.max(0, rowNow().charge - t) : 0; },
    // Light over the whole picture, for g.fade
    get fade() { return flash > 0.01 ? [look.row.light, flash] : null; },
    // For the HUD: the ring closes while it charges and opens again as its time runs out
    get state() { const row = rowNow(); return { on: flying(), wait: phase === 'charge' ? 1 - t / row.charge : phase === 'fly' ? clamp(t / row.time) : phase ? 1 : clamp((ready - stage.time) / row.every) }; },
    // Which look it has: an id, or null = by chance
    get look() { return look.fixed; },
    set look(id) { look.fix(id); },
    // The key
    ask() {
      if (phase === 'charge') api.cancel(); else if (phase === 'fly') { if (t > CATCH) go('stop'); } else if (!phase && stage.time >= ready) go('charge');
    },
    cancel() { if (phase !== 'charge') return; phase = null; camera.zoomTo(zoom()); over(); },
    // A new start, the camera belongs to somebody else
    reset() { phase = null; ready = flash = 0; told = false; look.reset(); },
    // Before the ship moves. top = its usual speed. In flight it sets the speed of the ship and returns how much it turns, else null
    step(dt, { turn, brake, fuel, top }) {
      const row = rowNow(), k = strength();
      flash = Math.max(0, flash - dt * FADES);
      look.step(dt, phase === 'fly' ? 1 : phase === 'charge' ? 0.22 * k ** 2 : 0, phase === 'fly' ? 14 : 9);
      if (!phase) return null;
      t += dt;
      return phase === 'charge' ? charge(dt, row, fuel) : fly(dt, row, turn, brake || !fuel, top);
    },
    // After the ship has moved: the camera goes with it
    after(dt) {
      if (!flying()) return;
      const k = 1 - Math.exp(-dt * 7);
      ship.boost = 1.3;
      eye.px = ship.px + off.x; eye.py = ship.py + off.y;
      off.x += (Math.cos(ship.rot) * AHEAD - off.x) * k; off.y += (Math.sin(ship.rot) * AHEAD - off.y) * k;
      eye.x = ship.x + off.x; eye.y = ship.y + off.y;
      camera.follow(eye, { smooth: 0, now: false });
      if (phase === 'stop' && t >= STOP) end(rowNow());
    },
    // Under the ship. x, y, rot = where it is drawn now
    draw(g, x, y, rot) { look.draw(g, x, y, rot, { phase, t, k: strength(), fresh: phase === 'fly' && t < CATCH * 1.4 }); }
  };
  function charge(dt, row, fuel) {
    if (!fuel) { api.cancel(); return null; }
    const k = strength();
    if (row.charging) fx.hold('light', row.charging, { x: ship.x, y: ship.y, vol: 0.9, anywhere: true });
    camera.zoomTo((1 + (CLOSE - 1) * k) * zoom()); camera.shake(dt * (1.6 + 0.5 * k));
    if (!told && row.charge - t < SOON) { told = true; tell('soon', look.row); }
    if (k >= 1) start(row);
    return null;
  }
  function fly(dt, row, turn, stops, top) {
    if (phase === 'fly' && (t >= row.time || stops && t > CATCH)) go('stop');
    const slow = top * EXIT, k = strength(), v = phase === 'fly' ? from + (row.speed - from) * k ** 3 : slow + (row.speed - slow) * k ** 3;
    ship.bx = Math.cos(ship.rot) * v; ship.by = Math.sin(ship.rot) * v;
    if (row.humming && phase === 'fly') fx.hold('light', row.humming, { x: ship.x, y: ship.y, vol: 0.9, rate: 0.9 + 0.1 * k, anywhere: true });
    camera.shake(dt * 1.25);
    return turn * STEER;
  }
  return api;
}
