// Enemies. Small ones live a life of their own (roam.js) around the place where they appeared: they mine ore and take it away, fly around, and attack the player and allies whom they see, each kind in its own style (hunt.js), with the maneuvers of the player. Who is hit calls those nearby. Bosses only stand, turn to the nearest and shoot so far. The debug menu can stop all of them, then they are only something to shoot at. How much they endure is in the Database (data/enemies.js), what a shot takes in data/weapons.js.
// The shield is taken first. Numbers of the damage fly off, below the ship is what is left
import { compose, createPool, random, rowOf, rowsOf } from 'engine';
import { hullOf, openBuilds } from '../ships/build.js';
import { craftAhead, craftSprite, createCraft, drawCraft, moveShot, shootFrom } from '../ships/craft.js';
import { createMoves } from '../ships/moves.js';
import { weaponAt } from '../ships/weapons.js';
import { between, createHelm } from './helm.js';
import { drawHealth, meets } from './hits.js';
import { createHunt, fighter } from './hunt.js';
import { createRoam, heldBy, taste } from './roam.js';

const GAP = 45, NUMBER = 0.8;   // how far in front of the player they appear; how long a number is seen, in seconds
const AIM = 0.2, WARMUP = 0.6;   // how exactly they have to aim before they shoot, in radians; how long after being armed or added they wait
const FIERCE = 1.2, CALLS = 320;   // how much more than others small ones like to fight than to mine, from how far they come to help (px)
const SHIELD = '#8ae0ff', HEALTH = '#ff4d40', INK = '#ffe0d8', OURS = '#ffb52e';   // OURS: damage of the player and allies

