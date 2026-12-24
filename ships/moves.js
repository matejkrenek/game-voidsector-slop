// Maneuvers of the player's ship and of allies: barrel roll to a side, dash forward, half loop (over the nose, then upright again, it ends flying back). Numbers are in the Database (data/moves.js)
// A dash lasts longer while its key is held (ship.held), by the seconds that engines give to the ship (ship.burst): a short press is a quick jump aside, a long one a boost
// The ship leans into turns too. Its pose: roll and pitch in radians. Its speed vx, vy is its own (bx, by) and that of the maneuver together
import { createRibbon, effectOf, mainOf, makeSprite, picture, rowOf, spriteOf, tumbled, tumbleFrame } from 'engine';

const PI = Math.PI, ease = u => u * u * (3 - 2 * u), LEAN = 0.5, WAIT = 0.05, KEEP = 0.2;   // WAIT: for a direction pressed together with the key, KEEP: how long a press before its time is remembered
const known = id => id && effectOf(id) ? id : null;
// The ship turned around an axis, 'roll' or 'pitch': a sprite with the id of the ship and the axis, drawn once it is needed
const turns = new WeakMap(), shapes = new WeakMap(), paints = new WeakMap();   // of a sprite: turned ones, the tip of its wing and its tail, its colour
export function turn(s, axis) {
  if (!turns.has(s)) turns.set(s, {});
  const t = turns.get(s)[axis] ??= tumbled(`${s.id}-${axis}`, s, { axis, thick: Math.max(3, Math.round(Math.min(s.w, s.h) / 12)) });
  if (spriteOf(t.id) !== t) makeSprite(t);
  return t;
}
function shapeOf(s) {
  if (shapes.has(s)) return shapes.get(s);
  const d = picture({ ...s, turns: 0 }).getContext('2d').getImageData(0, 0, s.w, s.h).data, solid = (x, y) => d[(y * s.w + x) * 4 + 3] > 0;
  let y = s.h - 1, x = 0;
  search: for (; y > s.h / 2; y--) for (x = 0; x < s.w; x++) if (solid(x, y)) break search;
  const tip = [x - (s.w - 1) / 2, y - (s.h - 1) / 2];
  for (x = 0; x < s.w / 2 && !solid(x, s.h >> 1); x++);
  shapes.set(s, { tip, tail: x - s.w / 2 });
  return shapes.get(s);
}
function paintOf(hull) {
  if (paints.has(hull)) return paints.get(hull);
  const img = picture({ ...hull, turns: 0 }), d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data, count = new Map();
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const c = '#' + [0, 1, 2].map(k => d[i + k].toString(16).padStart(2, '0')).join(''); count.set(c, (count.get(c) ?? 0) + 1); }
  paints.set(hull, mainOf([...count.keys()], [...count.values()], hull.main) ?? '#3fdc78');
  return paints.get(hull);
}
export const MOVES = ['roll', 'dash', 'loop'];
export const moveEffects = () => MOVES.flatMap(id => [rowOf('moves', id).effect, rowOf('moves', id).trail]).filter(known);

