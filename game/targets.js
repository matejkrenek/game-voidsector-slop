// Enemies to shoot at: they stand still. Once armed (the debug menu) they turn to the nearest of the player and allies and shoot from their own guns, by the numbers of the Database. How much they endure is in the Database (data/enemies.js), what a shot takes in data/weapons.js.
// The shield is taken first. Numbers of the damage fly off, below the ship is what is left
import { compose, createPool, rowOf, rowsOf } from 'engine';
import { hullOf, openBuilds } from '../ships/build.js';
import { craftSprite, createCraft, drawCraft, moveShot, shootFrom } from '../ships/craft.js';
import { weaponAt } from '../ships/weapons.js';
import { drawHealth, meets } from './hits.js';

const GAP = 45, NUMBER = 0.8;   // how far in front of the player they appear; how long a number is seen, in seconds
const AIM = 0.2, WARMUP = 0.6;   // how exactly they have to aim before they shoot, in radians; how long after being armed or added they wait
const SHIELD = '#8ae0ff', HEALTH = '#ff4d40', INK = '#ffe0d8', OURS = '#ffb52e';   // OURS: damage of the player and allies

// ours(): whom they shoot at, each { body, hurt(damage, x, y), evades (shots pass it now), dead }
// lost() = the player has destroyed one
export function createTargets(stage, ours, lost = () => {}) {
  const pool = createPool(), fire = createPool(), builds = openBuilds();
  let numbers = [], armed = false;
  stage.track(pool, fire);
  const known = () => rowsOf('enemies').filter(e => hullOf(e.hull));
  function hurt(t, damage, x, y, mine = true) {
    if (t.dead || !(damage > 0)) return;
    const shielded = Math.min(t.shield, damage);
    t.shield -= shielded; t.health -= damage - shielded; if (t.lit < 0.1) t.lit = 0.6;
    number(damage, x, y, shielded ? SHIELD : INK);
    if (shielded) { stage.particles.play('hit', x, y); stage.sfx.play(t.shield > 0 ? 'hit-shield' : 'shield-down', { x, y }); } else stage.fx.play('hit', x, y);
    if (t.health > 0) return;
    pool.remove(t);
    if (mine) lost();
    const scale = Math.max(0.8, t.r / 16);
    if (t.boss) { stage.particles.play('explosion', t.x, t.y, { scale }); stage.sfx.play('explosion-large', { x: t.x, y: t.y }); if (stage.camera.sees(t.x, t.y, t.r)) stage.camera.shake(0.7); } else stage.fx.play('explosion', t.x, t.y, { scale });
  }
  const number = (damage, x, y, color) => numbers.push({ x: x + (Math.random() - 0.5) * 10, y: y - 6, left: NUMBER, text: String(Math.round(damage * 10) / 10), color });
  const nearest = t => ours().reduce((best, o) => { const d = o.dead ? Infinity : Math.hypot(o.body.x - t.x, o.body.y - t.y); return d < best[0] ? [d, o.body] : best; }, [Infinity, null])[1];
  // Turns to the nearest one and shoots with everything that is ready
  function attack(t, dt) {
    const body = nearest(t);
    if (!body) return;
    const row = rowOf('enemies', t.enemy), to = Math.atan2(body.y - t.y, body.x - t.x), turn = Math.atan2(Math.sin(to - t.rot), Math.cos(to - t.rot)), most = row.turn * dt;
    t.rot += Math.max(-most, Math.min(most, turn));
    if (stage.time < t.calm || Math.abs(turn) > AIM || Math.hypot(body.x - t.x, body.y - t.y) > row.sight) return;
    t.marks.forEach((m, i) => {
      if (m.name !== 'muzzle' || stage.time < (t.ready.get(i) ?? 0)) return;
      const w = weaponAt(m);
      t.ready.set(i, stage.time + w.every / row.firing);
      shootFrom(t, m, w, fire, stage.fx.play, { damage: (w.damage ?? 10) * row.damage });
    });
  }
  return {
    pool, fire, hurt, known,
    get armed() { return armed; },
    // Whether they shoot. Called again it gives the player a moment
    arm(yes = armed) { armed = yes; fire.clear(); for (const t of pool) t.calm = stage.time + WARMUP; },
    // The whole ship as a picture, nose up
    picture(id) { const hull = hullOf(rowOf('enemies', id).hull); return compose(hull, builds.get(hull).parts).canvas; },
    // Puts an enemy in front of a ship, next to those who already stand there
    add(id, ship) {
      const row = rowOf('enemies', id), hull = hullOf(row.hull), s = craftSprite('target-' + id, hull, builds.get(hull).parts), r = Math.max(s.w, s.h) / 2;
      let x, y;
      for (let i = 0; i < 60; i++) {   // in front, then to the sides, then farther
        const angle = ship.rot + Math.ceil(i % 7 / 2) * (i % 2 ? 1 : -1) * 0.45, d = GAP + r + Math.floor(i / 7) * 45;
        x = ship.x + Math.cos(angle) * d; y = ship.y + Math.sin(angle) * d;
        if (pool.list.every(o => o.dead || Math.hypot(o.x - x, o.y - y) > o.r + r + 8)) break;
      }
      const rot = Math.atan2(ship.y - y, ship.x - x);
      return pool.add(createCraft({ x, y, rot, enemy: id, sprite: s.id, marks: s.marks, calm: stage.time + WARMUP, r, reach: Math.hypot(s.w, s.h) / 2, boss: row.kind === 'boss', health: row.health, most: row.health, shield: row.shield, cover: row.shield }));
    },
    clear() { pool.clear(); fire.clear(); numbers = []; },
    // Everything a wave from x, y reaches
    wave(x, y, { radius, damage }) { for (const t of pool) if (Math.hypot(t.x - x, t.y - y) < radius + t.r * 0.6) hurt(t, damage, t.x, t.y); },
    // pools = shots of the player first, then of allies, after they moved
    update(dt, ...pools) {
      for (const shots of pools) for (const s of shots) {
        if (s.dead) continue;
        for (const t of pool) {
          const at = !t.dead && meets(t, s);
          if (at) { shots.remove(s); hurt(t, s.kind.damage ?? 10, ...at, shots === pools[0]); break; }
        }
      }
      for (const t of pool) if (armed && !t.dead) attack(t, dt);
      for (const s of fire) {
        moveShot(s, dt, stage.fx.stream);
        let at = null;
        for (const o of ours()) if (!o.dead && !o.evades && (at = meets(o.body, s))) { fire.remove(s); o.hurt(s.damage, ...at); number(s.damage, ...at, OURS); break; }
        if (at) continue;
        if (s.life <= 0) fire.remove(s);   // allies fight out of the picture too
      }
      for (const t of pool) { t.lit = Math.max(0, t.lit - dt * 7); const slow = Math.exp(-2.2 * dt); t.x += t.vx * dt; t.y += t.vy * dt; t.vx *= slow; t.vy *= slow; }   // thrown by a crash (crash.js)
      for (const n of numbers) { n.left -= dt; n.y -= 26 * dt; }
      numbers = numbers.filter(n => n.left > 0);
    },
    draw(g, alpha) {
      g.layer('targets', { z: -100 });   // over the background, under shots and sparks
      for (const t of pool) if (g.camera.sees(t.x, t.y, t.reach)) drawCraft(g, t, alpha, stage.time);
      g.layer('shots'); for (const s of fire) g.object(s, alpha);
      g.layer('target-marks', { z: 1000 });
      for (const t of pool) drawHealth(g, t, HEALTH, { ink: INK, shield: SHIELD });
      for (const n of numbers) g.text(n.text, n.x, n.y, { font: 'small', color: n.color, edge: 'none', alpha: Math.min(1, n.left * 3) });
    }
  };
}
