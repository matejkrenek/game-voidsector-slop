// The end of the game, a film on the screen Ending: the jump drive of the base wakes up all five shards, the ship jumps with them, in the tunnel the player and their double part for good, and at home the four friends wait. Then the logo and the credits, and back to the main menu.
// It is cut to its song (voyage in sound/music/scenes.py, 16 bars at 88 beats a minute, then again from the beginning), T says when what happens. What is said is in data/dialogues/story.js, when in data/ending.js, how long the parts take is in the table Cutscenes. Skipped with Esc.
// The world stands still behind the first part, just as the player left it: world(g, alpha) draws it
import { lineOf, makeSprite, rowsOf, spriteOf } from 'engine';
import LINES from '../data/ending.js';
import { hullOf, openBuilds } from '../ships/build.js';
import { craftSprite, createCraft, drawCraft, flamesOf, placeOn } from '../ships/craft.js';
import { baseOf } from '../ships/sizes.js';
import { effectAt } from '../ships/weapons.js';
import { shardSprite } from '../art/shards.js';
import { clamp, mix, part, turnTo } from './films.js';
import { redden, speakerOf } from './opening.js';
import { roomFor } from '../data/characters.js';
import { partsNow, realTime } from './timeline.js';
import { bolt, drawTunnel } from './tunnel.js';

const BAR = 240 / 88, WAIT = 6;   // seconds: a bar of the music, how long the film waits for it at most
const T = { rise: 1.2, turn: 6.4, go: BAR * 4 - 0.9, jump: BAR * 4, double: BAR * 4.6, heal: BAR * 6, home: BAR * 8, join: BAR * 10, title: BAR * 12, roll: BAR * 14, out: BAR * 21 };
const PARTS = { charge: T.jump, jump: T.home, home: T.title, title: T.roll, roll: T.out };   // the parts of the table Cutscenes and where they end here
const SPOTS = [[0, 0], [-42, -30], [-42, 30], [-88, -58], [-88, 58]];   // places in the formation, flying to the right
const LOW = 20 / 360, LOW_ROLL = 0;   // the free picture between the film bars is this much above the middle
const HOME = { x: 24000, y: -9000 }, WORLD = { id: 'planets-forest', x: 135, y: -34, size: 1.5 };   // where it comes out, and the planet there
const steady = (t, a, b) => clamp((t - a) / (b - a));
const GREEN = '#5dffb0', RED = '#ff4a3c', DOWN = Math.PI / 2, TAU = Math.PI * 2;

// When what happens, in real seconds of the film
export function endingTimes() { const parts = partsNow('ending', PARTS), at = t => realTime(parts, t); return [[at(T.rise), 'Shards wake up'], [at(T.go), 'Jump'], [at(T.double), 'The double'], [at(T.heal), 'One reality'], [at(T.join), 'Together'], [at(T.roll), 'Credits']]; }

