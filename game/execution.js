// The execution of a pilot, a film on the screen Execution: the player and all recruited allies come, last words, the shots in slow motion, then only pieces are left. Nothing else in the world moves meanwhile.
// What they do and how it is filmed is in films.js, one of several films is drawn and none comes twice in a row. This plays it: ships fly to their places, speak, shoot and explode.
// It is cut to its music (the songs of sound/music/scenes.py, bars of 3.33 s): the shots fall into the silence of the fifth bar, the explosion is where everybody comes in with the sixth. Skipped with Esc, the pilot is then gone too
import { createPool, makeSprite, picture, random, rowOf, spriteOf } from 'engine';
import { after as AFTER, ours as OURS, strangers as STRANGERS } from '../data/last-words.js';
import { flamesOf, moveShot, placeOn, shootFrom } from '../ships/craft.js';
import { effectAt, weaponAt } from '../ships/weapons.js';
import { BAR, FILMS, T, cameras, clamp, mix, part, turnTo } from './films.js';
import { meets } from './hits.js';

const ROOM = 12, FAR = 108, COMES = 260;   // the gap between ships, how far from the pilot they stand, from how far they are seen to come
const PIECES = [6, 10], LOW = 20 / 360;   // the free picture between the film bars is this much above the middle
const USUAL = 3.8;   // camera zoom of the table for which the shots in films.js are made
const PARTS = { gather: BAR, words: T.row, guns: T.aim, aim: T.fire, fire: T.end, after: T.fade, dark: T.out };   // the parts of the table Cutscenes and where they end in films.js
const between = (a, b) => a + Math.random() * (b - a), any = list => list[Math.floor(Math.random() * list.length)];

// The film is made for one length of its parts, the table Cutscenes may say others. [{ from, to (in films.js), at, long (really) }]
function partsNow() {
  const row = rowOf('films', 'execution');
  let from = 0, at = 0;
  return Object.entries(PARTS).map(([k, to]) => { const p = { from, to, at, long: row[k] }; from = to; at += p.long; return p; });
}
// When what happens, in real seconds of the film: { say, fire, all, end, last }
export function executionTimes() {
  const parts = partsNow(), real = t => { const p = parts.find(p => t < p.to) ?? parts.at(-1); return p.at + (t - p.from) / (p.to - p.from) * p.long; };
  return { say: real(T.words), fire: real(T.fire), all: real(T.all), end: real(T.end), last: real(T.last) };
}

// Where it shoots from. A ship without weapons, such as the one a game begins with, has a small gun in its nose for this
function gunsOf(ship) { const guns = ship.marks.filter(m => m.name === 'muzzle'); return guns.length ? guns : [{ name: 'muzzle', effect: 'fire-cannon', x: ship.r, y: 0 }]; }
// Breaks the picture of a ship into pieces: [{ sprite, x, y (its middle from that of the ship, nose to the right) }]
function shatter(ship) {
  const s = spriteOf(ship.sprite), whole = picture({ ...s, turns: 0 }), { width: w, height: h } = whole, from = whole.getContext('2d').getImageData(0, 0, w, h), solid = [];
  for (let i = 0; i < w * h; i++) if (from.data[i * 4 + 3]) solid.push([i % w, Math.floor(i / w)]);
  const seeds = Array.from({ length: Math.round(between(...PIECES)) }, () => any(solid)), parts = seeds.map(() => []);
  for (const p of solid) parts[seeds.reduce((best, [x, y], i) => { const d = Math.hypot(x - p[0], y - p[1]); return d < best[0] ? [d, i] : best; }, [Infinity, 0])[1]].push(p);
  return parts.filter(list => list.length > 3).map((list, i) => {
    const xs = list.map(p => p[0]), ys = list.map(p => p[1]), left = Math.min(...xs), top = Math.min(...ys), pw = Math.max(...xs) - left + 1, ph = Math.max(...ys) - top + 1, c = Object.assign(document.createElement('canvas'), { width: pw, height: ph }), out = new ImageData(pw, ph);
    for (const [x, y] of list) out.data.set(from.data.subarray((y * w + x) * 4, (y * w + x) * 4 + 4), ((y - top) * pw + x - left) * 4);
    c.getContext('2d').putImageData(out, 0, 0);
    makeSprite({ id: 'wreck-' + i, name: 'Wreck', w: pw, h: ph, turns: 64, hidden: true, draw(g) { g.drawImage(c, 0, 0); } });
    return { sprite: 'wreck-' + i, x: left + pw / 2 - w / 2, y: top + ph / 2 - h / 2 };
  });
}

