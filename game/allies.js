// Allies: ships of the player's side with their builds from the Ships view. A new pilot lives a life of their own (roam.js: mines, fights, flies around) until the player talks to them (talk.js) and recruits them; `ours` then fly in formation behind the player (formation.js) and attack enemies nearby, or roam and bring what they have mined. Both can be executed (execution.js). Recruited ones go to light speed with the player and arrive a moment later (leap, land).
// They know the maneuvers of the player (ships/moves.js): roll or dash away from shots, roll past an enemy, turn back with a half loop, catch up with a dash. Like at the player, shots pass them while they roll or loop
// Flight, weight, health and weapons are from the Database, they never run out of ammo and fuel. Who falls is gone
import { compose, createPool, effectOf, rowOf, rowsOf } from 'engine';
import { hullOf, openBuilds } from '../ships/build.js';
import { craftSprite, createCraft, drawCraft, flamesOf, moveShot, shootFrom, steer } from '../ships/craft.js';
import { createMoves } from '../ships/moves.js';
import { flightWith, lightness, statsOf } from '../ships/stats.js';
import { effectAt, weaponAt } from '../ships/weapons.js';
import { createFormation } from './formation.js';
import { drawHealth } from './hits.js';
import { createRoam, heldBy, taste } from './roam.js';

const LAG = [0.08, 0.7], RANK = 0.07, NOTE = [0.1, 0.8];   // how late a pilot sees what the player does, how much later those farther back do; how long it takes to notice an enemy or obey an order (s)
const REST = 55, WAKE = 80, FLOAT = 4, FACE = 0.4;   // when the player stands: so near to their place they stop too, so far from it they set off again, how much they float around it (px), how much the player has to turn before those who stand turn too (rad)
const JETS = 95, HURRY = 1.5;   // acceleration of the small side thrusters (px/s²), how much more push they have when they are far behind
const HOLD = 0.3, MOST = 40;   // the part of the cargo space filled before they bring the ore, and at most
const NOTICE = 420, REACH = 230, AIM = 0.2;   // enemies this near to the player are attacked, how far they shoot, how exactly they aim before that
const DODGE = 0.6, CALM = [1.5, 3.5], SOON = 0.45;   // the chance that a pilot reacts to a shot, how long after a dodge they do not (s), how early they see it coming (s)
const ASIDE = 90, BLOW = 0.5;   // when the player flies at them this fast (px/s) and would hit them this soon (s), they roll aside
const BACKWARDS = 2.2, SHOW = [2.5, 5];   // turning by more than this, in radians, can be a half loop; how long they fly plainly between maneuvers of an attack (s)
const TALK = 150;   // from how far they can be talked to
const NAMES = ['Rook', 'Magpie', 'Dusty', 'Halo', 'Biscuit', 'Vega', 'Old Tom', 'Sprocket', 'Juno', 'Mole', 'Pepper', 'Echo', 'Nine', 'Turnip', 'Wren', 'Baron', 'Socks', 'Ember', 'Fidget', 'Moss', 'Captain Ruth', 'Lucky', 'Tin', 'Oslo'];
const HEALTH = '#3dff74', STRANGER = '#9aaba6', GAP = 100;   // GAP: how far in front of the player a new pilot appears
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from)), clamp = (v, most = 1) => Math.max(-most, Math.min(most, v)), between = (a, b) => a + Math.random() * (b - a);