// shakes = whether its maneuvers shake the camera
// rowFor(id) = the row of a maneuver, the dash of the player has levels (levels.js): `count` dashes can follow each other, each is then ready again after its own delay
export function createMoves(ship, { shakes = true, rowFor = id => rowOf('moves', id) } = {}) {
  Object.assign(ship, { bx: 0, by: 0, roll: 0, proll: 0, pitch: 0, ppitch: 0, boost: 0, light: 1 });
  const tips = [1, -1].map(side => ({ side, ribbon: createRibbon({ life: 0.55, alpha: 0.8 }) }));
  let echoes = [], next = 0, now = null, wish = null, ready = {}, lean = 0, tip = [0, 10], tail = -10;
  const frameOf = (roll, pitch) => { const p = tumbleFrame(pitch), r = tumbleFrame(roll); return p ? [ship.sprite + '-pitch', p] : r ? [ship.sprite + '-roll', r] : [ship.sprite, 0]; };
  // A place on the ship as it is turned now
  const at = (x, y) => { const c = Math.cos(ship.rot), s = Math.sin(ship.rot), u = x * Math.cos(ship.pitch), v = y * Math.cos(ship.roll); return [ship.x + u * c - v * s, ship.y + u * s + v * c]; };

  // ready = when all uses of a maneuver are back, it can be used again as soon as one of them is
  const pause = m => Math.max(m.every, m.time), waits = (id, time, m = rowFor(id)) => Math.max(0, (ready[id] ?? 0) - time - ((m.count ?? 1) - 1) * pause(m));
  function begin({ id, side }, stage) {
    const m = rowFor(id), c = Math.cos(ship.rot), s = Math.sin(ship.rot), ahead = ship.bx * c + ship.by * s, moving = { vx: ship.bx, vy: ship.by }, agile = ship.agile ?? 1, speed = m.speed * ship.light * agile;   // a heavy ship moves less
    now = { id, side, m, speed, t: 0, time: id === 'dash' ? m.time + (ship.burst ?? 0) : m.time / agile, c, s, from: ship.roll, ahead: Math.max(ahead, speed) };
    ready[id] = Math.max(stage.time, ready[id] ?? 0) + pause(m) + now.time - m.time;
    next = 0;
    if (id === 'dash') { ship.bx = c * Math.max(ahead, 0); ship.by = s * Math.max(ahead, 0); }   // slipping aside stops
    if (known(m.effect)) { const [x, y] = id === 'roll' ? at(tip[0], -side * tip[1] * 0.6) : at(id === 'dash' ? tail : 0, 0); stage.fx.play(m.effect, x, y, { angle: ship.rot + (id === 'roll' ? side * PI / 2 : 0), ...moving }); }
    if (shakes && m.kick) stage.camera.shake(m.kick);
  }
  return {
    get now() { return now?.id ?? null; },
    // How much of the time until it can be used again is left: 1 to 0
    wait(id, time) { if (id === 'dash' && now?.id === id) return now.t / now.time; const m = rowFor(id); return Math.min(1, waits(id, time, m) / pause(m)); },
    // How many times it can be used right now, and at most: [now, most]
    uses(id, time) { const m = rowFor(id), most = m.count ?? 1; return [Math.max(0, Math.min(most, Math.floor(most + 0.001 - ((ready[id] ?? 0) - time) / pause(m)))), most]; },
    // In a boost longer than a plain dash
    get boosting() { return now?.id === 'dash' && now.t > now.m.time; },
    // How much the ship obeys the keys that turn it
    get steer() { return !now ? 1 : now.id === 'dash' ? 0.5 : 0; },
    at,
    // A blow ends the maneuver, the ship goes on as fast as it was thrown
    stop() { if (!now) return; now = wish = null; ship.bx = ship.vx; ship.by = ship.vy; ship.roll = ship.proll = ship.pitch = ship.ppitch = lean = 0; },
    // After every change of the ship: its turned pictures, tips of its wings and its colour
    look(s) {
      for (const axis of ['roll', 'pitch']) turn(s, axis);
      ({ tip, tail } = shapeOf(s));
    },
    paint(hull) {
      ship.color = paintOf(hull);
      for (const t of tips) t.ribbon.colors = ['#ffffff', ship.color];
    },
    // wants: { key: the key was pressed, side: -1, 0, 1, back, asked: id of a maneuver chosen by a button, can(id): does the ship know it }
    ask({ key, side, back, asked, can = () => true }, time) {
      if (asked && can(asked)) wish = { id: asked, side: side || (Math.random() < 0.5 ? -1 : 1), t: time };
      else if (key) wish = { id: null, t: time };
      if (wish && !wish.id && (side || back || time - wish.t >= WAIT)) {
        const id = back ? 'loop' : side && can('roll') ? 'roll' : 'dash';   // a ship that cannot roll dashes also while it turns
        if (can(id)) { wish.id = id; wish.side = side || 1; } else if (time - wish.t > KEEP) wish = null;   // without the dash the key alone waits for a direction
      }
    },
    step(dt, turn, stage) {
      ship.proll = ship.roll; ship.ppitch = ship.pitch;
      if (wish?.id && !now && !waits(wish.id, stage.time)) { begin(wish, stage); wish = null; }
      else if (wish?.id && stage.time - wish.t > KEEP) wish = null;
      let mx = 0, my = 0;
      ship.boost = Math.max(0, ship.boost - dt * 4);
      if (now) {
        const { id, m, speed, side, c, s } = now;
        now.t += dt;
        if (id === 'dash' && !ship.held) { const end = Math.max(m.time, Math.min(now.time, now.t + m.time * 0.7)); if (end < now.time) { ready.dash -= now.time - end; now.time = end; } }   // the key was let go, it fades out
        const u = Math.min(1, now.t / now.time), fade = Math.cos(Math.max(0, 1 - (now.time - now.t) / m.time) * PI / 2);
        if (id === 'roll') { ship.roll = now.from + (side * 2 * PI - now.from) * (1 - (1 - u) ** 2); mx = -s * side * speed * fade; my = c * side * speed * fade; }
        if (id === 'dash') { ship.boost = 1; ship.roll *= Math.exp(-dt * 12); mx = Math.cos(ship.rot) * speed * fade; my = Math.sin(ship.rot) * speed * fade; if (known(m.trail)) stage.fx.stream(m.trail, ...at(tail, 0), dt, { angle: ship.rot, vx: ship.vx, vy: ship.vy }); }
        if (id === 'loop') {
          const e = ease(u) * 2, v = now.ahead * Math.cos(Math.min(1, e) * PI);
          ship.bx = c * v; ship.by = s * v;
          if (e < 1) { ship.pitch = e * PI; ship.roll = now.from * (1 - e); }
          else {   // upside down with the nose back is the same as turned round and rolled over
            if (!now.over) { now.over = true; ship.rot += PI; ship.prot = ship.rot; ship.pitch = ship.ppitch = 0; ship.proll = side * PI; }
            ship.roll = side * e * PI;
          }
        }
        if (id !== 'dash' && known(m.trail)) stage.fx.stream(m.trail, ship.x, ship.y, dt, { angle: ship.rot, vx: ship.vx, vy: ship.vy });
        const last = echoes[echoes.length - 1];
        if ((next -= dt) <= 0 && u < 0.85 && !(last && Math.hypot(last.x - ship.x, last.y - ship.y) < 9)) { next = 0.035; echoes.push({ x: ship.x, y: ship.y, rot: ship.rot, look: frameOf(ship.roll, ship.pitch), t: 0 }); }
        if (u >= 1) { now = null; ship.roll = ship.proll = ship.pitch = ship.ppitch = lean = 0; }
      }
      ship.vx = ship.bx + mx; ship.vy = ship.by + my;
      const speed = Math.hypot(ship.vx, ship.vy);
      if (!now) { lean += (turn * LEAN * Math.min(1, speed / 120) - lean) * Math.min(1, dt * 9); ship.roll = lean; }
      for (const e of echoes) e.t += dt;
      if (echoes[0]?.t > 0.3) echoes = echoes.filter(e => e.t <= 0.3);
      return speed;
    },
    // After the ship has moved: tips of wings draw lines in maneuvers and sharp turns
    trace(dt, turn, speed) {
      const strength = now ? 1 : Math.abs(turn) * Math.max(0, Math.min(1, (speed - 90) / 120)) * 0.45;
      for (const { side, ribbon } of tips) { ribbon.update(dt); ribbon.add(...at(tip[0], side * tip[1]), strength); }
    },
    drawTrails(g, alpha) {
      for (const e of echoes) g.sprite(e.look[0], e.x, e.y, { rot: e.rot, frame: e.look[1], alpha: 0.3 * (1 - e.t / 0.3), flash: 0.85, flashColor: ship.color, add: 1 });
      for (const { ribbon } of tips) ribbon.draw(g, alpha);
    },
    // Between two steps: [sprite, frame], roll, pitch
    pose(alpha) { const roll = ship.proll + (ship.roll - ship.proll) * alpha, pitch = ship.ppitch + (ship.pitch - ship.ppitch) * alpha; return { look: frameOf(roll, pitch), roll, pitch }; }
  };
}
