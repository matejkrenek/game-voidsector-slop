// Trying a ship out: flying, maneuvers (moves.js), shooting from its own guns and the shockwave in an empty space. Nothing else is here. All its numbers are in the Database (data/)
import { createBackdrop2d, createPool, createStage2d, effectOf, makeSprite, onTable, rowOf, spriteOf, wholeSprite } from 'engine';
import { effectsVolume, onSetting } from '../ui/data.js';
import { flightOf } from './build.js';
import { createMoves } from './moves.js';
import { effectAt, effectsOf, isRocket, weaponAt } from './weapons.js';

export function createFlight(host) {
  const ship = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, rot: -Math.PI / 2, prot: -Math.PI / 2, sprite: 'flown-ship', thrust: 0, lit: 0 }, shots = createPool();
  const sky = createBackdrop2d([{ parallax: 0.15, count: 9, size: [1, 1], colors: ['#2c4038', '#3c5a4c'] }, { parallax: 0.4, count: 4, size: [1, 2], colors: ['#48705c', '#6a9a80'] }], 'flight');
  let marks = [], hull = null, fly = null, shock = null, ready = new Map(), wave = 0, burning = false, asked = new Set();
  const moves = createMoves(ship), place = ({ x, y }) => moves.at(x, y);

  // The numbers of the ship and its ability, read again after every change in the Database
  function tune() {
    fly = flightOf(hull)[1]; shock = rowOf('abilities', 'shockwave');
    stage.sfx.prepare(['engine-start', 'engine-off', ...effectsOf(marks).map(id => effectOf(id)?.sound)]);
  }
  function shoot(m, i, fx, camera) {
    const w = weaponAt(m), key = m.path + '/' + i, [x, y] = place(m), rot = ship.rot + (Math.random() - 0.5) * w.spread * Math.PI / 180, v = w.push ? w.from : w.speed, c = Math.cos(rot), s = Math.sin(rot), half = (spriteOf(w.shot)?.w ?? 0) / 2;
    ready.set(key, stage.time + w.every);
    const effect = effectAt(m);
    if (effect) fx.play(effect, x, y, { angle: ship.rot, vx: ship.vx, vy: ship.vy });
    if (w.shot) shots.add({ x: x + c * half, y: y + s * half, rot, sprite: w.shot, v, kind: w, half, sx: ship.vx, sy: ship.vy, vx: 0, vy: 0, r: half, life: 2.5 });
    if (w.kick) camera.shake(w.kick);
  }
  const stage = createStage2d(host, {
    height: 270, background: '#060a0c', bloom: 0.5, live: [], hearing: { reach: 900 },
    actions: { fire: ['Space', 'Mouse0', 'Pad7', 'Pad0'], rocket: ['KeyF', 'Mouse2', 'Pad6', 'Pad2'], wave: ['KeyQ', 'Pad3'], move: ['ShiftLeft', 'ShiftRight', 'KeyE', 'Pad5', 'Pad1'] },
    update(dt, { input, fx, camera, time }) {
      Object.assign(ship, { px: ship.x, py: ship.y, prot: ship.rot });
      const stick = input.fingers.find(f => f.stick === 'move') && input.move;   // a finger: the ship turns to where it points
      let turn = input.down('right') - input.down('left'), push = +input.down('up');
      if (stick) { const d = Math.atan2(stick.y, stick.x) - ship.rot; turn = Math.max(-1, Math.min(1, Math.atan2(Math.sin(d), Math.cos(d)) * 4)); push = Math.hypot(stick.x, stick.y); }
      moves.ask({ key: input.hit('move'), side: Math.abs(turn) > 0.4 ? Math.sign(turn) : 0, back: input.down('down') && !stick, asked: ['roll', 'dash', 'loop'].find(id => asked.delete(id)) }, time);
      turn *= moves.steer;
      ship.rot += turn * fly.turn * dt;
      // The engine is heard to catch and to go out, a short tap on the key only catches
      const engine = marks.some(m => m.name !== 'muzzle' && effectAt(m));
      if (engine && push > 0.05 && !burning && ship.thrust < 0.05) { burning = true; stage.sfx.play('engine-start', { x: ship.x, y: ship.y, vol: 0.7 }); }
      if (burning && !(push > 0.05)) { burning = false; if (engine && ship.thrust > 0.8) stage.sfx.play('engine-off', { x: ship.x, y: ship.y, vol: 0.7 }); }
      ship.thrust += (push - ship.thrust) * Math.min(1, dt * 9);
      const slow = Math.exp(-(fly.drag + (input.down('down') && !stick && !moves.now ? fly.brake : 0)) * dt);
      ship.bx = (ship.bx + Math.cos(ship.rot) * fly.push * push * dt) * slow; ship.by = (ship.by + Math.sin(ship.rot) * fly.push * push * dt) * slow;
      const speed = moves.step(dt, turn, stage);
      if (moves.now === 'dash') ship.thrust = 1;
      ship.x += ship.vx * dt; ship.y += ship.vy * dt;
      moves.trace(dt, turn, speed);
      ship.lit = Math.max(0, ship.lit - dt * 4);

      const over = moves.now === 'loop', want = { gun: !over && (input.down('fire') || !!input.aim), rocket: !over && (input.down('rocket') || asked.delete('rocket')) };   // no shooting upside down
      marks.forEach((m, i) => {
        if (m.name === 'muzzle') { if (want[isRocket(m) ? 'rocket' : 'gun'] && time >= (ready.get(m.path + '/' + i) ?? 0)) shoot(m, i, fx, camera); }
        else if (ship.thrust > 0.05 && effectAt(m)) { const [x, y] = place(m); fx.stream(effectAt(m), x, y, dt * ship.thrust, { angle: ship.rot, vx: ship.vx, vy: ship.vy, level: ship.thrust }); fx.animate(m.name, x, y, ship.thrust); }
      });
      if ((input.hit('wave') || asked.delete('wave')) && time >= wave) {
        wave = time + shock.every; ship.lit = 1;
        if (effectOf(shock.effect)) fx.play(shock.effect, ship.x, ship.y, { vx: ship.vx, vy: ship.vy });
        camera.shake(shock.kick);
      }
      for (const s of shots) {
        if (s.kind.push) s.v = Math.min(s.kind.speed, s.v + s.kind.push * dt);
        const c = Math.cos(s.rot), n = Math.sin(s.rot);
        s.vx = c * s.v + s.sx; s.vy = n * s.v + s.sy;
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.kind.trail) fx.stream(s.kind.trail, s.x - c * s.half, s.y - n * s.half, dt, { angle: s.rot });
        if ((s.life -= dt) <= 0 || !camera.sees(s.x, s.y, 80)) shots.remove(s);
      }
    },
    draw(g, alpha, { time, particles }) {
      sky.draw(g, time);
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
  });
  const volume = () => stage.sfx.volume(effectsVolume());
  volume();
  onSetting.add(volume);
  stage.track(shots).camera.follow(ship, { smooth: 7, lead: 0.12 });
  onTable(() => { if (hull) tune(); });
  return {
    // Changes the ship, it flies on from where it is
    ship(sprite, parts) { const s = wholeSprite(ship.sprite, sprite.name, sprite, parts); makeSprite(s); moves.look(s); moves.paint(sprite); marks = s.marks; hull = sprite.id; ready.clear(); tune(); },
    // For buttons on the screen: 'rocket', 'wave', 'roll', 'dash' or 'loop'
    ask: what => asked.add(what),
    start: () => stage.start(),
    stop: () => stage.stop()
  };
}
