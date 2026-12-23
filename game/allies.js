// Allies: ships of the player's side with their builds from the Ships view. A new pilot waits in place until the player talks to them (talk.js) and recruits them; `ours` then fly in formation behind the player and attack enemies nearby. Both can be executed (execution.js).
// They know the maneuvers of the player (ships/moves.js): roll or dash away from shots, roll past an enemy, turn back with a half loop, catch up with a dash. Like at the player, shots pass them while they roll or loop
// Flight, weight, health and weapons are from the Database, they never run out of ammo and fuel. Who falls is gone
import { compose, createPool, rowOf, rowsOf } from 'engine';
import { hullOf, openBuilds } from '../ships/build.js';
import { craftSprite, createCraft, drawCraft, flamesOf, moveShot, shootFrom, steer } from '../ships/craft.js';
import { createMoves } from '../ships/moves.js';
import { flightWith, lightness, statsOf } from '../ships/stats.js';
import { effectAt, weaponAt } from '../ships/weapons.js';
import { drawHealth } from './hits.js';

const LINE = 4, SIDE = 46, BACK = 62;   // how many fly in one line behind the player, how far apart they and the lines are
const NOTICE = 420, REACH = 230, AIM = 0.2;   // enemies this near to the player are attacked, how far they shoot, how exactly they aim before that
const DODGE = 0.6, REST = [1.5, 3.5], SOON = 0.45;   // the chance that a pilot reacts to a shot, how long after a dodge they do not (s), how early they see it coming (s)
const BACKWARDS = 2.2, SHOW = [2.5, 5];   // turning by more than this, in radians, can be a half loop; how long they fly plainly between maneuvers of an attack (s)
const TALK = 150;   // from how far they can be talked to
const NAMES = ['Rook', 'Magpie', 'Dusty', 'Halo', 'Biscuit', 'Vega', 'Old Tom', 'Sprocket', 'Juno', 'Mole', 'Pepper', 'Echo', 'Nine', 'Turnip', 'Wren', 'Baron', 'Socks', 'Ember', 'Fidget', 'Moss', 'Captain Ruth', 'Lucky', 'Tin', 'Oslo'];
const HEALTH = '#3dff74', STRANGER = '#9aaba6', GAP = 100, SWAY = 9;   // GAP: how far in front of the player a new pilot appears, SWAY: how far they drift around their place
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from)), clamp = (v, most = 1) => Math.max(-most, Math.min(most, v)), between = (a, b) => a + Math.random() * (b - a);

