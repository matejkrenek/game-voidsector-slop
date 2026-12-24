// What is behind the menu once there is a saved game: the player's own world as they left it, with the camera swaying over the base, or over the ship when there is no base. The ship sleeps there without lights. Time stands still: robots work, turrets look around and allies wait, but nothing is mined, built or burned, and nothing is saved.
// Continue needs no cut: the camera flies from there to the ship, which wakes up (waking.js), and the way back to the menu is the same flight. Over a long way it goes at light speed.
// view.js loads the world and draws it, here is only what moves and the camera
import { onTable, openArt } from 'engine';
import { createLook } from '../ships/light-looks.js';
import { SLEEP } from './waking.js';

const SIDE = 0.21, UP = 0.24, WIDE = 0.46, TALL = 0.72, ZOOM = [0.55, 1.5], LONE = 2.2;   // how far to the side of the menu the base is (part of the width), over it on a tall screen, how much of the picture it takes, the least and the largest zoom, the zoom at a ship without a base
const SWAY = [45, 22], PACE = [0.17, 0.11];   // how far the camera sways (px of the view), how fast (rad/s)
const FAR = 2200, RUN = 1500, LONG = [1.9, 1.2, 3.2];   // from where it goes at light speed, how much of such a way is really seen at both ends (px); seconds of a flight: the least, how much more up to FAR, at light speed
const FLASH = 0.07, OPENS = 0.9, DARK = 0.62, LIGHT = [0.8, 0.6];   // the part of the way hidden by a flash, seconds from black when it cannot fly there, how dark settings are, how bright the background is behind the menu and in the game
const TEXTS = ['settings', 'controls', 'credits', 'changelog'];
const clamp = v => Math.max(0, Math.min(1, v)), ease = v => v * v * v * (v * (v * 6 - 15) + 10), mix = (a, b, k) => a + (b - a) * k;

