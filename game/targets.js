// Enemies to shoot at: they stand still. Once armed (the debug menu) they turn to the player and shoot from their own guns, by the numbers of the Database. How much they endure is in the Database (data/enemies.js), what a shot takes in data/weapons.js.
// A shot hits what is drawn, not a circle around it. The shield is taken first. Numbers of the damage fly off, below the ship is what is left
import { compose, createPool, rowOf, rowsOf, spriteOf } from 'engine';
import { hullOf, openBuilds } from '../ships/build.js';
import { craftSprite, createCraft, drawCraft, moveShot, shootFrom } from '../ships/craft.js';
import { weaponAt } from '../ships/weapons.js';

const GAP = 45, NUMBER = 0.8;   // how far in front of the player they appear; how long a number is seen, in seconds
const AIM = 0.2, WARMUP = 0.6;   // how exactly they have to aim before they shoot, in radians; how long after being armed or added they wait
const SHIELD = '#8ae0ff', HEALTH = '#ff4d40', INK = '#ffe0d8', OURS = '#ffb52e';   // OURS: damage of the player

// player: { body, hurt(damage, x, y), evades (shots pass it now), dead }
export function createTargets(stage, player) {
  const pool = createPool(), fire = createPool(), builds = openBuilds(), masks = new WeakMap();
  let numbers = [], armed = false;
  stage.track(pool, fire);
  const known = () => rowsOf('enemies').filter(e => hullOf(e.hull));
  // Which points of the ship, nose to the right, are not empty
  function maskOf(s) {
    const old = masks.get(s);
    if (old) return old;
    const c = document.createElement('canvas');
    c.width = s.w; c.height = s.h;
    const g = c.getContext('2d', { willReadFrequently: true });
    s.draw(g);
    const { data } = g.getImageData(0, 0, s.w, s.h);
    const mask = { w: s.w, h: s.h, reach: Math.hypot(s.w, s.h) / 2, full: (x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h && data[(y * s.w + x) * 4 + 3] > 0 };
    masks.set(s, mask);
    return mask;
  }
  // Where the path of a shot in this step meets the ship: [x, y] or null
  function meets(t, s) {
    const m = maskOf(spriteOf(t.sprite)), dx = s.x - s.px, dy = s.y - s.py, far = Math.hypot(dx, dy), k = far ? Math.max(0, Math.min(1, ((t.x - s.px) * dx + (t.y - s.py) * dy) / (far * far))) : 0;
    if (Math.hypot(s.px + dx * k - t.x, s.py + dy * k - t.y) > m.reach + s.r) return null;
    const c = Math.cos(t.rot), n = Math.sin(t.rot), steps = Math.max(1, Math.ceil(far + s.r)), ux = Math.cos(s.rot), uy = Math.sin(s.rot);
    for (let i = 0; i <= steps; i++) {   // from where the shot was to its tip now
      const x = s.px + (dx + ux * s.r) * i / steps, y = s.py + (dy + uy * s.r) * i / steps, u = x - t.x, v = y - t.y;
      if (m.full(Math.floor(u * c + v * n + m.w / 2), Math.floor(v * c - u * n + m.h / 2))) return [x, y];
    }
    return null;
  }
  function hurt(t, damage, x, y) {
    if (t.dead || !(damage > 0)) return;
    const shielded = Math.min(t.shield, damage);
    t.shield -= shielded; t.health -= damage - shielded; if (t.lit < 0.1) t.lit = 0.6;
    number(damage, x, y, shielded ? SHIELD : INK);
    if (shielded) { stage.particles.play('hit', x, y); stage.sfx.play(t.shield > 0 ? 'hit-shield' : 'shield-down', { x, y }); } else stage.fx.play('hit', x, y);
    if (t.health > 0) return;
    pool.remove(t);
    const scale = Math.max(0.8, t.r / 16);
    if (t.boss) { stage.particles.play('explosion', t.x, t.y, { scale }); stage.sfx.play('explosion-large', { x: t.x, y: t.y }); stage.camera.shake(0.7); } else stage.fx.play('explosion', t.x, t.y, { scale });
  }
  const number = (damage, x, y, color) => numbers.push({ x: x + (Math.random() - 0.5) * 10, y: y - 6, left: NUMBER, text: String(Math.round(damage * 10) / 10), color });
  // Turns to the player and shoots with everything that is ready
  function attack(t, dt) {
    const { body } = player, row = rowOf('enemies', t.enemy), to = Math.atan2(body.y - t.y, body.x - t.x), turn = Math.atan2(Math.sin(to - t.rot), Math.cos(to - t.rot)), most = row.turn * dt;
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
    // shots = the pool of the player's shots, after they moved
    update(dt, shots) {
      for (const s of shots) {
        if (s.dead) continue;
        for (const t of pool) {
          const at = !t.dead && meets(t, s);
          if (at) { shots.remove(s); hurt(t, s.kind.damage ?? 10, ...at); break; }
        }
      }
      for (const t of pool) if (armed && !t.dead && !player.dead) attack(t, dt);
      for (const s of fire) {
        moveShot(s, dt, stage.fx.stream);
        const at = !player.dead && !player.evades && meets(player.body, s);
        if (at) { fire.remove(s); player.hurt(s.damage, ...at); number(s.damage, ...at, OURS); }
        else if (s.life <= 0 || !stage.camera.sees(s.x, s.y, 200)) fire.remove(s);
      }
      for (const t of pool) t.lit = Math.max(0, t.lit - dt * 7);
      for (const n of numbers) { n.left -= dt; n.y -= 26 * dt; }
      numbers = numbers.filter(n => n.left > 0);
    },
    draw(g, alpha) {
      g.layer('targets', { z: -100 });   // over the background, under shots and sparks
      for (const t of pool) if (g.camera.sees(t.x, t.y, t.reach)) drawCraft(g, t, alpha, stage.time);
      g.layer('shots'); for (const s of fire) g.object(s, alpha);
      g.layer('target-marks', { z: 1000 });
      for (const t of pool) {
        const w = Math.max(24, Math.min(60, t.r * 1.6)), x = t.x - w / 2, y = t.y + t.r + 7;
        if (!g.camera.sees(t.x, y, w)) continue;
        if (t.cover) { g.rect(x, y - 3, w, 2, SHIELD, { alpha: 0.2 }); g.rect(x, y - 3, w * t.shield / t.cover, 2, SHIELD); }
        g.rect(x, y, w, 2, HEALTH, { alpha: 0.25 }); g.rect(x, y, w * t.health / t.most, 2, HEALTH);
        g.text(Math.ceil(t.health + t.shield), t.x, y + 10, { font: 'small', color: INK, edge: 'none', alpha: 0.9 });
      }
      for (const n of numbers) g.text(n.text, n.x, n.y, { font: 'small', color: n.color, edge: 'none', alpha: Math.min(1, n.left * 3) });
    }
  };
}