// leader = the player's ship
export function createAllies(stage, leader, field, radio) {
  const pool = createPool(), shots = createPool(), builds = openBuilds();
  let fight = false;   // are there enemies to attack
  stage.track(pool, shots);
  const formation = createFormation(leader), pilots = () => pool.list.filter(a => !a.dead && !a.gone), crew = () => pool.list.filter(a => a.ours && !a.dead);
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
      a.rest = stage.time + between(...CALM);
      return;
    }
  }
  // Out of the way of the player
  function giveWay(a) {
    if (a.moves.now || stage.time < a.gave) return;
    const x = leader.x - a.x, y = leader.y - a.y, d = Math.hypot(x, y) || 1, vx = leader.vx - a.vx, vy = leader.vy - a.vy, v = vx * vx + vy * vy, t = v ? -(x * vx + y * vy) / v : -1;
    if (t < 0 || t > BLOW || -(leader.vx * x + leader.vy * y) / d < ASIDE || Math.hypot(x + vx * t, y + vy * t) > (a.r + leader.r) * 0.9) return;
    a.gave = stage.time + 0.3;
    const side = (y + vy * t) * Math.cos(a.rot) - (x + vx * t) * Math.sin(a.rot);
    if (can(a, 'roll')) go(a, 'roll', Math.abs(side) > 1 ? -Math.sign(side) : 0);
  }
  // Flies like a ship: the nose goes first and the main engine does the work, small thrusters only correct it. Returns how much it turns
  // to: { x, y, vx, vy (the place moves), loose (near enough), pace (the most speed), face (where to look when it stands), look (looks there while moving too), past (a rock it does not avoid) }
  function fly(a, dt, { x, y, vx = 0, vy = 0, loose = 0, pace = Infinity, face = a.rot, look, past }) {
    const dx = x - a.x, dy = y - a.y, far = Math.hypot(dx, dy) || 1, hurry = 1 + Math.min(HURRY, Math.max(0, far - 60) / 200), push = a.fly.push * hurry;   // even a heavy ship has to catch up
    const close = Math.min(pace, push / Math.max(0.2, a.fly.drag), Math.max(0, far - loose) * 1.6);
    let wx = vx + dx / far * close, wy = vy + dy / far * close;
    [wx, wy] = around(a, wx, wy, past);
    const speed = Math.hypot(wx, wy), turn = turnTo(a.rot, look || speed < 32 ? face : Math.atan2(wy, wx));
    if (far > 110 && Math.abs(turn) > BACKWARDS && speed > 90 && can(a, 'loop')) go(a, 'loop', Math.sign(turn));
    else if (far > 280 && pace > 200 && Math.abs(turn) < 0.25 && can(a, 'dash')) go(a, 'dash');
    a.helm += (clamp(turn * 2.6) - a.helm) * Math.min(1, dt * 10);   // the ship leans into a turn, it does not snap to it
    const c = Math.cos(a.rot), n = Math.sin(a.rot), nx = (wx - a.vx) * 2.5 + a.vx * a.fly.drag, ny = (wy - a.vy) * 2.5 + a.vy * a.fly.drag, along = Math.max(0, nx * c + ny * n), power = Math.abs(turn) < 1.2 && speed > 20 ? Math.min(1, along / push) : 0;
    const jx = nx - c * along, jy = ny - n * along, need = Math.hypot(jx, jy) || 1, jets = Math.min(need, JETS * (Math.abs(turn) > 1 && !look ? 0.3 : 1)) * dt / need;
    a.vx += jx * jets; a.vy += jy * jets;
    const helm = a.helm * a.moves.steer;
    steer(a, { ...a.fly, push }, dt, { turn: helm, push: power < 0.05 ? 0 : power });
    return helm;
  }
  // The wanted speed turned aside from asteroids in the way
  function around(a, wx, wy, past) {
    const speed = Math.hypot(wx, wy), ux = speed ? wx / speed : 0, uy = speed ? wy / speed : 0;
    for (const o of field.around(a.x, a.y, 60 + speed * 0.6)) {
      const x = o.x - a.x, y = o.y - a.y, d = Math.hypot(x, y) || 1, wide = o.r + a.r * 0.9, along = x * ux + y * uy, side = x * -uy + y * ux;
      if (d < wide) { const k = (wide - d) * 5; wx -= x / d * k; wy -= y / d * k; }
      if (o === past || along < 0 || along > wide + 25 + speed * 0.55 || Math.abs(side) > wide) continue;
      const k = (1 - Math.abs(side) / wide) * speed * 0.9 * (side > 0 ? -1 : 1);
      wx += -uy * k; wy += ux * k;
    }
    return [wx, wy];
  }
  // Keeps its place behind the player: sets off, turns and stops a moment later, each pilot after their own delay
  function follow(a, dt) {
    const s = formation.spot(a.place, a.lag), t = stage.time * 0.7 + a.phase, x = s.x + Math.sin(t) * FLOAT, y = s.y + Math.cos(t * 0.77) * FLOAT, far = Math.hypot(x - a.x, y - a.y), standing = s.speed < 25;
    if (!standing) { a.rests = false; a.face = s.rot + a.askew; }
    else {
      if (far < REST && Math.hypot(a.vx, a.vy) < 30 && !a.rests) { a.rests = true; a.lag = late(a); }
      if (far > WAKE) a.rests = false;
      if (Math.abs(turnTo(a.face, s.rot)) > FACE) a.face = s.rot + a.askew;
    }
    roam.hand(a, dt);
    return fly(a, dt, { x, y, vx: standing ? 0 : s.vx, vy: standing ? 0 : s.vy, loose: a.rests ? WAKE : 4, face: a.face, look: s.speed < 70 && far < WAKE * 1.4 });
  }
  // At light speed with the player: a.warp = { at: when they leave or arrive, back }, a.gone = they are nowhere now
  function warp(a) {
    if (!a.warp || stage.time < a.warp.at) return;
    const { back } = a.warp, { effect, arrive } = rowOf('abilities', 'light'), id = back ? arrive : effect;
    a.warp = null;
    if (back) {
      const s = formation.spot(a.place, 0);
      Object.assign(a, { x: s.x, y: s.y, px: s.x, py: s.y, rot: leader.rot, prot: leader.rot, vx: leader.vx, vy: leader.vy, bx: leader.vx, by: leader.vy, face: leader.rot, rests: false, lit: 1 });
    }
    a.gone = !back; a.beam = a.job = null; a.think = 0;
    if (!effectOf(id)) return;
    stage.particles.play(id, a.x, a.y, { angle: a.rot, scale: 0.6 });
    if (effectOf(id).sound) stage.sfx.play(effectOf(id).sound, { x: a.x, y: a.y, vol: 0.35, rate: a.voice });
  }
  const late = a => between(...LAG) + Math.floor(a.place / 2) * RANK;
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
  const roam = createRoam(stage, leader, field, { fly, attack, shoot, tell(a, what) { if (a.ours) radio.tell(a, what, true); } });
  // Nobody flies through another
  function apart(a, o, dt) {
    const x = a.x - o.x, y = a.y - o.y, l = Math.hypot(x, y) || 1, near = (a.r + o.r) * 0.8;
    if (l < near) { a.bx += x / l * (near - l) * 12 * dt; a.by += y / l * (near - l) * 12 * dt; }
  }
  function hurt(a, damage, x, y) {
    if (a.dead) return;
    a.health -= damage; a.lit = 0.8;
    if (stage.time > a.hit + 1) a.think = 0;   // a surprise, it decides again what to do
    a.hit = stage.time;
    stage.fx.play('hit', x, y, { vx: a.vx, vy: a.vy });
    if (a.health > 0) return;
    pool.remove(a);
    for (const [id, n] of Object.entries(a.hold)) for (let left = n; left > 0; left -= 3) field.toss(id, Math.min(3, left), a, { x: a.x + between(-1, 1), y: a.y + between(-1, 1) });   // its ore stays there
    stage.fx.play('explosion', a.x, a.y, { vx: a.vx, vy: a.vy, scale: Math.max(0.8, a.r / 14) });
  }
  const name = () => { const free = NAMES.filter(n => !pool.list.some(a => !a.dead && a.name === n)), from = free.length ? free : NAMES; return from[Math.floor(Math.random() * from.length)]; };
  const api = {
    shots,
    get crew() { return crew(); },
    get pilots() { return pilots(); },
    // Do all of them roam?
    get roaming() { const all = crew(); return all.length > 0 && all.every(a => a.wants); },
    // Lets them roam, or calls them back when they all do. who = only this one. They obey one after another
    order(who) {
      const all = who ? [who] : crew(), free = all.some(a => !a.wants);
      if (!all.length) return;
      for (const a of all) if (a.wants !== free) { a.wants = free; a.obeys = stage.time + between(...NOTE); }
      radio.tell(all[Math.floor(Math.random() * all.length)], free ? 'free' : 'form');
    },
    // Those who fly with the player are about to leave with them, land() = the player is there, they come one after another
    leap() { for (const a of crew()) a.warp = { at: stage.time + between(0, 0.35), back: false }; },
    land() { formation.reset(leader.rot); crew().forEach((a, i) => { a.place = i; a.warp = a.gone ? { at: stage.time + 0.25 + a.place * 0.12 + between(0, 0.15), back: true } : null; }); },
    // The nearest one that has time to talk, or null. last = who it was, another has to be clearly nearer
    near(last) {
      if (fight) return null;
      const all = pilots().map(a => [Math.hypot(a.x - leader.x, a.y - leader.y) - (a === last ? 12 : 0), a]).filter(([d]) => d < TALK).sort((a, b) => a[0] - b[0]);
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
      const a = createCraft({ ship: id, x, y, px: x, py: y, rot, prot: rot, ours: false, den: { x, y }, sprite: s.id, marks: s.marks, r, reach: Math.hypot(s.w, s.h) / 2, fly: flightWith(hull.id, lightness(stats)), health: stats.health, most: stats.health, away: 0, out: 0, rest: 0, gave: 0, plain: 0, seen: new WeakSet(),
        place: 0, lag: 0, rests: false, helm: 0, phase: between(0, 6.3), askew: between(-0.12, 0.12), face: rot, alert: 0, nose: s.w / 2 - 1, armed: s.marks.some(m => m.name === 'muzzle'),
        free: true, wants: true, obeys: 0, job: null, think: 0, hit: -9, done: new WeakSet(), beam: null, hold: {}, carries: Math.max(12, Math.min(MOST, Math.round(stats.cargo * HOLD))), thrown: 0, ...taste(),
        name: name(), voice: between(0.8, 1.3) });
      a.moves = createMoves(a, { shakes: false });
      Object.assign(a, { bx: a.vx, by: a.vy, light: lightness(stats) });
      a.lag = late(a);
      Object.defineProperty(a, 'room', { get: () => a.carries - heldBy(a) });
      a.moves.look(s); a.moves.paint(hull);
      a.foe = { body: a, get dead() { return a.dead || a.gone; }, get evades() { return a.moves.now === 'roll' || a.moves.now === 'loop'; }, hurt: (...hit) => hurt(a, ...hit) };
      return pool.add(a);
    },
    recruit(a) { Object.assign(a, { ours: true, free: false, wants: false, job: null, beam: null, place: crew().length }); a.lag = late(a); },
    // Recruited ones as plain data, load() brings them back around the player
    get state() { return crew().map(({ ship, name, voice, health, hold }) => ({ ship, name, voice, health, hold })); },
    load(list) { for (const { ship, health, ...more } of list) if (hullOf(rowOf('ships', ship)?.hull)) { const a = api.add(ship); Object.assign(a, more, { health: Math.min(health, a.most) }); api.recruit(a); } },
    // Is gone, without anything to be seen
    remove: a => pool.remove(a),
    clear() { pool.clear(); formation.reset(); shots.clear(); fight = false; },
    // enemies = the pool of targets, fire = the pool of their shots, partner = who talks to the player now: whoever roams stops for it
    update(dt, enemies, fire, partner) {
      for (const a of crew()) warp(a);
      const foes = enemies.list.filter(e => !e.dead), near = foes.filter(e => Math.hypot(e.x - leader.x, e.y - leader.y) < NOTICE + e.r), all = pilots(), { time } = stage;
      fight = near.length > 0;
      formation.update(dt, time, crew().some(a => a.gone) ? [] : all.filter(a => a.ours && !a.free));   // places are not given out until everybody has arrived
      for (const a of all) {
        if (a.free !== a.wants && time >= a.obeys) { a.free = a.wants; a.job = null; a.think = 0; a.away = 0; a.rests = false; }
        a.alert = near.length ? a.alert || time + between(...NOTE) : 0;
        const foe = !a.free && a.alert && time >= a.alert ? near.reduce((best, e) => !best || Math.hypot(e.x - a.x, e.y - a.y) < Math.hypot(best.x - a.x, best.y - a.y) ? e : best, null) : null;
        const before = a.beam?.t;
        if (!a.free) a.beam = null;
        dodge(a, fire);
        giveWay(a);
        a.vx = a.bx; a.vy = a.by;   // steering changes only its own speed, that of a maneuver is added after it
        if (!foe && !a.free) a.away = 0;
        const turn = a === partner && a.free ? fly(a, dt, { x: a.x, y: a.y, loose: 1, face: Math.atan2(leader.y - a.y, leader.x - a.x), look: true }) : a.free ? roam.update(a, dt, foes, all) : foe ? attack(a, foe, dt) : follow(a, dt);
        if (a.beam && a.beam.t === before) a.beam = null;
        a.bx = a.vx; a.by = a.vy;
        for (const o of [leader, ...pool, ...foes]) if (o !== a && !o.dead && !o.gone) apart(a, o, dt);
        const ox = a.bx, oy = a.by, speed = a.moves.step(dt, turn, stage);
        if (a.moves.now === 'dash') a.thrust = 1;
        a.x += (a.vx - ox) * dt; a.y += (a.vy - oy) * dt;
        a.moves.trace(dt, turn, speed);
        if (foe) shoot(a, foe);
        if (a.thrust > 0.05 && stage.camera.sees(a.x, a.y, 120)) for (const m of flamesOf(a)) stage.fx.stream(effectAt(m), ...a.moves.at(m.x, m.y), dt * a.thrust, { angle: a.rot, vx: a.vx, vy: a.vy, quiet: true });
        a.lit = Math.max(0, a.lit - dt * 7);
      }
      for (const s of shots) { moveShot(s, dt, stage.fx.stream); if (s.life <= 0) shots.remove(s); }
    },
    // film(ally) = how much of it is seen in a film, 0 to 1, nothing else is seen then
    draw(g, alpha, film) {
      if (!film) for (const a of pool) if (a.beam && !a.dead) field.drawBeam(g, a.moves.at(a.nose, 0), a.beam);
      g.layer('allies', { z: -50 });   // over enemies, under the player
      for (const a of pool) if (!a.gone) {
        if (!film) a.moves.drawTrails(g, alpha);
        if (g.camera.sees(a.x, a.y, a.reach)) drawCraft(g, a, alpha, stage.time, film && film(a) < 1 ? { alpha: film(a) } : undefined, a.moves.pose(alpha));
      }
      g.layer('shots'); for (const s of shots) g.object(s, alpha);
      if (film) return;
      g.layer('target-marks', { z: 1000 });
      for (const a of pool) if (!a.gone) drawHealth(g, a, a.ours ? HEALTH : STRANGER);
    }
  };
  return api;
}
