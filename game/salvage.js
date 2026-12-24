// PROTOTYPE, not merged: taking wrecks apart with the mining beam of level II. A wreck (finds.js) is cut section by section (space/sections.js): first what hangs on the hull, then its halves. A section that is cut off drifts away and falls apart into goods (data/salvage.js).
// The reactor can be cut at any time, but it does not last long without the ship: a moment later it explodes with everything that is still on the wreck, so it goes last, or the player flies away in time.
// The beam itself is in field.js, which asks for around and calls cut(). Nothing of this is saved yet
import { makeSprite } from 'engine';
import { BEAM, LOOT, NAMES } from '../data/salvage.js';
import { zoneAt } from './zones.js';

const TIME = [0.9, 0.011], MOST = 5;   // seconds of the beam of level II for a section, and for each of its pixels, at most
const DRIFT = 1.1, AWAY = [16, 30], FUSE = 6, BLAST = 95, HARM = 45;   // seconds a section drifts before it falls apart, its speed (px/s), seconds before the reactor explodes, how far, how much it hurts
const HOT = '#ff9a3c', WHITE = '#fff2c8', COOL = 3, CORE = '#9dff3c';
const between = ([a, b]) => a + Math.random() * (b - a);

export function createSalvage(stage, pilot, field, { ruins, power, hurt }) {
  const { particles, fx, camera, sfx } = stage, ship = pilot.body;
  let known = new Map(), adrift = [], scars = [], serial = 0;
  const outer = s => s.kind !== 'hull' && s.kind !== 'core';
  function hulkOf(p) {
    if (known.has(p.key)) return known.get(p.key);
    const zone = Math.max(1, Number(zoneAt(Math.hypot(p.x, p.y))?.id) || 1), n = serial++;
    const spots = p.awake.sections.map((s, i) => {
      const id = `salvage-${n}-${i}`, full = Math.min(MOST, TIME[0] + s.area * TIME[1]) * power(), loot = LOOT[s.kind][zone - 1];
      makeSprite({ id, name: s.id, hidden: true, w: s.canvas.width, h: s.canvas.height, draw: g => g.drawImage(s.canvas, 0, 0) });
      return { ...s, i, sprite: id, health: full, full, beam: BEAM, loot, color: s.kind === 'core' ? CORE : HOT, name: NAMES[s.kind] };
    });
    stage.gfx.prepare(spots.map(s => s.sprite));
    const h = { hulk: true, key: p.key, zone, x: p.x + p.awake.x, y: p.y + p.awake.y, r: p.awake.r + 10, sprite: true, spots, fuse: null, touched: false };
    known.set(p.key, h);
    return h;
  }
  const left = h => h.spots.filter(s => s.health > 0);
  // Along its seam, k = 0 to 1
  function seamAt(h, s, k) { const q = s.seam[Math.min(s.seam.length - 1, Math.floor(k * s.seam.length))] ?? [s.x, s.y]; return [h.x + q[0], h.y + q[1]]; }
  function off(h, s, v = between(AWAY)) {
    const a = Math.atan2(s.y, s.x) + (Math.random() - 0.5) * 0.4;
    adrift.push({ h, s, x: h.x + s.x, y: h.y + s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: 0, spin: (Math.random() - 0.5) * 1.2, t: 0 });
    for (const q of s.seam) scars.push({ x: h.x + q[0], y: h.y + q[1], t: 0 });
  }
  const api = {
    get around() { return ruins().filter(p => p.kind === 'wreck' && p.awake.sections).map(hulkOf); },
    // What can be cut now: the hull only when nothing hangs on it any more
    free(h) { const all = left(h), hung = all.some(outer); return all.filter(s => s.kind !== 'hull' || !hung); },
    has: key => !!known.get(key)?.touched,
    left, seamAt,
    // A section has been cut off
    cut(h, s) {
      h.touched = true; off(h, s);
      const [x, y] = [h.x + s.x, h.y + s.y];
      fx.play('blast-snap', x, y, { scale: 0.7 });
      camera.shake(0.18);
      if (s.kind === 'core' && left(h).length) { h.fuse = FUSE; h.bang = [x, y]; particles.say('REAKTOR JE NESTABILNÍ!', x, y - 26, { color: '#ff5a4a', font: 'tiny', rise: 8, life: 2.5 }); }
    },
    reset() { known = new Map(); adrift = []; scars = []; },
    update(dt) {
      for (const o of adrift) {
        o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.spin * dt;
        if (o.t < DRIFT || o.keep) continue;
        o.done = true;
        for (const [id, n] of o.s.loot) field.spray(id, n, o.x, o.y);
        fx.play('blast-pop', o.x, o.y, { scale: 0.45 });
      }
      adrift = adrift.filter(o => !o.done);
      for (const c of scars) c.t += dt;
      scars = scars.filter(c => c.t < COOL);
      for (const h of known.values()) if (h.fuse !== null && (h.fuse -= dt) <= 0) {
        const [x, y] = h.bang, d = Math.hypot(ship.x - x, ship.y - y);
        h.fuse = null;
        for (const s of left(h)) { s.health = 0; fx.play('blast-pop', h.x + s.x, h.y + s.y); }
        fx.play('blast-core', x, y); camera.shake(1);
        if (d < BLAST) hurt(HARM * (1 - d / BLAST), x, y);
      }
    },
    draw(g) {
      const { time } = stage;
      g.layer('salvage', { z: -379 });
      for (const h of known.values()) {
        if (!camera.sees(h.x, h.y, h.r + 40)) continue;
        for (const s of h.touched ? left(h) : []) g.sprite(s.sprite, h.x + s.x, h.y + s.y);
        for (const s of left(h)) if (s.health < s.full) {
          const k = 1 - s.health / s.full, n = Math.floor(k * s.seam.length);
          for (let i = 0; i < n; i++) { const [x, y] = [h.x + s.seam[i][0], h.y + s.seam[i][1]], age = (n - i) / s.seam.length; g.rect(x - 0.5, y - 0.5, 1, 1, age < 0.2 ? WHITE : HOT, { alpha: 1 - age * 0.5 }); if (i % 5 === 0) g.glow(x, y, 6, HOT, { alpha: 0.35 * (1 - age * 0.6) }); }
        }
        if (h.fuse !== null) { const [x, y] = h.bang, beat = 0.5 + 0.5 * Math.sin(time * (8 + (FUSE - h.fuse) * 5)); g.glow(x, y, 50 + 20 * beat, '#ff5a3c', { alpha: 0.35 + 0.4 * beat }); g.ring(x, y, BLAST, '#ff5a4a', { width: 1, alpha: 0.35 + 0.35 * beat, add: 1 }); }
        else { const c = left(h).find(s => s.kind === 'core'); if (c) g.glow(h.x + c.x, h.y + c.y, 13, CORE, { alpha: 0.16 + 0.1 * Math.sin(time * 2.3) }); }
      }
      for (const c of scars) if (camera.sees(c.x, c.y, 5)) g.rect(c.x - 0.5, c.y - 0.5, 1, 1, c.t < 0.5 ? WHITE : HOT, { alpha: 1 - c.t / COOL });
      for (const o of adrift) { g.sprite(o.s.sprite, o.x, o.y, { rot: o.rot }); if (o.s.kind === 'core') g.glow(o.x, o.y, 20, CORE, { alpha: 0.6 }); else g.glow(o.x, o.y, o.s.r * 1.4, HOT, { alpha: 0.25 * Math.max(0, 1 - o.t / DRIFT) }); }
    },
    get adrift() { return adrift; }
  };
  return api;
}
