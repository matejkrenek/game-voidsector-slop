// Mining sites of the player: rings around planets and outposts among asteroids. They mine by themselves, also when the player is away, and small robots carry everything to the storage of the base.
// Rings are ordered in the dock (dock.js) or with B near a planet, outposts with B anywhere else, once the base stands. Both are shown as a hologram first, Space puts them down.
// A planet can have more rings, each mines as much as the first. What a site mines is given when it is built: by the planet, or by the asteroids in reach. Numbers and prices are in the Database, table Mining sites.
// The HUD reads data.goal.site: null | { sign, cost, ready, placing, blocked, why }
import { blocksOf, composeBuilding, makeSprite, rowOf } from 'engine';
import { miningPlans } from '../buildings/mining.js';
import { createCrew } from './crew.js';
import { createGlance } from './glance.js';
import { FRAMES, growth, workDone } from './growth.js';
import { canPay, costOf, pay } from './price.js';
import { drawRobot } from './robot.js';
import { bump } from './walls.js';

const GREEN = '#3fdc78', LIGHT = '#7af0a4', BLOCKED = '#ff4d40', TAU = Math.PI * 2, CELL = 16;
const AHEAD = 135, BY = 80, ROOM = 66, APART = 190, HOME = 230;   // how far in front of the ship an outpost is put, from how near the edge of a planet it gets a ring, free space around an outpost, distance from other sites and from the base
const FIRST = 13, STEP = 14, PLATE = 13, SPIN = 0.07;   // of rings: from the planet to the first one, between them, length of a plate, rad/s
const BUILDERS = 8, HINT = 4, FAR = 1600;   // robots, how long a price that cannot be paid is shown (s), sites farther than this are only counted
const DOOR = -40, GAP = 13;   // where robots go into the base, distance between those that fly together
const total = load => Object.values(load).reduce((n, v) => n + v, 0), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const radius = (site, i) => site.r + FIRST + i * STEP;

