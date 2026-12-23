// The fight with a guardian (lairs.js) on its planet: an arena closed in by cliffs, with rocks that stop shots and ships and fall apart after a while. The rest of the world waits, the film there and back belongs to visit.js.
// It is the same for all guardians. Who they are is a mechanic in game/guardians/, MINDS[id] = create(stage, boss, arena), which returns
//   { update(dt): every step until the boss is destroyed, draw(g, alpha): over its ship, word: what the HUD says about it now, open: can it be hurt, left: 1 to 0 how long it still will be, warns: is an attack coming,
//     and if it wants: under(g): on the ground under everybody, free(x, y, r): may a rock stand there, wave(): the ship has used the shockwave, song: a situation of the music instead of its own }
//   create.ship(pilot) = more for targets.add(), when the ship is not the one of its row. create.songs = the other situations it can ask for
// The boss is an enemy of targets.js: its speed fades by itself, `guarded` = nothing hurts it. What the mechanic can use of the arena is below as `tools`.
// Running away is always possible, the guardian then rests until the ship comes back. A lost ship wakes up at home like everywhere else. A beaten guardian says its last words and leaves its shard with a blueprint, which fly to the ship
// The HUD reads data.boss, drawn by ui/boss.js: null | { name, part: 0 to 1 of its health, open, left, word, warns, t: seconds since it appeared }
import { lineOf, makeSprite, random, rowOf } from 'engine';
import { nameOf } from '../data/names.js';
import { spireSprite } from '../space/spire.js';
import { createCathedral } from './guardians/cathedral.js';
import { createFoundry } from './guardians/foundry.js';
import { createHive } from './guardians/hive.js';
import { createLeviathan } from './guardians/leviathan.js';
import { createTwin } from './guardians/twin.js';
import { drawHealth } from './hits.js';
import { createTargets } from './targets.js';

const MINDS = { hive: createHive, foundry: createFoundry, leviathan: createLeviathan, cathedral: createCathedral, twin: createTwin };
const APART = 150, SIDE = 0.3, ROCK = [26, 40];   // rocks: between two of them (px), how near the middle and the edge they stand (parts of the radius), their size
const WIDER = 0.82;   // zoom of the camera in a fight
const EDGE = 'rock', MASS = 1400;   // a crash into a cliff hurts like one into a large asteroid
const AMMO = { bullets: 9, rockets: 1 };   // in what is left of a small one, so that nobody runs out
const BUILT = 6;   // times as much is in what a guardian has built
const LAST = 1.6, PRIZE = 3, TAKES = 0.7;   // seconds after the end of the guardian to its last words, to its shard, from the shard to when it starts to fly
const BAR = '#ff4d40', SHARD = '#c8f4ff', VOICE = 0.72;
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), between = ([a, b], k) => a + (b - a) * k;

