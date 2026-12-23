// Visiting a planet, an experiment: near one the HUD offers it (N), a short film dives into its air, and the ship then flies over a map made by chance from the looks of the planet (space/ground.js), which goes round and has nothing on it yet. The same key flies back up.
// The rest of the world waits meanwhile, nothing can happen to the ship there and it burns no fuel. The film is on the screen Visit, how long its parts take is in the table Cutscenes (visit, leave). Everything in it is given by its time.
// The HUD reads data.visit: '' or what the key does now, data.surface = the ship is over a planet
import { createGround, makeSprite, noise, random, rowOf, spriteOf } from 'engine';
import { groundOf } from '../space/ground.js';
import { clamp, ease, mix, part, turnTo } from './films.js';

const NEAR = 45, AWAY = 34;   // how far from the edge of a planet it can be visited, how far from it the ship comes out (px)
const SPEED = 110, HIGH = 0.5, SMALL = 0.6;   // of the ship when the film gives it back (px/s), the zoom under the clouds, how small the ship is in them
const HOLD = 6;   // seconds the ship stays in the clouds at most when the ground is not painted yet
const FALLS = [16, 24], SHADOW = 0.38;   // where the shadow of the ship lies, how dark it is
const CLOUDS = 640, OVER = 0.22, DRIFT = 9;   // cells of clouds over the ground, how much faster than the ground they pass, their own speed (px/s)
const ROUND = 0.5, FLAT = 0.45, SKY = '#05060c';   // the planet as a ball: its radius against the longer side of the picture, how much flatter it is under the clouds, space behind it
const PUFFS = 4, FLYING = (() => { const rnd = random('visit'); return Array.from({ length: 52 }, (_, i) => ({ i, a: rnd() * Math.PI * 2, at: (i + rnd()) / 52 })); })(), HOT = ['#fff0c0', '#ffb35c', '#ff7a3c', '#c4502a'];

// Clouds in three flat tones, drawn white and coloured by the air
function cloud(i) {
  const id = 'visit-cloud-' + i, w = 176, h = 120, n = noise('cloud', i);
  if (!spriteOf(id)) makeSprite({ id, name: 'Cloud', hidden: true, soft: true, w, h, draw(g) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const d = Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)), v = n(x / 34, y / 24, 0.5) * 0.95 + 0.2 - d ** 1.5 * 1.15;
      if (v > 0) { g.fillStyle = `rgba(255,255,255,${v > 0.42 ? 0.9 : v > 0.2 ? 0.6 : 0.3})`; g.fillRect(x, y, 1, 1); }
    }
  } });
  return id;
}