// blasts = how they are destroyed (ships/blast.js). ours(): whom they shoot at, each { body, hurt(damage, x, y), evades (shots pass it now), hidden (nobody looks for it), dead }
// A boss with `mind` { update(dt), draw(g) } lives by it (arena.js) instead of only turning and shooting, with `moves` it flies by helm.js too, `guarded` = nothing hurts it now.
// lost(t) = the player has destroyed one, deliver(t) = one with a home has brought ore there (strongholds.js)
export function createTargets(stage, field, blasts, ours, lost = () => {}, deliver) {
  const pool = createPool(), fire = createPool(), builds = openBuilds();
  let numbers = [], armed = true;
  stage.track(pool, fire);
  const known = () => rowsOf('enemies').filter(e => hullOf(e.hull));
  const helm = createHelm(stage, field), hunt = createHunt(stage, helm, fire), roam = createRoam(stage, null, field, { fly: helm.fly, ...hunt, tell() {}, deliver });
  // Whom they can attack, as something with a place and a speed
  const preys = new WeakMap();
  function prey(o) {
    if (!preys.has(o)) preys.set(o, Object.defineProperties({}, { ...Object.fromEntries(['x', 'y', 'vx', 'vy', 'rot', 'r'].map(k => [k, { get: () => o.body[k] }])), dead: { get: () => o.dead || !!o.hidden } }));
    return preys.get(o);
  }
  function hurt(t, damage, x, y, mine = true) {
    if (t.dead || !(damage > 0)) return;
    if (t.guarded) { stage.particles.play('scrape', x, y, { angle: Math.random() * 7 }); if (stage.time > (t.rang ?? 0)) { t.rang = stage.time + 0.12; stage.sfx.play('hit-shield', { x, y, vol: 0.5, rate: 0.7 }); } return; }
    const shielded = Math.min(t.shield, damage);
    t.shield -= shielded; t.health -= damage - shielded; if (t.lit < 0.1) t.lit = 0.6;
    number(damage, x, y, shielded ? SHIELD : INK);
    if (shielded) { stage.particles.play('hit', x, y); stage.sfx.play(t.shield > 0 ? 'hit-shield' : 'shield-down', { x, y }); } else stage.fx.play('hit', x, y);
    if (t.moves) for (const o of pool) if (o.moves && Math.hypot(o.x - t.x, o.y - t.y) < CALLS) { if (stage.time > o.hit + 1) o.think = 0; o.hit = stage.time; }
    if (t.health > 0) return;
    pool.remove(t);
    for (const [id, n] of Object.entries(spoils(t))) for (let left = n; left > 0; left -= 3) field.toss(id, Math.min(3, left), t, { x: t.x + between(-1, 1), y: t.y + between(-1, 1) });   // what it has mined stays there, and pieces of the ship itself
    if (mine) lost(t);
    blasts.play(t, { kick: t.boss ? 0.9 : 0.25 });
  }
  // What is left of one: its hold, and `amount` of what is in `drops`, more from a stronger one
  function spoils(t) {
    const row = rowOf('enemies', t.enemy), load = { ...t.hold }, mix = Object.entries(row?.drops ?? {}).filter(([id, n]) => n > 0 && rowOf('materials', id)), rnd = random(Math.random());
    for (let n = mix.length ? Math.round((row.amount ?? 0) * (t.tough ?? 1)) : 0; n > 0; n--) { const id = rnd.weighted(mix); load[id] = (load[id] ?? 0) + 1; }
    return load;
  }
  const number = (damage, x, y, color) => numbers.push({ x: x + (Math.random() - 0.5) * 10, y: y - 6, left: NUMBER, text: String(Math.round(damage * 10) / 10), color });
  const nearest = t => ours().reduce((best, o) => { const d = o.dead || o.hidden ? Infinity : Math.hypot(o.body.x - t.x, o.body.y - t.y); return d < best[0] ? [d, o.body] : best; }, [Infinity, null])[1];
  // A step of a small one
  function live(t, dt, foes, small, others, shots) {
    const before = t.beam?.t;
    if (armed) for (const s of shots) helm.dodge(t, s, rowOf('enemies', t.enemy).dodge);
    helm.ride(t, dt, () => armed ? roam.update(t, dt, foes, small) : helm.fly(t, dt, { x: t.x, y: t.y }), others);
    if (t.beam?.t === before) t.beam = null;
  }
  // Bosses: turns to the nearest one and shoots with everything that is ready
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
    pool, fire, hurt, known, number,
    get armed() { return armed; },
    // Whether they live and shoot. Called again it gives the player a moment
    arm(yes = armed) { armed = yes; fire.clear(); for (const t of pool) t.calm = stage.time + WARMUP; },
    // Who attacks somebody of the list (as in `ours`) now. Bosses attack everybody they see, `wide` = how many times farther they are still counted
    after(list, wide = 1) {
      if (!armed) return [];
      const them = new Set(list.map(prey));
      return pool.list.filter(t => !t.dead && (t.boss ? list.some(o => !o.dead && !o.hidden && Math.hypot(o.body.x - t.x, o.body.y - t.y) < rowOf('enemies', t.enemy).sight * wide) : t.job?.kind === 'fight' && them.has(t.job.foe) && !t.job.foe.dead));
    },
    // The whole ship as a picture, nose up
    picture(id) { const hull = hullOf(rowOf('enemies', id).hull); return compose(hull, builds.get(hull).parts).canvas; },
    // Puts an enemy in front of a ship, next to those who already stand there, or to a place = { x, y, rot, den: around what it lives, home: its building, tough, fierce: how many times more health and damage it has, craft: { hull, parts, look(sprite) } instead of the ship of its row }
    add(id, ship, place) {
      const row = rowOf('enemies', id), hull = place?.craft?.hull ?? hullOf(row.hull), s = craftSprite('target-' + id, hull, place?.craft?.parts ?? builds.get(hull).parts, place?.craft?.look), r = Math.max(s.w, s.h) / 2, tough = place?.tough ?? 1, health = Math.round(row.health * tough), shield = Math.round(row.shield * tough);
      craftAhead(stage, s);
      let { x, y } = place ?? {};
      if (!place) for (let i = 0; i < 60; i++) {   // in front, then to the sides, then farther
        const angle = ship.rot + Math.ceil(i % 7 / 2) * (i % 2 ? 1 : -1) * 0.45, d = GAP + r + Math.floor(i / 7) * 45;
        x = ship.x + Math.cos(angle) * d; y = ship.y + Math.sin(angle) * d;
        if (pool.list.every(o => o.dead || Math.hypot(o.x - x, o.y - y) > o.r + r + 8)) break;
      }
      const rot = place?.rot ?? Math.atan2(ship.y - y, ship.x - x);
      const t = createCraft({ x, y, rot, enemy: id, sprite: s.id, marks: s.marks, calm: stage.time + WARMUP, r, reach: Math.hypot(s.w, s.h) / 2, boss: row.kind === 'boss', health, most: health, shield, cover: shield, tough, power: place?.fierce ?? 1 });
      if (t.boss) return pool.add(t);
      Object.assign(t, { r: Math.max(s.w, s.h) * 0.4, fly: row, jets: Math.min(95, row.push * 0.45), helm: 0, rest: 0, seen: new WeakSet(), nose: s.w / 2 - 1, armed: s.marks.some(m => m.name === 'muzzle'),
        den: place?.den ?? { x, y }, home: place?.home ?? null, errand: false, sight: row.sight, weak: 0, job: null, think: 0, hit: -9, done: new WeakSet(), beam: null, hold: {}, carries: row.cargo, ...taste(), ...fighter() });
      t.fierce += FIERCE;
      t.moves = createMoves(t, { shakes: false });
      t.moves.look(s); t.moves.paint(hull);
      Object.defineProperties(t, { room: { get: () => t.carries - heldBy(t) }, evades: { get: () => t.moves.now === 'roll' || t.moves.now === 'loop' } });   // shots pass it then, like the player
      return pool.add(t);
    },
    // Gets the pictures of an enemy ready before it is met
    expect(id) { const hull = hullOf(rowOf('enemies', id).hull); if (hull) craftAhead(stage, craftSprite('target-' + id, hull, builds.get(hull).parts)); },
    clear() { pool.clear(); fire.clear(); numbers = []; },
    // Everything a wave from x, y reaches
    wave(x, y, { radius, damage }) { for (const t of pool) if (Math.hypot(t.x - x, t.y - y) < radius + t.r * 0.6) hurt(t, damage, t.x, t.y); },
    // pools = shots of the player first, then of allies and turrets, after they moved
    update(dt, ...pools) {
      for (const shots of pools) for (const s of shots) {
        if (s.dead) continue;
        for (const t of pool) {
          const at = !t.dead && !t.evades && meets(t, s);
          if (at) { shots.remove(s); hurt(t, s.damage ?? s.kind.damage ?? 10, ...at, shots === pools[0]); break; }
        }
      }
      const foes = ours().map(prey).filter(o => !o.dead), small = pool.list.filter(t => t.moves && !t.boss && !t.dead), others = [...pool, ...ours().filter(o => !o.dead).map(o => o.body)];
      for (const t of pool) if (!t.dead) { if (t.mind) t.mind.update(dt); else if (t.moves) live(t, dt, foes, small, others, pools); else if (armed) attack(t, dt); }
      for (const s of fire) {
        moveShot(s, dt, stage.fx.stream);
        let at = null;
        for (const o of ours()) if (!o.dead && !o.evades && (at = meets(o.body, s))) { fire.remove(s); o.hurt(s.damage, ...at); number(s.damage, ...at, OURS); break; }
        if (at) continue;
        if (s.life <= 0) fire.remove(s);   // allies fight out of the picture too
      }
      for (const t of pool) if (!t.moves) { t.lit = Math.max(0, t.lit - dt * 7); const slow = Math.exp(-2.2 * dt); t.x += t.vx * dt; t.y += t.vy * dt; t.vx *= slow; t.vy *= slow; }   // thrown by a crash (crash.js)
      for (const n of numbers) { n.left -= dt; n.y -= 26 * dt; }
      numbers = numbers.filter(n => n.left > 0);
    },
    // film: health and numbers are not seen in it
    draw(g, alpha, film) {
      for (const t of pool) if (t.beam && !t.dead) field.drawBeam(g, t.moves.at(t.nose, 0), t.beam);
      g.layer('targets', { z: -100 });   // over the background, under shots and sparks
      for (const t of pool) {
        t.moves?.drawTrails(g, alpha);
        if (g.camera.sees(t.x, t.y, t.reach)) drawCraft(g, t, alpha, stage.time, undefined, t.moves?.pose(alpha));
      }
      for (const t of pool) t.mind?.draw(g, alpha);
      g.layer('shots'); for (const s of fire) g.object(s, alpha);
      if (film) return;
      g.layer('target-marks', { z: 1000 });
      for (const t of pool) if (!t.mind) drawHealth(g, t, HEALTH, { ink: INK, shield: SHIELD });
      for (const n of numbers) g.text(n.text, n.x, n.y, { font: 'small', color: n.color, edge: 'none', alpha: Math.min(1, n.left * 3) });
    }
  };
}
