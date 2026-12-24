// Mining sites of the player: rings around planets and outposts among asteroids. They mine by themselves, also when the player is away, and small robots carry everything to the storage of the base.
// Both are put down in the build mode (builder.js), once there is a base, and built one after another.
// A planet can have more rings, each mines as much as the first. What a site mines is given when it is built: by the planet, or by the asteroids in reach. Numbers and prices are in the Database, table Mining sites.
import { blocksOf, composeBuilding, makeSprite, rowOf } from 'engine';
import { miningPlans } from '../buildings/mining.js';
import { createCrew } from './crew.js';
import { FRAMES, growth, workDone } from './growth.js';
import { canPay, costOf, pay } from './price.js';
import { drawRobot } from './robot.js';
import { bump } from './walls.js';
import { tr } from '../lang/index.js';

const GREEN = '#3fdc78', LIGHT = '#7af0a4', BLOCKED = '#ff4d40', DOOMED = '#ffb84d', TAU = Math.PI * 2, CELL = 16;
const BY = 60, ROOM = 66, APART = 190, HOME = 230;   // from how near the edge of a planet it can be pointed at, free space around an outpost, distance from other sites and from the core of the base
const FIRST = 13, STEP = 14, PLATE = 13, SPIN = 0.07;   // of rings: from the planet to the first one, between them, length of a plate, rad/s
const RUIN = 0.6;   // demolishing takes this part of the time of building
const FAR = 1600;   // sites farther than this are only counted
const DOOR = -40, GAP = 13;   // where robots go into the base, distance between those that fly together
const total = load => Object.values(load).reduce((n, v) => n + v, 0), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const radius = (site, i) => site.r + FIRST + i * STEP;

