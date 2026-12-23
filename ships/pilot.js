// The player's ship under the controls of a stage: flying, maneuvers (moves.js), shooting from its own guns and the shockwave. Used by Fly in the Ships view (flight.js) and by the game (game/view.js).
// All its numbers are in the Database (data/)
import { createPool, effectOf, makeSprite, onTable, place as jump, rowOf, spriteOf, wholeSprite } from 'engine';
import { flightOf } from './build.js';
import { moveShot, shootFrom } from './craft.js';
import { createEngineSound, engineSounds } from './engine-sound.js';
import { createMoves } from './moves.js';
import { effectAt, effectsOf, isRocket, weaponAt } from './weapons.js';

// For createStage2d
export const ACTIONS = { fire: ['Space', 'Mouse0', 'Pad7', 'Pad0'], rocket: ['KeyF', 'Mouse2', 'Pad6', 'Pad2'], wave: ['KeyQ', 'Pad3'], mine: ['KeyR', 'Pad4'], move: ['ShiftLeft', 'ShiftRight', 'KeyE', 'Pad5', 'Pad1'] };

// id = of its sprite, every pilot has one of its own. onWave(x, y, row of the ability) = the shockwave went off.
// A stage calls update and draw, the ship has to be chosen first
export function createPilot(stage, id = 'flown-ship', { onWave } = {}) {
  const ship = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, rot: -Math.PI / 2, prot: -Math.PI / 2, sprite: id, thrust: 0, lit: 0 }, shots = createPool();
  let marks = [], nose = 0, hull = null, fly = null, shock = null, ready = new Map(), wave = 0, asked = new Set();
  const moves = createMoves(ship), engine = createEngineSound(ship), place = ({ x, y }) => moves.at(x, y);
  stage.track(shots);
  stage.sfx.prepare(engineSounds);   // long ones, ready before the first flight
  onTable(() => { if (hull) tune(); });

  // The numbers of the ship and its ability, read again after every change in the Database
  function tune() {
    fly = flightOf(hull)[1]; shock = rowOf('abilities', 'shockwave');
    stage.sfx.prepare([...engineSounds, ...effectsOf(marks).map(id => effectOf(id)?.sound)]);
  }
  function shoot(m, i, fx, camera) {
    const w = weaponAt(m);
    ready.set(m.path + '/' + i, stage.time + w.every);
    shootFrom(ship, m, w, shots, fx.play, {}, place(m));
    if (w.kick) camera.shake(w.kick);
  }
  return {
    body: ship, shots,   // a game removes the shots that hit something
    // Where the tip of its nose is in the world: [x, y]
    noseAt: () => place({ x: nose, y: 0 }),
    get move() { return moves.now; },
    // Changes the ship, it flies on from where it is
    ship(sprite, parts) { const s = wholeSprite(ship.sprite, sprite.name, sprite, parts); makeSprite(s); moves.look(s); moves.paint(sprite); marks = s.marks; nose = s.w / 2 - 1; ship.r = Math.max(s.w, s.h) * 0.4; hull = sprite.id; ready.clear(); tune(); },
    // A new start: the ship stands at a place, nothing of what it did before is left
    enter(x, y) { jump(ship, x, y, -Math.PI / 2); Object.assign(ship, { vx: 0, vy: 0, bx: 0, by: 0, thrust: 0 }); engine.reset(); shots.clear(); asked.clear(); },
    // The camera follows it
    watch() { stage.camera.follow(ship, { smooth: 7, lead: 0.12 }); },
    // 'rocket', 'wave', 'roll', 'dash' or 'loop', for buttons on the screen
    ask: what => asked.add(what),
    update(dt, { input, fx, camera, time }) {
      Object.assign(ship, { px: ship.x, py: ship.y, prot: ship.rot });
      const stick = input.fingers.find(f => f.stick === 'move') && input.move;   // a finger: the ship turns to where it points
      let turn = input.down('right') - input.down('left'), push = +input.down('up');
      if (stick) { const d = Math.atan2(stick.y, stick.x) - ship.rot; turn = Math.max(-1, Math.min(1, Math.atan2(Math.sin(d), Math.cos(d)) * 4)); push = Math.hypot(stick.x, stick.y); }
      moves.ask({ key: input.hit('move'), side: Math.abs(turn) > 0.4 ? Math.sign(turn) : 0, back: input.down('down') && !stick, asked: ['roll', 'dash', 'loop'].find(id => asked.delete(id)) }, time);
      turn *= moves.steer;
      ship.rot += turn * fly.turn * dt;
      ship.thrust += (push - ship.thrust) * Math.min(1, dt * 9);
      const slow = Math.exp(-(fly.drag + (input.down('down') && !stick && !moves.now ? fly.brake : 0)) * dt);
      ship.bx = (ship.bx + Math.cos(ship.rot) * fly.push * push * dt) * slow; ship.by = (ship.by + Math.sin(ship.rot) * fly.push * push * dt) * slow;
      const speed = moves.step(dt, turn, stage);
      if (moves.now === 'dash') ship.thrust = 1;
      ship.x += ship.vx * dt; ship.y += ship.vy * dt;
      moves.trace(dt, turn, speed);
      engine.update(dt, { engines: marks.filter(m => m.name !== 'muzzle').map(effectAt).filter(Boolean), push, turn, speed, top: fly.push / Math.max(0.2, fly.drag) }, stage);
      ship.lit = Math.max(0, ship.lit - dt * 4);

      const over = moves.now === 'loop', want = { gun: !over && (input.down('fire') || !!input.aim), rocket: !over && (input.down('rocket') || asked.delete('rocket')) };   // no shooting upside down
      marks.forEach((m, i) => {
        if (m.name === 'muzzle') { if (want[isRocket(m) ? 'rocket' : 'gun'] && time >= (ready.get(m.path + '/' + i) ?? 0)) shoot(m, i, fx, camera); }
        else if (ship.thrust > 0.05 && effectAt(m)) { const [x, y] = place(m); fx.stream(effectAt(m), x, y, dt * ship.thrust, { angle: ship.rot, vx: ship.vx, vy: ship.vy, quiet: true }); fx.animate(m.name, x, y, ship.thrust); }
      });
      if ((input.hit('wave') || asked.delete('wave')) && time >= wave) {
        wave = time + shock.every; ship.lit = 1;
        if (effectOf(shock.effect)) fx.play(shock.effect, ship.x, ship.y, { vx: ship.vx, vy: ship.vy });
        camera.shake(shock.kick);
        onWave?.(ship.x, ship.y, shock);
      }
      for (const s of shots) {
        moveShot(s, dt, fx.stream);
        if (s.life <= 0 || !camera.sees(s.x, s.y, 80)) shots.remove(s);
      }
    },
    draw(g, alpha, { time, particles }) {
      g.layer('particles'); particles.draw(g);
      g.layer('shots'); for (const s of shots) g.object(s, alpha);
      g.layer('trails'); moves.drawTrails(g, alpha);
      g.layer('ship');
      const x = ship.px + (ship.x - ship.px) * alpha, y = ship.py + (ship.y - ship.py) * alpha, rot = ship.prot + (ship.rot - ship.prot) * alpha, c = Math.cos(rot), s = Math.sin(rot), { look, roll, pitch } = moves.pose(alpha), cu = Math.cos(pitch), cv = Math.cos(roll);
      if (ship.thrust > 0.05) for (const m of marks) {   // flames are drawn tips down and hang on the engine by their joint
        const f = m.name !== 'muzzle' && spriteOf(m.name);
        if (!f) continue;
        const k = (0.5 + 0.5 * ship.thrust + 0.7 * ship.boost) * Math.abs(cu), [jx, jy] = f.joint ?? [f.w >> 1, 0], u = m.x * cu - (f.h / 2 - jy) * k * Math.sign(cu), v = m.y * cv - (f.w / 2 - 0.5 - jx) * k;
        g.sprite(m.name, x + u * c - v * s, y + u * s + v * c, { rot: rot + Math.PI / 2 * (cu < 0 ? -1 : 1), scale: k, t: time });
      }
      g.sprite(look[0], x, y, { rot, frame: look[1], flash: ship.lit * 0.8, flashColor: '#7af0a4' });
    }
  };
}
