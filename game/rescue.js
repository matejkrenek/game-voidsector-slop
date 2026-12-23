// A ship without fuel is brought back to its base, a film on the screen Rescue: it drifts alone, a rescue ship comes, its robots swarm out, look at the pilot, take the hull, and all of them pull it home, where the base docks it as usual (base.js).
// It is cut to its song (rescue in sound/music/scenes.py, bars of 2.5 s), T says when what happens. What is said is in data/rescue.js, how long the parts take is in the table Cutscenes.
// The first part is where the ship really is, the rest of the world is not seen. Everything is given by the time of the film, chance only picks the lines and the side
import { picture, random, spriteOf } from 'engine';
import LINES from '../data/rescue.js';
import { placeOn } from '../ships/craft.js';
import { clamp, ease, mix, part, turnTo } from './films.js';
import { partsNow, realTime } from './timeline.js';

const T = { light: 3.4, arrive: 5, stop: 7.5, out: 8, look: 10.6, looked: 12.5, turn: 12.6, cable: 13.6, pull: 15, base: 20, drop: 23.6 };
const PARTS = { alone: T.arrive, arrive: T.stop, robots: T.pull, tow: T.base, home: T.drop };
const WAIT = 5;   // seconds the film waits for its music at most
const LOW = 20 / 360;   // the free picture between the film bars is this much above the middle
const UP = -Math.PI / 2;
const HOLDS = [0.7, -0.7, 2.45, -2.45], CURIOUS = 3;   // where on the hull each robot holds, from its nose. The one who looks at the pilot first
const HALF = 52, POD = 21.5, BEHIND = 72;   // the rescue ship: half of its length, its engines from the axis, how far it stops from the hull
const HOT = '#ffb03c', LAMP = '#fff0c8', ARM = '#a88442', CLAW = '#f0cf8a', CABLE = '#c8b890';
const STREAKS = (() => { const rnd = random('tow'); return Array.from({ length: 60 }, () => ({ x: rnd(), y: rnd() * 2 - 1, v: 0.6 + rnd(), long: 14 + rnd() * 46, alpha: 0.1 + rnd() * 0.3 })); })();
const any = list => list[Math.floor(Math.random() * list.length)];
const at = ([x, y], a, along, side = 0) => [x + Math.cos(a) * along - Math.sin(a) * side, y + Math.sin(a) * along + Math.cos(a) * side];

