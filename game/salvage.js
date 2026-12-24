// Taking wrecks apart with the mining beam of level II. A wreck (finds.js) is cut section by section (space/sections.js): first what hangs on the hull, then its halves, the reactor the last. A section that is cut off drifts away and falls apart into goods, by the table Salvage (data/salvage.js) and the zone around.
// The reactor does not last without the ship: a few seconds after it is cut it explodes with everything that is still there, so the player has to fly away. A fragment of a blueprint is not lost by that.
// The beam itself is in field.js: it asks for `around`, `free` and `seamAt` and calls cut(). finds.js does not draw a wreck that has been cut, this does.
// state = { key of the place: ids of sections that are gone }
import { makeSprite, rowOf } from 'engine';
import { wareOf } from '../data/wares.js';
import { zoneAt } from './zones.js';
import { tr } from '../lang/index.js';

const GROWS = 0.011, MOST = 5;   // seconds of the beam of level II for each pixel of a section, for a whole one at most
const DRIFT = 1.1, AWAY = [16, 30], LOST = 3;   // seconds a section drifts before it falls apart, its speed (px/s), seconds in which a cut cools down
const WHITE = '#fff2c8', RED = '#ff5a4a', BEEP = 1;   // seconds between alarms of the reactor, faster at the end
const between = ([a, b]) => a + Math.random() * (b - a);

