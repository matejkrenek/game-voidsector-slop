// A ship without fuel is brought back to its base, a short film on the screen Rescue: it drifts alone, tiny robots fly in, take it in one of the ways in tows.js and pull it home, where the base docks it as usual (base.js).
// It is cut to its song (rescue in sound/music/scenes.py, bars of 2.5 s), T says when what happens. How long the parts take is in the table Cutscenes.
// The first part is where the ship really is, the rest of the world is not seen. Everything is given by the time of the film, chance only picks the side they come from
import { picture, random, spriteOf } from 'engine';
import { placeOn } from '../ships/craft.js';
import { clamp, dealer, ease, mix, part, turnTo } from './films.js';
import { drawRobot, ROBOT } from './robot.js';
import { partsNow, realTime } from './timeline.js';
import { at, T, TOWS } from './tows.js';

const PARTS = { alone: T.come, robots: T.pull, tow: T.base, home: T.drop };
const WAIT = 5;   // seconds the film waits for its music at most
const LOW = 20 / 360;   // the free picture between the film bars is this much above the middle
const UP = -Math.PI / 2;
const SPARK = '#6fcf98', CABLE = '#86b39c';
const STREAKS = (() => { const rnd = random('tow'); return Array.from({ length: 60 }, () => ({ x: rnd(), y: rnd() * 2 - 1, v: 0.6 + rnd(), long: 14 + rnd() * 46, alpha: 0.1 + rnd() * 0.3 })); })();

