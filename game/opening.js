// The opening, a film on the screen Opening before every new game: five scouts fly to a distant galaxy, the jump through a black hole splits their energy, and the player comes out alone in another reality, against red doubles of the same crew.
// It is cut to its song (exile in sound/music/scenes.py, bars of 3 s), T says when what happens. What is said is in data/opening.js, how long the parts take is in the table Cutscenes. Skipped with Esc.
// Everything is given by the time of the film, only sparks and shots are left to chance
import { createPool, makeSprite, random, rowsOf } from 'engine';
import LINES from '../data/opening.js';
import { hullOf, openBuilds } from '../ships/build.js';
import { craftSprite, createCraft, drawCraft, flamesOf, moveShot, placeOn, shootFrom } from '../ships/craft.js';
import { effectAt, weaponAt } from '../ships/weapons.js';
import { clamp, ease, mix, part, turnTo } from './films.js';
import { partsNow, realTime } from './timeline.js';

const BAR = 3, WAIT = 6;   // seconds: a bar of the music, how long the film waits for it at most
const T = { hole: BAR * 4, see: 14.6, fall: 18, jump: BAR * 7, split: 23.5, torn: 26, alone: BAR * 10, doubles: BAR * 12, face: 38.6, home: BAR * 14, run: 44.2, title: BAR * 16, out: 52 };
const PARTS = { squad: T.hole, hole: T.jump, jump: T.alone, alone: T.doubles, doubles: T.home, home: T.title, title: T.out };   // the parts of the table Cutscenes and where they end here
const NAMES = ['Deník', 'Havran', 'Vega', 'Juno', 'Krtek'], PITCH = [0.86, 1, 1.22, 1.1, 0.92];
const SPOTS = [[0, 0], [-46, -44], [-46, 44], [-96, -86], [-96, 86]];   // places in the formation, flying to the right
const LOW = 20 / 360;   // the free picture between the film bars is this much above the middle
const HOLE = { x: 1900, y: 40, r: 58 }, NOWHERE = { x: 5200, y: 2600 }, AWAY = -2.72;   // where the black hole is, where the player comes out, where it flies in the end (rad)
const GREEN = '#5dffb0', RED = '#ff4a3c', HOT = ['#fff4d8', '#ffd28a', '#ff9a4a', '#c4502a', '#6a2a30'];
const TAU = Math.PI * 2;
const DISC = (() => { const rnd = random('black hole'); return Array.from({ length: 420 }, () => { const k = rnd() ** 1.5; return { a: rnd() * TAU, r: HOLE.r * (1.25 + k * 2.1), color: HOT[Math.min(4, Math.floor(k * 4 + rnd() * 1.4))], long: 0.05 + rnd() * 0.16, alpha: 0.35 + rnd() * 0.6, wide: rnd() < 0.3 ? 2 : 1 }; }); })();
const STREAKS = (() => { const rnd = random('tunnel'); return Array.from({ length: 130 }, () => ({ x: rnd(), y: rnd() * 2 - 1, v: 0.7 + rnd() * 1.3, long: 24 + rnd() * 110, alpha: 0.2 + rnd() * 0.6 })); })();

// When what happens, in real seconds of the film
export function openingTimes() { const parts = partsNow('opening', PARTS), at = t => realTime(parts, t); return [[at(T.see), 'Black hole'], [at(T.split), 'Energy splits'], [at(T.torn), 'Torn apart'], [at(T.face), 'Face to face'], [at(T.run), 'Escape']]; }

// The same ship from the other reality: green is red
function redden(s) {
  makeSprite({ ...s, id: s.id + '-red', draw(g, ...more) {
    s.draw(g, ...more);
    const { width, height } = g.canvas, img = g.getImageData(0, 0, width, height), d = img.data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 1] > d[i] && d[i + 1] >= d[i + 2]) { const low = Math.min(d[i], d[i + 2]); [d[i], d[i + 1], d[i + 2]] = [Math.min(255, d[i + 1] * 1.12), low, low]; }
    g.putImageData(img, 0, 0);
  } });
  return s.id + '-red';
}

