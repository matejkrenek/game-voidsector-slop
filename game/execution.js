// The execution of a pilot, a film on the screen Execution: the player and all recruited allies line up around the pilot, last words, the shots in slow motion, then only pieces are left. Nothing else in the world moves meanwhile.
// It is cut to its music (the song betrayal, 72 beats a minute): the shots fall into the silence of the fifth bar, the explosion is where everybody comes in with the sixth. Skipped with Esc, the pilot is then gone too
import { createPool, makeSprite, picture, spriteOf } from 'engine';
import { after as AFTER, ours as OURS, strangers as STRANGERS } from '../data/last-words.js';
import { flamesOf, moveShot, placeOn, shootFrom } from '../ships/craft.js';
import { effectAt, weaponAt } from '../ships/weapons.js';
import { meets } from './hits.js';

const BAR = 240 / 72;   // seconds
const LINE = 3, WORDS = 4, ROW = 9.6, AIM = 13.1, FIRE = 15.1, ALL = 15.6, CLOSE = 15.95, END = BAR * 5, LAST = 19, FADE = 21.8, OUT = 23.3;   // when what happens, in seconds of the film
const FAR = 108, ROOM = 12, WIDE = 1.35, COMES = 260;   // how far from the pilot they stand, the gap between ships, how far around the pilot one row goes (radians to each side), from how far they are seen to come
const PIECES = 7, LOW = 20 / 360;   // the free picture between the film bars is this much above the middle
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, part = (t, a, b) => ease((t - a) / (b - a)), between = (a, b) => a + Math.random() * (b - a), any = list => list[Math.floor(Math.random() * list.length)], turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

// Where it shoots from. A ship without weapons, such as the one a game begins with, has a small gun in its nose for this
function gunsOf(ship) { const guns = ship.marks.filter(m => m.name === 'muzzle'); return guns.length ? guns : [{ name: 'muzzle', effect: 'fire-cannon', x: ship.r, y: 0 }]; }
// Breaks the picture of a ship into pieces: [{ sprite, x, y (its middle from that of the ship, nose to the right) }]
function shatter(ship) {
  const s = spriteOf(ship.sprite), whole = picture({ ...s, turns: 0 }), { width: w, height: h } = whole, from = whole.getContext('2d').getImageData(0, 0, w, h), solid = [];
  for (let i = 0; i < w * h; i++) if (from.data[i * 4 + 3]) solid.push([i % w, Math.floor(i / w)]);
  const seeds = Array.from({ length: PIECES }, () => any(solid)), parts = seeds.map(() => []);
  for (const p of solid) parts[seeds.reduce((best, [x, y], i) => { const d = Math.hypot(x - p[0], y - p[1]); return d < best[0] ? [d, i] : best; }, [Infinity, 0])[1]].push(p);
  return parts.filter(list => list.length > 3).map((list, i) => {
    const xs = list.map(p => p[0]), ys = list.map(p => p[1]), left = Math.min(...xs), top = Math.min(...ys), pw = Math.max(...xs) - left + 1, ph = Math.max(...ys) - top + 1, c = Object.assign(document.createElement('canvas'), { width: pw, height: ph }), out = new ImageData(pw, ph);
    for (const [x, y] of list) out.data.set(from.data.subarray((y * w + x) * 4, (y * w + x) * 4 + 4), ((y - top) * pw + x - left) * 4);
    c.getContext('2d').putImageData(out, 0, 0);
    makeSprite({ id: 'wreck-' + i, name: 'Wreck', w: pw, h: ph, turns: 64, hidden: true, draw(g) { g.drawImage(c, 0, 0); } });
    return { sprite: 'wreck-' + i, x: left + pw / 2 - w / 2, y: top + ph / 2 - h / 2 };
  });
}