// from() = { x, y: of the ship, home: { x, y } the base, drive: { x, y } the jump drive }, radio = of the stage, world(g, alpha) draws the place where it begins, after() = the film is over
export function createEnding(stage, pilot, { radio, from, world, after }) {
  const { camera, data, fx, sfx } = stage, builds = openBuilds();
  let film = null, t = 0, real = 0, time = 0, held = 0;   // as in opening.js: t = seconds of the original cut, real = how long the last step was in them, time = really passed
  data.roll = null;

  function prepare() {
    const { build } = pilot, own = baseOf(build.hull), known = rowsOf('ships').map(r => hullOf(r.hull)).filter(h => h && h.id !== own);
    const crew = SPOTS.map((_, i) => {
      const hull = i ? known[(i - 1) % known.length] ?? hullOf(build.hull) : hullOf(build.hull), s = craftSprite('ending-' + i, hull, i ? builds.get(hull).parts : build.parts);
      return createCraft({ i, sprite: s.id, marks: s.marks, r: Math.max(s.w, s.h) * 0.4, seen: 1 });
    }), [me] = crew, double = createCraft({ red: true, sprite: redden(spriteOf(me.sprite)), marks: me.marks, r: me.r, seen: 1 });
    redden(spriteOf(me.sprite + '-roll'), double.sprite + '-roll');
    const shards = rowsOf('drive').map(row => { const s = { id: 'ending-shard-' + row.id, color: row.color }; makeSprite(shardSprite(s.id, row.color)); return s; });
    stage.gfx.prepare([...crew, double].map(s => s.sprite)); stage.gfx.prepare(shards.map(s => s.id));
    sfx.prepare(['jump-charge', 'jump', 'jump-arrive', 'power-up']);
    return { crew, double, shards, start: from(), parts: partsNow('ending', PARTS) };
  }

  // --- Where everybody is: [x, y, rot, thrust, how much of it is seen]
  const float = (i, t, by = 3) => [Math.sin(t * 0.9 + i * 1.7) * by, Math.sin(t * 1.23 + i * 2.6) * by];
  const spot = () => ({ x: film.start.home.x + 30, y: film.start.home.y + 165 + film.crew[0].r });   // where it waits for the shards
  function leaves(t) {
    const { x, y } = film.start, to = spot(), k = part(t, 0.2, T.turn), away = Math.max(0, t - T.go) ** 2 * 900;
    return [mix(x, to.x, k ** 2) + away, mix(y, to.y, k) + float(0, t, 2)[1] * k, DOWN * (1 - part(t, T.turn - 1.6, T.turn + 1.4)), t < T.turn ? 0.35 : part(t, T.go - 0.3, T.go), 1];
  }
  const inTunnel = t => [Math.sin(t * 2.1) * 5, Math.sin(t * 2.9) * 4 - 16 * part(t, T.double, T.double + 1.5) * (1 - part(t, T.heal, T.heal + 2)), Math.sin(t * 3) * 0.04, 1, 1];
  function beside(t) {   // the double comes near, then stays behind with its reality
    const k = part(t, T.double, T.double + 1.8), gone = Math.max(0, t - T.heal);
    return [mix(-150, 8, k) + Math.sin(t * 1.9 + 2) * 5 - gone ** 2 * 34, 32 + Math.sin(t * 2.6 + 1) * 4 + gone ** 2 * 8, Math.sin(t * 2.7) * 0.04 + gone * 0.05, 1, 0.9 * k * (1 - part(t, T.heal + 1.6, T.heal + 2.8))];
  }
  const cruise = t => HOME.x + (t - T.home) * 16;   // the others go on slowly and leave the first place free
  function athome(i, t) {
    const [fx, fy] = float(i, t, 2.5), [sx, sy] = SPOTS[i], out = Math.max(0, t - T.title - 1.2) ** 2 * 34, x = cruise(t) + sx + fx + out, y = HOME.y + sy + fy;
    if (i) return [x, y, Math.sin(t * 0.8 + i) * 0.03, out ? 1 : 0.45, 1];
    const k = 1 - (1 - clamp((t - T.home) / (T.join - T.home))) ** 3;
    return [mix(x - 420, x, k), mix(y + 30, y, k), -0.12 * Math.sin(k * Math.PI), out ? 1 : mix(0.9, 0.45, k), 1];
  }
  function move(ship, [x, y, rot, thrust, seen], dt, cut) {
    const jump = cut || !dt || Math.hypot(x - ship.x, y - ship.y) > 160;
    Object.assign(ship, { px: jump ? x : ship.x, py: jump ? y : ship.y, prot: jump ? rot : ship.rot, vx: jump ? 0 : (x - ship.x) / dt, vy: jump ? 0 : (y - ship.y) / dt, x, y, rot, seen });
    ship.prot = rot - turnTo(ship.prot, rot);
    ship.thrust = jump ? thrust : mix(ship.thrust, thrust, Math.min(1, dt * 9)); ship.lit = Math.max(0, ship.lit - dt * 4);
    if (ship.thrust > 0.05 && seen > 0.5) for (const m of flamesOf(ship)) fx.stream(effectAt(m), ...placeOn(ship, m), dt * ship.thrust, { angle: rot, vx: ship.vx, vy: ship.vy, quiet: true });
  }
  const seenNow = () => t < T.jump ? [film.crew[0]] : t < T.home ? [film.double, film.crew[0]] : film.crew;
  function place(dt, cut) {
    const { crew, double } = film;
    if (t < T.jump) move(crew[0], leaves(t), dt, cut);
    else if (t < T.home) { move(crew[0], inTunnel(t), dt, cut); move(double, beside(t), dt, cut); }
    else crew.forEach((s, i) => move(s, athome(i, t), dt, cut));
  }
  // One after another they fly out of the drive and then around the ship, faster and faster. In the tunnel they melt into it
  const wakes = i => T.rise + i * 0.75;
  function shardAt(i, t) {
    const [me] = film.crew, { drive } = film.start, n = film.shards.length, k = part(t, wakes(i), wakes(i) + 1.9), a = i / n * TAU + t * 0.9 + 0.11 * Math.max(0, t - T.turn) ** 2.4, away = me.r + 20 - (me.r + 14) * part(t, T.heal - 0.6, T.heal + 1.4);
    const x = me.x + Math.cos(a) * away, y = me.y + Math.sin(a) * away, up = Math.sin(k * Math.PI) * 26;
    return { x: mix(drive.x, x, k), y: mix(drive.y, y, k) - up, k: part(t, wakes(i), wakes(i) + 0.4) * (1 - part(t, T.heal + 0.9, T.heal + 1.6)), a };
  }

  // --- The camera: [x, y, zoom]
  function shot(t) {
    const k = (a, b) => part(t, a, b), { start } = film, me = film.crew[0];
    if (t < T.jump) {
      const to = spot(), q = k(3.4, T.turn + 0.6), wide = { x: (start.home.x + start.drive.x) / 2, y: (start.home.y + start.drive.y) / 2 + 34 };
      return [mix(wide.x, to.x, q), mix(wide.y, to.y, q), mix(mix(1.1, 1.3, k(0, 3.4)), mix(2, 2.7, k(T.turn, T.go)), q)];
    }
    if (t < T.home) return [mix(10, 0, k(T.jump, T.heal)), 0, t < T.heal ? mix(1.4, 2, k(T.jump, T.heal)) : mix(2, 2.5, k(T.heal, T.home))];
    const x = cruise(t);
    if (t < T.title) return [mix(x - 90, x + 24, k(T.home, T.join)), HOME.y - 6, mix(1, 1.25, k(T.home + 0.5, T.title - 1))];
    const end = cruise(T.title); return [end + 24 + (t - T.title) * 3, HOME.y - 6, 1.25 - 0.1 * k(T.title, T.roll)];
  }
  function aim(alpha) { const at = Math.max(0, t + (alpha - 1) * real), [x, y, zoom] = shot(at), low = mix(LOW, LOW_ROLL, part(at, T.title - 0.5, T.title + 0.5)); Object.assign(camera, { x, y: y + low * camera.h / zoom, zoom }); }

  const api = {
    get on() { return !!film; },
    song: 'ending',
    get time() { return time; },
    // Is space behind it? Not in the tunnel
    get space() { return !film || t < T.jump || t >= T.home; },
    // Is the world of the game seen?
    get world() { return !!film && t < T.jump; },
    // Over the whole picture: [colour, 0 to 1]
    get fade() {
      if (!film) return null;
      if (t < 0.9) return ['#000000', 1 - part(t, 0, 0.9)];
      if (t > T.out - 1.6) return ['#000000', part(t, T.out - 1.6, T.out - 0.1)];
      if (t < T.jump) return ['#eafff4', part(t, T.jump - 0.35, T.jump)];
      return ['#eafff4', clamp(t < T.home ? Math.max(1 - (t - T.jump) / 0.8, part(t, T.home - 0.5, T.home)) : 1 - (t - T.home) / 1.8)];
    },
    // wait = a promise, the picture stays black until then, but not for long
    begin({ wait } = {}) {
      film = prepare(); t = time = 0; data.title = false; data.roll = null; held = wait ? WAIT : 0;
      film.lines = LINES.map(([, who, id], i) => { const text = lineOf(id); radio.prepare(speakerOf(who), text, roomFor(LINES, i)); return text; });
      wait?.then(() => { held = 0; });
      camera.follow(null, { now: false }); camera.wantZoom = null;
      stage.particles.clear();
      place(0, true); aim(0);
    },
    end() {
      if (!film) return;
      film = null; data.title = false; data.roll = null;
      radio.stop(); stage.particles.clear();
      camera.zoom = 1; camera.wantZoom = null;
    },
    update(dt) {
      if (held > 0) { held -= dt; return; }
      const { to, from, long } = film.parts.find(p => t < p.to), rate = (to - from) / long, was = t, now = at => was < at && t >= at;
      time += dt; real = dt * rate; t += real;
      if (t >= T.out) { t = T.out - 0.001; return after(); }
      const cut = now(T.jump) || now(T.home), [me] = film.crew;
      if (cut) stage.particles.clear();
      place(dt, cut);
      film.lines.forEach((text, i) => { if (now(LINES[i][0])) radio.say(speakerOf(LINES[i][1]), text, 0, roomFor(LINES, i)); });
      if (data.radio) radio.update(dt, [], null);
      film.shards.forEach((s, i) => { if (now(wakes(i))) { const { x, y } = film.start.drive; stage.particles.play('power-up', x, y, { scale: 0.8 }); sfx.play('power-up', { vol: 0.5, rate: 0.8 + i * 0.1 }); } });
      if (now(T.jump - 2.4)) sfx.play('jump-charge', { vol: 0.7 });
      if (now(T.jump - 0.4)) { sfx.play('jump'); camera.shake(0.8); }
      if (t > T.jump && t < T.heal && Math.random() < dt * 3) camera.shake(0.2);
      if (now(T.heal + 1.2)) { me.lit = 1; sfx.play('power-up', { vol: 0.7 }); stage.particles.play('power-up', me.x, me.y, { scale: 1.4 }); }
      if (now(T.home - 0.3)) { sfx.play('jump-arrive'); camera.shake(0.8); }
      if (now(T.title)) { radio.stop(); data.title = true; }
      if (t >= T.roll) { data.title = false; data.roll = steady(t, T.roll, T.out - 1); }
    },
    draw(g, alpha) {
      aim(alpha);
      const { crew: [me], shards } = film;
      if (api.world) {
        world(g, 1);
        const { drive } = film.start, k = part(t, T.rise, T.turn);
        g.layer('ending-lights', { z: 505 });
        g.glow(drive.x, drive.y, 30 + 16 * k + Math.sin(t * 9) * 3, GREEN, { alpha: 0.25 + 0.45 * k });
        if (t > T.turn && Math.floor(t * 9) % 3) bolt(g, t, drive.x, drive.y, me.x, me.y, '#8affd0', 3, 0.5 * part(t, T.turn, T.go));
      } else if (!api.space) {
        drawTunnel(g, camera, t, 1 - part(t, T.heal, T.heal + 1.6));
        const d = film.double, far = Math.hypot(me.x - d.x, me.y - d.y);
        if (d.seen > 0.3 && far < 110 && t < T.heal + 0.8 && Math.floor(t * 11) % 3) bolt(g, t, me.x, me.y, d.x, d.y, '#c88aff', 1, 0.7 * (1 - far / 110));
      } else {
        g.layer('ending-world', { z: -340 });
        const x = HOME.x + WORLD.x + (camera.x - HOME.x) * 0.8, y = HOME.y + WORLD.y;
        g.glow(x, y, 190, '#7ad8ff', { alpha: 0.22 }); g.sprite(WORLD.id, x, y, { scale: WORLD.size, rot: t * 0.012 });
      }
      g.layer('particles'); stage.particles.draw(g);
      g.layer('allies', { z: -50 });
      for (const s of seenNow()) {
        if (s.seen <= 0 || !camera.sees(s.x, s.y, s.r * 2)) continue;
        if (!api.space) g.glow(s.x, s.y, s.r * 2, s.red ? RED : GREEN, { alpha: 0.5 * s.seen });
        drawCraft(g, s, alpha, stage.time, { flashColor: '#c8fff0', ...(s.seen < 1 ? { alpha: s.seen } : {}) });
      }
      if (t >= T.home) return;
      g.layer('ending-shards', { z: 510 });
      shards.forEach((s, i) => {
        const { x, y, k, a } = shardAt(i, t);
        if (k <= 0) return;
        g.glow(x, y, 26, s.color, { alpha: 0.6 * k }); g.sprite(s.id, x, y, { rot: a * 0.6, alpha: k });
        for (let j = 1; j < 5 && t > wakes(i) + 1.9; j++) { const p = shardAt(i, t - j * 0.035); g.glow(p.x, p.y, 12 - j * 2, s.color, { alpha: 0.4 * k * (1 - j / 5) }); }
      });
    }
  };
  return api;
}