// base = from base.js. arrived() = the ship is in the hands of the base, which then docks it and calls its own onDock
export function createRescue(stage, { pilot, field, base, arrived }) {
  const { camera, sfx } = stage, ship = pilot.body;
  let film = null, t = 0, real = 0, held = 0;   // t = seconds of the original cut, real = how long the last step was in them, held = it still waits for the music

  // The edge of the hull in the direction a from its nose
  function edge(a) {
    const s = spriteOf(ship.sprite), whole = picture({ ...s, turns: 0 }), { width: w, height: h } = whole, { data: px } = whole.getContext('2d').getImageData(0, 0, w, h);
    for (let r = Math.hypot(w, h) / 2; r > 3; r -= 0.5) { const x = Math.round(w / 2 + Math.cos(a) * r), y = Math.round(h / 2 + Math.sin(a) * r); if (px[(y * w + x) * 4 + 3] && x >= 0 && x < w) return { x: Math.cos(a) * r, y: Math.sin(a) * r }; }
    return { x: Math.cos(a) * 6, y: Math.sin(a) * 6 };
  }

  // --- Where everybody is at the time t
  const pulled = t => { const s = Math.max(0, t - T.pull); return s < 1.4 ? 130 * s * s : 254.8 + 364 * (s - 1.4); };
  // The ship itself: [x, y, rot]
  function body(t) {
    const { from, way, home } = film;
    if (t >= T.base) { const k = 1 - (1 - clamp((t - T.base) / (T.drop - T.base))) ** 2; return [home.x + Math.sin(t * 1.7) * 3 * (1 - k), home.y + mix(230, 38, k), UP]; }
    const drift = Math.min(t, T.turn), [x, y] = at([from.x + Math.cos(from.drift) * drift * 2.2, from.y + Math.sin(from.drift) * drift * 2.2], way, pulled(t - 0.1)), loose = from.rot + drift * 0.06 * film.side, thrown = part(t, T.pull, T.pull + 0.5), { side = 0, rot = 0 } = film.tow.sway?.(t) ?? {};
    return [...at([x, y], way, 0, side * thrown), loose + turnTo(loose, way) * part(t, T.turn, T.pull) + thrown * (rot + Math.sin(t * 23) * 0.012)];
  }
  const onHull = (b, i) => placeOn({ x: b[0], y: b[1], rot: b[2] }, film.holds[i]);
  function stand(i, t) {
    const b = body(t), { push, place } = film.tow.crew[i], h = film.holds[i], out = Math.hypot(h.x, h.y), way = t < T.base ? film.way : UP;
    if (push) { const p = placeOn({ x: b[0], y: b[1], rot: b[2] }, { x: h.x - 2.5, y: h.y }); return t < T.pull ? p : at(p, b[2], Math.sin(t * 19 + i) * 0.6); }
    return place({ t, b, way, out, r: ship.r });
  }
  function spot(i, t) {
    const { a: from, begins, comes, leaves, push } = film.tow.crew[i];
    if (t >= leaves) { const s = t - leaves, [x, y] = stand(i, leaves), side = Math.sign(from); return push ? [x + side * (9 * s + 34 * s * s), y + 60 * s + 30 * s * s] : [x + side * (30 * s + 130 * s * s), y - 40 * s + 95 * s * s]; }
    const q = clamp((t - begins) / (comes - begins)), to = stand(i, t);
    if (q >= 1) return to;
    // In a swarm from the side of the base, weaving, and around the ship to the place
    const k = ease(q), b = body(t), a = Math.atan2(to[1] - b[1], to[0] - b[0]), far = Math.hypot(to[0] - b[0], to[1] - b[1]), first = film.way + film.side * 0.35 + (i - 2.5) * 0.07, turn = first + turnTo(first, a) * k;
    return at(b, turn, mix(300 + i * 12, far, 1 - (1 - q) ** 2) + Math.sin(k * Math.PI) * 26, Math.sin(t * 6 + i * 2) * 12 * (1 - q));
  }
  // Robot i: { x, y, rot, burn }, null = not here yet
  function robot(i, t) {
    const { begins, cable, comes, leaves, push, strain } = film.tow.crew[i];
    if (t < begins) return null;
    const [x, y] = spot(i, t), [u, v] = spot(i, t + 0.03), b = body(t), work = push ? b[2] : t < T.base ? film.way : UP, fly = Math.atan2(v - y, u - x), free = t >= leaves, pulls = t > (strain ? cable + 0.3 : T.pull - 0.4) && t < T.drop;
    return { x, y, rot: free ? UP + turnTo(UP, fly) * part(t, leaves, leaves + 0.3) : fly + turnTo(fly, work) * part(t, comes - 0.35, comes), burn: free || pulls ? 1 : t < comes ? 0.8 : 0.3 };
  }

  // --- The camera: [x, y, zoom]
  function shot(t) {
    const { way, home } = film, { ahead } = film.tow.look, far = ship.size ** -0.7, zoom = film.tow.look.zoom * far, [x, y] = body(t), k = (a, b) => part(t, a, b);
    if (t < T.pull) { const [u, v] = at([x, y], way, mix(0, ahead, k(T.come, 2.4))); return [u, v, t < T.come ? mix(3.2, 2.9, k(0, T.come)) * far : t < 3 ? mix(2.9 * far, 2.1 * zoom, k(T.come, 2.2)) : mix(2.1, 2.7, k(3, T.pull)) * zoom]; }
    if (t < T.base) { const [u, v] = at([x, y], way, mix(ahead, ahead * 0.5, k(T.pull, T.base))); return [u, v, mix(2.7, 2, k(T.pull, T.base - 0.4)) * zoom]; }
    return [home.x, home.y + mix(100, 22, k(T.base, T.drop + 0.6)), mix(1.35, 2, k(T.base, T.drop + 1))];
  }
  function aim(alpha) { const [x, y, zoom] = shot(Math.max(0, t + (alpha - 1) * real)); Object.assign(camera, { x, y: y + (t < T.drop ? LOW * camera.h / zoom : 0), zoom }); }
  function move(cut) {
    const [x, y, rot] = body(t);
    Object.assign(ship, { px: cut ? x : ship.x, py: cut ? y : ship.y, prot: cut ? rot : ship.rot, x, y, rot, vx: 0, vy: 0, bx: 0, by: 0, thrust: 0, boost: 0, spin: 0 });
    ship.prot = rot - turnTo(ship.prot, rot);
  }

  const next = dealer(TOWS);
  return {
    song: 'rescue',
    get time() { return held > 0 ? 0 : t; },
    get on() { return !!film; },
    get tow() { return film?.tow.id; },
    // Is the base in the picture? Before that nothing but the ship and its robots
    get home() { return !!film && t >= T.base; },
    // How much of asteroids is seen
    get clear() { return film ? t < T.base ? 0.12 : 0.6 : 1; },
    get fade() {
      if (!film) return null;
      if (held > 0) return ['#000000', 1];
      return ['#000000', Math.max(1 - part(t, 0, 0.7), t < T.base ? part(t, T.base - 0.2, T.base) : 1 - part(t, T.base, T.base + 0.35))];
    },
    // wait = a promise, the picture stays black until then, but not for long. id = which way of towing
    begin({ wait, id } = {}) {
      const tow = TOWS.find(o => o.id === id) ?? next();
      const { x: hx, y: hy } = base.at, side = Math.random() < 0.5 ? 1 : -1;
      film = { from: { x: ship.x, y: ship.y, rot: ship.rot, drift: ship.vx || ship.vy ? Math.atan2(ship.vy, ship.vx) : ship.rot }, way: Math.atan2(hy - ship.y, hx - ship.x), home: { x: hx, y: hy }, side, tow, holds: tow.crew.map(c => edge(c.a)), parts: partsNow('rescue', PARTS), over: false };
      t = 0; held = wait ? WAIT : 0;
      wait?.then(() => { held = 0; });
      ship.dim = 0.5;
      camera.follow(null, { now: false }); camera.wantZoom = null;
      stage.gfx.prepare([ROBOT]);
      sfx.prepare(['rescue-arrive', 'robot-chirp', 'robot-grip', 'tow-cable', 'tow-pull']);
      stage.particles.clear();
      move(true); aim(0);
    },
    end() { if (!film) return; film = null; ship.dim = 0; stage.particles.clear(); },
    update(dt) {
      if (held > 0) { held -= dt; return; }
      const p = film.parts.find(p => t < p.to), was = t, now = at => was < at && t >= at;
      real = p ? dt * (p.to - p.from) / p.long : dt; t += real;
      pilot.rest(dt);
      if (now(T.base)) stage.particles.clear();
      if (t < T.drop) move(now(T.base)); else {   // from here it is the base that moves the ship
        Object.assign(ship, { px: ship.x, py: ship.y, prot: ship.rot });
        if (!film.over) { film.over = true; arrived?.(); base.receive(); sfx.play('robot-grip', { x: ship.x, y: ship.y }); }
      }
      if (t >= T.base) { base.update(dt, false); field.update(dt, true); if (!film) return; }   // docked, somebody ended the film
      ship.dim = 0.5 * (1 - part(t, T.cable, T.pull));
      if (now(T.come - 0.4)) sfx.play('rescue-arrive');
      const { crew } = film.tow, shoots = crew.filter(c => c.link !== undefined);
      crew.forEach((c, i) => {
        const chirp = vol => { const r = robot(i, t); sfx.play('robot-chirp', { x: r.x, y: r.y, vol, rate: 0.85 + i * 0.12 }); };
        if (now(c.begins + 0.7) && i % 2) chirp(0.5);
        if (now(c.comes)) {
          if (!c.push) return chirp(0.4);
          const [x, y] = onHull(body(t), i);
          sfx.play('robot-grip', { x, y }); stage.particles.play('base-weld', x, y); ship.lit = 0.12; camera.shake(0.1);
        }
        if (now(c.leaves + 0.1) && i % 2) chirp(0.6);
      });
      if (shoots.some((c, i) => now(c.cable) && !shoots.some((o, j) => j < i && o.cable === c.cable))) sfx.play('tow-cable', { x: ship.x, y: ship.y });
      crew.forEach((c, i) => { if (c.link === 'hull' && now(c.cable + 0.3)) { stage.particles.play('base-weld', ...onHull(body(t), i)); ship.lit = 0.2; } });
      if (now(T.pull)) { sfx.play('tow-pull'); camera.shake(0.6); ship.lit = 0.2; }
    },
    draw(g, alpha) {
      const c = Math.max(0, t + (alpha - 1) * real), b = body(c);
      aim(alpha);
      if (c > T.pull && c < T.base) {   // space flies past
        const fast = part(c, T.pull, T.pull + 1), { way } = film, w = camera.w / camera.zoom / 2 + 60;
        g.layer('rescue-streaks', { z: -200 });
        for (const s of STREAKS) { const u = w * 1.2 - ((s.x * w * 2.4 + pulled(c) * s.v * 1.6) % (w * 2.4)), p = at([camera.x, camera.y], way, u, s.y * w), q = at(p, way, s.long * fast); g.line(...p, ...q, '#bfe8d8', { alpha: s.alpha * fast, add: 1 }); }
      }
      g.layer('rescue-robots', { z: 60 });
      const { crew } = film.tow, robots = crew.map((_, i) => robot(i, c));
      robots.forEach((r, i) => {
        if (!r) return;
        const { beam, cable, leaves, link, strain } = crew[i], held = robots[link], p = [r.x, r.y], tail = beam ? p : at(p, r.rot, -1.8);
        // A cable flies out to the hull or to the next robot, hangs loose and tightens
        if (link !== undefined && c > cable && c < leaves && !(c >= crew[link]?.leaves)) {
          const reach = part(c, cable, cable + 0.3), tight = beam ? 1 : part(c, cable + 0.3, strain ? cable + 0.8 : T.pull), [hx, hy] = held ? [held.x, held.y] : onHull(b, i), bx = mix(tail[0], hx, reach), by = mix(tail[1], hy, reach), long = Math.hypot(bx - tail[0], by - tail[1]) || 1;
          let [ux, uy] = tail;
          for (let n = 1; n <= 8; n++) { const q = n / 8, sag = Math.sin(q * Math.PI) * (1 - tight) * 5 * Math.sin(c * 9 + n * 0.8 + i), v = [mix(tail[0], bx, q) - (by - tail[1]) / long * sag, mix(tail[1], by, q) + (bx - tail[0]) / long * sag]; g.line(ux, uy, ...v, beam ? SPARK : CABLE, { width: beam ? 0.8 : 0.7, alpha: 0.8 }); [ux, uy] = v; }
          if (beam) { const flash = 0.18 + 0.12 * Math.sin(c * 20 + i); g.line(...p, mix(r.x, b[0], 0.7 * reach), mix(r.y, b[1], 0.7 * reach), SPARK, { width: 1, alpha: flash, add: 1 }); g.glow(b[0], b[1], ship.r + 14, SPARK, { alpha: 0.03 * reach }); }
          else if (reach === 1) g.glow(hx, hy, 4, SPARK, { alpha: 0.25 });
        }
        drawRobot(g, r, stage.time, i);
      });
    }
  };
}

// When what happens, in real seconds of the film, for the Cutscenes view
export function rescueTimes(id) {
  const parts = partsNow('rescue', PARTS), at = t => realTime(parts, t);
  return [[at(T.come), 'Robots come'], ...(id === 'shove' ? [] : [[at(T.cable), id === 'ring' ? 'Beams' : 'Cables']]), [at(T.pull), 'Pull'], [at(T.loose), 'Let go']];
}