// ruins() = wrecks and stations around the ship, power() = of the beam of level II, hurt(damage, x, y) = the ship
export function createSalvage(stage, pilot, field, { ruins, power, hurt }) {
  const { particles, fx, sfx, camera } = stage, ship = pilot.body;
  let known = new Map(), gone = new Map(), adrift = [], scars = [], cuts = 0;   // known: wrecks around the ship, adrift: sections that were cut off, scars: hot pixels where they held, cuts: sections cut since the start
  const outer = s => s.kind !== 'hull' && s.kind !== 'core', left = h => h.spots.filter(s => s.health > 0), row = s => rowOf('salvage', s.kind);
  function wreckOf(p) {
    const zone = zoneAt(Math.hypot(p.x, p.y))?.id ?? '1', was = gone.get(p.key), { slot, sections, rest } = p.awake;
    const sprite = (name, canvas) => { const id = `salvage-${slot}-${name}`; makeSprite({ id, name, hidden: true, w: canvas.width, h: canvas.height, draw: g => g.drawImage(canvas, 0, 0) }); return id; };
    const spots = sections.map((s, i) => {
      const { beam, time, color, ['z' + zone]: gives } = row(s), full = Math.min(MOST, time + s.area * GROWS) * power();
      return { ...s, i, beam, color, sprite: sprite(i, s.canvas), full, health: was?.has(s.id) ? 0 : full, loot: Object.entries(gives ?? {}).map(([id, n]) => [id, Math.round(n)]).filter(([id, n]) => n > 0 && wareOf(id)) };
    });
    const h = { hulk: true, key: p.key, awake: p.awake, x: p.x + p.awake.x, y: p.y + p.awake.y, r: p.awake.r + 10, sprite: true, spots, rest: sprite('rest', rest), fuse: null, bang: null, beep: 0 };
    stage.gfx.prepare([...spots.map(s => s.sprite), h.rest]);
    return h;
  }
  function look() {
    const near = ruins().filter(p => p.awake.sections);
    for (const [key, h] of known) if (!near.some(p => p.key === key && p.awake === h.awake)) { if (h.fuse !== null) burst(h, false); known.delete(key); }
    for (const p of near) if (!known.has(p.key)) known.set(p.key, wreckOf(p));
  }
  const lose = (h, s) => { s.health = 0; if (!gone.has(h.key)) gone.set(h.key, new Set()); gone.get(h.key).add(s.id); };
  // The reactor explodes. seen = the ship is there
  function burst(h, seen) {
    const [x, y] = h.bang, { reach, damage } = rowOf('salvage', 'core'), d = Math.hypot(ship.x - x, ship.y - y) - ship.r / 2;
    h.fuse = null;
    for (const s of left(h)) { lose(h, s); if (seen) fx.play('blast-pop', h.x + s.x, h.y + s.y); }
    if (!seen) return;
    fx.play('blast-core', x, y);
    camera.shake(1);
    if (d < reach) hurt(damage * (1 - Math.max(0, d) / reach), x, y);
  }
  return {
    // Wrecks that can be cut, shaped like asteroids for the beam: { hulk: true, x, y, r, spots: [{ x, y, r, health, full, beam, color, kind, loot: [[good, amount]] }] }
    get around() { return [...known.values()]; },
    get cuts() { return cuts; },
    // What can be cut now: the hull only when nothing hangs on it any more, the reactor when nothing else is left on it
    free(h) { const all = left(h), hung = all.some(outer), hulls = all.some(s => s.kind === 'hull'); return all.filter(s => outer(s) || (s.kind === 'hull' ? !hung : !hung && !hulls)); },
    left,
    has: key => !!gone.get(key)?.size,
    // Where the beam burns: along the seam of a section, k = 0 to 1
    seamAt(h, s, k) { const [x, y] = s.seam[Math.min(s.seam.length - 1, Math.floor(k * s.seam.length))] ?? [s.x, s.y]; return [h.x + x, h.y + y]; },
    // The beam has cut a section off
    cut(h, s) {
      const x = h.x + s.x, y = h.y + s.y, a = Math.atan2(s.y, s.x) + (Math.random() - 0.5) * 0.4, v = between(AWAY);
      lose(h, s); cuts++;
      adrift.push({ s, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: 0, spin: (Math.random() - 0.5) * 1.2, t: 0 });
      for (const [u, w] of s.seam) scars.push({ x: h.x + u, y: h.y + w, t: 0, color: s.color });
      fx.play('blast-snap', x, y, { scale: 0.7 });
      camera.shake(0.18);
      if (s.kind !== 'core') return;
      Object.assign(h, { fuse: row(s).fuse, bang: [x, y], beep: 0 });
      particles.say(tr('REAKTOR VYBUCHNE, ULEŤ!'), x, y - 26, { color: RED, font: 'tiny', rise: 8, life: 2.5 });
    },
    // A wreck whose reactor is about to explode is saved as destroyed
    get state() { return Object.fromEntries([...gone].map(([key, ids]) => [key, known.get(key)?.fuse != null ? known.get(key).spots.map(s => s.id) : [...ids]])); },
    // After the finds
    reset(was) { known = new Map(); gone = new Map(Object.entries(was ?? {}).map(([key, ids]) => [key, new Set(ids)])); adrift = []; scars = []; cuts = 0; },
    // Behind the menu nothing is cut, but it is seen what was
    wait() { look(); },
    // After the finds
    update(dt) {
      look();
      for (const o of adrift) {
        o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.spin * dt;
        if (o.t < DRIFT) continue;
        for (const [id, n] of o.s.loot) field.spray(id, n, o.x, o.y);
        fx.play('blast-pop', o.x, o.y, { scale: 0.45 });
      }
      adrift = adrift.filter(o => o.t < DRIFT);
      for (const c of scars) c.t += dt;
      scars = scars.filter(c => c.t < LOST);
      for (const h of known.values()) {
        if (h.fuse === null) continue;
        if ((h.beep -= dt) <= 0) { sfx.play('alarm-energy', { x: h.bang[0], y: h.bang[1], vol: 0.8 }); h.beep = h.fuse > 2 ? BEEP : BEEP / 2; }
        if ((h.fuse -= dt) <= 0) burst(h, true);
      }
    },
    draw(g) {
      if (pilot.light.blind) return;
      const { time } = stage;
      g.layer('salvage', { z: -379 });
      for (const h of known.values()) {
        if (!camera.sees(h.x, h.y, h.r + 100)) continue;
        const cut = gone.get(h.key)?.size, all = left(h);
        if (cut) { g.sprite(h.rest, h.x, h.y); for (const s of all) g.sprite(s.sprite, h.x + s.x, h.y + s.y); }
        for (const s of all) if (s.health < s.full) {   // the cut so far, white where the beam is
          const n = Math.floor((1 - s.health / s.full) * s.seam.length);
          for (let i = 0; i < n; i++) { const x = h.x + s.seam[i][0], y = h.y + s.seam[i][1], age = (n - i) / s.seam.length; g.rect(x - 0.5, y - 0.5, 1, 1, age < 0.2 ? WHITE : s.color, { alpha: 1 - age * 0.5 }); if (i % 5 === 0) g.glow(x, y, 6, s.color, { alpha: 0.35 * (1 - age * 0.6) }); }
        }
        const core = all.find(s => s.kind === 'core');
        if (core) g.glow(h.x + core.x, h.y + core.y, 13, core.color, { alpha: 0.16 + 0.1 * Math.sin(time * 2.3) });
        if (h.fuse === null) continue;
        const [x, y] = h.bang, { fuse, reach } = rowOf('salvage', 'core'), beat = 0.5 + 0.5 * Math.sin((fuse - h.fuse) * (8 + (fuse - h.fuse) * 2.5));
        g.glow(x, y, 50 + 20 * beat, RED, { alpha: 0.35 + 0.4 * beat }); g.ring(x, y, reach, RED, { width: 1, alpha: 0.35 + 0.35 * beat, add: 1 });
      }
      for (const c of scars) if (camera.sees(c.x, c.y, 5)) g.rect(c.x - 0.5, c.y - 0.5, 1, 1, c.t < 0.5 ? WHITE : c.color, { alpha: 1 - c.t / LOST });
      for (const o of adrift) { g.sprite(o.s.sprite, o.x, o.y, { rot: o.rot }); g.glow(o.x, o.y, o.s.r * 1.4, o.s.color, { alpha: 0.3 * Math.max(0, 1 - o.t / DRIFT) }); }
    }
  };
}
