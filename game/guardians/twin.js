// The Twin: the ship of the player with the same parts, weapons and maneuvers, only red. Its strength is measured by that ship too (ship() below), so the fight takes as long with any of them.
// Nothing gets through its shield, but it cannot help repeating: whatever the player does (a roll, a dash, a half loop, the shockwave), it does a moment later, and then it is without energy for a while and can be hurt. When the player does nothing, it runs out of patience and uses something of its own.
// Under half of its health it splits in three, the other two are only pictures that shoot. They burst after a few hits and come back once it is charged again.
import { rowOf, spriteOf } from 'engine';
import { hullOf } from '../../ships/build.js';
import { drawCraft, placeOn, shootFrom } from '../../ships/craft.js';
import { createMoves } from '../../ships/moves.js';
import { abilityOf, flightWith, statsOf } from '../../ships/stats.js';
import { isRocket, weaponAt } from '../../ships/weapons.js';
import { createHelm } from '../helm.js';
import { TAU, angleTo, clamp, distance, turnTo } from './common.js';
import { tr } from '../../lang/index.js';

const HALF = 0.5, RATED = 100, TOUGH = [0.4, 6];   // when it gets angry; damage per second of a ship for which the health in the table Enemies is meant, limits of how many times more it gets
const KILLS = 11, WEAPON = 6;   // seconds in which all its shots would destroy the player if none missed, the most damage of a weapon against that of the player
const ARRIVES = 2.6, REPEATS = 0.5, SPENT = [4.4, 3.8], CHARGES = [2.6, 2], ANGER = 2.4, BORED = 8;   // seconds: arrives, repeats after the player, is without energy, charges (calm, angry), gets angry, waits for the player before it does something itself
const AIMS = 0.6, FIRES = [1.3, 1.6], RESTS = [1.5, 1.1], LAGS = 1.5;   // seconds: shows that it will shoot, shoots, does not (calm, angry); how fast it follows the ship meanwhile (rad/s)
const KEEPS = 175, SEES = 620, TURN = 7;   // how far from the ship it circles, from how far it shoots (px), turning (rad/s)
const GHOST = 45, WEAK = 0.4, AMMO = 6;   // health of a picture for the ship for which its own is meant, damage of its shots; ammo for the player whenever it runs out of energy, as from so many small enemies
const WAVE = { reach: 125, hurts: 12, push: 300 };
const RED = '#ff4d40', ICE = '#8ae0ff', HOT = '#fff0c0', SHOTS = { beam: 'red-beam' };
const NAMES = { roll: 'VÝKRUT', dash: 'VÝPAD', loop: 'PŮLPŘEMET', wave: 'RÁZOVÁ VLNA' };
const WORDS = { arrive: '', fight: 'OPAKUJE PO TOBĚ', spent: 'BEZ ENERGIE', charge: 'NABÍJÍ SE', anger: 'ROZPADÁ SE' };

