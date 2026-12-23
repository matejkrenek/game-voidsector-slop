// Allies: ships of the player's side with their builds from the Ships view. They fly in formation behind the player and attack enemies nearby. The player can talk to them (talk.js).
// Flight, weight, health and weapons are from the Database, they never run out of ammo and fuel. Who falls is gone
import { compose, createPool, rowOf, rowsOf } from 'engine';
import { hullOf, openBuilds } from '../ships/build.js';
import { craftSprite, createCraft, drawCraft, flamesOf, moveShot, placeOn, shootFrom, steer } from '../ships/craft.js';
import { flightWith, lightness, statsOf } from '../ships/stats.js';
import { effectAt, weaponAt } from '../ships/weapons.js';
import { drawHealth } from './hits.js';

const LINE = 4, SIDE = 46, BACK = 62;   // how many fly in one line behind the player, how far apart they and the lines are
const NOTICE = 420, REACH = 230, AIM = 0.2;   // enemies this near to the player are attacked, how far they shoot, how exactly they aim before that
const TALK = 150;   // from how far they can be talked to
const NAMES = ['Rook', 'Magpie', 'Dusty', 'Halo', 'Biscuit', 'Vega', 'Old Tom', 'Sprocket', 'Juno', 'Mole', 'Pepper', 'Echo', 'Nine', 'Turnip', 'Wren', 'Baron', 'Socks', 'Ember', 'Fidget', 'Moss', 'Captain Ruth', 'Lucky', 'Tin', 'Oslo'];
const HEALTH = '#3dff74', INK = '#d8ffe0';
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from)), clamp = (v, most = 1) => Math.max(-most, Math.min(most, v)), between = (a, b) => a + Math.random() * (b - a);