// base = from base.js. arrived() = the ship is in the hands of the base, which then docks it and calls its own onDock
export function createRescue(stage, { pilot, field, base, radio, arrived }) {
  const { camera, data, fx, sfx } = stage, ship = pilot.body;
  let film = null, t = 0, real = 0, held = 0;   // t = seconds of the original cut, real = how long the last step was in them, held = it still waits for the music

  // The edge of the hull in the direction a from its nose
  function edge(a) {
    const s = spriteOf(ship.sprite), whole = picture({ ...s, turns: 0 }), { width: w, height: h } = whole, { data: px } = whole.getContext('2d').getImageData(0, 0, w, h);
    for (let r = Math.hypot(w, h) / 2; r > 3; r -= 0.5) { const x = Math.round(w / 2 + Math.cos(a) * r), y = Math.round(h / 2 + Math.sin(a) * r); if (px[(y * w + x) * 4 + 3] && x >= 0 && x < w) return { x: Math.cos(a) * r, y: Math.sin(a) * r }; }
    return { x: Math.cos(a) * 6, y: Math.sin(a) * 6 };
  }

  // --- Where everybody is at the time t
  const pulled = t => { const s = Math.max(0, t - T.pull); return s < 2 ? 55 * s * s : 220 + 220 * (s - 2); };
  // The ship itself: [x, y, rot]
  function body(t) {
    const { from, way, home } = film;
    if (t >= T.base) { const k = 1 - (1 - clamp((t - T.base) / (T.drop - T.base))) ** 2; return [home.x + Math.sin(t * 1.7) * 3 * (1 - k), home.y + mix(270, 38, k), UP]; }
    const drift = Math.min(t, T.look), [x, y] = at([from.x + Math.cos(from.drift) * drift * 2.2, from.y + Math.sin(from.drift) * drift * 2.2], way, pulled(t - 0.12)), loose = from.rot + drift * 0.045 * film.side;
    return [x, y, loose + turnTo(loose, way) * part(t, T.turn, T.pull - 0.6) + (t > T.pull ? Math.sin(t * 23) * 0.012 : 0)];
  }
  // The rescue ship: [x, y, rot, thrust]. It comes nose first, turns around and brakes with its engines
  function tug(t) {
    const { way, home, side } = film, r = ship.r + HALF + BEHIND;
    if (t >= T.base) { const s = t - T.base; return [home.x - side * (185 + s * 5), home.y + 190 - s * 62, UP, 0.7]; }
    const k = 1 - (1 - clamp((t - T.light) / (T.stop - T.light))) ** 2.4, [x, y] = body(Math.min(t, T.pull)), far = r + 1050 * (1 - k), sway = side * 150 * (1 - k) * k * 2;
    const p = at([x, y], way, far + pulled(t) + 8 * part(t, T.pull - 0.4, T.pull), sway + Math.sin(t * 0.8) * 2);
    return [...p, way + side * Math.PI * (1 - part(t, T.arrive + 0.3, T.stop - 0.5)), t < T.arrive ? 0.6 : t < T.stop ? part(t, T.arrive + 1, T.arrive + 1.8) : part(t, T.pull - 0.5, T.pull)];
  }
  const leaves = i => T.out + i * 0.32, comes = i => T.looked + 0.6 + i * 0.2, near = i => T.out + 1.9 + i * 0.25;   // near = they wait around the ship while one of them looks
  // Robot i: { x, y, rot, grip: 0 to 1, burn }, null = still inside
  function robot(i, t) {
    const me = { x: 0, y: 0, rot: 0 }, b = body(t);
    [me.x, me.y, me.rot] = b;
    const h = film.holds[i], out = Math.hypot(h.x, h.y), a = Math.atan2(h.y, h.x), round = d => placeOn(me, { x: Math.cos(a) * (out + d), y: Math.sin(a) * (out + d) }), spot = round(9), hold = b[2] + a + Math.PI;
    if (t >= T.drop) { const s = t - T.drop, away = 8 + 62 * (1 - Math.exp(-s * 1.6)), down = 26 * part(s, 0, 1.4); return { x: film.home.x + Math.sign(h.y) * (14 + away * 0.9), y: film.home.y + 38 + (h.x > 0 ? 6 : 34) + down, rot: UP + Math.sin(s * 2 + i) * 0.2, grip: 0, burn: 0.5, wave: s }; }
    if (t < leaves(i)) return null;
    const curious = i === CURIOUS && t < T.looked, [ex, ey] = placeOn(me, { x: ship.r + 22, y: Math.sin(t * 1.9) * 3 }), second = t >= T.looked, wait = i === CURIOUS ? [ex, ey] : round(46 + 3 * Math.sin(t * 2 + i)), to = second ? spot : wait, look = curious ? b[2] + Math.PI : hold;
    const begin = second ? T.looked : leaves(i), end = second ? comes(i) : curious ? T.look : near(i), q = ease(clamp((t - begin) / (end - begin)));
    if (q >= 1) return { x: to[0], y: to[1], rot: look, grip: +second, burn: t > T.pull ? 1 : second ? 0.15 : 0.4 };
    // On a curve around the ship, from the hatch
    const g = tug(t), start = second ? wait : at(g, g[2], -HALF + 4), sign = h.y > 0 ? 1 : -1, c = placeOn(me, { x: 0, y: 0 }), bend = second ? i === CURIOUS ? placeOn(me, { x: ship.r, y: sign * (ship.r + 34) }) : [(start[0] + to[0]) / 2, (start[1] + to[1]) / 2] : at([(start[0] + c[0]) / 2, (start[1] + c[1]) / 2], film.way, 0, -sign * (70 + i * 12) * film.flip(i));
    const curve = q => [(1 - q) ** 2 * start[0] + 2 * (1 - q) * q * bend[0] + q * q * to[0], (1 - q) ** 2 * start[1] + 2 * (1 - q) * q * bend[1] + q * q * to[1]], [x, y] = curve(q), [nx, ny] = curve(Math.min(1, q + 0.02)), fly = Math.atan2(ny - y, nx - x);
    return { x, y, rot: fly + turnTo(fly, look) * part(q, 0.65, 1), grip: 0, burn: 1 - q * 0.6 };
  }

  // --- The camera: [x, y, zoom]
  function shot(t) {
    const { way, home } = film, [x, y] = body(t), k = (a, b) => part(t, a, b), g = tug(t);
    if (t < T.light) return [x + 4, y, mix(3.6, 2.3, k(0, T.light))];
    if (t < T.arrive) return [x, y, mix(1.5, 1.05, k(T.light, T.arrive))];
    if (t < T.stop) { const [u, v] = at([x, y], way, mix(110, 70, k(T.arrive, T.stop))); return [u, v, 1.15]; }
    if (t < 9.4) { const [u, v] = at(g, g[2], -HALF - 12); return [u, v, mix(2.1, 2.5, k(T.stop, 9.4))]; }
    if (t < T.look) { const r = robot(0, t); return [mix(r.x, x, 0.45), mix(r.y, y, 0.45), 2.2]; }
    if (t < T.looked) { const [u, v] = at([x, y], body(t)[2], ship.r * 0.8 + 4); return [u, v, mix(3.7, 4.4, k(T.look, T.looked))]; }
    if (t < T.cable) return [x, y, mix(2.9, 2.5, k(T.looked, T.cable))];
    if (t < T.pull) { const [u, v] = at([x, y], way, 62); return [u, v, 1.65]; }
    if (t < 17.6) { const [u, v] = at([x, y], way, 66); return [u, v, mix(1.5, 1.15, k(T.pull, 17.4))]; }
    if (t < T.base) { const [u, v] = at([x, y], way, 8); return [u, v, mix(2.7, 2.2, k(17.6, T.base))]; }
    return [home.x, home.y + mix(120, 22, k(T.base, T.drop + 1)), mix(1.15, 2, k(T.base, T.drop + 1.5))];
  }
  function aim(alpha) { const [x, y, zoom] = shot(Math.max(0, t + (alpha - 1) * real)); Object.assign(camera, { x, y: y + (t < T.drop ? LOW * camera.h / zoom : 0), zoom }); }
  function move(cut) {
    const [x, y, rot] = body(t);
    Object.assign(ship, { px: cut ? x : ship.x, py: cut ? y : ship.y, prot: cut ? rot : ship.rot, x, y, rot, vx: 0, vy: 0, bx: 0, by: 0, thrust: 0, boost: 0, spin: 0 });
    ship.prot = rot - turnTo(ship.prot, rot);
  }
  const says = (name, voice, list) => radio.say({ name, voice }, any(list), 0);

  const api = {
    song: 'rescue',
    get time() { return held > 0 ? 0 : t; },
    get on() { return !!film; },
    // Is the base in the picture? Before that nothing but the ship and who came for it
    get home() { return !!film && t >= T.base; },
    // How much of asteroids is seen
    get clear() { return film ? t < T.base ? 0.12 : 0.6 : 1; },
    get fade() {
      if (!film) return null;
      if (held > 0) return ['#000000', 1];
      return ['#000000', Math.max(1 - part(t, 0, 1.4), t < T.base ? part(t, T.base - 0.3, T.base) : 1 - part(t, T.base, T.base + 0.5))];
    },
    // wait = a promise, the picture stays black until then, but not for long
    begin({ wait } = {}) {
      const { x: hx, y: hy } = base.at, side = Math.random() < 0.5 ? 1 : -1;
      film = { from: { x: ship.x, y: ship.y, rot: ship.rot, drift: ship.vx || ship.vy ? Math.atan2(ship.vy, ship.vx) : ship.rot }, way: Math.atan2(hy - ship.y, hx - ship.x), home: { x: hx, y: hy }, side, flip: i => i % 2 ? 1 : -1, holds: HOLDS.map(edge), parts: partsNow('rescue', PARTS), over: false };
      t = 0; held = wait ? WAIT : 0;
      wait?.then(() => { held = 0; });
      radio.stop();
      ship.dim = 0.5;
      camera.follow(null, { now: false }); camera.wantZoom = null;
      stage.gfx.prepare(['rescue-ship', 'rescue-robot']);
      sfx.prepare(['rescue-arrive', 'robot-chirp', 'robot-grip', 'tow-cable', 'tow-pull', 'gate-open', 'thruster']);
      stage.particles.clear();
      move(true); aim(0);
    },
    end() { if (!film) return; film = null; ship.dim = 0; radio.stop(); stage.particles.clear(); },
    update(dt) {
      if (held > 0) { held -= dt; return; }
      const p = film.parts.find(p => t < p.to), was = t, now = at => was < at && t >= at;
      real = p ? dt * (p.to - p.from) / p.long : dt; t += real;
      pilot.rest(dt);
      if (now(T.base)) stage.particles.clear();
      if (t < T.drop) move(now(T.base)); else {   // from here it is the base that moves the ship
        Object.assign(ship, { px: ship.x, py: ship.y, prot: ship.rot });
        if (!film.over) { film.over = true; arrived?.(); base.receive(); for (let i = 0; i < 4; i++) sfx.play('robot-grip', { x: ship.x, y: ship.y, vol: 0.5 }); }
      }
      if (t >= T.base) { base.update(dt, false); field.update(dt, true); if (!film) return; }   // docked, somebody ended the film
      ship.dim = t < T.look ? 0.5 + 0.12 * Math.sin(t * 9) * +(Math.sin(t * 2.3) > 0.4) : 0.5 * (1 - part(t, T.look + 1.2, T.turn + 0.6));
      if (now(1)) says('You', 1, LINES.call);
      if (now(T.stop - 0.2)) says('Tug', 0.82, LINES.found);
      if (now(T.look + 0.1)) { says('Unit 4', 1.5, LINES.look); sfx.play('robot-chirp', { x: ship.x, y: ship.y }); }
      if (now(T.pull - 1)) says('Tug', 0.82, LINES.pull);
      if (now(T.drop - 1.8)) says(any(['Tug', 'Unit 4']), 0.9, LINES.home);
      radio.update(dt, [], null);
      const g = tug(t);
      if (now(T.arrive - 0.2)) sfx.play('rescue-arrive');
      if (now(T.stop - 0.3)) camera.shake(0.35);
      if (now(T.out - 0.3)) sfx.play('gate-open', { x: g[0], y: g[1] });
      HOLDS.forEach((_, i) => {
        if (now(leaves(i))) sfx.play('thruster', { x: g[0], y: g[1], vol: 0.8 });
        if (now(comes(i))) { const r = robot(i, t); sfx.play('robot-grip', { x: r.x, y: r.y }); stage.particles.play('base-weld', ...at([r.x, r.y], r.rot, 8)); ship.lit = 0.5; camera.shake(0.15); if (i < 3) sfx.play('robot-chirp', { x: r.x, y: r.y, vol: 0.4, rate: 0.8 + i * 0.2 }); }
        if (t > comes(i) && t < T.cable + 0.6 && Math.random() < dt * 5) { const r = robot(i, t); stage.particles.play('base-weld', ...at([r.x, r.y], r.rot, 8)); }
      });
      if (now(T.cable)) sfx.play('tow-cable', { x: g[0], y: g[1] });
      if (now(T.cable + 0.5)) camera.shake(0.2);
      if (now(T.pull)) { sfx.play('tow-pull'); camera.shake(0.8); ship.lit = 0.6; }
      if (t > T.pull && t < T.base && Math.random() < dt * 3) camera.shake(0.08);
    },
    draw(g, alpha) {
      const c = Math.max(0, t + (alpha - 1) * real), crew = HOLDS.map((_, i) => robot(i, c)), me = tug(c), [x, y, rot, thrust] = me, blink = c * 2.2 % 1;
      aim(alpha);
      const { w, h } = { w: camera.w / camera.zoom / 2 + 60, h: camera.h / camera.zoom / 2 + 20 };
      if (c > T.pull && c < T.base) {   // space flies past
        const fast = part(c, T.pull, T.pull + 2), { way } = film;
        g.layer('rescue-streaks', { z: -200 });
        for (const s of STREAKS) { const u = w * 1.2 - ((s.x * w * 2.4 + pulled(c) * s.v * 1.6) % (w * 2.4)), p = at([camera.x, camera.y], way, u, s.y * w), q = at(p, way, s.long * fast); g.line(...p, ...q, '#bfe8d8', { alpha: s.alpha * fast, add: 1 }); }
      }
      if (c > T.light) {
        g.layer('rescue-ship', { z: -60 });
        // The lamp finds the ship
        const lock = part(c, T.arrive + 0.6, T.stop - 0.4), [sx, sy] = body(c), far = Math.hypot(sx - x, sy - y), a = Math.atan2(sy - y, sx - x) + Math.sin(c * 2.4) * 0.35 * (1 - lock), on = c < T.base ? part(c, T.light, T.light + 0.4) * (1 - part(c, T.turn, T.cable)) : 0;
        if (on > 0) for (let i = 1; i <= 22; i++) { const d = i / 22 * far; g.glow(...at([x, y], a, d), 10 + d * 0.14, LAMP, { alpha: 0.13 * on }); }
        if (c < T.stop) g.glow(x, y, 46 + 30 * (1 - lock), LAMP, { alpha: 0.75 * on });
        if (thrust > 0.05) for (const s of [-1, 1]) { const k = 1.7 * (0.5 + 0.5 * thrust), [u, v] = at([x, y], rot, -HALF + 4 - 5 * k, s * POD); g.sprite('flame-big', u, v, { rot: rot + Math.PI / 2, scale: k, t: stage.time + s }); g.glow(...at([x, y], rot, -HALF - 6, s * POD), 26 * thrust, '#ff9a4a', { alpha: 0.7 * thrust }); }
        g.sprite('rescue-ship', x, y, { rot: rot + Math.PI / 2 });
        for (const s of [-1, 1]) { const lit = Math.max(0, 1 - Math.abs(blink - (s < 0 ? 0.25 : 0.75)) * 5), p = at([x, y], rot, 14, s * 22); g.disc(...p, 1.5, HOT); g.glow(...p, 24, HOT, { alpha: 0.2 + 0.8 * lit }); }
        if (c > T.out - 0.3 && c < T.turn) g.glow(...at([x, y], rot, -HALF + 8), 20, LAMP, { alpha: 0.7 * part(c, T.out - 0.3, T.out) * (1 - part(c, T.turn - 1, T.turn)) });
      }
      // Cables from the hatch to the two robots in front, loose until they pull
      if (c > T.cable && c < T.base) for (const i of [0, 1]) {
        const s = i ? -1 : 1, reach = part(c, T.cable, T.cable + 0.5), tight = part(c, T.pull - 0.5, T.pull), [ax, ay] = at([x, y], rot, -HALF + 2, s * 5), b = crew[i], bx = mix(ax, b.x, reach), by = mix(ay, b.y, reach), long = Math.hypot(bx - ax, by - ay) || 1;
        let [ux, uy] = [ax, ay];
        for (let n = 1; n <= 12; n++) { const q = n / 12, sag = Math.sin(q * Math.PI) * (1 - tight) * (13 + 5 * Math.sin(c * 5 + n * 0.8)) * -s + Math.sin(c * 90 + n) * 0.4 * tight, v = [mix(ax, bx, q) - (by - ay) / long * sag, mix(ay, by, q) + (bx - ax) / long * sag]; g.line(ux, uy, ...v, CABLE, { width: 1.3 }); [ux, uy] = v; }
        if (tight === 1 && Math.sin(c * 31 + i) > 0.8) g.glow(bx, by, 9, HOT, { alpha: 0.7 });
      }
      // Robots over the ship, so that their claws are seen
      g.layer('rescue-robots', { z: 60 });
      crew.forEach((r, i) => {
        if (!r) return;
        const p = [r.x, r.y], push = r.grip && c > T.pull ? film.way : r.rot;
        if (r.burn > 0.1) { const k = 0.4 + 0.5 * r.burn, back = at(p, push, -6 - 3 * k); g.sprite('flame-ion', ...back, { rot: push + Math.PI / 2, scale: k, t: stage.time + i * 0.3 }); g.glow(...back, 11, '#6ad4ff', { alpha: 0.5 * r.burn }); }
        for (const s of [-1, 1]) arm(g, r, s, c, i);
        g.sprite('rescue-robot', ...p, { rot: r.rot + Math.PI / 2 });
        g.glow(...at(p, r.rot, 3), 7, HOT, { alpha: 0.55 + 0.25 * Math.sin(c * 7 + i * 2) });
        // It looks the ship over
        if (i === CURIOUS && c > T.look && c < T.looked) { const sweep = Math.sin((c - T.look) * 5) * ship.r * 0.7, eye = at(p, r.rot, 4); for (let n = -3; n <= 3; n++) g.line(...eye, ...at(p, r.rot, 20 + ship.r * 0.7, sweep + n * 1.3), HOT, { alpha: 0.16, add: 1 }); }
      });
    }
  };
  // Shoulder, elbow and claw. It holds the hull, hangs loose in flight, or waves
  function arm(g, r, s, c, i) {
    const p = [r.x, r.y], up = r.wave !== undefined && s > 0, reach = r.grip ? [9.5, s * 3.5] : up ? [7 + 2 * Math.sin(r.wave * 9), s * (9 + 3 * Math.cos(r.wave * 9))] : [8 + Math.sin(c * 4 + i + s) * 1.5, s * (6 + Math.sin(c * 3 + i * 2) * 1.5)];
    const a = at(p, r.rot, 1, s * 5), b = at(p, r.rot, reach[0] * 0.5, s * (r.grip ? 9.5 : 10)), e = at(p, r.rot, ...reach);
    g.line(...a, ...b, ARM, { width: 2 }); g.line(...b, ...e, ARM, { width: 1.6 }); g.disc(...b, 1.2, CLAW);
    for (const u of [-1, 1]) g.line(...e, ...at(p, r.rot, reach[0] + 2.6, reach[1] + u * (r.grip ? 0.9 : 2)), CLAW, { width: 1 });
  }
  return api;
}

// When what happens, in real seconds of the film, for the Cutscenes view
export function rescueTimes() {
  const parts = partsNow('rescue', PARTS), at = t => realTime(parts, t);
  return [[at(T.light), 'A light'], [at(T.out), 'Robots out'], [at(T.look), 'Knock knock'], [at(T.cable), 'Cables'], [at(T.pull), 'Pull']];
}
