// How pilots who are not the player fly: allies (allies.js) and small enemies (hunt.js). They have the engines of their ship and the maneuvers of the player (ships/moves.js), fly around asteroids and get out of the way of shots.
// a = a craft with { fly: numbers of its flight, moves, helm: 0, rest: 0, seen: WeakSet, r }
import { flamesOf, steer } from '../ships/craft.js';
import { effectAt } from '../ships/weapons.js';

const JETS = 95, HURRY = 1.5;   // acceleration of the small side thrusters (px/s²), how much more push they have when they are far behind
const CALM = [1.5, 3.5], SOON = 0.45;   // how long after a dodge they do not dodge again, how early they see a shot coming (s)
const BACKWARDS = 2.2;   // turning by more than this, in radians, can be a half loop
export const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from)), clamp = (v, most = 1) => Math.max(-most, Math.min(most, v)), between = (a, b) => a + Math.random() * (b - a);

export function createHelm(stage, field) {
  const can = (a, id) => !a.moves.now && a.moves.wait(id, stage.time) <= 0, go = (a, id, side) => a.moves.ask({ asked: id, side }, stage.time);
  // The keys of the pilot, returns how much the ship really turns
  function control(a, dt, turn, push) {
    turn = clamp(turn * 4) * a.moves.steer;
    steer(a, a.fly, dt, { turn, push });
    return turn;
  }
  // The wanted speed turned aside from asteroids in the way
  function around(a, wx, wy, past) {
    const speed = Math.hypot(wx, wy), ux = speed ? wx / speed : 0, uy = speed ? wy / speed : 0;
    for (const o of field.around(a.x, a.y, 60 + speed * 0.6)) {
      const x = o.x - a.x, y = o.y - a.y, d = Math.hypot(x, y) || 1, wide = o.r + a.r * 0.9, along = x * ux + y * uy, side = x * -uy + y * ux;
      if (d < wide) { const k = (wide - d) * 5; wx -= x / d * k; wy -= y / d * k; }
      if (o === past || along < 0 || along > wide + 25 + speed * 0.55 || Math.abs(side) > wide) continue;
      const k = (1 - Math.abs(side) / wide) * speed * 0.9 * (side > 0 ? -1 : 1);
      wx += -uy * k; wy += ux * k;
    }
    return [wx, wy];
  }
  // Nobody flies through another
  function apart(a, o, dt) {
    const x = a.x - o.x, y = a.y - o.y, l = Math.hypot(x, y) || 1, near = (a.r + o.r) * 0.8;
    if (l < near) { a.bx += x / l * (near - l) * 12 * dt; a.by += y / l * (near - l) * 12 * dt; }
  }
  return {
    can, go, control,
    // One step of the ship: act() steers it and returns how much it turns, others = the ships it keeps apart from
    ride(a, dt, act, others) {
      a.vx = a.bx; a.vy = a.by;   // steering changes only its own speed, that of a maneuver is added after it
      const turn = act();
      a.bx = a.vx; a.by = a.vy;
      for (const o of others) if (o !== a && !o.dead && !o.gone) apart(a, o, dt);
      const ox = a.bx, oy = a.by, speed = a.moves.step(dt, turn, stage);
      if (a.moves.now === 'dash') a.thrust = 1;
      a.x += (a.vx - ox) * dt; a.y += (a.vy - oy) * dt;
      a.moves.trace(dt, turn, speed);
      if (a.thrust > 0.05 && stage.camera.sees(a.x, a.y, 120)) for (const m of flamesOf(a)) stage.fx.stream(effectAt(m), ...a.moves.at(m.x, m.y), dt * a.thrust, { angle: a.rot, vx: a.vx, vy: a.vy, quiet: true });
      a.lit = Math.max(0, a.lit - dt * 7);
    },
    // Out of the way of the first shot that would hit. chance = that the pilot reacts to a shot
    dodge(a, fire, chance) {
      if (stage.time < a.rest || a.moves.now) return;
      for (const s of fire) {
        if (s.dead || a.seen.has(s)) continue;
        const x = s.x - a.x, y = s.y - a.y, vx = s.vx - a.vx, vy = s.vy - a.vy, v = vx * vx + vy * vy, t = v ? -(x * vx + y * vy) / v : -1;
        if (t < 0 || t > SOON) continue;
        const mx = x + vx * t, my = y + vy * t;   // where it passes
        if (Math.hypot(mx, my) > a.r + s.r) continue;
        a.seen.add(s);   // one chance for every shot
        if (Math.random() > chance) continue;
        const c = Math.cos(a.rot), n = Math.sin(a.rot), across = Math.abs(vy * c - vx * n) / Math.sqrt(v), side = my * c - mx * n;
        if (across > 0.8 && can(a, 'dash')) go(a, 'dash'); else if (can(a, 'roll')) go(a, 'roll', Math.abs(side) > 1 ? -Math.sign(side) : 0); else continue;
        a.rest = stage.time + between(...CALM);
        return;
      }
    },
    // Flies like a ship: the nose goes first and the main engine does the work, small thrusters only correct it. Returns how much it turns
    // to: { x, y, vx, vy (the place moves), loose (near enough), pace (the most speed), face (where to look when it stands), look (looks there while moving too), past (a rock it does not avoid) }
    fly(a, dt, { x, y, vx = 0, vy = 0, loose = 0, pace = Infinity, face = a.rot, look, past }) {
      const dx = x - a.x, dy = y - a.y, far = Math.hypot(dx, dy) || 1, hurry = 1 + Math.min(HURRY, Math.max(0, far - 60) / 200), push = a.fly.push * hurry;   // even a heavy ship has to catch up
      const close = Math.min(pace, push / Math.max(0.2, a.fly.drag), Math.max(0, far - loose) * 1.6);
      let wx = vx + dx / far * close, wy = vy + dy / far * close;
      [wx, wy] = around(a, wx, wy, past);
      const speed = Math.hypot(wx, wy), turn = turnTo(a.rot, look || speed < 32 ? face : Math.atan2(wy, wx));
      if (far > 110 && Math.abs(turn) > BACKWARDS && speed > 90 && can(a, 'loop')) go(a, 'loop', Math.sign(turn));
      else if (far > 280 && pace > 200 && Math.abs(turn) < 0.25 && can(a, 'dash')) go(a, 'dash');
      a.helm += (clamp(turn * 2.6) - a.helm) * Math.min(1, dt * 10);   // the ship leans into a turn, it does not snap to it
      const c = Math.cos(a.rot), n = Math.sin(a.rot), nx = (wx - a.vx) * 2.5 + a.vx * a.fly.drag, ny = (wy - a.vy) * 2.5 + a.vy * a.fly.drag, along = Math.max(0, nx * c + ny * n), power = Math.abs(turn) < 1.2 && speed > 20 ? Math.min(1, along / push) : 0;
      const jx = nx - c * along, jy = ny - n * along, need = Math.hypot(jx, jy) || 1, jets = Math.min(need, (a.jets ?? JETS) * (Math.abs(turn) > 1 && !look ? 0.3 : 1)) * dt / need;
      a.vx += jx * jets; a.vy += jy * jets;
      const helm = a.helm * a.moves.steer;
      steer(a, { ...a.fly, push }, dt, { turn: helm, push: power < 0.05 ? 0 : power });
      return helm;
    },
    // Where to shoot to hit the foe with shots of this speed: [angle, distance]. A shot has the speed of its ship too
    aim(a, foe, speed = 420) {
      const dx = foe.x - a.x, dy = foe.y - a.y, d = Math.hypot(dx, dy), lead = Math.min(0.9, d / speed);
      return [Math.atan2(dy + ((foe.vy ?? 0) - a.vy) * lead, dx + ((foe.vx ?? 0) - a.vx) * lead), d];
    }
  };
}