// tune(situation) = the music of the film, after() = the film is over, the game goes on
export function createExecution(stage, { allies, pilot, radio, tune, after }) {
  const { camera, data, fx, loop } = stage, shots = createPool(), wreck = createPool();
  let film = null, t = 0, clock = 0, real = 0, step = 0, time = 0, dawn = 0, deck = [], shown = null;   // t = seconds of the film as it is in films.js, clock = the same of the game (slow in slow motion), real and step = how long the last step was in both, time = real seconds from the beginning, dawn = when the picture of the game starts to come back
  stage.track(shots, wreck);

  // Every film is seen before any comes again
  let next = draw();
  function draw() {
    if (!deck.length) { deck = [...FILMS].sort(() => Math.random() - 0.5); if (deck.at(-1) === shown) deck.unshift(deck.pop()); }
    return shown = deck.pop();
  }
  function prepare(victim, id, seed) {
    const { body } = pilot, rnd = random('film ' + seed), crew = allies.crew.filter(a => a !== victim), ships = [body, ...crew], gap = Math.max(...ships.map(a => a.r)) * 2 + ROOM;
    const f = { n: ships.length, far: FAR + victim.r, gap, home: [victim.x, victim.y], turn: victim.rot, side: body.x < victim.x ? Math.PI : 0, rnd: (a, b) => a + rnd() * (b - a), any: list => list[Math.floor(rnd() * list.length)] };
    f.way = f.any([1, -1]);
    const plan = FILMS.find(o => o.id === id).stage(f), now = c => ({ victim: plan.victim(c), ships: ships.map((_, i) => plan.place(i, c)) });
    // Everybody goes to the nearest place, only the player has its own
    const left = [...crew], [vx, vy] = f.home, first = now(T.line).ships;
    const squad = first.map(([x, y], i) => {
      const ship = i ? left.reduce((best, s) => Math.hypot(s.x - x, s.y - y) < Math.hypot(best.x - x, best.y - y) ? s : best) : body;
      if (i) left.splice(left.indexOf(ship), 1);
      return { ship, i, guns: gunsOf(ship), from: { r: Math.min(Math.hypot(x - vx, y - vy) + COMES, Math.hypot(ship.x - vx, ship.y - vy)), a: Math.atan2(ship.y - vy, ship.x - vx) }, late: i ? f.rnd(0, 0.4) : 0, fires: i ? T.all + plan.late(i) : T.fire, ready: new Map() };
    });
    const middle = c => { const { victim: [x, y], ships } = now(c); return [ships.reduce((s, p) => s + p[0], 0) / ships.length - x, ships.reduce((s, p) => s + p[1], 0) / ships.length - y]; };
    // Where the camera leaves free room: towards those it speaks to
    const ahead = c => { const [x, y] = middle(c), [px, py] = now(c).ships[0], [ux, uy] = Math.hypot(x, y) > 25 ? [x, y] : [px - plan.victim(c)[0], py - plan.victim(c)[1]]; return Math.atan2(uy, ux); };
    const last = ahead(T.fire), row = rowOf('films', 'execution'), see = cameras({ f, view: camera, now, close: row.zoom / USUAL, ahead: c => c < T.fire ? ahead(c) : last });
    return { victim, squad, plan, ahead: last, slow: row.slow, parts: partsNow(), wide: see.wide(1, 1), cuts: [...plan.cuts(see), [T.end, see.hit], [T.out + 1, see.after()]] };
  }
  // To its place on a curve around the pilot, not through; then wherever the film leads it
  function fly({ ship, i, from, late }, dt) {
    const [vx, vy] = film.at, [px, py, look] = film.plan.place(i, clock), k = part(t, late, T.line + late), a = Math.atan2(py - vy, px - vx);
    let x = px, y = py;
    if (k < 1) { const r = mix(from.r, Math.hypot(px - vx, py - vy), k), b = a + turnTo(a, from.a) * (1 - k); x = vx + Math.cos(b) * r; y = vy + Math.sin(b) * r; }
    const dx = x - ship.x, dy = y - ship.y, jump = t <= dt || !dt, v = jump ? 0 : Math.hypot(dx, dy) / dt, to = v > 30 && k < 0.8 ? Math.atan2(dy, dx) : look ?? Math.atan2(film.at[1] - y, film.at[0] - x);
    ship.px = jump ? x : ship.x; ship.py = jump ? y : ship.y; ship.prot = ship.rot;   // the first step may bring somebody closer at once
    ship.x = x; ship.y = y; ship.rot += turnTo(ship.rot, to) * Math.min(1, dt * 5);
    pose(ship, jump ? 0 : dx / dt, jump ? 0 : dy / dt);
    burn(ship, v, dt);
  }
  function burn(ship, v, dt) {
    ship.thrust = mix(ship.thrust, clamp(v / 140), Math.min(1, dt * 6));
    if (ship.thrust > 0.05) for (const m of flamesOf(ship)) fx.stream(effectAt(m), ...placeOn(ship, m), dt * ship.thrust, { angle: ship.rot, vx: ship.vx, vy: ship.vy, quiet: true });
  }
  const pose = (ship, vx, vy) => Object.assign(ship, { vx, vy, bx: 0, by: 0, roll: 0, proll: 0, pitch: 0, ppitch: 0, boost: 0 });
  function shoot(s) {
    const { ship, guns, ready } = s, { victim } = film;
    if (t < s.fires || !victim) return;
    guns.forEach((m, i) => {
      if (stage.time < (ready.get(i) ?? 0)) return;
      const w = { ...weaponAt(m), spread: 0 }, [x, y] = placeOn(ship, m);
      ready.set(i, stage.time + Math.max(0.12, w.every));
      shootFrom({ ...ship, rot: Math.atan2(victim.y + between(-4, 4) - y, victim.x - x), vx: victim.vx, vy: victim.vy }, m, w, shots, fx.play, { v: Math.max(320, w.speed) }, [x, y]);   // they fly along with the victim, so that they meet it
    });
  }
  function kill() {
    const { victim } = film, { x, y, vx, vy } = victim, away = film.ahead;
    for (const p of shatter(victim)) {
      const c = Math.cos(victim.rot), s = Math.sin(victim.rot), dx = p.x * c - p.y * s, dy = p.x * s + p.y * c, l = Math.hypot(dx, dy) || 1, v = between(9, 24);
      wreck.add({ sprite: p.sprite, x: x + dx, y: y + dy, rot: victim.rot, vx: dx / l * v - Math.cos(away) * 12, vy: dy / l * v - Math.sin(away) * 12, fx: vx, fy: vy, spin: between(-0.9, 0.9), hot: 1 });
    }
    film.victim = null;
    allies.remove(victim);
    shots.clear();
    stage.particles.play('explosion', x, y, { scale: Math.max(1.5, victim.r / 10), vx, vy });
    stage.sfx.play('explosion-large', { x, y });
    camera.shake(0.9);
  }
  // Slow motion
  const speed = () => t < T.fire ? 1 : t < T.end ? 0.4 : t < T.end + 0.9 ? film.slow : mix(film.slow, 0.75, part(t, T.end + 0.9, T.end + 3.5));
  // The picture at a time: [x, y, zoom]
  function shot(t, c) {
    const { start, wide, cuts } = film;
    if (t < BAR) { const k = part(t, 0, BAR * 0.9), to = wide(0, T.line); return start.map((v, i) => mix(v, to[i], k)); }
    let from = BAR;
    for (const [until, see] of cuts) { if (t < until) return see(clamp((t - from) / (Math.min(until, T.out) - from)), c); from = until; }
  }
  const api = {
    get on() { return !!film; },
    // Music of the film that comes next, to be loaded ahead
    get song() { return next.song; },
    // Seconds of the film, real ones
    get time() { return time; },
    // How much of an ally is seen: those who only wait nearby stay in the dark
    seen(a) { return a === film.victim ? 1 : a.ours ? Math.max(0.2, part(t, 0, 1)) : 0.12; },
    // How much of asteroids is seen
    get clear() { return film ? mix(1, 0.15, part(t, 0, 1)) : 1; },
    // Over the whole picture: [colour, 0 to 1]
    get fade() {
      if (!film) return ['#000000', clamp(1 - (performance.now() - dawn) / 700)];
      if (t >= T.end && t < T.end + 0.5) return ['#fff0d8', 0.75 * (1 - (t - T.end) / 0.5)];
      return ['#000000', part(t, T.fade, T.out - 0.1)];
    },
    // Chance decides, unless a film (its id) or a seed is given. The same two make the same film
    begin(victim, { film: id, seed = Math.floor(Math.random() * 1e9) } = {}) {
      if (film || victim.dead) return;
      const start = [camera.x, camera.y, camera.zoom];
      const { song } = id ? FILMS.find(f => f.id === id) : next;
      stage.show('execution');
      tune?.(song);
      film = { ...prepare(victim, id ?? next.id, seed), at: [victim.x, victim.y], start, words: any(victim.ours ? OURS : STRANGERS) };
      if (!id) next = draw();
      t = clock = time = 0;
      camera.follow(null, { now: false }); camera.wantZoom = null;
      stage.sfx.prepare(['explosion-large', 'dash']);
    },
    // However it ends
    end() {
      if (!film) return;
      const { victim, squad } = film;
      if (victim) allies.remove(victim);
      for (const { ship } of squad) { pose(ship, 0, 0); ship.lit = 0; }
      dawn = t >= T.fade ? performance.now() : 0;
      film = null; loop.speed = 1;
      shots.clear(); wreck.clear(); radio.stop();
      camera.zoom = 1; camera.wantZoom = null;
      after();
    },
    update(dt) {
      loop.speed = speed();
      const { to, from, long } = film.parts.find(p => t < p.to), rate = (to - from) / long;
      time += dt / loop.speed;
      real = dt / loop.speed * rate; step = dt * rate;
      const was = t, now = at => was < at && t >= at, { squad, plan, victim } = film;
      t += real; clock += step;
      if (t >= T.out) return stage.show('hud');
      if (victim) {   // trembles once they aim
        const [x, y, rot] = plan.victim(clock), shiver = part(t, T.aim - 1, T.fire) * 0.5 + victim.lit, [ox, oy] = film.at;
        film.at = [x, y];
        pose(victim, (x - ox) / dt, (y - oy) / dt);
        victim.x = x + Math.sin(t * 61) * shiver; victim.y = y + Math.sin(t * 0.9) * 1.2 + Math.sin(t * 47) * shiver; victim.rot = rot;
        burn(victim, Math.hypot(victim.vx, victim.vy) * 1.3, dt);
        victim.lit = Math.max(0, victim.lit - dt * 9);
      }
      for (const s of squad) { fly(s, dt); shoot(s); if (plan.passes && now(plan.passes(s.i))) stage.sfx.play('dash', { x: s.ship.x, y: s.ship.y, vol: 0.6 }); }
      pilot.rest(dt);
      if (victim) {
        for (const s of shots) {
          moveShot(s, dt, fx.stream);
          const hit = meets(victim, s);
          if (hit) { shots.remove(s); victim.lit = 0.5; fx.play('hit', ...hit); camera.shake(0.12); } else if (s.life < 1.5) shots.remove(s);
        }
        if (now(T.words)) radio.say({ name: victim.name, pitch: victim.pitch * 0.9, get dead() { return victim.dead; } }, film.words);
        if (now(T.end)) kill();
      }
      if (now(T.last) && squad.length > 1) { const { ship } = any(squad.slice(1)); radio.say({ name: ship.name, pitch: ship.pitch * 0.92 }, any(AFTER)); }
      if (data.radio) radio.update(dt / loop.speed, [], null);
      const slow = Math.exp(-1.2 * dt);   // what flew goes on slower and slower, like in films.js
      for (const p of wreck) { p.x += (p.vx + p.fx) * dt; p.y += (p.vy + p.fy) * dt; p.fx *= slow; p.fy *= slow; p.rot += p.spin * dt; p.hot = Math.max(0, p.hot - dt * 0.45); }
    },
    draw(g, alpha) {
      const [x, y, zoom] = shot(t + alpha * real - real, clock + alpha * step - step);   // between the last two steps, like everything
      Object.assign(camera, { x, y: y + LOW * camera.h / zoom, zoom });
      g.layer('wreck', { z: -45 });
      for (const p of wreck) { g.object(p, alpha, { sprite: p.sprite, flash: p.hot * 0.7, flashColor: '#ff8a3c' }); if (p.hot > 0) g.glow(p.x, p.y, 13, '#ff7a3c', { alpha: p.hot * 0.6 }); }
      if (!film.victim || t < T.row) return;   // muzzles light up before the shots
      g.layer('shots');
      const k = part(t, T.row, T.fire);
      for (const { ship, guns, fires } of film.squad) if (t < fires) for (const m of guns) g.glow(...placeOn(ship, m), 3 + 5 * k, '#ffd08a', { alpha: k * (0.5 + 0.2 * Math.sin(t * 23 + m.y)) });
      for (const s of shots) g.object(s, alpha);
    }
  };
  return api;
}