// after() = the film is over, the game goes on
export function createExecution(stage, { allies, pilot, radio, after }) {
  const { camera, data, fx, loop } = stage, shots = createPool(), wreck = createPool();
  let film = null, t = 0, real = 0, dawn = 0;   // t = seconds of the film, real = length of the last step in them (slow motion makes it longer), dawn = when the picture of the game starts to come back
  stage.track(shots, wreck);

  // Places of the crew: rows around the pilot, each on the nearest one, the player in the middle of the first
  function lineUp(victim) {
    const { body } = pilot, side = body.x < victim.x ? Math.PI : 0, crew = allies.crew.filter(a => a !== victim), gap = Math.max(...[body, ...crew].map(a => a.r)) * 2 + ROOM, far = FAR + victim.r, places = [];
    for (let row = 0; places.length < crew.length + 1; row++) {
      const r = far + row * gap, step = gap / r, one = Math.floor(WIDE / step) * 2 + 1;
      for (let i = 0; i < one && places.length < crew.length + 1; i++) places.push({ r, a: Math.ceil(i / 2) * (i % 2 ? 1 : -1) * step });
    }
    const left = [...crew], squad = places.map(({ r, a }, i) => {
      const x = victim.x + Math.cos(side + a) * r, y = victim.y + Math.sin(side + a) * r, ship = i ? left.reduce((best, s) => Math.hypot(s.x - x, s.y - y) < Math.hypot(best.x - x, best.y - y) ? s : best) : body;
      if (i) left.splice(left.indexOf(ship), 1);
      const dx = ship.x - victim.x, dy = ship.y - victim.y, d = Math.min(r + COMES, Math.hypot(dx, dy)), from = Math.atan2(dy, dx);
      return { ship, guns: gunsOf(ship), r, a, from: { r: d, a: turnTo(side, from) }, late: i ? between(0, 0.4) : 0, fires: i ? ALL + between(0, 0.35) : FIRE, ready: new Map() };
    });
    return { victim, squad, side, u: Math.cos(side), at: [victim.x, victim.y], high: Math.max(...squad.map(s => Math.abs(Math.sin(s.a) * s.r) + s.ship.r)), deep: Math.max(...squad.map(s => s.r + s.ship.r)), edge: Math.max(...squad.map(s => Math.abs(s.a))) };
  }
  // They fly around the pilot, not through
  function fly({ ship, r, a, from, late }, dt) {
    const { side, at: [vx, vy] } = film, k = part(t, late, LINE + late), rr = mix(from.r, r, k), aa = side + mix(from.a, a, k), x = vx + Math.cos(aa) * rr, y = vy + Math.sin(aa) * rr;
    const dx = x - ship.x, dy = y - ship.y, v = dt ? Math.hypot(dx, dy) / dt : 0, facing = Math.atan2(vy - y, vx - x), to = v > 30 && k < 0.8 ? Math.atan2(dy, dx) : facing;
    if (t <= dt) { ship.px = x; ship.py = y; } else { ship.px = ship.x; ship.py = ship.y; }   // the first step may bring somebody closer at once
    ship.prot = ship.rot;
    ship.x = x; ship.y = y; ship.rot += turnTo(ship.rot, to) * Math.min(1, dt * 5);
    pose(ship, t <= dt || !dt ? 0 : dx / dt, t <= dt || !dt ? 0 : dy / dt);
    ship.thrust = mix(ship.thrust, clamp(v / 140), Math.min(1, dt * 6));
    if (ship.thrust > 0.05) for (const m of flamesOf(ship)) fx.stream(effectAt(m), ...placeOn(ship, m), dt * ship.thrust, { angle: ship.rot, vx: ship.vx, vy: ship.vy, quiet: true });
  }
  const pose = (ship, vx, vy) => Object.assign(ship, { vx, vy, bx: 0, by: 0, roll: 0, proll: 0, pitch: 0, ppitch: 0, boost: 0 });
  function shoot(s) {
    if (t < s.fires || !film.victim) return;
    const { ship, guns, ready } = s, [vx, vy] = film.at;
    guns.forEach((m, i) => {
      if (stage.time < (ready.get(i) ?? 0)) return;
      const w = { ...weaponAt(m), spread: 0 }, [x, y] = placeOn(ship, m);
      ready.set(i, stage.time + Math.max(0.12, w.every));
      shootFrom({ ...ship, rot: Math.atan2(vy + between(-4, 4) - y, vx - x), vx: 0, vy: 0 }, m, w, shots, fx.play, { v: Math.max(320, w.speed) }, [x, y]);
    });
  }
  function kill() {
    const { victim, u } = film, [x, y] = film.at;
    for (const p of shatter(victim)) {
      const c = Math.cos(victim.rot), s = Math.sin(victim.rot), dx = p.x * c - p.y * s, dy = p.x * s + p.y * c, l = Math.hypot(dx, dy) || 1, v = between(9, 24);
      wreck.add({ sprite: p.sprite, x: x + dx, y: y + dy, rot: victim.rot, vx: dx / l * v - u * 12, vy: dy / l * v, spin: between(-0.9, 0.9), hot: 1 });
    }
    film.victim = null;
    allies.remove(victim);
    shots.clear();
    stage.particles.play('explosion', x, y, { scale: Math.max(1.5, victim.r / 10) });
    stage.sfx.play('explosion-large', { x, y });
    camera.shake(0.9);
  }
  // Slow motion
  const speed = () => t < FIRE ? 1 : t < END ? 0.4 : t < END + 0.9 ? 0.2 : mix(0.2, 0.75, part(t, END + 0.9, END + 3.5));
  // The picture at a time: [x, y, zoom]
  function shot(t) {
    const { at: [x, y], u, start, high, deep, edge, side, squad } = film, wide = clamp(Math.min(camera.w / (deep + 90), camera.h * 0.6 / (high + 14) / 2), 0.7, 2.2), mid = x + u * (deep - 30) / 2;
    if (t < BAR) { const k = part(t, 0, BAR * 0.9); return [mix(start[0], mid, k), mix(start[1], y, k), mix(start[2], wide, k)]; }
    if (t < ROW) { const k = (t - BAR) / (ROW - BAR); return [x + u * mix(26, 16, k), y, mix(3, 3.8, k)]; }
    if (t < AIM) { const k = (t - ROW) / (AIM - ROW), a = side + mix(-edge, edge, ease(k)), r = squad[0].r - 14; return [x + Math.cos(a) * r, y + Math.sin(a) * r, edge ? 2.8 : mix(2.6, 3.2, k)]; }
    if (t < CLOSE) return [mid, y, wide * mix(1, 1.12, (t - AIM) / (CLOSE - AIM))];
    if (t < END) return [x + u * 24, y, 2.7];
    const k = 1 - (1 - clamp((t - END) / (OUT - END))) ** 2;
    return [x + u * mix(24, 40, k), y, mix(2.7, 1.6, k)];
  }
  const api = {
    get on() { return !!film; },
    // How much of an ally is seen: those who only wait nearby stay in the dark
    seen(a) { return a === film.victim ? 1 : a.ours ? Math.max(0.2, part(t, 0, 1)) : 0.12; },
    // How much of asteroids is seen
    get clear() { return film ? mix(1, 0.15, part(t, 0, 1)) : 1; },
    // Over the whole picture: [colour, 0 to 1]
    get fade() {
      if (!film) return ['#000000', clamp(1 - (performance.now() - dawn) / 700)];
      if (t >= END && t < END + 0.5) return ['#fff0d8', 0.75 * (1 - (t - END) / 0.5)];
      return ['#000000', part(t, FADE, OUT - 0.1)];
    },
    begin(victim) {
      if (film || victim.dead) return;
      const start = [camera.x, camera.y, camera.zoom];
      stage.show('execution');
      film = { ...lineUp(victim), start, words: any(victim.ours ? OURS : STRANGERS), rot: victim.rot };
      t = 0;
      camera.follow(null, { now: false }); camera.wantZoom = null;
      stage.sfx.prepare(['explosion-large']);
    },
    // However it ends
    end() {
      if (!film) return;
      const { victim, squad } = film;
      if (victim) allies.remove(victim);
      for (const { ship } of squad) { pose(ship, 0, 0); ship.lit = 0; }
      dawn = t >= FADE ? performance.now() : 0;
      film = null; loop.speed = 1;
      shots.clear(); wreck.clear(); radio.stop();
      camera.zoom = 1; camera.wantZoom = null;
      after();
    },
    update(dt) {
      loop.speed = speed();
      real = dt / loop.speed;
      const was = t, now = at => was < at && t >= at, { squad, side, at: [x, y] } = film;
      t += real;
      if (t >= OUT) return stage.show('hud');
      for (const s of squad) { fly(s, dt); shoot(s); }
      pilot.rest(dt);
      const { victim } = film;
      if (victim) {   // slowly turns to them, trembles once they aim
        const shiver = part(t, AIM - 1, FIRE) * 0.5 + victim.lit;
        pose(victim, 0, 0);
        victim.thrust = 0;
        victim.x = x + Math.sin(t * 61) * shiver; victim.y = y + Math.sin(t * 0.9) * 1.2 + Math.sin(t * 47) * shiver;
        victim.rot = film.rot + turnTo(film.rot, side) * part(t, WORDS + 0.5, ROW);
        victim.lit = Math.max(0, victim.lit - dt * 9);
        for (const s of shots) {
          moveShot(s, dt, fx.stream);
          const hit = meets(victim, s);
          if (hit) { shots.remove(s); victim.lit = 0.5; fx.play('hit', ...hit); camera.shake(0.12); } else if (s.life < 1.5) shots.remove(s);
        }
        if (now(WORDS)) radio.say({ name: victim.name, pitch: victim.pitch * 0.9, get dead() { return victim.dead; } }, film.words);
        if (now(END)) kill();
      }
      if (now(LAST) && squad.length > 1) { const { ship } = any(squad.slice(1)); radio.say({ name: ship.name, pitch: ship.pitch * 0.92 }, any(AFTER)); }
      if (data.radio) radio.update(real, [], null);
      for (const p of wreck) { p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt; p.hot = Math.max(0, p.hot - dt * 0.45); }
    },
    draw(g, alpha) {
      const [x, y, zoom] = shot(t + alpha * real);
      Object.assign(camera, { x, y: y + LOW * camera.h / zoom, zoom });
      g.layer('wreck', { z: -45 });
      for (const p of wreck) { g.object(p, alpha, { sprite: p.sprite, flash: p.hot * 0.7, flashColor: '#ff8a3c' }); if (p.hot > 0) g.glow(p.x, p.y, 13, '#ff7a3c', { alpha: p.hot * 0.6 }); }
      if (!film.victim || t < ROW) return;   // muzzles light up before the shots
      g.layer('shots');
      const k = part(t, ROW, FIRE);
      for (const { ship, guns, fires } of film.squad) if (t < fires) for (const m of guns) g.glow(...placeOn(ship, m), 3 + 5 * k, '#ffd08a', { alpha: k * (0.5 + 0.2 * Math.sin(t * 23 + m.y)) });
      for (const s of shots) g.object(s, alpha);
    }
  };
  return api;
}