// begun() = the film begins, landed() = the player has the ship over the ground, leaves() = the way back begins, back() = the ship is in space again
export function createVisit(stage, pilot, field, { begun = () => {}, landed = () => {}, leaves = () => {}, back = () => {} } = {}) {
  const { camera, data, fx, sfx, input } = stage, ship = pilot.body, ground = createGround();
  let phase = '', t = 0, last = 0, held = 0, clock = 0, planet = null, map = null, from = null, film = null, near = null, told = new Set();   // phase: '', 'down', 'ground', 'up'. t = seconds of the film, last = its last step, from = where the ship was in space
  data.visit = ''; data.surface = false;
  // Over the ground there is neither light speed nor mining
  const hands = Object.create(input, { hit: { value: a => a !== 'light' && input.hit(a) }, down: { value: a => a !== 'mine' && input.down(a) } });
  const row = id => rowOf('films', id), polar = ([x, y], a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d];
  const cover = () => Math.max(2, Math.hypot(camera.w, camera.h) / 2 / planet.r * 1.05);   // the zoom at which the planet fills the picture

  // --- The film at the time t: where the ship is and how large against the ground, the camera [x, y, zoom], how thick the air is, is space seen
  function space(k, end) {   // k = 0 far from the planet, 1 in its air
    const q = ease(k), zoom = Math.exp(Math.log(cover()) * k ** 2), x = mix(end.x, planet.x, q), y = mix(end.y, planet.y, q), c = part(k, 0, 0.4);
    return { x, y, zoom, size: mix(1, SMALL, k) / zoom, eye: [mix(end.eye[0], x, c), mix(end.eye[1], y, c)], haze: part(k, 0.68, 1), space: true };
  }
  function down(t) {
    const { dive, air, land } = row('visit'), { way } = film, s = t - dive;
    if (s < 0) return { ...space(t / dive, from), rot: from.rot + turnTo(from.rot, way) * part(t, 0, dive * 0.45), heat: part(t, dive * 0.72, dive) };
    const [x, y] = polar([0, 0], way, SPEED * s), k = clamp((s - air) / land), zoom = mix(HIGH, 1, 1 - (1 - k) ** 3);
    return { x, y, rot: way, zoom, size: mix(SMALL, 1, ease(k)) / zoom, eye: [x, y], haze: 1 - part(k, 0, 0.6), heat: 1 - part(s, air * 0.55, air), high: 1 - ease(k) };
  }
  function up(t) {
    const { climb, clouds, out } = row('leave'), { start, end } = film, s = t - climb - clouds;
    if (s >= 0) return { ...space(1 - clamp(s / out), end), rot: end.rot, heat: 0 };
    const [x, y] = polar([start.x, start.y], start.rot, start.speed * t + 70 * t * t), k = clamp(t / climb), c = part(k, 0, 0.5);
    return { x, y, rot: start.rot, zoom: mix(1, HIGH, ease(k)), size: mix(1, SMALL, ease(k)) / mix(1, HIGH, ease(k)), eye: [mix(start.eye[0], x, c), mix(start.eye[1], y, c)], haze: part(k, 0.4, 1), heat: 0, high: ease(k) };
  }
  const now = t => phase === 'down' ? down(t) : up(t), lasts = () => phase === 'down' ? row('visit').dive + row('visit').air + row('visit').land : row('leave').climb + row('leave').clouds + row('leave').out;
  const once = (id, at, fn) => { if (t >= at && !told.has(id)) { told.add(id); fn(); } };
  // The ground is a ball, flat in the clouds, so that it bends as they open
  function bend({ haze = 0, high = 0 } = {}) {
    const k = (1 - haze) * (1 - FLAT * high);
    camera.globe = k > 0.02 ? { r: Math.max(camera.w, camera.h) * ROUND / k, rim: map.air ? map.haze : null, sky: SKY } : null;
  }
  function go(to) {
    phase = to; t = last = held = 0; told.clear();
    data.visit = ''; data.surface = false;
    camera.follow(null, { now: false }); camera.wantZoom = null;
    stage.particles.clear(); fx.clear?.();
    pilot.light.cancel();
  }
  // The ship is the player's again
  function give({ x, y, rot }) {
    pilot.enter(x, y);
    Object.assign(ship, { rot, prot: rot, bx: Math.cos(rot) * SPEED, by: Math.sin(rot) * SPEED });
    camera.zoom = 1; camera.wantZoom = null; pilot.watch();
  }
  function land() {
    give(down(lasts()));
    bend();
    for (const end = performance.now() + 300; !ground.ready(camera) && performance.now() < end;) ground.update(camera, 8);   // the film was skipped before it was painted
    phase = 'ground'; data.surface = true; data.visit = 'ODLETĚT';
    landed();
  }
  function home() {
    const { end } = film;
    phase = '';
    give(end);
    field.keepOut(end.x, end.y, ship.r + 12);
    camera.globe = null;
    ground.leave(); planet = map = from = null; data.surface = false;
    back();
  }

  const api = {
    // The whole time from the beginning of the film to the end of the way back
    get on() { return !!phase; },
    get film() { return phase === 'down' || phase === 'up'; },
    // Does the player fly over the ground?
    get ground() { return phase === 'ground'; },
    // Is space to be drawn under it?
    get space() { return !phase || api.film && !!now(t).space; },
    // Where the ship is in space meanwhile, for the saved game
    get from() { return from; },
    // While the ship flies in space. can = nothing else is going on
    look(can) {
      const was = near;
      near = can ? field.planets.filter(o => o.sprite && Math.hypot(o.x - ship.x, o.y - ship.y) < o.r + ship.r + NEAR).sort((a, b) => Math.hypot(a.x - ship.x, a.y - ship.y) - a.r - Math.hypot(b.x - ship.x, b.y - ship.y) + b.r)[0] ?? null : null;
      data.visit = near ? 'NAVŠTÍVIT' : '';
      if (near && !was) { for (let i = 0; i < PUFFS; i++) stage.gfx.prepare([cloud(i)]); sfx.prepare(['planet-dive', 'planet-break', 'planet-leave', 'planet-wind']); stage.music.prepare(['dock']); }
    },
    // The key: down to the planet nearby, or back up
    ask() { if (phase === 'ground') api.leave(); else if (!phase && near) api.begin(near); },
    begin(o) {
      const d = Math.hypot(o.x - ship.x, o.y - ship.y);
      planet = o; near = null;
      from = { x: ship.x, y: ship.y, rot: ship.rot, eye: [camera.x, camera.y] };
      film = { way: d > o.r * 0.35 ? Math.atan2(o.y - ship.y, o.x - ship.x) : ship.rot };
      map = groundOf(o.row, o.look, Math.round(o.x), Math.round(o.y));
      ground.enter(map);
      go('down');
      begun();
    },
    leave() {
      const d = Math.hypot(from.x - planet.x, from.y - planet.y), a = d > 1 ? Math.atan2(from.y - planet.y, from.x - planet.x) : ship.rot, [x, y] = polar([planet.x, planet.y], a, Math.max(d, planet.r + ship.r + AWAY));
      film = { start: { x: ship.x, y: ship.y, rot: ship.rot, speed: Math.hypot(ship.vx, ship.vy), eye: [camera.x, camera.y] }, end: { x, y, rot: a, eye: [x, y] } };
      go('up');
      leaves();
    },
    skip() { if (phase === 'down') land(); else if (phase === 'up') home(); },
    // The game was left, the place of the ship is up to it
    reset() { phase = ''; camera.globe = null; ground.leave(); planet = map = from = near = null; data.visit = ''; data.surface = false; },
    update(dt) {
      clock += dt;
      if (phase === 'ground') {
        const { fuel } = data;
        pilot.update(dt, { ...stage, time: stage.time, input: hands });
        data.fuel = fuel;
        if (map.air) fx.hold('wind', 'planet-wind', { x: ship.x, y: ship.y, vol: 0.35 + 0.3 * Math.min(1, Math.hypot(ship.vx, ship.vy) / 300), anywhere: true });
        return ground.update(camera);
      }
      pilot.rest(dt);
      const { dive, air } = row('visit'), { climb, clouds } = row('leave');
      if (phase === 'down') {
        // Painted ahead for the moment when the clouds open
        const [x, y] = polar([0, 0], film.way, SPEED * air), first = { x, y, w: camera.w, h: camera.h, zoom: HIGH, wide: 1.15 };
        ground.update(t < dive + air ? first : camera, 6);
        once('dive', 0, () => sfx.play('planet-dive', { vol: 0.9 }));
        once('open', dive + air * 0.8, () => sfx.play('planet-break', { vol: 0.8 }));
        if (t > dive * 0.75 && t < dive + air * 0.8) camera.shake(dt * (map.air ? 1.9 : 1.2));
        if (t + dt >= dive + air && !ground.ready(first) && (held += dt) < HOLD) { last = 0; return; }
      } else {
        once('leave', 0, () => { sfx.play('planet-leave', { vol: 0.9 }); camera.shake(0.3); });
        if (t < climb) ground.update(camera, 6);
        if (t > climb * 0.6 && t < climb + clouds) camera.shake(dt * 1.5);
      }
      last = dt; t += dt;
      if (t >= lasts()) api.skip();
    },
    // Over space or instead of it. The camera belongs to the film, so call it before anything is drawn: aim(alpha)
    aim(alpha) {
      if (!api.film) { if (phase) bend(); return; }
      const s = film.shown = now(Math.max(0, t + (alpha - 1) * last));
      if (s.space) camera.globe = null; else bend(s);
      Object.assign(camera, { x: s.eye[0], y: s.eye[1], zoom: s.zoom });
    },
    draw(g, alpha) {
      const s = api.film ? film.shown : { x: ship.px + (ship.x - ship.px) * alpha, y: ship.py + (ship.y - ship.py) * alpha, rot: ship.prot + turnTo(ship.prot, ship.rot) * alpha, size: 1, haze: 0, high: 0 };
      if (!s.space) {
        ground.draw(g);
        if (map.air) skies(g);
        g.layer('visit-shadow', { z: -60 });
        const far = 1 + 2.5 * (s.high ?? 0);
        g.sprite(ship.sprite, s.x + FALLS[0] * far, s.y + FALLS[1] * far, { rot: s.rot, tint: '#000000', alpha: SHADOW * (1 - 0.5 * (s.high ?? 0)), scale: s.size * 0.88 });
      }
      if (!api.film) return;
      if (s.haze > 0) thick(g, s);
      craft(g, s);
    }
  };
  // Clouds between the ship and the ground and their shadows on it
  function skies(g) {
    const hw = camera.w * camera.wide / camera.zoom / 2 + 190, hh = camera.h * camera.wide / camera.zoom / 2 + 190, u = camera.x * (1 + OVER) - clock * DRIFT, v = camera.y * (1 + OVER), list = [];
    for (let cy = Math.floor((v - hh) / CLOUDS); cy * CLOUDS < v + hh; cy++) for (let cx = Math.floor((u - hw) / CLOUDS); cx * CLOUDS < u + hw; cx++) {
      const rnd = random('sky', planet.x, cx, cy);
      for (let i = Math.floor(rnd() * 3 + 0.7); i > 0; i--) list.push({ x: (cx + rnd()) * CLOUDS - u + camera.x, y: (cy + rnd()) * CLOUDS - v + camera.y, id: cloud(Math.floor(rnd() * PUFFS)), scale: 0.8 + rnd() * 0.9, flip: rnd() < 0.5 });
    }
    g.layer('visit-cloud-shadows', { z: -70 });
    for (const { id, x, y, scale, flip } of list) g.sprite(id, x + 46, y + 70, { scale, flip, tint: '#000000', alpha: 0.2 });
    g.layer('visit-clouds', { z: -50 });
    for (const { id, x, y, scale, flip } of list) g.sprite(id, x, y, { scale, flip, tint: map.haze, alpha: 0.3 });
  }
  // The air the ship falls through: clouds fly past from the middle of the picture, on the way up back into it
  function thick(g, { haze }) {
    const { w, h } = camera, reach = Math.hypot(w, h) / 2 + 150, fast = phase === 'down' ? 0.85 : -0.85;
    g.layer('visit-air', { z: 40, screen: true });
    g.rect(-w, -h, w * 3, h * 3, map.haze, { alpha: haze });
    const puffs = FLYING.map(o => ({ ...o, p: ((o.at + clock * fast) % 1 + 1) % 1 })).sort((a, b) => a.p - b.p);
    for (const { i, a, p } of puffs) {
      const d = 14 + p ** 2 * reach;
      g.sprite(cloud(i % PUFFS), w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, { scale: 0.12 + p * 1.9, flip: i % 2 > 0, tint: i % 3 ? '#ffffff' : '#7f9298', alpha: haze * Math.min(1, p * 5) * (i % 3 ? 0.3 : 0.38) });
    }
    for (let i = 0; i < 26; i++) {
      const p = ((i * 0.277 + clock * fast * 1.9) % 1 + 1) % 1, a = i * 2.4 + 1, d = 40 + p ** 2 * reach, e = d + 8 + p * 46;
      g.line(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, w / 2 + Math.cos(a) * e, h / 2 + Math.sin(a) * e, '#ffffff', { alpha: haze * 0.28 * p, add: 1 });
    }
  }
  // The ship itself, smaller the deeper it is, and the air burning around it
  function craft(g, { x, y, rot, size, heat, haze }) {
    const c = Math.cos(rot), n = Math.sin(rot), at = (u, v) => [x + (u * c - v * n) * size, y + (u * n + v * c) * size], r = ship.r;
    g.layer('visit-ship', { z: 50 });
    for (const m of ship.marks) {
      const f = m.name !== 'muzzle' && spriteOf(m.name);
      if (!f) continue;
      const k = 1.15 * (ship.size ?? 1), [jx, jy] = f.joint ?? [f.w >> 1, 0];
      g.sprite(m.name, ...at(m.x - (f.h / 2 - jy) * k, m.y - (f.w / 2 - 0.5 - jx) * k), { rot: rot + Math.PI / 2, scale: k * size, t: stage.time });
    }
    g.sprite(ship.sprite, x, y, { rot, scale: size });
    if (!(heat > 0) || !map.air) return;
    g.glow(...at(r * 0.3, 0), r * 2.6 * size, HOT[2], { alpha: 0.55 * heat });
    g.glow(...at(r * 0.8, 0), r * 1.3 * size, HOT[0], { alpha: 0.6 * heat });
    for (let i = 0; i < 34; i++) {   // flames slide from the nose along the hull and behind it
      const p = (i * 0.618 + clock * (2.2 + i % 5 * 0.3)) % 1, side = i % 2 ? 1 : -1, wide = r * (0.25 + 1.05 * Math.sqrt(p)) * (0.75 + 0.25 * Math.sin(i * 7)), u = r * (1.15 - p * 3), long = r * (0.35 + 0.8 * p);
      g.line(...at(u, side * wide), ...at(u - long, side * (wide + long * 0.16)), HOT[Math.min(3, Math.floor(p * 4))], { width: (p < 0.4 ? 2 : 1) * size, alpha: heat * (1 - p), add: 1 });
    }
  }
  return api;
}