export function createOwnScene(stage, { pilot, base, field, finds, salvage, allies, sites, turrets }) {
  const { camera, data } = stage, ship = pilot.body, eye = { x: 0, y: 0, px: 0, py: 0 }, look = createLook({ sprite: ship.sprite, r: 0, size: 1 }, stage);
  let on = false, trip = null, black = 0, dark = 0, light = LIGHT[0], stale = false;   // trip: { from, to(), t, long, far, home: to the ship, done }, stale: sprites or tables have changed since the world was loaded
  look.fix('lines');
  onTable(() => { stale = true; });
  openArt(() => { stale = true; });
  const middle = () => base.built ? base.frame : ship;
  // The camera of the menu now
  function menu() {
    const { w, h } = camera, wide = w > h, at = middle(), zoom = base.built ? Math.max(ZOOM[0], Math.min(ZOOM[1], w * (wide ? WIDE : 0.9) / at.w, h * (wide ? TALL : 0.4) / at.h)) : LONE;
    return { x: at.x + (Math.sin(stage.time * PACE[0]) * SWAY[0] - (wide ? w * SIDE : 0)) / zoom, y: at.y + (Math.sin(stage.time * PACE[1]) * SWAY[1] + (wide ? 0 : h * UP)) / zoom, zoom };
  }
  function put({ x, y, zoom }, jump) {
    Object.assign(eye, { px: jump ? x : eye.x, py: jump ? y : eye.y, x, y });
    camera.zoomTo(zoom);
    if (jump) { camera.zoom = zoom; camera.jump(x, y); }
  }
  function go(from, to, home, done) {
    const far = Math.hypot(to().x - from.x, to().y - from.y);
    trip = { from, to, home, done, t: 0, far: far > FAR, long: far > FAR ? LONG[2] : LONG[0] + LONG[1] * far / FAR };
    camera.follow(eye, { smooth: 0, now: false });
    if (trip.far) look.next();
  }
  // Space around the place the camera is at has to be there, not that around the ship
  function watch(home) { const { x, y } = middle(); field.eye = home ? null : { x, y }; }
  function fly(dt) {
    const { from, to, far, long } = trip, end = to(), u = clamp((trip.t += dt) / long), k = ease(u), zoom = Math.exp(mix(Math.log(from.zoom), Math.log(end.zoom), k)), late = u >= 0.5;
    if (far) {
      const d = Math.hypot(end.x - from.x, end.y - from.y), c = (end.x - from.x) / d * RUN, s = (end.y - from.y) / d * RUN, q = (late ? 2 - 2 * u : 2 * u) ** 3, at = late ? { x: end.x - c * q, y: end.y - s * q } : { x: from.x + c * q, y: from.y + s * q };
      put({ ...at, zoom });
      if (late && !trip.late) { eye.px = eye.x; eye.py = eye.y; }   // over the rest of the way at once, under the flash
    } else put({ x: mix(from.x, end.x, k), y: mix(from.y, end.y, k), zoom });
    if (late && !trip.late) { trip.late = true; watch(trip.home); }
    light = mix(light, LIGHT[trip.home ? 1 : 0], 1 - Math.exp(-dt * 2.5));
    look.step(dt, far && u > 0.2 && u < 0.68 ? 1 : 0, 8);
    if (u < 1) return false;
    const { done } = trip;
    trip = null; look.reset(); done?.();
    return true;
  }
  return {
    get on() { return on; },
    get light() { return light; },
    // Has something come that the world was loaded without?
    get stale() { return on && !trip && stale; },
    // Over the picture, in the menu and on the way
    get fade() {
      const flash = trip?.far ? clamp(1 - Math.abs(trip.t / trip.long - 0.5) / FLASH) : 0;
      return flash ? [look.row.light, flash * 0.9] : black > 0 ? ['#000000', ease(clamp(black))] : dark > 0.01 ? ['#04100a', dark] : null;
    },
    // The world has just been loaded. from = the camera { x, y, zoom } when it can fly to the menu, veil = how dark the picture was
    open(from, veil = 0) {
      on = true; trip = null; stale = false; dark = veil;
      ship.adrift = true; ship.parked = base.busy; ship.dim = SLEEP; ship.thrust = 0; data.powered = false;
      if (from) { put(from, true); field.eye = { x: ship.x, y: ship.y }; go(from, menu, false); return; }
      black = 1; light = LIGHT[0];
      camera.follow(eye, { smooth: 0, now: false });
      put(menu(), true); watch(false);
    },
    // The same world was loaded once more, the camera stays
    renew() { stale = false; ship.adrift = true; ship.parked = base.busy; ship.dim = SLEEP; data.powered = false; camera.follow(eye, { smooth: 0, now: false }); camera.zoom = camera.wantZoom = menu().zoom; },
    // Another game begins
    leave() { light = LIGHT[1]; if (!on) return; on = false; trip = null; field.eye = null; ship.adrift = false; ship.dim = 0; data.powered = true; },
    // Continue: the menu is over and the camera flies to the ship. zoom = how close. Returns { step(dt): true once it is there, cut(): the player does not want to wait }
    wake(zoom) {
      on = false; black = 0;
      go({ x: eye.x, y: eye.y, zoom: camera.zoom }, () => ({ x: ship.x, y: ship.y, zoom }), true);
      return {
        step(dt) { dark = Math.max(0, dark - dt * 2); return fly(dt); },
        cut() { const { far, late } = trip ?? {}; trip = null; field.eye = null; dark = 0; light = LIGHT[1]; look.reset(); if (far && !late) camera.jump(ship.x, ship.y); }
      };
    },
    // Instead of the update of the game
    update(dt) {
      black = Math.max(0, black - dt / OPENS);
      dark += ((TEXTS.includes(stage.ui.screen) ? DARK : 0) - dark) * (1 - Math.exp(-dt * 5));
      Object.assign(ship, { px: ship.x, py: ship.y, prot: ship.rot });
      field.wait(dt); finds.wait(); salvage.wait(); base.wait(dt); sites.wait(dt); turrets.update(dt); allies.wait(dt);
      if (trip) fly(dt); else put(menu());
    },
    // Stars that fly by at light speed
    draw(g) { if (trip?.far) { const a = trip.from, b = trip.to(); look.draw(g, g.camera.x, g.camera.y, Math.atan2(b.y - a.y, b.x - a.x), { phase: null, t: 0, k: 0 }); } }
  };
}