// crash = from crash.js. room() = how much the storage of the base can still take, store(id, n) puts it there and returns how much of it. robots = from robots.js, without them nothing can be built here
export function createSites(stage, pilot, field, base, { crash = () => null, room, store, robots }) {
  const { data, camera, sfx, fx } = stage, ship = pilot.body, crew = createCrew(stage), wreckers = createCrew(stage), girth = () => Math.min(24, ship.r * 0.75);   // girth: the size of the ship against walls
  let sites = [], convoys = [], job = null, queue = [], ghost = null, doomed = null, wrecks = [], fallen = 0, plan = 0, shapes = [];
  // site: { kind: 'ring' | 'outpost', x, y, name, mix: { material: part of 1 }, load: { material: n }, next: seconds, cell, r, rings (of a planet) | plan }
  // convoy: { site, load, way: pixels flown, long }. job: { site, t, seconds, ends: boxes at the ends of a growing ring }. queue: { site, door } waiting for the robots. ghost: a hologram, from look()

  // doomed: what is pointed at to be demolished, { site, ok }. wrecks: what robots take apart, only pictures: { site, i: which ring, t: 0 to 1, seconds, boxes, sprite: of an outpost }

  // --- Pictures of outposts
  function prepare() {
    shapes = miningPlans().map((p, i) => {
      const { canvas, x, y } = composeBuilding(p), id = 'site-' + i, blocks = blocksOf(p).map(b => ({ part: b.part, x: (b.x + b.w / 2) * CELL - 8, y: (b.y + b.h / 2) * CELL - 8, w: b.w * CELL, h: b.h * CELL, turn: b.turn }));
      makeSprite({ id, name: 'Mining outpost', hidden: true, w: canvas.width, h: canvas.height, draw: g => g.drawImage(canvas, 0, 0) });
      stage.gfx.prepare([id]);
      return { id, canvas, x: canvas.width / 2 - x - 8, y: canvas.height / 2 - y - 8, walls: blocks.map(b => [b.x - b.w / 2 + 2, b.y - b.h / 2 + 2, b.x + b.w / 2 - 2, b.y + b.h / 2 - 2]), drills: blocks.filter(b => b.part === 'block-drill'), size: Math.max(canvas.width, canvas.height) };
    });
    stage.gfx.prepare(['ring-plate', 'ring-drill']);
    crew.prepare();
    wreckers.prepare();
    sfx.prepare(['base-demolish']);
  }

  // --- What can be built
  const rowFor = kind => rowOf('sites', kind), on = planet => sites.find(s => s.kind === 'ring' && s.cell === planet.cell);
  const parts = mix => { const list = Object.entries(mix).filter(([id, n]) => n > 0 && rowOf('materials', id)), sum = list.reduce((n, [, v]) => n + v, 0); return Object.fromEntries(list.map(([id, n]) => [id, n / sum])); };
  const waits = site => queue.filter(q => q.site === site).length + (job?.site === site ? 1 : 0), rings = planet => { const site = on(planet); return site ? site.rings + waits(site) : 0; };
  const free = planet => !planet.lair && rings(planet) < rowFor('ring').most && Object.keys(parts(planet.row.materials ?? {})).length > 0;
  const mixOf = rocks => { const mix = {}; for (const o of rocks) for (const [id, n] of Object.entries(o.row.materials)) mix[id] = (mix[id] ?? 0) + n * o.r; return parts(mix); };
  // What would be built at a point: { kind, x, y, ok, why, cost, mix, r, planet or rocks }
  function look(kind, x, y) {
    const cost = costOf(rowFor(kind), data);
    if (kind === 'ring') {
      const planet = field.planets.filter(p => far(p, { x, y }) < p.r + BY).sort((a, b) => far(a, { x, y }) - far(b, { x, y }))[0];
      return planet ? { kind, planet, x: planet.x, y: planet.y, ok: free(planet), why: free(planet) ? '' : tr('VÍC PRSTENCŮ SEM NEJDE'), cost, mix: parts(planet.row.materials ?? {}), r: radius(planet, rings(planet)) } : { kind, x, y, ok: false, why: tr('VYBER PLANETU'), cost };
    }
    const rocks = field.ores(x, y, rowFor('outpost').reach), close = field.crowded(x, y, ROOM), foes = field.foes?.(x, y, ROOM), near = far({ x, y }, base.at) < HOME || base.near(x, y, ROOM) || sites.some(s => far(s, { x, y }) < APART + (s.r ?? 0)), ship = !base.busy && far(pilot.body, { x, y }) < ROOM + 26;
    return { kind, rocks, x, y, ok: !close && !foes && !near && !ship && rocks.length > 0, why: foes ? tr('MOC BLÍZKO NEPŘÁTEL') : close ? tr('PŘEKÁŽÍ PLANETA') : near ? tr('MOC BLÍZKO JINÉ STAVBY') : ship ? tr('MOC BLÍZKO LODI') : rocks.length ? '' : tr('POBLÍŽ NENÍ RUDA'), cost, mix: mixOf(rocks), r: ROOM };
  }
  // Pays and starts building. door = where the robots come from
  function begin({ kind, planet, x, y, mix, cost, ok }, door) {
    const row = rowFor(kind);
    if (!ok || !robots.level || !canPay(cost)) return false;
    pay(cost, data);
    let site = planet && on(planet);
    if (!site) {
      site = planet ? { kind, x: planet.x, y: planet.y, name: planet.row.name, mix, load: {}, next: row.trip, cell: planet.cell, r: planet.r, rings: 0 } : { kind, x: Math.round(x), y: Math.round(y), name: tr('Outpost'), mix, load: {}, next: row.trip, plan };
      sites.push(site);
      if (!planet) plan = Math.floor(Math.random() * shapes.length);   // the next one looks different
    }
    if (job) queue.push({ site, door }); else work(site, 0, door);
    sfx.play('base-place', { x: site.x, y: site.y });
    return true;
  }
  function work(site, t, door) {
    const seconds = Math.max(0.5, rowFor(site.kind).time / robots.speed);
    job = { site, t, seconds, ends: null };
    const time = seconds * (1 - t) + 9;   // with time to fly there, build() ends it
    if (site.kind === 'ring') { job.ends = [0, 1].map(() => ({ x: site.x, y: site.y, w: 14, h: 14 })); ends(site, site.rings, t, job.ends); crew.call(robots.count, [door], { boxes: job.ends, time, way: 'ring' }); return; }
    const s = shapes[site.plan], left = site.x + s.x - s.canvas.width / 2, top = site.y + s.y - s.canvas.height / 2;
    const plates = growth(stage, 'site-grows', s.canvas, 'plates', 'site' + site.plan).map(p => ({ ...p, x: p.x + left, y: p.y + top }));
    crew.call(robots.count, [door], { boxes: [{ x: site.x, y: site.y, w: s.canvas.width - 20, h: s.canvas.height - 20 }], time, way: 'plates', plates });
  }
  // A ring grows from one place both ways, the robots work at its ends
  function ends(site, i, t, boxes) { const R = radius(site, i), a = turnOf(i); boxes.forEach((e, k) => { const at = a + (k ? 1 : -1) * Math.PI * t; e.x = site.x + Math.cos(at) * R; e.y = site.y + Math.sin(at) * R; }); }
  function build(dt) {
    const { site } = job;
    job.t = Math.min(1, job.t + dt / job.seconds);
    if (job.ends) ends(site, site.rings, job.t, job.ends);
    crew.done = job.ends ? 1 : workDone(job.t);
    if (job.t < 1) return;
    if (site.kind === 'ring') site.rings++; else site.done = true;
    job = null; crew.stop();
    if (queue.length) { const { site, door } = queue.shift(); work(site, 0, door); }
    fx.play('base-done', site.x, site.y, { scale: site.r ? 1.2 : 1 });
  }

  // --- Demolishing: the last ring of a planet goes first
  function demolish({ site }) {
    const seconds = Math.max(0.6, rowFor(site.kind).time * RUIN / robots.speed), door = [base.at.x, base.at.y + DOOR], load = {}, w = { site: { ...site }, i: site.rings - 1, t: 0, seconds };
    doomed = null;
    if (site.kind === 'ring') { site.rings--; w.boxes = [0, 1].map(() => ({ x: site.x, y: site.y, w: 14, h: 14 })); ends(w.site, w.i, 1, w.boxes); } else {
      const s = shapes[site.plan];
      w.sprite = 'site-falls' + fallen++ % 3; w.boxes = [{ x: site.x, y: site.y, w: s.canvas.width - 20, h: s.canvas.height - 20 }];
      growth(stage, w.sprite, s.canvas, 'ring', 'site' + site.plan);
    }
    wrecks.push(w);
    wreckers.call(robots.count, [far(site, base.at) > FAR ? [site.x, site.y] : door], { boxes: w.boxes, time: seconds + 9, way: 'ring', stay: 0.4, plates: [] });
    sfx.play('base-demolish', { x: site.x, y: site.y });
    if (site.kind === 'ring' && site.rings) return load;
    // Nothing is left of it: what waits there and what is on the way
    for (const l of [site.load, ...convoys.filter(c => c.site === site && !c.home).map(c => c.load)]) for (const [id, n] of Object.entries(l)) load[id] = (load[id] ?? 0) + n;
    sites = sites.filter(s => s !== site); convoys = convoys.filter(c => c.site !== site);
    return load;
  }
  function ruin(dt) {
    for (const w of wrecks) { w.t = Math.min(1, w.t + dt / w.seconds); if (!w.sprite) ends(w.site, w.i, 1 - w.t, w.boxes); if (w.t === 1) camera.shake(0.2); }
    wrecks = wrecks.filter(w => w.t < 1);
    if (wrecks.length) wreckers.done = wrecks.at(-1).sprite ? 1 - wrecks.at(-1).t : 1; else wreckers.stop();
    wreckers.update(dt);
  }

  // --- Mining and the way to the base
  const works = site => site.kind === 'ring' ? site.rings : site.done ? 1 : 0;
  function mine(site, dt) {
    const row = rowFor(site.kind), n = works(site);
    if (!n) return;
    const more = Math.min(row.rate * n * dt / 60, row.hold * n - total(site.load));
    if (more > 0) for (const [id, part] of Object.entries(site.mix)) site.load[id] = (site.load[id] ?? 0) + more * part;
    if ((site.next -= dt) > 0) return;
    site.next = row.trip;
    if (room() <= 0) return;
    const load = {};
    for (const [id, v] of Object.entries(site.load)) if (v >= 1) { load[id] = Math.floor(v); site.load[id] -= load[id]; }
    if (total(load)) convoys.push({ site, load, way: 0, long: Math.max(1, Math.hypot(site.x - base.at.x, site.y - base.at.y - DOOR)), speed: row.speed, home: false });
  }
  function fly(dt) {
    for (const c of convoys) {
      c.way += c.speed * dt;
      if (c.home || c.way < c.long) continue;
      c.home = true;   // they go back empty
      for (const [id, n] of Object.entries(c.load)) { const rest = n - store(id, n); if (rest) c.site.load[id] = (c.site.load[id] ?? 0) + rest; }
      sfx.play('pickup-iron', { x: base.at.x, y: base.at.y, vol: 0.25 });
    }
    convoys = convoys.filter(c => c.way < c.long * 2);
  }

  // --- Pictures
  const turnOf = i => stage.time * SPIN * (i % 2 ? -1 : 1) + i;
  // grown = how much of it stands, 0 to 1
  function drawRing(g, site, i, grown, o) {
    const R = radius(site, i), n = Math.max(16, Math.round(TAU * R / PLATE)), each = Math.round(n / 6), from = turnOf(i);
    for (let k = 0; k < n; k++) {
      const part = (k + 0.5) / n, a = from + part * TAU;
      if (Math.min(part, 1 - part) * 2 > grown) continue;
      g.sprite(drillAt(k, n, each) ? 'ring-drill' : 'ring-plate', site.x + Math.cos(a) * R, site.y + Math.sin(a) * R, { rot: a + Math.PI / 2, ...o });
    }
  }
  const drillAt = (k, n, each) => k % each === 0 && n - k >= each / 2;
  // Beams of the inner ring burn the planet, pieces of ore fly up along them
  function burnPlanet(g, site) {
    const { time } = stage, R = radius(site, 0), n = Math.max(16, Math.round(TAU * R / PLATE)), each = Math.round(n / 6), ids = Object.keys(site.mix);
    for (let k = 0, i = 0; k < n; k++) {
      if (!drillAt(k, n, each)) continue;
      const beat = time * 0.45 + i * 0.37, id = ids[i++ % ids.length], { color } = rowOf('materials', id), a = turnOf(0) + (k + 0.5) / n * TAU, c = Math.cos(a), s = Math.sin(a), t = beat % 1;
      if (t > 0.72) continue;
      const deep = site.r * (0.62 + 0.1 * Math.sin(beat * 9)), side = Math.sin(time * 2 + i * 2) * 4, x = site.x + c * deep - s * side, y = site.y + s * deep + c * side, u = site.x + c * (R - 6), v = site.y + s * (R - 6);
      light(g, u, v, x, y, color);
      const up = t / 0.72, piece = field.piece(id, '-small');
      if (piece) g.sprite(piece, x + (u - x) * up, y + (v - y) * up, { t: time });
    }
  }
  function light(g, u, v, x, y, color) {
    const k = 0.7 + 0.3 * Math.sin(stage.time * 41 + u);
    g.line(u, v, x, y, LIGHT, { width: 2, alpha: 0.4 * k, add: 1 }); g.line(u, v, x, y, '#ffffff', { width: 0.7, alpha: 0.7 * k, add: 1 });
    g.glow(x, y, 8, color, { alpha: 0.8 * k });
  }
  function drawOutpost(g, site) {
    const s = shapes[site.plan], { time } = stage;
    g.sprite(s.id, site.x + s.x, site.y + s.y);
    g.glow(site.x, site.y, 16, GREEN, { alpha: 0.25 + 0.12 * Math.sin(time * 2) });
    if (!data.goal) return;
    const rocks = field.ores(site.x, site.y, rowFor('outpost').reach).filter(o => o.sprite);
    s.drills.forEach((d, i) => {
      const beat = time * 0.3 + i * 0.41;
      if (!rocks.length || beat % 1 > 0.75) return;
      const from = { x: site.x + d.x, y: site.y + d.y }, near = rocks.sort((a, b) => far(a, from) - far(b, from))[Math.min(rocks.length - 1, Math.floor(beat) % 2)], stone = field.ore(near, from);
      if (!stone) return;
      const [x, y] = field.placeOf(near, stone);
      light(g, from.x, from.y, x, y, rowOf('materials', stone.material)?.color ?? LIGHT);
    });
  }
  // A planet under the pointer gets a ring, an outpost shows how far it reaches and which asteroids it would mine
  function drawGhost(g) {
    const { time } = stage, color = ghost.ok ? GREEN : BLOCKED, o = { alpha: 0.5 + 0.1 * Math.sin(time * 5), flash: 0.55, flashColor: color };
    g.layer('sites', { z: -450 });
    if (ghost.planet && ghost.ok) drawRing(g, ghost.planet, rings(ghost.planet), 1, o);
    if (ghost.kind === 'ring') return;
    const p = shapes[plan], { reach } = rowFor('outpost');
    g.sprite(p.id, ghost.x + p.x, ghost.y + p.y, o);
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU + time * 0.05; g.rect(ghost.x + Math.cos(a) * reach - 1, ghost.y + Math.sin(a) * reach - 1, 2, 2, color, { alpha: 0.5 }); }
    for (const r of ghost.rocks) g.line(ghost.x, ghost.y, r.x, r.y, color, { alpha: 0.35 });
  }
  function drawDoomed(g) {
    const { site, ok } = doomed, o = { alpha: 0.75 + 0.15 * Math.sin(stage.time * 5), flash: 0.5, flashColor: ok ? DOOMED : BLOCKED }, s = shapes[site.plan];
    g.layer('sites', { z: -450 });
    if (site.kind === 'ring') drawRing(g, site, Math.max(0, site.rings + waits(site) - 1), 1, o); else g.sprite(s.id, site.x + s.x, site.y + s.y, o);
  }
  function drawConvoy(g, c) {
    const { x, y } = base.at, back = c.way > c.long, way = back ? c.long * 2 - c.way : c.way, dx = (x - c.site.x) / c.long, dy = (y + DOOR - c.site.y) / c.long, rot = Math.atan2(dy, dx) + (back ? Math.PI : 0);
    Object.keys(c.load).forEach((id, i) => {
      const at = way + (back ? 1 : -1) * i * GAP, side = Math.sin(stage.time * 2 + i * 2) * 3;
      if (at < 0 || at > c.long) return;
      const u = c.site.x + dx * at - dy * side, v = c.site.y + dy * at + dx * side;
      if (!camera.sees(u, v, 16)) return;
      const piece = !back && field.piece(id, '-small');
      if (piece) { g.glow(u, v, 6, rowOf('materials', id).color, { alpha: 0.35 }); g.sprite(piece, u - Math.cos(rot) * 5, v - Math.sin(rot) * 5, { t: stage.time }); }
      drawRobot(g, { x: u, y: v, rot, burn: 1 }, stage.time, i);
    });
  }

  return {
    // For the build mode. show(): a hologram of what look() has returned, null = none. at = planets that can get a ring, `icon` = picture of an outpost
    look, begin,
    show(what) { ghost = what; },
    // What would be demolished at a point, null = nothing stands there: { site, row, ordered: it is not finished }. demolish() returns the materials that were still there. The rules are in demolish.js
    pick(x, y) {
      const site = sites.find(s => far(s, { x, y }) < (s.kind === 'ring' ? radius(s, s.rings + waits(s) - 1) + 8 : shapes[s.plan].size / 2));
      return site ? { site, row: rowFor(site.kind), ordered: waits(site) > 0 } : null;
    },
    doom(what, ok) { doomed = what && { site: what.site, ok }; },
    demolish,
    get count() { return sites.length; },
    // What stands near the ship, for the scanner
    get around() { return sites.filter(s => works(s) && far(s, ship) < FAR); },
    // What mines a planet: { rings, mix }, null = nothing does
    on(planet) { const site = on(planet); return site?.rings ? { rings: site.rings, mix: site.mix } : null; },
    get planets() { return field.planets.filter(free); },
    // What the ship can crash into, for ahead.js
    get barriers() { return sites.filter(s => s.kind !== 'ring' && far(s, ship) < FAR).map(s => ({ x: s.x, y: s.y, walls: shapes[s.plan].walls, r: girth() })); },
    at: (x, y, r) => sites.some(s => far(s, { x, y }) < r + (s.r ? radius(s, s.rings + waits(s)) : ROOM)),   // only what was built, near() counts planets too
    near: (x, y, r) => sites.some(s => far(s, { x, y }) < r + (s.r ? radius(s, s.rings + waits(s)) : ROOM)) || field.planets.some(p => far(p, { x, y }) < p.r + r),
    get icon() { return shapes[0].canvas; },
    // For the dock: sites that stand or are being built, { name, kind, rings, mix, rate: in a minute, n: what waits there, building }
    get list() { return sites.map(s => { const row = rowFor(s.kind); return { name: s.name, kind: s.kind, rings: works(s), mix: s.mix, rate: row.rate * works(s), n: Math.floor(total(s.load)), building: waits(s) > 0 }; }); },
    // Plain data for the saved game. What is on the way is still at the site then
    get state() {
      return sites.map(({ done, ...s }) => {
        const load = { ...s.load };
        for (const c of convoys) if (c.site.x === s.x && c.site.y === s.y && !c.home) for (const [id, n] of Object.entries(c.load)) load[id] = (load[id] ?? 0) + n;
        return { ...s, load, job: job && job.site.x === s.x && job.site.y === s.y ? job.t : null, queued: queue.filter(q => q.site.x === s.x && q.site.y === s.y).length };
      });
    },
    load(list = []) {
      for (const { job: t, queued = 0, ...s } of list) {
        const site = { ...s, plan: s.plan === undefined ? undefined : Math.min(s.plan, shapes.length - 1), done: s.kind === 'outpost' && t === null && !queued }, door = [site.x, site.y];
        sites.push(site);
        for (let i = 0; i < queued; i++) queue.push({ site, door });
        if (t !== null) work(site, t, door);
      }
      if (!job && queue.length) { const { site, door } = queue.shift(); work(site, 0, door); }
    },
    reset() { sites = []; convoys = []; queue = []; wrecks = []; job = ghost = doomed = null; plan = 0; crew.clear(); wreckers.clear(); prepare(); },
    // Behind the menu: robots work, but nothing is mined or built
    wait(dt) { crew.update(dt, true); },
    // After the base
    update(dt) {
      for (const s of sites) mine(s, dt);
      if (convoys.length) fly(dt);
      if (job) build(dt);
      ruin(dt);
      crew.update(dt);
      for (const s of sites) {
        if (far(s, ship) > FAR) continue;
        if (s.kind === 'ring') { field.keepOut(s.x, s.y, radius(s, Math.max(0, works(s) - 1)) + 8); continue; }
        field.keepOut(s.x, s.y, ROOM);
        if (!base.busy && pilot.move !== 'loop' && pilot.move !== 'light') bump(ship, s, shapes[s.plan].walls, girth(), (...blow) => { const [speed, x, y, nx, ny] = blow; crash()?.hit('base', speed, Infinity, x, y, nx, ny); });
      }
    },
    draw(g, alpha) {
      const { time } = stage;
      if (pilot.light.blind) return;
      for (const s of sites) {
        const growing = job?.site === s;
        if (!camera.sees(s.x, s.y, s.kind === 'ring' ? radius(s, s.rings) + 12 : shapes[s.plan].size)) continue;
        g.layer('sites', { z: -450 });
        if (s.kind === 'ring') {
          if (s.rings) burnPlanet(g, s);
          for (let i = 0; i < s.rings; i++) drawRing(g, s, i, 1);
          if (growing) drawRing(g, s, s.rings, job.t);
          for (let i = s.rings + (growing ? 1 : 0); i < s.rings + waits(s); i++) drawRing(g, s, i, 1, { alpha: 0.3, flash: 0.4, flashColor: GREEN });
        } else if (growing) { const p = shapes[s.plan]; g.sprite('site-grows', s.x + p.x, s.y + p.y, { frame: Math.floor(job.t * (FRAMES - 1)) }); } else if (waits(s)) { const p = shapes[s.plan]; g.sprite(p.id, s.x + p.x, s.y + p.y, { alpha: 0.3, flash: 0.4, flashColor: GREEN }); } else drawOutpost(g, s);
      }
      g.layer('sites', { z: -450 });
      for (const { site, i, t, sprite } of wrecks) if (sprite) g.sprite(sprite, site.x + shapes[site.plan].x, site.y + shapes[site.plan].y, { frame: Math.floor((1 - t) * (FRAMES - 1)) }); else drawRing(g, site, i, 1 - t);
      if (doomed) drawDoomed(g);
      if (ghost) drawGhost(g);
      if (convoys.length) { g.layer('convoys', { z: -260 }); for (const c of convoys) drawConvoy(g, c); }
      crew.draw(g, alpha);
      wreckers.draw(g, alpha);
    }
  };
}
