// Visiting a planet, an experiment: near one the HUD offers it (N), a short film dives into its air, and the ship then flies over a map made by chance from the looks of the planet (space/ground.js), which goes round. The same key flies back up.
// There are two heights over it: high, where the planet is a ball, and low, where the ground is flat, larger and has more to see (X or the wheel). The low map is LOW times larger, so is everything the ship measures there.
// Mining rings of the player (sites.js) go round the whole world: lasers burn trenches into the ground and robots carry the ore up.
// A planet of a guardian (lairs.js) is an arena closed in by cliffs: flat, only high, and the ship is let in when it has what it needs. Its fight is in arena.js, on other planets there are deposits and fragments (lodes.js).
// The rest of the world waits meanwhile, nothing else can happen to the ship over a planet and it burns no fuel. The film is on the screen Visit, how long its parts take is in the table Cutscenes (visit, leave). Everything in it is given by its time.
// The HUD reads data.visit and data.depth: '' or what their keys do now, data.surface = the ship is over a planet
import { createGround, makeSprite, noise, random, rowOf, spriteOf, viewOf } from 'engine';
import { LOW, groundOf } from '../space/ground.js';
import { clamp, ease, mix, part, turnTo } from './films.js';
import { drawRobot } from './robot.js';
import { tr } from '../lang/index.js';

const NEAR = 45, AWAY = 34;   // how far from the edge of a planet it can be visited, how far from it the ship comes out (px)
const SPEED = 110, HIGH = 0.5, SMALL = 0.6;   // of the ship when the film gives it back (px/s), the zoom under the clouds, how small the ship is in them
const HOLD = 6;   // seconds the ship stays in the clouds at most when the ground is not painted yet
const FALLS = [16, 24], SHADOW = 0.38;   // where the shadow of the ship lies, how dark it is
const CLOUDS = 640, OVER = 0.22, DRIFT = 9;   // cells of clouds over the ground, how much faster than the ground they pass, their own speed (px/s)
const ROUND = 0.5, FLAT = 0.45, SKY = '#05060c';   // the planet as a ball: its radius against the longer side of the picture, how much flatter it is under the clouds, space behind it
const SINK = 1.5, FALL = 110;   // between the two heights: seconds, how fast the ship flies meanwhile (px/s of the picture)
const DRILLS = 128, SLIDE = 9, LIFT = [0.1, 0.62], RING = [2, 4], BEAM = '#7af0a4';   // of a mining ring: px of the high map between its lasers, how fast it turns (px/s), how much nearer than the ground and how large it looks from high and from low
const ENTRY = 0.72;   // how far from the middle of an arena the ship comes out, in parts of its radius
const BEFORE = 45;   // how far in front of a deposit the ship comes out (px of the high map)
const BESIDE = 34;   // how far from its trench a ring hangs, so that the lasers and the trench are seen (px of the high map)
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