export function createTwin(stage, boss, arena) {
  const { fx, sfx, camera, particles, data } = stage, { ship, pilot } = arena, { hull, parts } = pilot.build, dps = Math.max(1, abilityOf(hull, parts).cannon);
  const moves = createMoves(boss, { shakes: false }), helm = createHelm(stage, { around: arena.around });
  const power = Math.min(WEAPON, data.max_hp / KILLS / dps);
  let phase = 'arrive', t = 0, angry = false, side = 1, turnsAt = 4, gun = 0, aim = boss.rot, was = null, wish = null, ghosts = [], split = 0;   // gun: seconds in its cycle of shooting, aim: where it shoots, was: the maneuver of the player before, wish: { what, side, t } it repeats, split: 0 to 1 how far the pictures are from it
  moves.look(spriteOf(boss.sprite)); moves.paint(spriteOf(boss.sprite));
  // Its own maneuvers are only those that it repeats, helm.js does not choose any
  boss.moves = Object.create(moves, { wait: { value: () => 1 } });
  const fly = flightWith(hull, statsOf(hull, parts));
  Object.assign(boss, { r: ship.r, fly: { ...fly, turn: Math.max(TURN, fly.turn) }, helm: 0, rest: 0, seen: new WeakSet(), color: RED });
  Object.defineProperty(boss, 'evades', { get: () => moves.now === 'roll' || moves.now === 'loop' });   // shots pass it then, like the player
  boss.guarded = true;
  const energy = () => phase === 'spent' ? 0 : phase === 'charge' ? clamp(t / CHARGES[+angry]) : 1;
  function go(to) { phase = to; t = 0; boss.guarded = to !== 'spent'; }
  // What the player has just done
  function copy(what, way = 0) { if (phase === 'fight' && !wish) { wish = { what, side: way, t: REPEATS }; sfx.play('lock-on', { x: boss.x, y: boss.y, vol: 0.6, rate: 0.8 }); } }
  function repeat({ what, side: way }) {
    if (what === 'wave') {
      const row = rowOf('abilities', 'shockwave');
      fx.play(row.effect, boss.x, boss.y, { scale: WAVE.reach / Math.max(1, row.radius) }); fx.play('blast-pop', boss.x, boss.y, { scale: 1.5 }); camera.shake(0.4);
      if (distance(boss, ship) < WAVE.reach + ship.r) arena.strike(WAVE.hurts, boss.x, boss.y, WAVE.push);
    } else moves.ask({ asked: what, side: way || side }, stage.time);
    drain();
  }
  function drain() {
    for (const o of ghosts) { arena.drop(o); fx.play('blast-pop', o.x, o.y, { scale: 0.8 }); }
    ghosts = []; gun = 0;
    arena.refill(boss, AMMO);
    go('spent'); sfx.play('power-down', { x: boss.x, y: boss.y });
  }
  function divide() {
    split = 0;
    ghosts = [1, 2].map(n => { const o = arena.put({ x: boss.x, y: boss.y, px: boss.x, py: boss.y, rot: boss.rot, prot: boss.rot, r: ship.r * 0.9, health: GHOST * boss.tough, ghost: true, nth: n, ready: new Map(), gone() { ghosts = ghosts.filter(q => q !== o); fx.play('light-arrive', o.x, o.y, { scale: 0.6 }); sfx.play('shield-down', { x: o.x, y: o.y, rate: 1.4 }); } }); return o; });
  }
  // Pictures stand around the ship as it does, a third of a circle farther
  function mirror(dt) {
    split = Math.min(1, split + dt * 1.6);
    for (const o of ghosts) {
      const a = o.nth * TAU / 3 * split * split * (3 - 2 * split), c = Math.cos(a), s = Math.sin(a), dx = boss.x - ship.x, dy = boss.y - ship.y;
      let x = ship.x + dx * c - dy * s, y = ship.y + dx * s + dy * c;
      const d = Math.hypot(x, y), most = arena.radius - o.r; if (d > most) { x *= most / d; y *= most / d; }
      Object.assign(o, { px: o.x, py: o.y, prot: o.rot, x, y, rot: boss.rot + a, roll: boss.roll });
    }
  }
  const muzzles = boss.marks.map((m, i) => ({ m, i, w: weaponAt(m) })).filter(o => o.m.name === 'muzzle').map(o => ({ ...o, w: { ...o.w, kick: 0, shot: isRocket(o.m) ? o.w.shot : SHOTS[o.w.shot] ?? 'red-bolt' } }));
  function shoot(from, k) {
    for (const { m, i, w } of muzzles) {
      if (stage.time < (from.ready.get(i) ?? 0)) continue;
      from.ready.set(i, stage.time + w.every);
      shootFrom(from === boss ? boss : { ...boss, x: from.x, y: from.y, rot: from.rot }, m, w, arena.fire, k < 1 ? particles.play : fx.play, { damage: Math.max(1, Math.round(w.damage * power * k * 10) / 10) }, placeOn(from, m));
    }
  }
  function flight(dt, k = 1) {
    if ((turnsAt -= dt) < 0) { turnsAt = 3 + Math.random() * 4; side = -side; }
    const from = Math.atan2(boss.y - ship.y, boss.x - ship.x) + side * 0.5, pace = 190 * k, firing = gun > RESTS[+angry], x = ship.x + Math.cos(from) * KEEPS, y = ship.y + Math.sin(from) * KEEPS, d = Math.hypot(x, y), k2 = Math.min(1, (arena.radius - 50) / d);
    return helm.fly(boss, dt, { x: x * k2, y: y * k2, vx: ship.vx * 0.5 * k, vy: ship.vy * 0.5 * k, pace, face: aim, look: firing || distance(boss, ship) < KEEPS * 1.6 });
  }
  // Shows it, then shoots for a while along a line that follows the ship only slowly
  function guns(dt) {
    const [at] = helm.aim(boss, ship, 600), rest = RESTS[+angry];
    gun += dt;
    if (gun < rest + AIMS) aim = at; else aim += clamp(turnTo(aim, at), -LAGS * dt, LAGS * dt);
    if (gun > rest && gun < rest + AIMS && distance(boss, ship) > SEES) gun = rest;
    if (gun > rest + AIMS && !moves.now) { if (Math.abs(turnTo(boss.rot, aim)) < 0.25) { shoot(boss, 1); for (const o of ghosts) if (split === 1) shoot(o, WEAK); } }
    if (gun > rest + AIMS + FIRES[+angry]) gun = 0;
  }
  const steps = {
    arrive(dt) { aim = angleTo(boss, ship); if (t > ARRIVES) go('fight'); return clamp(turnTo(boss.rot, aim), -1, 1); },
    fight(dt) {
      if (wish && (wish.t -= dt) <= 0 && !moves.now) { const w = wish; wish = null; repeat(w); } else if (!wish && t > BORED) copy(distance(boss, ship) < WAVE.reach ? 'wave' : Math.random() < 0.5 ? 'roll' : 'dash');
      guns(dt);
      return flight(dt);
    },
    spent(dt) {
      if (Math.random() < dt * 14) particles.play('scrape', boss.x + (Math.random() - 0.5) * boss.r, boss.y + (Math.random() - 0.5) * boss.r, { angle: Math.random() * TAU });
      if (!angry && boss.health <= boss.most * HALF) { angry = true; go('anger'); sfx.play('contact-boss'); arena.say('fight'); camera.shake(0.6); fx.play('shockwave', boss.x, boss.y, { scale: 1.6 }); arena.strike(0, boss.x, boss.y, 230); } else if (t > SPENT[+angry]) { go('charge'); sfx.play('power-up', { x: boss.x, y: boss.y, vol: 0.7 }); }
      aim += dt * 0.5;
      return moves.now ? 0 : flight(dt, 0.45);
    },
    charge(dt) { guns(0); aim = angleTo(boss, ship); if (t > CHARGES[+angry]) { if (angry) divide(); go('fight'); } return flight(dt, 0.8); },
    anger() { boss.vx *= 0.9; boss.vy *= 0.9; if (t > ANGER) { divide(); go('fight'); } return Math.sin(t * 40); }
  };
  return {
    get word() { return wish ? tr('OPAKUJE: {0}', tr(NAMES[wish.what])) : tr(WORDS[phase]); },
    get open() { return phase === 'spent'; },
    get left() { return phase === 'spent' ? clamp(1 - t / SPENT[+angry]) : 0; },
    get warns() { return !!wish || phase === 'anger'; },
    get song() { return angry ? 'boss-star' : 'boss-twin'; },
    wave() { copy('wave'); },
    update(dt) {
      t += dt;
      const now = pilot.move;
      if (now && now !== was && NAMES[now]) copy(now, Math.sign(ship.roll) || 0);
      was = now;
      helm.ride(boss, dt, () => arena.fierce ? steps[phase](dt) : 0, []);
      arena.keep(boss, boss.r * 0.7, arena.bounce(boss));
      mirror(dt);
    },
    draw(g, alpha) {
      const { time } = stage, x = boss.px + (boss.x - boss.px) * alpha, y = boss.py + (boss.y - boss.py) * alpha, e = energy(), rest = RESTS[+angry], k = clamp((gun - rest) / AIMS), lines = phase === 'fight' && gun > rest && gun < rest + AIMS;
      g.layer('twin-pictures', { z: -101 });
      for (const o of ghosts) drawCraft(g, { ...boss, x: o.x, y: o.y, px: o.px, py: o.py, rot: o.rot, prot: o.prot, lit: o.lit }, alpha, time, { alpha: (Math.floor(time * 23 + o.nth * 5) % 7 ? 0.62 : 0.2) * split }, boss.moves.pose(alpha));
      g.layer('twin-light', { z: -95 });
      if (lines) for (const o of [boss, ...ghosts]) { const c = Math.cos(o.rot), s = Math.sin(o.rot), u = o.x + c * o.r, v = o.y + s * o.r; g.line(u, v, u + c * 420, v + s * 420, RED, { width: 1, alpha: 0.45 * k * (o === boss ? 1 : 0.6) }); g.glow(u, v, 4 + 12 * k, RED, { alpha: 0.4 + 0.6 * k }); }
      if (boss.guarded && phase !== 'arrive') { const r = boss.r + 7; g.ring(x, y, r, ICE, { width: 1.5, alpha: 0.35 + 0.25 * Math.sin(time * 5), from: -Math.PI / 2, sweep: TAU * e }); g.glow(x, y, r * 1.3, ICE, { alpha: 0.18 * e }); }
      if (wish) { const q = 1 - clamp(wish.t / REPEATS); g.ring(x, y, boss.r + 34 - 26 * q, HOT, { width: 2, alpha: 0.3 + 0.7 * q, add: 1 }); }
      if (phase === 'spent') { const q = time * 0.9 % 1; g.ring(x, y, boss.r + 4 + 26 * q, RED, { width: 1.5, alpha: 0.8 * (1 - q), add: 1 }); }
      if (phase === 'anger') for (const o of [0, 1, 2]) { const a = o * TAU / 3 + time * 3, d = 20 * clamp(t / ANGER); drawCraft(g, { ...boss, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, px: x + Math.cos(a) * d, py: y + Math.sin(a) * d }, 1, time, { alpha: 0.35 }); }
    }
  };
}
createTwin.songs = ['boss-star'];
// The ship of the player in red
createTwin.ship = pilot => {
  const { hull, parts } = pilot.build;
  return { tough: clamp(abilityOf(hull, parts).cannon / RATED, ...TOUGH), craft: { hull: hullOf(hull), parts, look: red } };
};
// Its picture, the strongest of its colours is red
function red(s) {
  return { ...s, draw(g) {
    s.draw(g);
    const { width: w, height: h } = g.canvas, d = g.getImageData(0, 0, w, h);
    for (let i = 0; i < d.data.length; i += 4) { const [r, n, b] = d.data.subarray(i, i + 3), least = Math.min(r, n, b); d.data[i] = Math.max(r, n, b); d.data[i + 1] = least; d.data[i + 2] = least + (b - least) * 0.35; }
    g.putImageData(d, 0, 0);
  } };
}