// leader = the player's ship
export function createAllies(stage, leader) {
  const pool = createPool(), shots = createPool(), builds = openBuilds();
  let fight = false;   // are there enemies to attack
  stage.track(pool, shots);
  const crew = () => pool.list.filter(a => a.ours && !a.dead);
  // Whom a pilot who waits keeps up with: their own place
  const post = a => ({ x: a.home[0] + Math.sin(stage.time * 0.31 + a.pitch * 40) * SWAY, y: a.home[1] + Math.sin(stage.time * 0.23 + a.pitch * 70) * SWAY, vx: 0, vy: 0, rot: a.home[2], thrust: 0 });
  // The place in the formation: [x, y]
  function slot(i) {
    const back = BACK * (Math.floor(i / LINE) + 0.6), side = SIDE * (Math.floor(i % LINE / 2) + 1) * (i % 2 ? 1 : -1), c = Math.cos(leader.rot), s = Math.sin(leader.rot);
    return [leader.x - back * c - side * s, leader.y - back * s + side * c];
  }
  const can = (a, id) => !a.moves.now && a.moves.wait(id, stage.time) <= 0, go = (a, id, side) => a.moves.ask({ asked: id, side }, stage.time);
  // The keys of the pilot, returns how much the ship really turns
  function control(a, fly, dt, turn, push) {
    turn = clamp(turn * 4) * a.moves.steer;
    steer(a, fly, dt, { turn, push });
    return turn;
  }
  // Out of the way of the first shot that would hit
  function dodge(a, fire) {
    if (stage.time < a.rest || a.moves.now) return;
    for (const s of fire) {
      if (s.dead || a.seen.has(s)) continue;
      const x = s.x - a.x, y = s.y - a.y, vx = s.vx - a.vx, vy = s.vy - a.vy, v = vx * vx + vy * vy, t = v ? -(x * vx + y * vy) / v : -1;
      if (t < 0 || t > SOON) continue;
      const mx = x + vx * t, my = y + vy * t;   // where it passes
      if (Math.hypot(mx, my) > a.r + s.r) continue;
      a.seen.add(s);   // one chance for every shot
      if (Math.random() > DODGE) continue;
      const c = Math.cos(a.rot), n = Math.sin(a.rot), across = Math.abs(vy * c - vx * n) / Math.sqrt(v), side = my * c - mx * n;
      if (across > 0.8 && can(a, 'dash')) go(a, 'dash'); else if (can(a, 'roll')) go(a, 'roll', Math.abs(side) > 1 ? -Math.sign(side) : 0); else continue;
      a.rest = stage.time + between(...REST);
      return;
    }
  }
  // Keeps the place x, y and the heading of the leader, or flies back to it. Returns how much it turns
  function follow(a, [x, y], leader, dt) {
    const dx = x - a.x, dy = y - a.y, far = Math.hypot(dx, dy), vx = leader.vx + dx * 1.5, vy = leader.vy + dy * 1.5;
    if (far < 30) {
      const k = Math.min(1, dt * 3);
      const turn = clamp(turnTo(a.rot, leader.rot) * 4) * a.moves.steer;
      a.rot += turn * a.fly.turn * dt;
      a.vx += (vx - a.vx) * k; a.vy += (vy - a.vy) * k;
      a.thrust += (leader.thrust - a.thrust) * Math.min(1, dt * 9);
      a.x += a.vx * dt; a.y += a.vy * dt;
      return turn;
    }
    const ax = (vx - a.vx) * 2 + a.vx * a.fly.drag, ay = (vy - a.vy) * 2 + a.vy * a.fly.drag, turn = turnTo(a.rot, Math.atan2(ay, ax)), hurry = 1 + Math.min(1.5, far / 200);   // even a heavy ship has to catch up
    if (far > 110 && Math.abs(turn) > BACKWARDS && can(a, 'loop')) go(a, 'loop', Math.sign(turn));
    else if (far > 260 && Math.abs(turn) < 0.25 && can(a, 'dash')) go(a, 'dash');
    return control(a, { ...a.fly, push: a.fly.push * hurry }, dt, turn, Math.abs(turn) < 1 ? Math.min(1, Math.hypot(ax, ay) / (a.fly.push * hurry)) : 0);
  }
  // Where to shoot to hit the enemy: [angle, distance]
  function aim(a, foe) {
    const dx = foe.x - a.x, dy = foe.y - a.y, d = Math.hypot(dx, dy), lead = d / 420;
    return [Math.atan2(dy - a.vy * lead, dx - a.vx * lead), d];
  }
  // Flies at the enemy, breaks off when too close and comes back. Returns how much it turns
  function attack(a, foe, dt) {
    const [at, d] = aim(a, foe);
    if (a.away <= 0 && !a.moves.now && d < a.r + foe.r + 40) {
      a.away = between(0.7, 1.4); a.out = at + Math.PI + between(-1.3, 1.3);
      if (stage.time > a.plain && can(a, 'roll') && Math.random() < 0.5) { go(a, 'roll', Math.sign(turnTo(a.rot, a.out))); a.plain = stage.time + between(...SHOW); }
    }
    a.away -= dt;
    const turn = turnTo(a.rot, a.away > 0 ? a.out : at);
    if (a.away <= 0 && stage.time > a.plain && Math.abs(turn) > BACKWARDS && can(a, 'loop')) { go(a, 'loop', Math.sign(turn)); a.plain = stage.time + between(...SHOW); }
    else if (a.away <= 0 && d > REACH + foe.r + 120 && Math.abs(turn) < 0.25 && can(a, 'dash')) go(a, 'dash');
    return control(a, a.fly, dt, turn, Math.abs(turn) < 1 ? 0.7 : 0.35);
  }
  function shoot(a, foe) {
    const [at, d] = aim(a, foe);
    if (a.moves.now === 'loop') return;   // not upside down
    if (Math.abs(turnTo(a.rot, at)) > AIM || d > REACH + foe.r) return;
    a.marks.forEach((m, i) => {
      if (m.name !== 'muzzle' || stage.time < (a.ready.get(i) ?? 0)) return;
      const w = weaponAt(m);
      a.ready.set(i, stage.time + w.every);
      shootFrom(a, m, w, shots, stage.fx.play, {}, a.moves.at(m.x, m.y));
    });
  }
  // Nobody flies through another
  function apart(a, o, dt) {
    const x = a.x - o.x, y = a.y - o.y, l = Math.hypot(x, y) || 1, near = (a.r + o.r) * 0.8;
    if (l < near) { a.bx += x / l * (near - l) * 12 * dt; a.by += y / l * (near - l) * 12 * dt; }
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
    get crew() { return crew(); },
    get pilots() { return pool.list.filter(a => !a.dead); },
    // The nearest one that has time to talk, or null. last = who it was, another has to be clearly nearer
    near(last) {
      if (fight) return null;
      const all = pool.list.filter(a => !a.dead).map(a => [Math.hypot(a.x - leader.x, a.y - leader.y) - (a === last ? 12 : 0), a]).filter(([d]) => d < TALK).sort((a, b) => a[0] - b[0]);
      return all[0]?.[1] ?? null;
    },
    // Whom enemies can shoot at, see createTargets
    get foes() { return pool.list.map(a => a.foe); },
    known: () => rowsOf('ships').filter(s => hullOf(s.hull)),
    // The whole ship as a picture, nose up
    picture(id) { const hull = hullOf(rowOf('ships', id).hull); return compose(hull, builds.get(hull).parts).canvas; },
    // A pilot in front of the player, next to those who already wait there
    add(id) {
      const hull = hullOf(rowOf('ships', id).hull), { parts } = builds.get(hull), s = craftSprite('ally-' + id, hull, parts), stats = statsOf(hull.id, parts), r = Math.max(s.w, s.h) * 0.4;
      let x, y;
      for (let i = 0; i < 60; i++) {
        const angle = leader.rot + Math.ceil(i % 7 / 2) * (i % 2 ? 1 : -1) * 0.5, d = GAP + Math.floor(i / 7) * 60;
        x = leader.x + Math.cos(angle) * d; y = leader.y + Math.sin(angle) * d;
        if (pool.list.every(o => o.dead || Math.hypot(o.x - x, o.y - y) > o.r + r + 14)) break;
      }
      const rot = leader.rot + between(-0.6, 0.6);
      const a = createCraft({ x, y, px: x, py: y, rot, prot: rot, ours: false, home: [x, y, rot], sprite: s.id, marks: s.marks, r, reach: Math.hypot(s.w, s.h) / 2, fly: flightWith(hull.id, lightness(stats)), health: stats.health, most: stats.health, away: 0, out: 0, rest: 0, plain: 0, seen: new WeakSet(), name: name(), pitch: between(0.8, 1.3) });
      a.moves = createMoves(a, { shakes: false });
      Object.assign(a, { bx: a.vx, by: a.vy, light: lightness(stats) });
      a.moves.look(s); a.moves.paint(hull);
      a.foe = { body: a, get dead() { return a.dead; }, get evades() { return a.moves.now === 'roll' || a.moves.now === 'loop'; }, hurt: (...hit) => hurt(a, ...hit) };
      return pool.add(a);
    },
    recruit(a) { a.ours = true; },
    // Is gone, without anything to be seen
    remove: a => pool.remove(a),
    clear() { pool.clear(); shots.clear(); fight = false; },
    // enemies = the pool of targets, fire = the pool of their shots
    update(dt, enemies, fire) {
      const near = enemies.list.filter(e => !e.dead && Math.hypot(e.x - leader.x, e.y - leader.y) < NOTICE + e.r);
      fight = near.length > 0;
      let i = 0;
      for (const a of pool) {
        if (a.dead) continue;
        const lead = a.ours ? leader : post(a), place = a.ours ? slot(i++) : [lead.x, lead.y], foe = !a.ours ? null : near.reduce((best, e) => !best || Math.hypot(e.x - a.x, e.y - a.y) < Math.hypot(best.x - a.x, best.y - a.y) ? e : best, null);
        dodge(a, fire);
        a.vx = a.bx; a.vy = a.by;   // steering changes only its own speed, that of a maneuver is added after it
        if (!foe) a.away = 0;
        const turn = foe ? attack(a, foe, dt) : follow(a, place, lead, dt);
        a.bx = a.vx; a.by = a.vy;
        for (const o of [leader, ...pool, ...near]) if (o !== a && !o.dead) apart(a, o, dt);
        const ox = a.bx, oy = a.by, speed = a.moves.step(dt, turn, stage);
        if (a.moves.now === 'dash') a.thrust = 1;
        a.x += (a.vx - ox) * dt; a.y += (a.vy - oy) * dt;
        a.moves.trace(dt, turn, speed);
        if (foe) shoot(a, foe);
        if (a.thrust > 0.05) for (const m of flamesOf(a)) stage.fx.stream(effectAt(m), ...a.moves.at(m.x, m.y), dt * a.thrust, { angle: a.rot, vx: a.vx, vy: a.vy, quiet: true });
        a.lit = Math.max(0, a.lit - dt * 7);
      }
      for (const s of shots) { moveShot(s, dt, stage.fx.stream); if (s.life <= 0) shots.remove(s); }
    },
    // film(ally) = how much of it is seen in a film, 0 to 1, nothing else is seen then
    draw(g, alpha, film) {
      g.layer('allies', { z: -50 });   // over enemies, under the player
      for (const a of pool) {
        if (!film) a.moves.drawTrails(g, alpha);
        if (g.camera.sees(a.x, a.y, a.reach)) drawCraft(g, a, alpha, stage.time, film && film(a) < 1 ? { alpha: film(a) } : undefined, a.moves.pose(alpha));
      }
      g.layer('shots'); for (const s of shots) g.object(s, alpha);
      if (film) return;
      g.layer('target-marks', { z: 1000 });
      for (const a of pool) drawHealth(g, a, a.ours ? HEALTH : STRANGER);
    }
  };
}
