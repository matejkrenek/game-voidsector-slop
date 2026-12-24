// Ships that defend a base of the enemy on a planet (landmarks.js). When the player flies low over it they start from its pads (art/landmarks/enemies.js), a few at once, until all of them are destroyed. Then the base stays silent for good.
// Which ones they are and how strong is given by the zone of the planet (the table Zones). Whoever flies high or far away is left alone, and those that were in the air wait there for the next time.
import { rowsOf } from 'engine';
import { createRefill } from './refill.js';
import { createTargets } from './targets.js';

const NEAR = 330, LOST = 1100;   // from how near its edge a base sees the ship, how far from the ship its ships give up (px of the low map)
const FIRST = 0.5, EVERY = 2.4, SIGHT = 1100;   // seconds before the first start and between others, how far they see
const RISES = 1.1, SPEED = 90;   // seconds in which a ship gets up from its pad, how fast it flies off
const ELITE = 0.35;   // the last part of them are ships of large bases (`guards` of the zone)
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// lost(id) = one of the ships of this base has been destroyed, left(id) = how many are there still
export function createGarrison(stage, pilot, visiting, field, { player, blasts, left, lost }) {
  const ship = pilot.body, refill = createRefill(stage);
  let base = null, wait = 0, hot = false;   // base: { id, row, pads, zone, r, x, y } of the planet under the ship, x, y = the copy of it next to the ship. hot = its ships are after the player
  const targets = createTargets(stage, { around: () => [], toss: field.toss, drawBeam() {}, seek: () => null, has: () => false, reach: 0 }, blasts, () => [player], e => { refill(e); if (base) lost(base.id); });
  const flying = () => targets.pool.list.filter(e => !e.dead);
  function start() {
    const { row, zone, pads } = base, rest = left(base.id), all = Object.entries(rest <= row.ships * ELITE ? zone.guards : zone.crew).filter(([id, n]) => n > 0 && targets.known().some(e => e.id === id)), sum = all.reduce((n, [, v]) => n + v, 0);
    let pick = Math.random() * sum;
    const id = all.find(([, n]) => (pick -= n) < 0)?.[0] ?? targets.known().find(e => e.kind !== 'boss')?.id;
    // A pad that is free, rather one that the ship is not over
    const free = pads.map(([x, y]) => ({ x: base.x + x, y: base.y + y })).filter(p => flying().every(e => far(e, p) > 60)), away = free.filter(p => far(p, ship) > 130), list = away.length ? away : free;
    if (!id || !list.length) return;
    const at = list[Math.floor(Math.random() * list.length)], rot = Math.atan2(ship.y - at.y, ship.x - at.x), e = targets.add(id, ship, { ...at, rot, den: base, tough: zone.tough, fierce: zone.fierce });
    Object.assign(e, { sight: SIGHT, born: stage.time, calm: stage.time + RISES, vx: Math.cos(rot) * SPEED, vy: Math.sin(rot) * SPEED });
    stage.fx.play('light-arrive', at.x, at.y, { scale: 0.5 });
  }
  return {
    targets,
    // Is there a base on this planet, so that the ship can be hit here?
    get on() { return !!base; },
    // Is it after the ship?
    get hot() { return hot; },
    // The ship is on its way to a planet with a base
    begin(next) { base = { ...next, x: 0, y: 0 }; hot = false; wait = FIRST; for (const id of new Set([...Object.keys(base.zone.crew), ...Object.keys(base.zone.guards)])) if (rowsOf('enemies').some(e => e.id === id)) targets.expect(id); stage.sfx.prepare(['contact-enemy']); stage.music.prepare(['fight']); },
    end() { base = null; hot = false; targets.clear(); },
    wave(x, y, power) { targets.wave(x, y, power); },
    // After the ship has moved. x, y = where the base is now, low = is the ship low enough
    update(dt, x, y, low) {
      if (!base) return;
      Object.assign(base, { x, y });
      const rest = left(base.id), was = hot, d = far(base, ship), all = flying();
      if (!low) { if (all.length) targets.clear(); hot = false; wait = FIRST; } else {
        for (const e of all) if (far(e, ship) > LOST) targets.pool.remove(e);
        hot = !player.dead && (all.length > 0 || rest > 0 && d < base.r + NEAR);
        if (hot && !was) stage.sfx.play('contact-enemy');
        if (hot && d < base.r + NEAR * 2 && (wait -= dt) <= 0 && all.length < Math.min(rest, base.row.once)) { wait = EVERY; start(); }
        targets.update(dt, pilot.shots);
      }
      if (was !== hot) visiting.tell();
    },
    draw(g, alpha) {
      if (!base || !visiting.low) return;
      g.layer('garrison-shadows', { z: -62 });
      for (const e of flying()) { const k = Math.min(1, (stage.time - (e.born ?? 0)) / RISES); g.sprite(e.sprite, e.x + 14 * k, e.y + 22 * k, { rot: e.rot, tint: '#000000', alpha: 0.34 }); }
      targets.draw(g, alpha, !visiting.ground);
    }
  };
}
