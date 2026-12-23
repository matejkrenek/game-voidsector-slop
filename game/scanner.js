// The scanner of the ship, a part of its own kind (art/parts.js), made in the core of the base, which reads blueprints (blueprints.js) from the fragments around. Where those lie is in finds.js. The ship flies close to one and the key is held for a few seconds, a blow to the ship interrupts it and it begins again. A fragment that has been read is gone.
// Numbers and sounds are in the Database, table Tools.
// The HUD reads data.scan: null | { x, y: over the fragment in parts of the picture, part: 0 to 1, able: is there a scanner, inside: it is in an asteroid that has to be broken first, lost: it has just been interrupted }, drawn by ui/scan.js
import { rowOf, spriteOf } from 'engine';
import { levelOf, tuned } from '../ships/levels.js';
import FRAGMENTS, { GLOW } from '../art/fragments.js';

const SIZE = 9;   // of a fragment
const LOST = 1.2, DRIFT = 2;   // seconds for which it says that it was interrupted, pixels by which fragments sway
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createScanner(stage, pilot, field, blueprints, finds) {
  const { data, camera, fx, sfx } = stage, ship = pilot.body, tool = () => tuned('scanner', levelOf(fitted())), play = (id, at, vol = 0.8) => { if (id) sfx.play(id, { x: at.x, y: at.y, vol }); };
  let target = null, t = 0, lost = 0, health = 0, spent = false;   // target: one of finds.pieces(). t: seconds of reading, health: of the ship in the last step, spent: the key has to be pressed again
  const fitted = () => Object.values(pilot.build.parts).find(id => spriteOf(id)?.part === 'scanner'), able = () => !!fitted(), same = (a, b) => a && b && a.id === b.id && a.i === b.i && a.inside === b.inside && far(a, b) < 20;
  function stop(why) {
    if (t > 0) play(tool().off, ship);
    if (why && t > 0) { lost = LOST; spent = true; }
    t = 0;
  }
  return {
    reset() { target = null; t = lost = 0; spent = false; health = 0; data.scan = null; stage.gfx.prepare(FRAGMENTS.map(f => f.id)); sfx.prepare(['on', 'off', 'hum', 'done'].map(k => tool()[k]).filter(Boolean)); },
    // free = the ship is in the hands of the player
    update(dt, free) {
      const { reach, time } = tool(), held = stage.input.down('scan') || stage.input.way === 'touch', hit = data.hp < health - 0.01;   // on a touch screen it works by itself, like mining
      health = data.hp; lost = Math.max(0, lost - dt);
      if (!stage.input.down('scan')) spent = spent && stage.input.way === 'touch' && lost > 0;
      const all = finds.pieces(), next = free ? all.filter(p => far(p, ship) < reach + ship.r).sort((a, b) => far(a, ship) - far(b, ship))[0] ?? null : null;
      for (const p of all) if (!p.inside && far(p, ship) < 1500) field.keepOut(p.x, p.y, SIZE + 8);
      // The one that is being read stays the chosen one
      if (target) target = all.find(p => same(p, target)) ?? null;
      if (!t || !target || !free || far(target, ship) > reach + ship.r) { stop(); target = next; }
      data.scan = null;
      if (!target) return;
      if (hit) stop(true);
      if (held && !spent && able() && !target.inside) {
        if (!t) play(tool().on, ship, 0.6);
        t += dt;
        fx.hold('scan', tool().hum, { x: target.x, y: target.y, vol: 0.8, rate: 0.9 + 0.35 * t / time });
        if (t >= time) { play(tool().done, target); blueprints.find(target.id, target.i); stage.particles.play('hit', target.x, target.y); target = null; t = 0; spent = true; return; }
      } else stop();
      const p = camera.toScreen(target.x, target.y);
      data.scan = { x: p.x / camera.w, y: p.y / camera.h, part: t / time, able: able(), inside: target.inside, lost: lost > 0 };
    },
    draw(g) {
      const { time } = stage;
      g.layer('fragments', { z: -350 });
      for (const p of finds.pieces()) {
        if (p.inside || !camera.sees(p.x, p.y, 60)) continue;
        const x = p.x + Math.cos(time * 0.7 + p.turn) * DRIFT, y = p.y + Math.sin(time * 0.9 + p.turn) * DRIFT, beat = Math.max(0, Math.sin(time * 2.2 + p.turn)) ** 6;
        g.glow(x, y, 26, GLOW, { alpha: 0.18 + 0.4 * beat });
        g.sprite(p.sprite, x, y, { rot: p.turn + Math.sin(time * 0.3 + p.turn) * 0.3, flash: 0.16, flashColor: '#a8d8f0' });
        if (!t || !same(p, target)) continue;
        // A fan of light from the nose sweeps over it
        const [nx, ny] = pilot.noseAt(), { color } = tool(), a = Math.atan2(y - ny, x - nx), sweep = Math.sin(time * 7) * SIZE * 1.2;
        for (const [side, alpha] of [[-SIZE * 1.3, 0.25], [SIZE * 1.3, 0.25], [sweep, 0.8]]) g.line(nx, ny, x - Math.sin(a) * side, y + Math.cos(a) * side, color, { width: 1, alpha, add: 1 });
        g.glow(x, y, 20, color, { alpha: 0.35 });
      }
    }
  };
}
