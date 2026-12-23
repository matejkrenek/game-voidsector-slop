// Trying a ship out: flying, shooting from its own guns and the shockwave in an empty space. Nothing else is here. All its numbers are in the Database (data/)
import { createBackdrop2d, createPool, createStage2d, effectOf, onTable, rowOf } from 'engine';
import { effectsVolume, onSetting } from '../ui/data.js';
import { flightOf } from './build.js';
import { craftSprite, createCraft, drawCraft, flamesOf, moveShot, placeOn, shootFrom, steer } from './craft.js';
import { effectAt, effectsOf, isRocket, weaponAt } from './weapons.js';

export function createFlight(host) {
  const ship = createCraft({ rot: -Math.PI / 2, prot: -Math.PI / 2, sprite: 'flown-ship' }), shots = createPool();
  const sky = createBackdrop2d([{ parallax: 0.15, count: 9, size: [1, 1], colors: ['#2c4038', '#3c5a4c'] }, { parallax: 0.4, count: 4, size: [1, 2], colors: ['#48705c', '#6a9a80'] }], 'flight');
  let hull = null, fly = null, shock = null, wave = 0, burning = false, asked = new Set();

  // The numbers of the ship and its ability, read again after every change in the Database
  function tune() {
    fly = flightOf(hull)[1]; shock = rowOf('abilities', 'shockwave');
    stage.sfx.prepare(['engine-start', 'engine-off', ...effectsOf(ship.marks).map(id => effectOf(id)?.sound)]);
  }
  function shoot(m, i, fx, camera) {
    const w = weaponAt(m);
    ship.ready.set(m.path + '/' + i, stage.time + w.every);
    shootFrom(ship, m, w, shots, fx.play);
    if (w.kick) camera.shake(w.kick);
  }
  const stage = createStage2d(host, {
    height: 270, background: '#060a0c', bloom: 0.5, live: [], hearing: { reach: 900 },
    actions: { fire: ['Space', 'Mouse0', 'Pad7', 'Pad0'], rocket: ['KeyF', 'Mouse2', 'Pad6', 'Pad2'], wave: ['KeyQ', 'Pad3'] },
    update(dt, { input, fx, camera, time }) {
      Object.assign(ship, { px: ship.x, py: ship.y, prot: ship.rot });
      const stick = input.fingers.find(f => f.stick === 'move') && input.move;   // a finger: the ship turns to where it points
      let turn = input.down('right') - input.down('left'), push = +input.down('up');
      if (stick) { const d = Math.atan2(stick.y, stick.x) - ship.rot; turn = Math.max(-1, Math.min(1, Math.atan2(Math.sin(d), Math.cos(d)) * 4)); push = Math.hypot(stick.x, stick.y); }
      // The engine is heard to catch and to go out, a short tap on the key only catches
      const engine = flamesOf(ship).length > 0;
      if (engine && push > 0.05 && !burning && ship.thrust < 0.05) { burning = true; stage.sfx.play('engine-start', { x: ship.x, y: ship.y, vol: 0.7 }); }
      if (burning && !(push > 0.05)) { burning = false; if (engine && ship.thrust > 0.8) stage.sfx.play('engine-off', { x: ship.x, y: ship.y, vol: 0.7 }); }
      steer(ship, fly, dt, { turn, push, brake: input.down('down') && !stick });
      ship.lit = Math.max(0, ship.lit - dt * 4);

      const want = { gun: input.down('fire') || !!input.aim, rocket: input.down('rocket') || asked.delete('rocket') };
      ship.marks.forEach((m, i) => {
        if (m.name === 'muzzle') { if (want[isRocket(m) ? 'rocket' : 'gun'] && time >= (ship.ready.get(m.path + '/' + i) ?? 0)) shoot(m, i, fx, camera); }
        else if (ship.thrust > 0.05 && effectAt(m)) { const [x, y] = placeOn(ship, m); fx.stream(effectAt(m), x, y, dt * ship.thrust, { angle: ship.rot, vx: ship.vx, vy: ship.vy, level: ship.thrust }); fx.animate(m.name, x, y, ship.thrust); }
      });
      if ((input.hit('wave') || asked.delete('wave')) && time >= wave) {
        wave = time + shock.every; ship.lit = 1;
        if (effectOf(shock.effect)) fx.play(shock.effect, ship.x, ship.y, { vx: ship.vx, vy: ship.vy });
        camera.shake(shock.kick);
      }
      for (const s of shots) {
        moveShot(s, dt, fx.stream);
        if (s.life <= 0 || !camera.sees(s.x, s.y, 80)) shots.remove(s);
      }
    },
    draw(g, alpha, { time, particles }) {
      sky.draw(g, time);
      g.layer('particles'); particles.draw(g);
      g.layer('shots'); for (const s of shots) g.object(s, alpha);
      g.layer('ship');
      drawCraft(g, ship, alpha, time, { flashColor: '#7af0a4' });
    }
  });
  const volume = () => stage.sfx.volume(effectsVolume());
  volume();
  onSetting.add(volume);
  stage.track(shots).camera.follow(ship, { smooth: 7, lead: 0.12 });
  onTable(() => { if (hull) tune(); });
  return {
    // Changes the ship, it flies on from where it is
    ship(sprite, parts) { ship.marks = craftSprite(ship.sprite, sprite, parts).marks; hull = sprite.id; ship.ready.clear(); tune(); },
    // For buttons on the screen: 'rocket' or 'wave'
    ask: what => asked.add(what),
    start: () => stage.start(),
    stop: () => stage.stop()
  };
}