export function createArena(stage, pilot, visiting, field, { player, crash, blasts, radio, lairs, onKill = () => {} }) {
  const { data, fx, sfx, particles, camera } = stage, ship = pilot.body;
  let row = null, boss = null, mind = null, rocks = [], things = [], won = null, t = 0, speaker = null, lines = {};   // won: { t: seconds since the end, x, y: of the shard, said, taken }
  // Small enemies here know only rocks, there is nothing to mine
  const solid = () => [...rocks, ...things.filter(o => o.solid)];
  const around = (x, y, r) => solid().filter(o => Math.hypot(o.x - x, o.y - y) < r + o.r);
  const targets = createTargets(stage, { around, toss: field.toss, drawBeam() {}, seek: () => null, has: () => false, reach: 0 }, blasts, () => [player], shot);
  function shot(e) {
    onKill();
    if (e !== boss) refill(e);
  }
  function refill(e, times = 1) {
    const got = Object.entries(AMMO).map(([k, n]) => [k, n * times]).filter(([k]) => data['max_' + k] > 0 && data['spare_' + k] < data['max_spare_' + k]);
    for (const [k, n] of got) data['spare_' + k] = Math.min(data['max_spare_' + k], data['spare_' + k] + n);
    if (got.length) particles.say('+ STŘELIVO', e.x, e.y - 10, { color: '#ffe27a', font: 'tiny', rise: 16, life: 1.2 });
  }
  const say = part => radio.say(speaker, lines[part], 0);
  const spriteOf = (o, worn) => { const s = spireSprite(rowOf('planets', row.planet), o.look, o.size, worn); makeSprite(s); return s.id; };
  function place() {
    const rnd = random('arena', field.state.seed, row.id), { r } = visiting.ring;
    rocks = [];
    for (let tries = 0; rocks.length < row.pillars && tries < 400; tries++) {
      const a = rnd() * 6.3, d = between([SIDE, 1 - SIDE], rnd()) * r, size = Math.round(between(ROCK, rnd())), o = { x: Math.cos(a) * d, y: Math.sin(a) * d, r: size * 0.95, size, look: rocks.length, vx: 0, vy: 0, health: row.rock, lit: 0, worn: 0 };
      if (rocks.some(q => far(q, o) < APART) || mind?.free?.(o.x, o.y, o.r) === false) continue;
      o.sprites = [0, 1, 2].map(worn => spriteOf(o, worn));
      rocks.push(o);
    }
    stage.gfx.prepare(rocks.flatMap(o => o.sprites));
  }
  function wear(o, damage, x, y) {
    o.health -= damage; o.lit = 0.5;
    if (o.health <= 0) return smash(o);
    o.worn = o.health < row.rock * 0.34 ? 2 : o.health < row.rock * 0.67 ? 1 : 0;
    fx.play('rock-hit', x, y); sfx.play('rock-hit', { x, y, vol: 0.4 });
  }
  function smash(o) {
    if (!rocks.includes(o)) return;
    rocks = rocks.filter(q => q !== o);
    for (let i = 0; i < 5; i++) fx.play('rock-break', o.x + Math.cos(i * 1.3) * o.r * 0.5, o.y + Math.sin(i * 1.3) * o.r * 0.5, { scale: 1.8 });
    sfx.play('rock-break', { x: o.x, y: o.y });
    if (far(o, ship) < 400) camera.shake(0.4);
  }
  // A round thing out of rocks and back over the edge. hit(speed, x, y, nx, ny, what) = a blow. Returns what it touched: 'edge', a rock or null
  function keep(o, r, hit, all = rocks) {
    let touched = null;
    const from = (nx, ny, deep, x, y, what) => { o.x += nx * deep; o.y += ny * deep; touched = what; const v = o.vx * nx + o.vy * ny; if (v < 0) hit?.(-v, x, y, nx, ny, what); };
    for (const q of all) { const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy) || 1, deep = q.r + r - d; if (deep > 0) from(dx / d, dy / d, deep, q.x + dx / d * q.r, q.y + dy / d * q.r, q); }
    const d = Math.hypot(o.x, o.y) || 1, deep = d + r - visiting.ring.r;
    if (deep > 0) from(-o.x / d, -o.y / d, deep, o.x / d * visiting.ring.r, o.y / d * visiting.ring.r, 'edge');
    return touched;
  }
  const bounce = o => (speed, x, y, nx, ny) => { for (const [u, v] of o.bx === undefined ? [['vx', 'vy']] : [['vx', 'vy'], ['bx', 'by']]) { const k = Math.min(0, o[u] * nx + o[v] * ny) * 1.35; o[u] -= nx * k; o[v] -= ny * k; } };
  // --- What the guardian has built or grown there: { x, y, r, health, and if it wants most, solid: nobody flies through it, soft: a crash into it does not hurt, shut: nothing hurts it now, hurt(damage, x, y): instead of the number that flies off, gone(): it was destroyed }. Its mind moves and draws it
  function harm(o, damage, x, y) {
    if (o.shut) { particles.play('scrape', x, y, { angle: Math.random() * 7 }); if (stage.time > (o.rang ?? 0)) { o.rang = stage.time + 0.12; sfx.play('hit-shield', { x, y, vol: 0.4, rate: 0.7 }); } return; }
    const took = Math.min(damage, o.health);
    o.health -= damage; o.lit = 0.6;
    if (o.hurt) o.hurt(took, x, y); else { targets.number(damage, x, y, '#ffe0d8'); fx.play('hit', x, y); }
    if (o.health > 0 || !things.includes(o)) return;
    drop(o); refill(o, BUILT); o.gone?.();
  }
  function drop(o) { things = things.filter(q => q !== o); }
  // How far along its last step (0 to 1) a shot has met a round thing, or -1
  function met(s, o) {
    const dx = s.x - s.px, dy = s.y - s.py, l = dx * dx + dy * dy, k = l ? Math.max(0, Math.min(1, ((o.x - s.px) * dx + (o.y - s.py) * dy) / l)) : 0;
    return Math.hypot(s.px + dx * k - o.x, s.py + dy * k - o.y) < o.r + 1 ? k : -1;
  }
  function strikes(pool) {
    if (things.length) for (const s of pool) {
      if (s.dead) continue;
      let first = null, at = 2;
      for (const o of things) { const k = met(s, o); if (k >= 0 && k - o.r / 1e4 < at) { at = k - o.r / 1e4; first = o; } }
      if (!first || rocks.some(o => { const k = met(s, o); return k >= 0 && k < at; })) continue;
      pool.remove(s); harm(first, s.damage ?? s.kind.damage ?? 10, s.px + (s.x - s.px) * Math.max(0, at), s.py + (s.y - s.py) * Math.max(0, at));
    }
  }
  // Shots end at rocks and cliffs
  function stop(pool) {
    for (const s of pool) {
      if (s.dead) continue;
      const rock = rocks.find(o => met(s, o) >= 0);
      if (rock) { pool.remove(s); wear(rock, s.damage ?? s.kind.damage ?? 10, s.x, s.y); } else if (Math.hypot(s.x, s.y) > visiting.ring.r + 6) { pool.remove(s); fx.play('rock-hit', s.x, s.y); }
    }
  }
  const tools = {
    ship, pilot, say, smash, keep, bounce, around, drop, wear, refill,
    get things() { return things; },
    put(o) { const one = { most: o.health, solid: false, shut: false, lit: 0, ...o }; things.push(one); return one; },
    // The guardian is hurt through something else than its ship, whatever guards it
    wound(damage, x = boss.x, y = boss.y) { const was = boss.guarded; boss.guarded = false; targets.hurt(boss, damage, x, y); boss.guarded = was; },
    // How far a ray from x, y flies before it meets a rock or a cliff: [px, the rock or null]
    ray(x, y, a) {
      const c = Math.cos(a), s = Math.sin(a), b = x * c + y * s;
      let long = -b + Math.sqrt(Math.max(0, b * b - x * x - y * y + visiting.ring.r ** 2)), rock = null;
      for (const o of rocks) { const along = (o.x - x) * c + (o.y - y) * s, off = (o.y - y) * c - (o.x - x) * s, deep = o.r * o.r - off * off; if (along > 0 && deep > 0 && along - Math.sqrt(deep) < long) { long = Math.max(0, along - Math.sqrt(deep)); rock = o; } }
      return [long, rock];
    },
    get fierce() { return !player.dead; },   // is there somebody to fight with?
    get rocks() { return rocks; },
    get radius() { return visiting.ring.r; },
    get fire() { return targets.fire; },
    // Small enemies it has sent out
    get swarm() { return targets.pool.list.filter(e => e !== boss && !e.dead); },
    // One more small enemy, at once after the player
    release(id, x, y, rot, speed = 160) {
      const e = targets.add(id, ship, { x, y, rot, den: { x: 0, y: 0 } });
      Object.assign(e, { sight: 4000, vx: Math.cos(rot) * speed, vy: Math.sin(rot) * speed, calm: stage.time + 1.2 });
      return e;
    },
    // A blow by the guardian itself: damage and a push from x, y
    strike(damage, x, y, push) {
      if (player.dead || player.evades) return false;
      const d = Math.hypot(ship.x - x, ship.y - y) || 1;
      if (damage) player.hurt(damage, ship.x, ship.y);
      crash().push(ship.vx + (ship.x - x) / d * push, ship.vy + (ship.y - y) / d * push);
      return true;
    }
  };
  function close() { targets.clear(); row = boss = mind = won = null; rocks = []; things = []; data.boss = null; }
  function step(dt) {
    won.t += dt;
    for (const e of tools.swarm) if (won.t > 0.25 + e.id % 7 * 0.12) targets.hurt(e, 1e6, e.x, e.y, false);
    targets.fire.clear();
    if (!won.said && won.t > LAST) { won.said = true; say('dies'); }
    if (won.taken || won.t < PRIZE) return;
    if (won.t - dt < PRIZE) { sfx.play('jump-arrive', { x: won.x, y: won.y, vol: 0.4, rate: 1.3 }); fx.play('light-arrive', won.x, won.y, { scale: 0.6 }); }
    const late = won.t - PRIZE - TAKES, d = far(won, ship);
    if (late > 0 && !player.dead) { const k = Math.min(1, dt * (0.8 + late * 1.6)); won.x += (ship.x - won.x) * k; won.y += (ship.y - won.y) * k; }
    if (late > 0 && d < ship.r + 6 && !player.dead) take();
  }
  function take() { won.taken = true; lairs.win(row); fx.play('power-up', ship.x, ship.y, { vx: ship.vx, vy: ship.vy }); }
  return {
    targets,
    get on() { return !!row; },
    // Is the guardian still there?
    get wild() { return !!boss && !boss.dead; },
    get song() { return row && !won ? mind?.song ?? 'boss-' + row.id : null; },
    // All it can be
    get songs() { return row ? ['boss-' + row.id, ...MINDS[row.id]?.songs ?? []] : []; },
    // The ship is on its way: the row of the guardian
    begin(next) {
      close();
      row = next; t = 0;
      speaker = { name: nameOf('enemies', rowOf('enemies', row.id)), voice: VOICE, cast: row.id };
      lines = Object.fromEntries(['arrives', 'fight', 'dies'].map(part => [part, lineOf(`enemy-${row.id}-${part}`)]));   // chosen now, so that the voice has time
      for (const text of Object.values(lines)) radio.prepare(speaker, text);
      sfx.prepare(['contact-boss', 'hit-shield', 'rock-hit', 'rock-break', 'jump-arrive', 'alarm-missile', 'weapon-ready']);
      boss = targets.add(row.id, ship, { x: 0, y: 0, rot: visiting.way + Math.PI, ...MINDS[row.id]?.ship?.(pilot) });
      boss.guarded = true;
      mind = boss.mind = MINDS[row.id]?.(stage, boss, tools) ?? null;
      if (!mind) boss.guarded = false;
      place();
    },
    // The ship is in the arena. The first moment belongs to the guardian
    enter() { rocks = rocks.filter(o => far(o, ship) > o.r + ship.r + 30); camera.zoomTo(WIDER); sfx.play('contact-boss'); say('arrives'); },
    // The ship leaves. What the guardian has left is not forgotten there
    leave() { if (won && !won.taken) take(); targets.fire.clear(); data.boss = null; },
    close,
    wave(x, y, power) { targets.wave(x, y, power); for (const o of rocks) if (Math.hypot(o.x - x, o.y - y) < power.radius + o.r) wear(o, power.damage, o.x, o.y); for (const o of [...things]) if (Math.hypot(o.x - x, o.y - y) < power.radius + o.r) harm(o, power.damage, o.x, o.y); if (!won) mind?.wave?.(); },
    // After the ship has moved
    update(dt) {
      t += dt;
      field.ground(dt);
      if (!player.gone) keep(ship, ship.r * 0.7, (speed, x, y, nx, ny, what) => { bounce(ship)(speed, x, y, nx, ny); crash().hit(EDGE, speed, what.soft ? 0 : MASS, x, y, nx, ny); }, solid());
      strikes(pilot.shots);
      targets.update(dt, pilot.shots);
      stop(pilot.shots); stop(targets.fire);
      for (const e of targets.pool) if (!e.dead && e !== boss) keep(e, e.r * 0.8, bounce(e), solid());
      for (const o of [...rocks, ...things]) o.lit = Math.max(0, o.lit - dt * 6);
      if (boss.dead && !won) { won = { t: 0, x: boss.x, y: boss.y, said: false, taken: false }; for (const o of things) fx.play('blast-pop', o.x, o.y, { scale: 1.4 }); things = []; stage.loop.freeze(0.12); visiting.tell(); }
      if (won) step(dt);
      data.boss = won ? null : { name: speaker.name, part: Math.max(0, boss.health / boss.most), open: mind?.open ?? !boss.guarded, left: mind?.left ?? 0, word: mind?.word ?? '', warns: !!mind?.warns, t };
    },
    draw(g, alpha) {
      if (!row) return;
      const { time } = stage;
      if (!boss.dead) mind?.under?.(g, alpha);
      g.layer('arena-shadows', { z: -110 });
      for (const e of targets.pool) if (!e.dead) g.sprite(e.sprite, e.x + 14, e.y + 22, { rot: e.rot, tint: '#000000', alpha: 0.34 });
      for (const o of rocks) g.sprite(o.sprites[0], o.x + o.r * 0.45, o.y + o.r * 0.6, { tint: '#000000', alpha: 0.4 });
      g.layer('arena-rocks', { z: -105 });
      for (const o of rocks) if (camera.sees(o.x, o.y, o.r * 1.3)) g.sprite(o.sprites[o.worn], o.x, o.y, { flash: o.lit * 0.5 });
      targets.draw(g, alpha, !visiting.ground);
      if (visiting.ground && !won) { g.layer('arena-health', { z: 1000 }); for (const o of things) if (o.health < o.most) drawHealth(g, o, BAR); point(g); }
      if (!won || won.taken || won.t < PRIZE) return;
      const y = won.y + Math.sin(time * 2.4) * 3, beat = 0.5 + 0.5 * Math.sin(time * 5);
      g.layer('arena-shard', { z: 20 });
      g.glow(won.x, y, 46, SHARD, { alpha: 0.5 + 0.25 * beat }); g.glow(won.x, y, 15, '#ffffff', { alpha: 0.7 });
      for (const [u, v, h, c] of [[-4, 2, 7, '#6fb8d8'], [4, 3, 6, '#8ad0ea'], [0, 0, 12, '#eafcff']]) for (let i = -h; i <= h; i++) { const w = Math.max(1, Math.round((1 - Math.abs(i) / h) * h * 0.36)); g.rect(won.x + u - w / 2, y + v + i, w, 1, c); }
    }
  };
  // An arrow at the edge of the picture to the guardian who is out of it
  function point(g) {
    const { w, h } = camera, at = camera.toScreen(boss.x, boss.y), dx = at.x - w / 2, dy = at.y - h / 2, k = Math.max(Math.abs(dx) / (w / 2 - 14), Math.abs(dy) / (h / 2 - 34));
    if (k <= 1.12) return;
    const x = w / 2 + dx / k, y = h / 2 + dy / k, a = Math.atan2(dy, dx), c = Math.cos(a), n = Math.sin(a), color = mind?.warns ? '#ffb52e' : '#ff4d40';
    g.layer('arena-arrow', { z: 950, screen: true });
    for (let i = 0; i < 8; i++) g.line(x - c * i - n * i * 0.7, y - n * i + c * i * 0.7, x - c * i + n * i * 0.7, y - n * i - c * i * 0.7, color, { width: 1.2, alpha: 0.9 });
  }
}
