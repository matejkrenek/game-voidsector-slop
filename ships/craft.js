// Ships that fly by the numbers of the Database, shoot from their own muzzles and burn their engines. Shots are shared with the player's ship (flight.js), maneuvers on top of the flight are in moves.js.
// craft: { x, y, px, py, vx, vy, rot, prot, thrust 0 to 1, sprite, marks, ready: when each muzzle shoots again }
import { TUMBLE, makeSprite, spriteOf, tumbleFrame, wholeSprite } from 'engine';
import { drawLights, lightsOf, restOf } from './idle.js';
import { levelOf } from './levels.js';
import { turn } from './moves.js';
import { shatterAhead } from './blast.js';
import { effectAt } from './weapons.js';

const LARGE = 90;   // pixels
const LARGER = [1, 1, 1.25, 1.55];   // flames and shots of parts of a higher level (levels.js)
export const createCraft = more => ({ x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, rot: 0, prot: 0, thrust: 0, lit: 0, sprite: '', marks: [], ready: new Map(), ...more });
// Makes the sprite of a build, returns it with its marks. look(sprite) = the sprite in other colours. While nothing about the build changes, it stays the same one with everything drawn of it
const made = new Map();
export function craftSprite(id, hull, parts, look = null) {
  const of = [hull, look, JSON.stringify(parts), ...Object.values(parts).map(p => spriteOf(p))], was = made.get(id);
  if (was && spriteOf(id) === was.s && was.of.length === of.length && was.of.every((v, i) => v === of[i])) return was.s;
  const whole = wholeSprite(id, hull.name, hull, parts), s = look ? look(whole) : whole;
  makeSprite(s); turn(s, 'roll');
  made.set(id, { of, s });
  return s;
}
// Draws a ship ahead in the spare time of the stage: in all directions, rolling and falling apart, so that a fight does not wait for its pictures
const waits = new Map();
export function craftAhead({ chores, gfx }, s, rolls = true) {
  const key = 'craft ' + s.id;
  if (chores.has(key) && waits.get(s.id) === s) return;
  waits.set(s.id, s); chores.remove(key);
  chores.add(function* () {
    yield* gfx.warm([s.id]);
    yield* shatterAhead(gfx, s.id, Math.max(s.w, s.h) * 0.4);
    if (!rolls || Math.max(s.w, s.h) > LARGE) return;   // giants do not roll
    for (const axis of ['roll', 'pitch']) for (let f = 1; f < TUMBLE; f++) { yield* turn(s, axis).ahead(f); yield; }
  }, { key });
}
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
  const rot = ship.rot + (Math.random() - 0.5) * w.spread * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), scale = LARGER[levelOf(m.part)], half = (spriteOf(w.shot)?.w ?? 0) / 2 * scale, effect = effectAt(m);
  ship.fired = true;
  if (effect) play(effect, x, y, { angle: ship.rot, vx: ship.vx, vy: ship.vy, scale: LARGER[levelOf(m.part)] });
  if (w.shot) shots.add({ x: x + c * half, y: y + s * half, rot, scale, sprite: w.shot, v: w.push ? w.from : w.speed, kind: w, half, sx: ship.vx, sy: ship.vy, vx: 0, vy: 0, r: half, life: 2.5, ...more });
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
// size = how many times larger it is than its hull (sizes.js), its flames too
// Between its last two steps, o = more for g.sprite. A ship with maneuvers gives its pose (moves.js), boost makes its flames longer. While it stands it rests (idle.js)
export function drawCraft(g, ship, alpha, time, o, { look = [ship.sprite, 0], roll = 0, pitch = 0 } = {}) {
  const rest = restOf(ship, time, roll, pitch), x = ship.px + (ship.x - ship.px) * alpha + (rest?.x ?? 0), y = ship.py + (ship.y - ship.py) * alpha + (rest?.y ?? 0), rot = ship.prot + (ship.rot - ship.prot) * alpha, c = Math.cos(rot), s = Math.sin(rot), cu = Math.cos(pitch);
  if (rest?.lean && !pitch) { roll += rest.lean; const f = tumbleFrame(roll); look = f ? [ship.sprite + '-roll', f] : [ship.sprite, 0]; }
  const cv = Math.cos(roll), burns = ship.thrust > 0.05, ember = rest?.ember ?? 0, { size = 1 } = ship;
  if (burns || ember > 0.05) for (const m of ship.marks) {   // flames are drawn tips down and hang on the engine by their joint
    const f = m.name !== 'muzzle' && spriteOf(m.name);
    if (!f) continue;
    const k = Math.max(ember, burns ? 0.5 + 0.5 * ship.thrust + 0.7 * (ship.boost ?? 0) : 0) * size * LARGER[levelOf(m.part)] * Math.abs(cu), [jx, jy] = f.joint ?? [f.w >> 1, 0], u = m.x * cu - (f.h / 2 - jy) * k * Math.sign(cu), v = m.y * cv - (f.w / 2 - 0.5 - jx) * k;
    g.sprite(m.name, x + u * c - v * s, y + u * s + v * c, { rot: rot + Math.PI / 2 * (cu < 0 ? -1 : 1), scale: k, t: time, ...(o?.alpha !== undefined && { alpha: o.alpha }) });
    if (ember && !burns) g.glow(x + m.x * c - m.y * cv * s, y + m.x * s + m.y * cv * c, 9 * size * f.w / 5 * (0.8 + ember), lightsOf(f).color, { alpha: ember * (o?.alpha ?? 1) });
  }
  g.sprite(look[0], x, y, { rot, frame: look[1], flash: ship.lit * 0.8, ...o });
  if (rest) drawLights(g, ship, rest, x, y, rot, roll, o?.alpha);
  ship.decor?.(g, { sprite: ship.sprite, x, y, rot, roll, pitch, time, alpha: o?.alpha, dim: ship.dim });   // Christmas decorations (game/decor.js)
}
