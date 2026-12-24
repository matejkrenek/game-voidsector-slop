// The crash guard, an ability of the player's ship that works by itself: when a fast ship is about to crash into something that would hurt it, retro thrusters slow it down, so that there is time to turn away. It steers as well as ever meanwhile.
// It lets go once the way is free or its time is over, and then it needs a while before it can help again. Numbers are in the Database, table Abilities.
// What is in the way is known only to the game: ahead(reach, speed) = is there something in the course of the ship within reach px that would hurt it at that speed (game/ahead.js)
import { effectOf, rowOf } from 'engine';
import { tr } from '../lang/index.js';

const RATE = 9;   // how eagerly it slows down (1/s), the way it takes is the lost speed divided by this
const CLEAR = 0.12, LONGER = 1.4;   // seconds the way has to be free before it lets go, how many times longer than the promised time it holds at most
export const guardRow = () => rowOf('abilities', 'guard');
export const guardEffects = () => [guardRow().effect, guardRow().jets].filter(id => id && effectOf(id));

// rowNow() = its row, with the numbers of its level
// noseAt() = where the retro thrusters are
export function createGuard(ship, stage, { ahead, noseAt, rowNow = guardRow }) {
  const { camera, fx, particles } = stage;
  let on = false, t = 0, free = 0, from = 0, reach = 0, ready = 0;   // from = the speed it began with, reach = how far it saw then
  const limit = row => row.slow + (from - row.slow) * Math.exp(-RATE * t);
  function end() { if (!on) return; on = false; ready = stage.time + rowNow().every; }
  function start(row, speed) {
    on = true; t = free = 0; from = speed;
    const [x, y] = noseAt(), moving = { vx: ship.vx * 0.5, vy: ship.vy * 0.5 };
    if (effectOf(row.effect)) fx.play(row.effect, x, y, { angle: Math.atan2(ship.vy, ship.vx), ...moving });
    particles.say(tr('POZOR'), ship.x, ship.y - ship.r - 8, { color: '#ffb52e', font: 'tiny', rise: 14, life: 0.9 });
    camera.shake(row.kick);
  }
  return {
    get on() { return on; },
    // For the HUD
    get state() { return { on, wait: on ? 0 : Math.max(0, Math.min(1, (ready - stage.time) / rowNow().every)) }; },
    end,
    reset() { on = false; ready = 0; },
    // Before the ship moves. can = nothing stops it from helping now. Returns true when it has just begun, a dash is over then
    watch(can) {
      if (!can) { end(); return false; }
      const row = rowNow(), speed = Math.hypot(ship.vx, ship.vy);
      if (on || stage.time < ready || speed <= row.slow) return false;
      reach = (speed - row.slow) / RATE + row.slow * row.react;
      if (!ahead(reach, speed)) return false;
      start(row, speed);
      return true;
    },
    // Once the ship has its new speed
    hold(dt) {
      if (!on) return;
      const row = rowNow(), speed = Math.hypot(ship.bx, ship.by), most = limit(row);
      t += dt;
      if (speed > most) { ship.bx *= most / speed; ship.by *= most / speed; }
      if (effectOf(row.jets) && most > row.slow * 1.15) fx.stream(row.jets, ...noseAt(), dt, { angle: ship.rot, vx: ship.vx, vy: ship.vy });
      free = ahead(reach, from) ? 0 : free + dt;
      if (free >= CLEAR || t > row.react * LONGER) end();
    }
  };
}