// leader = the player's ship
export function createAllies(stage, leader) {
  const pool = createPool(), shots = createPool(), builds = openBuilds();
  let fight = false;   // are there enemies to attack
  stage.track(pool, shots);
  // The place in the formation: [x, y]
  function slot(i) {
    const back = BACK * (Math.floor(i / LINE) + 0.6), side = SIDE * (Math.floor(i % LINE / 2) + 1) * (i % 2 ? 1 : -1), c = Math.cos(leader.rot), s = Math.sin(leader.rot);
    return [leader.x - back * c - side * s, leader.y - back * s + side * c];
  }
  // Keeps its place and heading, or flies back to it
  function follow(a, i, dt) {
    const [x, y] = slot(i), dx = x - a.x, dy = y - a.y, far = Math.hypot(dx, dy), vx = leader.vx + dx * 1.5, vy = leader.vy + dy * 1.5;
    if (far < 30) {
      const k = Math.min(1, dt * 3);
      a.rot += clamp(turnTo(a.rot, leader.rot) * 4) * a.fly.turn * dt;
      a.vx += (vx - a.vx) * k; a.vy += (vy - a.vy) * k;
      a.thrust += (leader.thrust - a.thrust) * Math.min(1, dt * 9);
      a.x += a.vx * dt; a.y += a.vy * dt;
      return;
    }
    const ax = (vx - a.vx) * 2 + a.vx * a.fly.drag, ay = (vy - a.vy) * 2 + a.vy * a.fly.drag, turn = turnTo(a.rot, Math.atan2(ay, ax)), hurry = 1 + Math.min(1.5, far / 200);   // even a heavy ship has to catch up
    steer(a, { ...a.fly, push: a.fly.push * hurry }, dt, { turn: clamp(turn * 4), push: Math.abs(turn) < 1 ? Math.min(1, Math.hypot(ax, ay) / (a.fly.push * hurry)) : 0 });
  }
  // Flies at the enemy, turns away when too close and comes back
  function attack(a, foe, dt) {
    const dx = foe.x - a.x, dy = foe.y - a.y, d = Math.hypot(dx, dy), lead = d / 420, at = Math.atan2(dy - a.vy * lead, dx - a.vx * lead);
    if (a.away <= 0 && d < a.r + foe.r + 40) { a.away = between(0.7, 1.4); a.out = at + Math.PI + between(-1.3, 1.3); }
    a.away -= dt;
    const turn = turnTo(a.rot, a.away > 0 ? a.out : at);
    steer(a, a.fly, dt, { turn: clamp(turn * 4), push: Math.abs(turn) < 1 ? 0.7 : 0.35 });
    if (Math.abs(turnTo(a.rot, at)) > AIM || d > REACH + foe.r) return;
    a.marks.forEach((m, i) => {
      if (m.name !== 'muzzle' || stage.time < (a.ready.get(i) ?? 0)) return;
      const w = weaponAt(m);
      a.ready.set(i, stage.time + w.every);
      shootFrom(a, m, w, shots, stage.fx.play);
    });
  }
  // Nobody flies through another
  function apart(a, o, dt) {
    const x = a.x - o.x, y = a.y - o.y, l = Math.hypot(x, y) || 1, near = (a.r + o.r) * 0.8;
    if (l < near) { a.vx += x / l * (near - l) * 12 * dt; a.vy += y / l * (near - l) * 12 * dt; }
  }
  function hurt(a, damage, x, y) {
    if (a.dead) return;
    a.health -= damage; a.lit = 0.8;
    stage.fx.play('hit', x, y, { vx: a.vx, vy: a.vy });
    if (a.health > 0) return;
    pool.remove(a);
    stage.fx.play('explosion', a.x, a.y, { vx: a.vx, vy: a.vy, scale: Math.max(0.8, a.r / 14) });
  }
  const name = () => { const free = NAMES.filter(n => !pool.list.some(a => !a.dead && a.name === n)), from = free.length ? free : NAMES; return from[Math.floor(Math.random() * from.length)]; };
  return {
    shots,
    get pilots() { return pool.list.filter(a => !a.dead); },
    // The nearest one that has time to talk, or null. last = who it was, another has to be clearly nearer
    near(last) {
      if (fight) return null;
      const all = pool.list.filter(a => !a.dead).map(a => [Math.hypot(a.x - leader.x, a.y - leader.y) - (a === last ? 12 : 0), a]).filter(([d]) => d < TALK).sort((a, b) => a[0] - b[0]);
      return all[0]?.[1] ?? null;
    },
    // What the screen Talk shows
    about: a => ({ name: a.name, ship: a.ship, health: a.health, most: a.most, weight: a.weight, speed: Math.round(a.fly.push / Math.max(0.2, a.fly.drag)), weapons: [...new Set(a.marks.filter(m => m.name === 'muzzle').map(m => weaponAt(m).name))] }),
    // Whom enemies can shoot at, see createTargets
    get crew() { return pool.list.map(a => a.foe); },
    known: () => rowsOf('ships').filter(s => hullOf(s.hull)),
    // The whole ship as a picture, nose up
    picture(id) { const hull = hullOf(rowOf('ships', id).hull); return compose(hull, builds.get(hull).parts).canvas; },
    // Joins the formation
    add(id) {
      const hull = hullOf(rowOf('ships', id).hull), { parts } = builds.get(hull), s = craftSprite('ally-' + id, hull, parts), stats = statsOf(hull.id, parts), [x, y] = slot(pool.list.filter(a => !a.dead).length);
      const a = createCraft({ x, y, px: x, py: y, rot: leader.rot, prot: leader.rot, vx: leader.vx, vy: leader.vy, sprite: s.id, marks: s.marks, r: Math.max(s.w, s.h) * 0.4, reach: Math.hypot(s.w, s.h) / 2, fly: flightWith(hull.id, lightness(stats)), health: stats.health, most: stats.health, weight: stats.mass, away: 0, out: 0, name: name(), pitch: between(0.8, 1.3), ship: rowOf('ships', id).name });
      a.foe = { body: a, get dead() { return a.dead; }, hurt: (...hit) => hurt(a, ...hit) };
      return pool.add(a);
    },
    clear() { pool.clear(); shots.clear(); fight = false; },
    // enemies = the pool of targets
    update(dt, enemies) {
      const near = enemies.list.filter(e => !e.dead && Math.hypot(e.x - leader.x, e.y - leader.y) < NOTICE + e.r);
      fight = near.length > 0;
      let i = 0;
      for (const a of pool) {
        if (a.dead) continue;
        const place = i++, foe = near.reduce((best, e) => !best || Math.hypot(e.x - a.x, e.y - a.y) < Math.hypot(best.x - a.x, best.y - a.y) ? e : best, null);
        if (foe) attack(a, foe, dt); else { a.away = 0; follow(a, place, dt); }
        for (const o of [leader, ...pool, ...near]) if (o !== a && !o.dead) apart(a, o, dt);
        if (a.thrust > 0.05) for (const m of flamesOf(a)) stage.fx.stream(effectAt(m), ...placeOn(a, m), dt * a.thrust, { angle: a.rot, vx: a.vx, vy: a.vy, quiet: true });
        a.lit = Math.max(0, a.lit - dt * 7);
      }
      for (const s of shots) { moveShot(s, dt, stage.fx.stream); if (s.life <= 0) shots.remove(s); }
    },
    // near = who would answer now, it gets a hint. film = without anything but ships
    draw(g, alpha, { near, film }) {
      g.layer('allies', { z: -50 });   // over enemies, under the player
      for (const a of pool) if (g.camera.sees(a.x, a.y, a.reach)) drawCraft(g, a, alpha, stage.time);
      g.layer('shots'); for (const s of shots) g.object(s, alpha);
      if (film) return;
      g.layer('target-marks', { z: 1000 });
      for (const a of pool) drawHealth(g, a, HEALTH, INK);
      if (near) g.text('[F]', near.x, near.y - near.r - 9, { font: 'small', color: INK, edge: 'none' });
    }
  };
}