// begun() = the film begins, landed() = the player has the ship over the ground, leaves() = the way back begins, back() = the ship is in space again, mined(planet) = { rings, mix } of its mining rings or null
// gate(planet) = null | { text: what the key says, shut: the ship is not let in }, arena(planet) = null | { r } of a guardian, lodes(planet) = its deposits (lodes.js), steer() = controls of the ship instead of the usual ones or null, wild() = is there a fight, so that leaving is running away
export function createVisit(stage, pilot, field, { begun = () => {}, landed = () => {}, leaves = () => {}, back = () => {}, mined = () => null, gate = () => null, arena = () => null, lodes = () => [], steer = () => null, wild = () => false } = {}) {
  const { camera, data, fx, sfx, input } = stage, ship = pilot.body, ground = createGround({ keep: 64 }), close = createGround({ keep: 40 });   // close: the low map
  let phase = '', t = 0, last = 0, held = 0, clock = 0, planet = null, map = null, from = null, film = null, near = null, told = new Set(), low = false, going = false, dig = null, ring = null;   // phase: '', 'down', 'ground', 'up', and 'sink', 'rise' between the heights. low = the ship measures by the low map, going = it leaves the planet once it is high, dig = what mines it, ring = the arena there. t = seconds of the film, last = its last step, from = where the ship was in space
  data.visit = data.depth = ''; data.surface = false;
  // Over the ground there is no light speed
  const handsOf = from => Object.create(from, { hit: { value: a => a !== 'light' && from.hit(a) } }), hands = handsOf(input);
  const row = id => rowOf('films', id), polar = ([x, y], a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d];
  const cover = () => Math.max(2, Math.hypot(camera.w, camera.h) / 2 / planet.r * 1.05);   // the zoom at which the planet fills the picture

  // --- The film at the time t: where the ship is and how large against the ground, the camera [x, y, zoom], how thick the air is, is space seen
  function space(k, end) {   // k = 0 far from the planet, 1 in its air
    const q = ease(k), own = end.zoom ?? 1, zoom = Math.exp(mix(Math.log(own), Math.log(cover()), k ** 2)), x = mix(end.x, planet.x, q), y = mix(end.y, planet.y, q), c = part(k, 0, 0.4);
    return { x, y, zoom, size: mix(own, SMALL, k) / zoom, eye: [mix(end.eye[0], x, c), mix(end.eye[1], y, c)], haze: part(k, 0.68, 1), space: true };
  }
  function down(t) {
    const { dive, air, land } = row('visit'), { way } = film, s = t - dive;
    if (s < 0) return { ...space(t / dive, from), rot: from.rot + turnTo(from.rot, way) * part(t, 0, dive * 0.45), heat: part(t, dive * 0.72, dive) };
    const [x, y] = polar(film.at, way, SPEED * s), k = clamp((s - air) / land), zoom = mix(HIGH, 1, 1 - (1 - k) ** 3);
    return { x, y, rot: way, zoom, size: mix(SMALL, 1, ease(k)) / zoom, eye: [x, y], haze: 1 - part(k, 0, 0.6), heat: 1 - part(s, air * 0.55, air), high: 1 - ease(k) };
  }
  function up(t) {
    const { climb, clouds, out } = row('leave'), { start, end } = film, s = t - climb - clouds;
    if (s >= 0) return { ...space(1 - clamp(s / out), end), rot: end.rot, heat: 0 };
    const [x, y] = polar([start.x, start.y], start.rot, start.speed * t + 70 * t * t), k = clamp(t / climb), c = part(k, 0, 0.5), zoom = mix(start.zoom, HIGH, ease(k));
    return { x, y, rot: start.rot, zoom, size: mix(start.zoom, SMALL, ease(k)) / zoom, eye: [mix(start.eye[0], x, c), mix(start.eye[1], y, c)], haze: part(k, 0.4, 1), heat: 0, high: ease(k) };
  }
  // Between the heights, measured by the low map: k = 0 high, 1 low
  function sink(t) {
    const { path, rot, off, dir } = film, i = clamp(t / SINK) * (path.length - 1), a = path[Math.floor(i)], b = path[Math.ceil(i)], f = i % 1, x = mix(a[0], b[0], f), y = mix(a[1], b[1], f), q = t / SINK, k = dir > 0 ? ease(clamp(q)) : 1 - ease(clamp(q)), zoom = LOW ** (k - 1), c = 1 - part(q, 0, 0.6);
    return { x, y, rot, zoom, size: 1 / zoom, eye: [x + off[0] * c / zoom, y + off[1] * c / zoom], haze: map.air ? 0.55 * Math.sin(Math.PI * clamp(q)) ** 2 : 0, heat: 0, k };
  }
  const now = t => phase === 'down' ? down(t) : phase === 'up' ? up(t) : sink(t), lasts = () => phase === 'sink' || phase === 'rise' ? SINK : phase === 'down' ? row('visit').dive + row('visit').air + row('visit').land : row('leave').climb + row('leave').clouds + row('leave').out;
  const once = (id, at, fn) => { if (t >= at && !told.has(id)) { told.add(id); fn(); } };
  // The ground is a ball, flat in the clouds, so that it bends as they open
  function bend({ haze = 0, high = 0 } = {}) {
    const k = (1 - haze) * (ring ? high * (1 - FLAT) : 1 - FLAT * high);   // an arena is flat once the ship is in it
    camera.globe = k > 0.02 ? { r: Math.max(camera.w, camera.h) * ROUND / k, rim: map.air ? map.haze : null, sky: SKY } : null;
  }
  function go(to) {
    phase = to; t = last = held = 0; told.clear();
    data.visit = data.depth = ''; data.surface = false;
    camera.follow(null, { now: false }); camera.wantZoom = null;
    stage.particles.clear(); fx.clear?.();
    pilot.light.cancel();
  }
  // The ship is the player's again
  function give({ x, y, rot, zoom = 1 }, speed = SPEED) {
    pilot.enter(x, y);
    Object.assign(ship, { rot, prot: rot, bx: Math.cos(rot) * speed, by: Math.sin(rot) * speed });
    camera.zoom = zoom; camera.wantZoom = null; pilot.watch();
  }
  function land() {
    give({ ...down(lasts()), zoom: 1 });
    bend();
    for (const end = performance.now() + 300; !ground.ready(camera) && performance.now() < end;) ground.update(camera, 8);   // the film was skipped before it was painted
    phase = 'ground'; low = false; words();
    landed();
  }
  function words() { data.surface = true; data.visit = wild() ? tr('UTÉCT') : tr('ODLETĚT'); data.depth = ring ? '' : low ? tr('VÝŠ') : tr('NÍŽ'); }
  // Down to the low map or back
  function change(to) {
    const { rot } = ship, dir = to === 'sink' ? 1 : -1, k = low ? 1 : LOW, path = [[ship.x * k, ship.y * k]], steps = Math.round(SINK * 60);
    const off = [(camera.x - ship.x) * camera.zoom, (camera.y - ship.y) * camera.zoom];
    for (let i = 0; i < steps; i++) { const q = ease((i + 0.5) / steps), v = FALL / 60 / LOW ** ((dir > 0 ? q : 1 - q) - 1), [x, y] = path[i]; path.push([x + Math.cos(rot) * v, y + Math.sin(rot) * v]); }
    go(to);
    low = data.surface = true;
    film = { dir, rot, off, path };
    sfx.play(dir > 0 ? 'planet-break' : 'planet-leave', { vol: 0.5 });
  }
  function settle() {
    const { x, y, rot } = sink(SINK), k = film.dir > 0 ? 1 : LOW;
    low = film.dir > 0; phase = 'ground';
    give({ x: x / k, y: y / k, rot }, FALL);
    words(); aimed();
    if (going) { going = false; api.leave(); }
  }
  const aimed = () => bend(low ? { haze: 1 } : {});
  function home() {
    const { end } = film;
    phase = '';
    give(end);
    field.keepOut(end.x, end.y, ship.r + 12);
    camera.globe = null;
    leaveMaps(); planet = map = from = null; data.surface = false;
    back();
  }

  function leaveMaps() { ground.leave(); close.leave(); low = going = false; dig = ring = null; }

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
      data.visit = near ? gate(near)?.text ?? tr('NAVŠTÍVIT') : '';
      if (near && !was) { for (let i = 0; i < PUFFS; i++) stage.gfx.prepare([cloud(i)]); sfx.prepare(['planet-dive', 'planet-break', 'planet-leave', 'planet-wind']); stage.music.prepare(['dock']); }
    },
    // The key: down to the planet nearby, or back up
    ask() { if (phase === 'ground') { if (low) { going = true; change('rise'); } else api.leave(); } else if (!phase && near) { if (gate(near)?.shut) sfx.play('weapon-empty', { vol: 0.7 }); else api.begin(near); } },
    // The other key: lower or higher
    depth() { if (phase === 'ground' && !ring) change(low ? 'rise' : 'sink'); },
    begin(o) {
      const d = Math.hypot(o.x - ship.x, o.y - ship.y);
      planet = o; near = null;
      from = { x: ship.x, y: ship.y, rot: ship.rot, eye: [camera.x, camera.y], zoom: camera.zoom };
      film = { way: d > o.r * 0.35 ? Math.atan2(o.y - ship.y, o.x - ship.x) : ship.rot };
      dig = mined(o);
      ring = arena(o);
      const ores = ring ? [] : lodes(o), first = ores.find(l => l.left > 0);
      map = groundOf(o.row, [o.look, Math.round(o.x), Math.round(o.y)], dig, ring, ores);
      ground.enter(map.high); close.enter(map.low);
      if (dig) sfx.prepare(['beam-loop']);
      const { air, land } = row('visit');
      film.at = ring ? polar([0, 0], film.way, -SPEED * (air + land) - ring.r * ENTRY) : map.pits.length ? polar([0, map.pits[0] + 52], film.way, -SPEED * (air + land)) : first ? polar([first.x / LOW, first.y / LOW], film.way, -SPEED * (air + land) - BEFORE) : [0, 0];   // it comes out of the clouds by the first trench or deposit, or stops at the edge of an arena
      go('down');
      begun();
    },
    leave() {
      const d = Math.hypot(from.x - planet.x, from.y - planet.y), a = d > 1 ? Math.atan2(from.y - planet.y, from.x - planet.x) : ship.rot, [x, y] = polar([planet.x, planet.y], a, Math.max(d, planet.r + ship.r + AWAY));
      film = { start: { x: ship.x, y: ship.y, rot: ship.rot, speed: Math.hypot(ship.vx, ship.vy), eye: [camera.x, camera.y], zoom: camera.zoom }, end: { x, y, rot: a, eye: [x, y], zoom: from.zoom } };
      go('up');
      leaves();
    },
    skip() { if (phase === 'down') land(); else if (phase === 'up') home(); else if (api.between) settle(); },
    // Where the trenches of mining rings lie (y on the high map)
    get pits() { return map?.pits ?? []; },
    get planet() { return planet; },
    // The whole map as a small picture (sketch in space/ground.js)
    get sketch() { return map?.sketch; },
    // Is there firm ground at a place of the low map, and not water or fire?
    land: (x, y) => map.land(x / LOW, y / LOW),
    // The direction in which the ship comes in
    get way() { return film?.way ?? 0; },
    // The size of the map (px of the high one), does the ship fly over the low one, the arena { r } or null
    get size() { return map?.size ?? 0; },
    get low() { return low; },
    get ring() { return ring; },
    // A fight is over, so its keys say something else
    tell() { if (phase === 'ground') words(); },
    // On the way between the two heights?
    get between() { return phase === 'sink' || phase === 'rise'; },
    // The game was left, the place of the ship is up to it
    reset() { phase = ''; camera.globe = null; leaveMaps(); planet = map = from = near = null; data.visit = data.depth = ''; data.surface = false; },
    update(dt) {
      clock += dt;
      if (phase === 'ground') {
        const { fuel } = data;
        const other = steer();
        pilot.update(dt, { ...stage, time: stage.time, input: other ? handsOf(other) : hands });
        data.fuel = fuel;
        if (map.air) fx.hold('wind', 'planet-wind', { x: ship.x, y: ship.y, vol: (low ? 0.5 : 0.35) + 0.3 * Math.min(1, Math.hypot(ship.vx, ship.vy) / 300), anywhere: true });
        if (dig) hum();
        if (low) { close.update(camera, 5); if (!close.ready(camera)) ground.update(viewOf(camera, LOW), 2); } else ground.update(camera);
        if (!ring && input.wheel && input.wheel < 0 !== low) change(low ? 'rise' : 'sink');
        return;
      }
      pilot.rest(dt);
      if (api.between) {   // what comes is painted ahead
        const [x, y] = film.path.at(-1), end = { x, y, w: camera.w, h: camera.h, zoom: film.dir > 0 ? 1 : 1 / LOW, wide: film.dir > 0 ? 1 : Math.PI / 2 };
        if (film.dir > 0) close.update(end, 7); else ground.update(viewOf(end, LOW), 7);
        if (map.air) camera.shake(dt * 1.2);
        last = dt; t += dt;
        return t >= SINK ? settle() : undefined;
      }
      const { dive, air } = row('visit'), { climb, clouds } = row('leave');
      if (phase === 'down') {
        // Painted ahead for the moment when the clouds open
        const [x, y] = polar(film.at, film.way, SPEED * air), first = { x, y, w: camera.w, h: camera.h, zoom: HIGH, wide: 1.15 };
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
      if (phase === 'ground') return aimed();
      if (!phase) return;
      const s = film.shown = now(Math.max(0, t + (alpha - 1) * last));
      if (s.space) camera.globe = null; else bend(api.between ? { haze: s.k } : s);
      Object.assign(camera, { x: s.eye[0], y: s.eye[1], zoom: s.zoom });
    },
    draw(g, alpha) {
      const s = phase !== 'ground' ? film.shown : { x: ship.px + (ship.x - ship.px) * alpha, y: ship.py + (ship.y - ship.py) * alpha, rot: ship.prot + turnTo(ship.prot, ship.rot) * alpha, size: 1, haze: 0, high: 0, k: low ? 1 : 0 };
      if (!s.space) {
        const k = s.k ?? 0, seen = low ? phase === 'ground' ? 1 : part(k, 0.45, 0.85) : 0;
        if (seen < 1 || !close.ready(camera)) ground.draw(g, low ? { scale: LOW } : undefined);
        if (seen) close.draw(g, { layer: 'ground-low', z: -790, alpha: seen, over: true });
        if (map.air) skies(g, k);
        if (dig) mining(g, s, k);
        g.layer('visit-shadow', { z: -60 });
        const far = (1 + 2.5 * (s.high ?? 0)) * (low ? mix(1, 0.55, k) * s.size : 1);
        g.sprite(ship.sprite, s.x + FALLS[0] * far, s.y + FALLS[1] * far, { rot: s.rot, tint: '#000000', alpha: SHADOW * (1 - 0.5 * (s.high ?? 0)), scale: s.size * mix(0.88, 0.97, k) });
      }
      if (phase === 'ground') return;
      if (s.haze > 0) thick(g, s);
      craft(g, s);
    }
  };
  // Clouds between the ship and the ground and their shadows on it. From low there are only the shadows
  function skies(g, k) {
    const U = low ? LOW : 1, zoom = camera.zoom * U, white = ring ? 0 : 0.3 * (1 - part(k, 0, 0.6)), eye = { x: camera.x / U, y: camera.y / U }, hw = camera.w * camera.wide / zoom / 2 + 190, hh = camera.h * camera.wide / zoom / 2 + 190, u = eye.x * (1 + OVER) - clock * DRIFT, v = eye.y * (1 + OVER), list = [];
    for (let cy = Math.floor((v - hh) / CLOUDS); cy * CLOUDS < v + hh; cy++) for (let cx = Math.floor((u - hw) / CLOUDS); cx * CLOUDS < u + hw; cx++) {
      const rnd = random('sky', planet.x, cx, cy);
      for (let i = Math.floor(rnd() * 3 + 0.7); i > 0; i--) list.push({ x: ((cx + rnd()) * CLOUDS - u + eye.x) * U, y: ((cy + rnd()) * CLOUDS - v + eye.y) * U, id: cloud(Math.floor(rnd() * PUFFS)), scale: (0.8 + rnd() * 0.9) * U, flip: rnd() < 0.5 });
    }
    g.layer('visit-cloud-shadows', { z: -70 });
    for (const { id, x, y, scale, flip } of list) g.sprite(id, x + 46 * U, y + 70 * U, { scale, flip, tint: '#000000', alpha: 0.2 });
    if (!white) return;
    g.layer('visit-clouds', { z: -50 });
    for (const { id, x, y, scale, flip } of list) g.sprite(id, x, y, { scale, flip, tint: map.haze, alpha: white });
  }
  // --- Mining rings. Every one lies along a line of the map: its y in px of the high map, and where it is now
  const slid = i => clock * SLIDE * (i % 2 ? -1 : 1) + i * 47;
  // The lasers near a place, in the measure the ship uses now: fn(x, y, which ring, which laser)
  function lasers(x0, x1, y0, y1, fn) {
    const U = low ? LOW : 1, whole = map.size * U, each = DRILLS * U;
    map.pits.forEach((p, i) => { for (let y = p * U + Math.floor((y0 - p * U) / whole) * whole; y <= y1; y += whole) if (y >= y0) for (let j = Math.floor((x0 - slid(i) * U) / each); j * each + slid(i) * U <= x1; j++) fn(j * each + slid(i) * U, y, i, j); });
  }
  function hum() {
    let least = Infinity, at = null;
    lasers(ship.x - 500, ship.x + 500, ship.y - 400, ship.y + 400, (x, y) => { const d = Math.hypot(x - ship.x, y - ship.y); if (d < least) { least = d; at = { x, y }; } });
    if (at) fx.hold('dig', 'beam-loop', { ...at, vol: low ? 0.4 : 0.22 });
  }
  function mining(g, s, k) {
    const U = low ? LOW : 1, { zoom } = camera, ids = Object.keys(dig.mix), above = k > 0.5, big = low ? mix(RING[0], RING[1], k) / zoom : RING[0], lift = mix(LIFT[0], LIFT[1], k), time = stage.time;
    const hw = camera.w * camera.wide / zoom / 2 + DRILLS * U, hh = camera.h * camera.wide / zoom / 2 + 60 * U, far = (x, y) => [camera.x + (x - camera.x) * (1 + lift), camera.y + (y - camera.y) * (1 + lift)], sees = [];
    lasers(camera.x - hw, camera.x + hw, camera.y - hh, camera.y + hh, (...o) => sees.push(o));
    const ring = () => g.layer(above ? 'visit-ring-over' : 'visit-ring', { z: above ? 530 : -55 }), each = DRILLS * U * (1 + lift), n = Math.max(2, Math.round(each / (15 * big))), wide = each / n / big + 0.6;
    const clear = (x, y) => above ? mix(0.25, 1, clamp((Math.hypot(x - s.x, y - s.y) * zoom - 22) / 60)) : 1;   // the ship is seen through the ring
    g.layer('visit-dig', { z: -72 });
    for (const [x, y] of sees) g.rect(x, y - (BESIDE - (above ? 10 : 13)) * U, DRILLS * U + 1, 7 * big, '#000000', { alpha: 0.24 });
    for (const [x, y, i, j] of sees) {
      const beat = time * 0.4 + j * 0.37 + i * 0.2, on = (beat % 1 + 1) % 1, id = ids[((j % ids.length) + ids.length) % ids.length], { color } = rowOf('materials', id), piece = field.piece(id, '-small');
      const hx = x + Math.sin(time * 1.3 + j * 2) * 9 * U, hy = y + Math.sin(time * 0.9 + j * 3) * 6 * U, [tx, ty0] = far(x, y - BESIDE * U), ty = ty0 + 8 * big, a = clear(tx, ty0);
      if (on < 0.75) {
        const heat = 0.75 + 0.25 * Math.sin(time * 37 + j), one = (low ? mix(1, 1.8, k) / zoom : 1);
        g.layer('visit-dig');
        g.glow(hx, hy, 22 * one, color, { alpha: 0.7 * heat }); g.glow(hx, hy, 8 * one, '#ffffff', { alpha: 0.9 * heat });
        for (let q = 0; q < 7; q++) { const f = (time * 1.7 + q * 0.37 + j * 0.2) % 1, b = q * 2.4 + Math.floor(time * 1.7 + q * 0.37 + j * 0.2) * 1.9, d = f * 24 * one; g.rect(hx + Math.cos(b) * d, hy + Math.sin(b) * d - Math.sin(f * Math.PI) * 9 * one, one, one, q % 2 ? color : '#ffffff', { alpha: 1 - f, add: 1 }); }
        ring();
        g.line(tx, ty, hx, hy, BEAM, { width: 3 * one, alpha: 0.4 * heat * a, add: 1 }); g.line(tx, ty, hx, hy, '#ffffff', { width: one, alpha: 0.75 * heat * a, add: 1 });
      }
      // Robots go down for the ore and carry it up
      ring();
      for (let r = 0; r < 2; r++) {
        const f = ((time * 0.17 + r * 0.5 + j * 0.31) % 1 + 1) % 1, up = f > 0.5, h = up ? part(f, 0.6, 1) : 1 - part(f, 0, 0.42), side = r ? 1 : -1, gx = x + side * (22 + 8 * Math.sin(j * 5 + r)) * U, gy = y + Math.sin(j * 7 + r * 2) * 8 * U, X = mix(gx, tx + side * 6 * big, h), Y = mix(gy, ty0, h), rot = Math.atan2(ty0 - gy, tx + side * 6 * big - gx) + (up ? 0 : Math.PI), one = low ? mix(1.2, mix(1.6, 2.4, h), k) / zoom : 1.2;
        if (up && piece) { g.glow(X, Y, 6 * one, color, { alpha: 0.35 }); g.sprite(piece, X - Math.cos(rot) * 5 * one, Y - Math.sin(rot) * 5 * one, { t: time, scale: one }); }
        drawRobot(g, { x: X, y: Y, rot, burn: h > 0 && h < 1 ? 1 : 0.2, size: one }, time, j * 2 + r);
      }
    }
    ring();
    for (const [x, y] of sees) for (let q = 0; q < n; q++) { const [px, py] = far(x + q / n * DRILLS * U, y - BESIDE * U); g.sprite(q ? 'ring-plate' : 'ring-drill', px, py + (q ? 0 : 1.5 * big), { scale: big, ...(q ? { w: wide } : {}), alpha: clear(px, py) }); }
  }
  // The air the ship falls through: clouds fly past from the middle of the picture, on the way up back into it
  function thick(g, { haze }) {
    const { w, h } = camera, reach = Math.hypot(w, h) / 2 + 150, fast = phase === 'down' || phase === 'sink' ? 0.85 : -0.85;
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
