// Ships that fly by the numbers of the Database, shoot from their own muzzles and burn their engines. Shots are shared with the player's ship (flight.js), maneuvers on top of the flight are in moves.js.
// craft: { x, y, px, py, vx, vy, rot, prot, thrust 0 to 1, sprite, marks, ready: when each muzzle shoots again }
import { makeSprite, spriteOf, wholeSprite } from 'engine';
import { effectAt } from './weapons.js';

export const createCraft = more => ({ x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, rot: 0, prot: 0, thrust: 0, lit: 0, sprite: '', marks: [], ready: new Map(), ...more });
// Makes the sprite of a build, returns it with its marks
export function craftSprite(id, hull, parts) { const s = wholeSprite(id, hull.name, hull, parts); makeSprite(s); return s; }
// Where a mark of the ship is in the world
export const placeOn = (ship, { x, y }) => { const c = Math.cos(ship.rot), s = Math.sin(ship.rot); return [ship.x + x * c - y * s, ship.y + x * s + y * c]; };
export const flamesOf = ship => ship.marks.filter(m => m.name !== 'muzzle' && effectAt(m));

// turn -1 to 1, push 0 to 1, fly = numbers from flightOf()
export function steer(ship, fly, dt, { turn = 0, push = 0, brake = false }) {
  ship.rot += turn * fly.turn * dt;
  ship.thrust += (push - ship.thrust) * Math.min(1, dt * 9);
  const slow = Math.exp(-(fly.drag + (brake ? fly.brake : 0)) * dt);
  ship.vx = (ship.vx + Math.cos(ship.rot) * fly.push * push * dt) * slow; ship.vy = (ship.vy + Math.sin(ship.rot) * fly.push * push * dt) * slow;
  ship.x += ship.vx * dt; ship.y += ship.vy * dt;
}
// One shot of the weapon w from the muzzle m, or from another place, into the pool. play(effect, x, y, o) = stage.fx.play, or stage.particles.play to stay silent
export function shootFrom(ship, m, w, shots, play, more, [x, y] = placeOn(ship, m)) {
  const rot = ship.rot + (Math.random() - 0.5) * w.spread * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), half = (spriteOf(w.shot)?.w ?? 0) / 2, effect = effectAt(m);
  if (effect) play(effect, x, y, { angle: ship.rot, vx: ship.vx, vy: ship.vy });
  if (w.shot) shots.add({ x: x + c * half, y: y + s * half, rot, sprite: w.shot, v: w.push ? w.from : w.speed, kind: w, half, sx: ship.vx, sy: ship.vy, vx: 0, vy: 0, r: half, life: 2.5, ...more });
}
// stream = stage.fx.stream or stage.particles.stream
export function moveShot(s, dt, stream) {
  if (s.kind.push) s.v = Math.min(s.kind.speed, s.v + s.kind.push * dt);
  const c = Math.cos(s.rot), n = Math.sin(s.rot);
  s.vx = c * s.v + s.sx; s.vy = n * s.v + s.sy;
  s.x += s.vx * dt; s.y += s.vy * dt;
  if (s.kind.trail) stream(s.kind.trail, s.x - c * s.half, s.y - n * s.half, dt, { angle: s.rot });
  s.life -= dt;
}
// Between its last two steps, o = more for g.sprite. A ship with maneuvers gives its pose (moves.js), boost makes its flames longer
export function drawCraft(g, ship, alpha, time, o, { look = [ship.sprite, 0], roll = 0, pitch = 0 } = {}) {
  const x = ship.px + (ship.x - ship.px) * alpha, y = ship.py + (ship.y - ship.py) * alpha, rot = ship.prot + (ship.rot - ship.prot) * alpha, c = Math.cos(rot), s = Math.sin(rot), cu = Math.cos(pitch), cv = Math.cos(roll);
  if (ship.thrust > 0.05) for (const m of ship.marks) {   // flames are drawn tips down and hang on the engine by their joint
    const f = m.name !== 'muzzle' && spriteOf(m.name);
    if (!f) continue;
    const k = (0.5 + 0.5 * ship.thrust + 0.7 * (ship.boost ?? 0)) * Math.abs(cu), [jx, jy] = f.joint ?? [f.w >> 1, 0], u = m.x * cu - (f.h / 2 - jy) * k * Math.sign(cu), v = m.y * cv - (f.w / 2 - 0.5 - jx) * k;
    g.sprite(m.name, x + u * c - v * s, y + u * s + v * c, { rot: rot + Math.PI / 2 * (cu < 0 ? -1 : 1), scale: k, t: time });
  }
  g.sprite(look[0], x, y, { rot, frame: look[1], flash: ship.lit * 0.8, ...o });
}