// radio = of the stage, after() = the film is over, however it ended
export function createOpening(stage, { radio, after }) {
  const { camera, data, fx, sfx } = stage, shots = createPool(), builds = openBuilds();
  let film = null, t = 0, real = 0, time = 0, dawn = 0, held = 0;   // t = seconds of the original cut, real = how long the last step was in them, time = really passed
  data.title = false;
  stage.track(shots);

  function prepare(own) {
    const known = rowsOf('ships').map(r => hullOf(r.hull)).filter(Boolean).sort((a, b) => (b.id === own) - (a.id === own)), one = (i, red) => createCraft({ i, red, sprite: '', ready: new Map(), seen: 1 });
    const crew = SPOTS.map((_, i) => one(i, false)), doubles = SPOTS.map((_, i) => one(i, true));
    crew.forEach((ship, i) => {
      const hull = known[i % known.length], s = craftSprite('opening-' + i, hull, builds.get(hull).parts);
      Object.assign(ship, { sprite: s.id, marks: s.marks, r: Math.max(s.w, s.h) * 0.4 });
      Object.assign(doubles[i], { sprite: redden(s), marks: s.marks, r: ship.r });
    });
    stage.gfx.prepare([...crew, ...doubles].map(s => s.sprite));
    sfx.prepare(['jump-charge', 'jump', 'jump-arrive', 'dash']);
    return { crew, doubles, parts: partsNow('opening', PARTS) };
  }

  // --- Where everybody is: [x, y, rot, thrust, how much of it is seen]
  const along = t => t < 14 ? t * 62 : 868 + (t - 14) * 62 + (t - 14) ** 3 * 1.75;   // the squad, the hole pulls it in
  const float = (i, t, by = 3) => [Math.sin(t * 0.9 + i * 1.7) * by, Math.sin(t * 1.23 + i * 2.6) * by];
  function flies(i, t) {
    const [fx, fy] = float(i, t), [sx, sy] = SPOTS[i], near = part(t, T.fall, T.jump), k = 1 - near * 0.75;
    return [along(t) + sx * k + fx, sy * k + fy + HOLE.y * part(t, T.see, T.fall + 1), Math.sin(t * 1.1 + i) * 0.03, mix(0.7, 1, part(t, 13, 16)), 1];
  }
  // In the tunnel the ships stand and everything else moves. From the split there are two of each, then the others are torn away
  function jumps(i, t, red) {
    const [fx, fy] = float(i, t * 2.4, 4), [sx, sy] = SPOTS[i], apart = part(t, T.split, T.torn) , shake = 3 * part(t, T.split, T.torn), gone = i ? Math.max(0, t - T.torn - 0.45 * i) : red ? Math.max(0, t - T.torn - 2.2) : 0, side = red ? 1 : -1;
    const x = sx * 0.8 + 30 + fx + Math.sin(t * 53 + i) * shake * 0.4 - gone ** 2 * 60, y = sy * 0.45 + fy + side * (14 + (i ? 10 : 16)) * apart + Math.sin(t * 61 + i * 2) * shake * 0.4 + side * gone ** 2 * 34;
    return [x, y, (i || red ? side * gone * 1.7 : 0) + Math.sin(t * 9 + i) * 0.05 * apart, gone ? 0 : 1, red ? 0.8 * apart : 1];
  }
  const lost = t => { const s = t - T.alone, k = 1 - Math.exp(-s * 0.5); return [NOWHERE.x + 60 * k, NOWHERE.y + 14 * k, 2.4 * (1 - part(t, T.alone, T.doubles + 1.5)) * -1, 0, 1]; };   // it drifts and turns until it stops
  function player(t) {
    if (t < T.doubles + 1.5) { const p = lost(t); return [p[0], p[1], p[2], t > 34.6 && Math.sin(t * 31) > 0 ? 0.35 : 0, 1]; }
    const [x, y] = lost(T.doubles + 1.5), s = Math.max(0, t - T.home - 0.3), run = s < 1 ? s * s * 90 : 90 + (s - 1) * 180;
    return [x + Math.cos(AWAY) * run, y + Math.sin(AWAY) * run, AWAY * part(t, T.home - 0.2, T.home + 0.75), part(t, T.home, T.home + 0.3), 1];
  }
  function against(i, t) {
    const [px, py] = lost(T.doubles + 1.5), [sx, sy] = SPOTS[i], k = 1 - (1 - clamp((t - T.doubles) / 2.6)) ** 3, [fx, fy] = float(i, t, 2), chase = Math.max(0, t - T.home - 0.9) ** 2 * 26;
    return [px + 175 - sx * 0.8 + (1 - k) * 420 + fx - chase, py + sy * 0.9 + fy - chase * 0.4, Math.PI, chase ? 1 : 1 - k, 1];
  }
  function move(ship, [x, y, rot, thrust, seen], dt, cut) {
    const jump = cut || !dt || Math.hypot(x - ship.x, y - ship.y) > 120;
    Object.assign(ship, { px: jump ? x : ship.x, py: jump ? y : ship.y, prot: jump ? rot : ship.rot, vx: jump ? 0 : (x - ship.x) / dt, vy: jump ? 0 : (y - ship.y) / dt, x, y, rot, seen });
    ship.prot = rot - turnTo(ship.prot, rot);
    ship.thrust = jump ? thrust : mix(ship.thrust, thrust, Math.min(1, dt * 9)); ship.lit = Math.max(0, ship.lit - dt * 4);
    if (ship.thrust > 0.05 && seen > 0.5) for (const m of flamesOf(ship)) fx.stream(effectAt(m), ...placeOn(ship, m), dt * ship.thrust, { angle: rot, vx: ship.vx, vy: ship.vy, quiet: true });
  }
  function place(dt, cut) {
    const { crew, doubles } = film, tunnel = t >= T.jump && t < T.alone;
    crew.forEach((s, i) => { if (t < T.jump) move(s, flies(i, t), dt, cut); else if (tunnel) move(s, jumps(i, t, false), dt, cut); else if (!i) move(s, player(t), dt, cut); });
    if (tunnel) doubles.forEach((s, i) => move(s, jumps(i, t, true), dt, cut)); else if (t >= T.doubles) doubles.forEach((s, i) => move(s, against(i, t), dt, cut));
  }
  const seenNow = () => t < T.jump ? film.crew : t < T.alone ? [...film.doubles, ...film.crew] : t < T.doubles ? [film.crew[0]] : t < T.run + 1 ? [...film.doubles, film.crew[0]] : [film.crew[0]];

  // --- The camera: [x, y, zoom]
  function shot(t) {
    const { crew } = film, k = (a, b) => part(t, a, b), [x, y] = t < T.jump ? [along(t), 0] : player(t);
    if (t < 5.4) { const q = k(0, 5.4); return [x + mix(6, -34, q), y, mix(3.2, 1.75, q)]; }
    if (t < 8.8) return [x + SPOTS[1][0] + mix(18, 6, k(5.4, 8.8)), SPOTS[1][1] + 6, mix(2.9, 3.2, k(5.4, 8.8))];   // the one who speaks
    if (t < T.hole) return [x - 30 + (t - 8.8) * 14, 0, mix(1.7, 1.15, k(8.8, T.hole))];
    if (t < T.see) return [HOLE.x, HOLE.y, mix(1.7, 1.3, (t - T.hole) / (T.see - T.hole))];
    if (t < T.fall) return [x + mix(-20, 30, k(T.see, T.fall)), HOLE.y * k(T.see, T.fall), mix(1.8, 1.5, k(T.see, T.fall))];
    if (t < T.jump) { const q = ease(clamp((t - T.fall) / (T.jump - T.fall - 0.7))); return [Math.max(HOLE.x - 170 * (1 - q), Math.min(x, HOLE.x)), HOLE.y, mix(1.15, 1.7, k(T.jump - 1.4, T.jump))]; }
    if (t < T.alone) return t < T.torn ? [0, 0, mix(1.3, 1.75, k(T.jump, T.torn))] : [mix(0, 24, k(T.torn, T.alone)), mix(0, -20, k(T.torn, T.alone)), mix(1.75, 2.4, k(T.torn, T.alone))];
    if (t < T.doubles) return [x, y, mix(3.4, 1.5, k(T.alone, T.doubles))];
    if (t < T.face) { const lead = film.doubles[0]; return [lead.x + 26, lead.y, mix(1.7, 2.5, k(T.doubles, T.face))]; }
    if (t < T.run) return [mix(x, NOWHERE.x + 150, 0.85), y + (NOWHERE.y - y) * 0.4, mix(1.5, 1.7, k(T.face, T.home))];
    if (t < T.title) return [x - 10, y - 4, mix(3, 1.9, k(T.run, T.title))];
    const [hx, hy] = player(T.title); return [hx - 10 + (t - T.title) * 4, hy - 4, 1.9];
  }

  // --- What is behind them
  function drawHole(g) {
    const { x, y, r } = HOLE, near = part(t, T.fall, T.jump), tilt = -0.22, c = Math.cos(tilt), s = Math.sin(tilt), spin = t * (1.1 + near);
    const dot = (d, front) => {
      const a = d.a + spin * (HOLE.r * 2 / d.r) ** 1.5, b = a + d.long;
      if (Math.sin(a) > 0 !== front) return;
      const at = a => { const u = Math.cos(a) * d.r, v = Math.sin(a) * d.r * 0.26; return [x + u * c - v * s, y + u * s + v * c]; };
      g.line(...at(a), ...at(b), d.color, { width: d.wide, alpha: d.alpha, add: 1 });
    };
    g.layer('hole', { z: -300 });
    g.glow(x, y, r * 4.6, '#ff8a3c', { alpha: 0.3 + 0.2 * near }); g.glow(x, y, r * 2.1, '#ffc27a', { alpha: 0.55 });
    for (const d of DISC) dot(d, false);
    // Light from behind it is bent around
    for (const d of DISC) if (d.r < r * 2.1) { const a = d.a + spin * 0.7, q = r * 1.03 + (d.r - r * 1.25) * 0.2; g.line(x + Math.cos(a) * q, y + Math.sin(a) * q, x + Math.cos(a + d.long) * q, y + Math.sin(a + d.long) * q, d.color, { alpha: d.alpha * 0.8, add: 1 }); }
    g.disc(x, y, r, '#000000'); g.ring(x, y, r + 1, '#ffe9c4', { width: 1, alpha: 0.9 });
    for (const d of DISC) dot(d, true);
    // Space is drawn into it
    for (let i = 0; i < 40; i++) { const q = (i * 0.377 + t * 0.22) % 1, a = i * 2.4 + q * 1.4, far = r * (6 - 4.6 * q); g.line(x + Math.cos(a) * far, y + Math.sin(a) * far, x + Math.cos(a - 0.05) * (far + 14 * (1 + near)), y + Math.sin(a - 0.05) * (far + 14 * (1 + near)), '#ffcf9a', { alpha: 0.35 * q, add: 1 }); }
  }
  // Two halves of it: green stays, red is the other reality
  function drawTunnel(g) {
    const apart = part(t, T.split, T.torn), w = camera.w / camera.zoom / 2 + 60, h = camera.h / camera.zoom / 2 + 10, open = h * 0.72, { x: cx, y: cy } = camera, low = apart > 0 ? RED : GREEN;
    g.layer('tunnel', { z: -300 });
    g.rect(cx - w, cy - h, w * 2, h * 2, '#02050c');
    for (const side of [-1, 1]) for (let u = -w; u < w; u += 14) {
      const wave = Math.sin(u * 0.021 + t * 9) * 7 + Math.sin(u * 0.05 + t * 14 + side) * 4, v = side * (open + wave - 12 * apart), color = side > 0 ? low : GREEN;
      g.glow(cx + u, cy + v, 34, color, { alpha: 0.2 + 0.08 * Math.sin(u * 0.1 + t * 20) }); g.glow(cx + u, cy + v + side * 20, 40, side > 0 && apart ? '#7a1a3a' : '#1a5aa8', { alpha: 0.3 });
    }
    for (const s of STREAKS) {
      const x = cx + w - ((s.x * w * 2 + t * 760 * s.v) % (w * 2 + s.long)), edge = Math.abs(s.y), y = cy + s.y * h, long = s.long * (0.6 + edge);
      g.line(x, y, x + long, y, s.y > 0 && apart > s.alpha * 0.9 ? '#ff8a78' : edge > 0.5 ? '#8affd0' : '#d8f4ff', { alpha: s.alpha * (0.25 + 0.75 * edge), add: 1 });
    }
    if (!apart) return;
    // The tear between them, and lightning from each ship to its double
    const bolt = (x0, y0, x1, y1, color, seed, alpha) => { const n = 7, rnd = random('bolt', seed, Math.floor(t * 22)); let a = [x0, y0]; for (let i = 1; i <= n; i++) { const q = i / n, off = i < n ? (rnd() - 0.5) * 16 : 0, l = Math.hypot(x1 - x0, y1 - y0) || 1, b = [mix(x0, x1, q) - (y1 - y0) / l * off, mix(y0, y1, q) + (x1 - x0) / l * off]; g.line(...a, ...b, color, { width: 3, alpha: 0.25 * alpha, add: 1 }); g.line(...a, ...b, '#ffffff', { alpha: 0.8 * alpha, add: 1 }); a = b; } };
    bolt(cx - w, cy + 2, cx + w, cy + 2, '#c88aff', 0, apart * 0.7);
    film.crew.forEach((s, i) => { const d = film.doubles[i], far = Math.hypot(s.x - d.x, s.y - d.y); if (far < 150 && Math.floor(t * 11 + i * 1.7) % 3) bolt(s.x, s.y, d.x, d.y, '#c88aff', i + 1, 0.7 * (1 - far / 150)); });
  }

  const api = {
    get on() { return !!film; },
    song: 'exile',
    get time() { return time; },
    // Is space behind it? Not in the tunnel
    get space() { return !film || t < T.jump || t >= T.alone; },
    // Over the whole picture: [colour, 0 to 1]
    get fade() {
      if (!film) return ['#000000', clamp(1 - (performance.now() - dawn) / 900)];
      const white = Math.max(part(t, T.jump - 0.45, T.jump) * +(t < T.jump), t >= T.jump ? 1 - (t - T.jump) / 0.7 : 0) || 0, again = Math.max(part(t, T.alone - 0.5, T.alone) * +(t < T.alone), t >= T.alone ? 1 - (t - T.alone) / 1.6 : 0);
      if (t < 2) return ['#000000', 1 - part(t, 0, 2)];
      if (t > T.out - 1.2) return ['#000000', part(t, T.out - 1.2, T.out - 0.1)];
      return ['#eafff4', clamp(t < T.torn ? white : again)];
    },
    // wait = a promise, the picture stays black until then, but not for long. hull = the ship of the player, else the first one
    begin({ wait, hull } = {}) {
      film = prepare(hull); t = time = 0; data.title = false; held = wait ? WAIT : 0;
      wait?.then(() => { held = 0; });
      camera.follow(null, { now: false }); camera.wantZoom = null;
      place(0, true); aim(0);
    },
    end() {
      if (!film) return;
      dawn = performance.now(); film = null; data.title = false;
      shots.clear(); radio.stop(); stage.particles.clear();
      camera.zoom = 1; camera.wantZoom = null;
    },
    update(dt) {
      if (held > 0) { held -= dt; return; }
      const { to, from, long } = film.parts.find(p => t < p.to), rate = (to - from) / long, was = t, now = at => was < at && t >= at;
      time += dt; real = dt * rate; t += real;
      if (t >= T.out) { t = T.out - 0.001; return after(); }
      const cut = now(T.jump) || now(T.alone) || now(T.doubles);
      if (cut) stage.particles.clear();
      place(dt, cut);
      for (const [at, who, text] of LINES) if (now(at)) { const i = +who || 0, other = who === 'double'; radio.say({ name: other ? 'Ty?' : NAMES[i], voice: PITCH[i] * (other ? 0.72 : 1) }, text, 0); }
      if (data.radio) radio.update(dt, [], null);
      if (now(19)) sfx.play('jump-charge', { vol: 0.7 });
      if (now(T.jump - 0.4)) { sfx.play('jump'); camera.shake(0.8); }
      if (t > T.split && t < T.alone && Math.random() < dt * 5) { camera.shake(0.3); const s = film.crew[Math.floor(Math.random() * 5)]; s.lit = 0.8; fx.play('hit', s.x, s.y); }
      if (now(T.alone - 0.3)) { sfx.play('jump-arrive'); camera.shake(1); }
      if (t > T.alone && t < T.doubles && Math.random() < dt * 4) { const [s] = film.crew; stage.particles.play('base-weld', s.x + (Math.random() - 0.5) * s.r, s.y + (Math.random() - 0.5) * s.r); }
      if (now(T.home + 0.3)) sfx.play('dash');
      if (t > T.home - 0.1 && t < T.run + 1) for (const ship of film.doubles) shoot(ship);
      for (const s of shots) { moveShot(s, dt, fx.stream); if (s.life < 1) shots.remove(s); }
      if (now(T.title)) { radio.stop(); data.title = true; }
    },
    draw(g, alpha) {
      aim(alpha);
      if (!api.space) drawTunnel(g);
      else if (t < T.jump && t >= 11) drawHole(g);
      g.layer('particles'); stage.particles.draw(g);
      g.layer('shots'); for (const s of shots) g.object(s, alpha);
      g.layer('allies', { z: -50 });
      for (const s of seenNow()) {
        if (s.seen <= 0 || !camera.sees(s.x, s.y, s.r * 2)) continue;
        if (t > T.split && t < T.alone) g.glow(s.x, s.y, s.r * 2, s.red ? RED : GREEN, { alpha: 0.5 * s.seen });
        drawCraft(g, s, alpha, stage.time, { flashColor: t < T.alone ? '#d8b0ff' : '#ffd0a0', ...(s.seen < 1 ? { alpha: s.seen } : {}) });
      }
      if (t > T.face + 1.5 && t < T.home) for (const s of film.doubles) for (const m of s.marks) if (m.name === 'muzzle') g.glow(...placeOn(s, m), 7 * part(t, T.face + 1.5, T.home), RED, { alpha: 0.7 });
    }
  };
  function aim(alpha) { const [x, y, zoom] = shot(Math.max(0, t + (alpha - 1) * real)); Object.assign(camera, { x, y: y + LOW * camera.h / zoom, zoom }); }
  // Just past the player, who gets away
  function shoot(ship) {
    const [{ x, y }] = film.crew;
    ship.marks.forEach((m, i) => {
      if (m.name !== 'muzzle' || stage.time < (ship.ready.get(i) ?? 0)) return;
      const w = weaponAt(m), [mx, my] = placeOn(ship, m), at = Math.atan2(y - my, x - mx) + (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.2);
      ship.ready.set(i, stage.time + Math.max(0.16, w.every));
      shootFrom({ ...ship, rot: at }, m, w, shots, fx.play, {}, [mx, my]);
    });
  }
  return api;
}