// crash = from crash.js. room() = how much the storage of the base can still take, store(id, n) puts it there and returns how much of it
export function createSites(stage, pilot, field, base, { crash = () => null, room, store }) {
  const { data, camera, input, sfx, fx } = stage, ship = pilot.body, crew = createCrew(stage), glance = createGlance(stage, pilot);
  let sites = [], convoys = [], job = null, placing = false, want = null, hint = 0, asked = false, ghost = { x: 0, y: 0 }, plan = 0, shapes = [];
  // site: { kind: 'ring' | 'outpost', x, y, name, mix: { material: part of 1 }, load: { material: n }, next: seconds, cell, r, rings (of a planet) | plan }
  // convoy: { site, load, way: pixels flown, long }. job: { site, t, seconds, ends: boxes at the ends of a growing ring }. want: what B would build here, { kind, planet, site, cost, blocked, why }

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
  }

  // --- What can be built
  const rowFor = kind => rowOf('sites', kind), on = planet => sites.find(s => s.kind === 'ring' && s.cell === planet.cell);
  const parts = mix => { const list = Object.entries(mix).filter(([id, n]) => n > 0 && rowOf('materials', id)), sum = list.reduce((n, [, v]) => n + v, 0); return Object.fromEntries(list.map(([id, n]) => [id, n / sum])); };
  const free = planet => (on(planet)?.rings ?? 0) < rowFor('ring').most && Object.keys(parts(planet.row.materials ?? {})).length > 0;
  function look() {
    const planet = field.planets.filter(p => far(p, ship) < p.r + BY && free(p)).sort((a, b) => far(a, ship) - far(b, ship))[0];
    if (planet) return { kind: 'ring', planet, x: planet.x, y: planet.y, cost: costOf(rowFor('ring'), data), blocked: !!job, why: '' };
    const row = rowFor('outpost'), rocks = field.ores(ghost.x, ghost.y, row.reach);
    const close = field.crowded(ghost.x, ghost.y, ROOM) || far(ghost, base.at) < HOME || sites.some(s => far(s, ghost) < APART + (s.r ?? 0));
    return { kind: 'outpost', rocks, x: ghost.x, y: ghost.y, cost: costOf(row, data), blocked: !!job || close || !rocks.length, why: job ? '' : close ? 'TOO CLOSE' : rocks.length ? '' : 'NO ORE NEARBY' };
  }
  function aim(dt, now) {
    const x = ship.x + Math.cos(ship.rot) * AHEAD, y = ship.y + Math.sin(ship.rot) * AHEAD, k = now ? 1 : 1 - Math.exp(-dt * 9);
    ghost.x += (x - ghost.x) * k; ghost.y += (y - ghost.y) * k;
  }
  // Pays and starts building. door = where the robots come from
  function begin({ kind, planet, rocks, x, y }, door) {
    const row = rowFor(kind), cost = costOf(row, data);
    if (job || !canPay(cost)) return false;
    pay(cost, data);
    let site = planet && on(planet);
    if (!site) {
      const mix = {};
      for (const o of rocks ?? []) for (const [id, n] of Object.entries(o.row.materials)) mix[id] = (mix[id] ?? 0) + n * o.r;
      site = planet ? { kind, x: planet.x, y: planet.y, name: planet.row.name, mix: parts(planet.row.materials), load: {}, next: row.trip, cell: planet.cell, r: planet.r, rings: 0 } : { kind, x: Math.round(x), y: Math.round(y), name: 'Outpost', mix: parts(mix), load: {}, next: row.trip, plan };
      sites.push(site);
    }
    work(site, 0, door);
    sfx.play('base-place', { x: site.x, y: site.y });
    return true;
  }
  function work(site, t, door) {
    const seconds = Math.max(0.5, rowFor(site.kind).time);
    job = { site, t, seconds, ends: null };
    const time = seconds * (1 - t) + 9;   // with time to fly there, build() ends it
    if (site.kind === 'ring') { job.ends = [0, 1].map(() => ({ x: site.x, y: site.y, w: 14, h: 14 })); ends(); crew.call(BUILDERS, [door], { boxes: job.ends, time, way: 'ring' }); return; }
    const s = shapes[site.plan], left = site.x + s.x - s.canvas.width / 2, top = site.y + s.y - s.canvas.height / 2;
    const plates = growth(stage, 'site-grows', s.canvas, 'plates', 'site' + site.plan).map(p => ({ ...p, x: p.x + left, y: p.y + top }));
    crew.call(BUILDERS, [door], { boxes: [{ x: site.x, y: site.y, w: s.canvas.width - 20, h: s.canvas.height - 20 }], time, way: 'plates', plates });
  }
  // A ring grows from one place both ways, the robots work at its ends
  function ends() { const { site, t } = job, R = radius(site, site.rings), a = turnOf(site.rings); job.ends.forEach((e, i) => { const at = a + (i ? 1 : -1) * Math.PI * t; e.x = site.x + Math.cos(at) * R; e.y = site.y + Math.sin(at) * R; }); }
  function build(dt) {
    const { site } = job;
    job.t = Math.min(1, job.t + dt / job.seconds);
    if (job.ends) ends();
    crew.done = job.ends ? 1 : workDone(job.t);
    if (job.t < 1) return;
    if (site.kind === 'ring') site.rings++; else site.done = true;
    job = null; crew.stop();
    fx.play('base-done', site.x, site.y, { scale: site.r ? 1.2 : 1 });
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
    // Controls of the ship while something is being put down: the key that shoots puts it there
    get input() { return placing ? Object.create(input, { down: { value: action => action !== 'fire' && input.down(action) } }) : null; },
    ask() { asked = true; },
    // For the dock: sites that stand or are being built, { name, kind, rings, mix, rate: in a minute, n: what waits there, building }
    get list() { return sites.map(s => { const row = rowFor(s.kind); return { name: s.name, kind: s.kind, rings: works(s), mix: s.mix, rate: row.rate * works(s), n: Math.floor(total(s.load)), building: job?.site === s }; }); },
    get busy() { return !!job; },
    // Planets around the base that can get a ring, the nearest first: { planet, name, away, rings, mix }
    get planets() { return field.planets.filter(free).map(planet => ({ planet, name: planet.row.name, away: far(planet, base.at), rings: on(planet)?.rings ?? 0, mix: parts(planet.row.materials) })).sort((a, b) => a.away - b.away); },
    ring: planet => begin({ kind: 'ring', planet }, [base.at.x, base.at.y + DOOR]),
    // Plain data for the saved game. What is on the way is still at the site then
    get state() {
      return sites.map(({ done, ...s }) => {
        const load = { ...s.load };
        for (const c of convoys) if (c.site.x === s.x && c.site.y === s.y && !c.home) for (const [id, n] of Object.entries(c.load)) load[id] = (load[id] ?? 0) + n;
        return { ...s, load, job: job && job.site.x === s.x && job.site.y === s.y ? job.t : null };
      });
    },
    load(list = []) {
      for (const { job: t, ...s } of list) {
        const site = { ...s, plan: s.plan === undefined ? undefined : Math.min(s.plan, shapes.length - 1), done: s.kind === 'outpost' && t === null };
        sites.push(site);
        if (t !== null) work(site, t, [site.x, site.y]);
      }
    },
    reset() { sites = []; convoys = []; job = want = null; placing = asked = false; hint = 0; crew.clear(); glance.drop(); prepare(); },
    // After the base. free = the player can build now, taken = somebody else has the camera
    update(dt, free, taken) {
      const press = input.hit('build') || asked;
      asked = false;
      for (const s of sites) mine(s, dt);
      if (convoys.length) fly(dt);
      if (job) build(dt);
      crew.update(dt);
      for (const s of sites) {
        if (far(s, ship) > FAR) continue;
        if (s.kind === 'ring') { field.keepOut(s.x, s.y, radius(s, Math.max(0, works(s) - 1)) + 8); continue; }
        field.keepOut(s.x, s.y, ROOM);
        if (!base.busy && pilot.move !== 'loop' && pilot.move !== 'light') bump(ship, s, shapes[s.plan].walls, Math.min(24, ship.r * 0.75), (...blow) => { const [speed, x, y, nx, ny] = blow; crash()?.hit('base', speed, Infinity, x, y, nx, ny); });
      }
      hint = Math.max(0, hint - dt);
      if (!free || !base.built || data.fuel <= 0) { placing = false; want = null; hint = 0; }
      else {
        aim(dt, !placing);
        want = look();
        const ready = canPay(want.cost);
        if (placing) {
          if (!ready) placing = false;
          else if (input.hit('fire') || press && input.way === 'touch') { if (!want.blocked && begin(want, [ship.x, ship.y])) placing = false; else sfx.play('error'); }
          else if (press) placing = false;
        } else if (press) {
          if (ready && !job) { placing = true; plan = Math.floor(Math.random() * shapes.length); sfx.play('upgrade-offer', { vol: 0.6 }); } else { hint = HINT; sfx.play('error'); }
        }
      }
      if (taken) glance.drop();
      else if (!free) { if (glance.on) { glance.drop(); pilot.watch(false); } }
      else glance.update(dt, placing ? want : job && far(job.site, ship) < (job.site.r ?? 0) + 200 ? job.site : null);
      const shown = want && !job && (placing || hint > 0 || want.kind === 'ring');
      if (data.goal) data.goal.site = shown ? { sign: want.kind, cost: want.cost, ready: canPay(want.cost), placing, blocked: want.blocked, why: want.why } : null;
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
        } else if (growing) { const p = shapes[s.plan]; g.sprite('site-grows', s.x + p.x, s.y + p.y, { frame: Math.floor(job.t * (FRAMES - 1)) }); } else drawOutpost(g, s);
      }
      if (placing && want) {
        const o = { alpha: 0.5 + 0.1 * Math.sin(time * 5), flash: 0.55, flashColor: want.blocked ? BLOCKED : GREEN };
        g.layer('sites', { z: -450 });
        if (want.planet) drawRing(g, want.planet, on(want.planet)?.rings ?? 0, 1, o);
        else { const p = shapes[plan]; g.sprite(p.id, want.x + p.x, want.y + p.y, o); }
      }
      if (convoys.length) { g.layer('convoys', { z: -260 }); for (const c of convoys) drawConvoy(g, c); }
      crew.draw(g, alpha);
    }
  };
}
