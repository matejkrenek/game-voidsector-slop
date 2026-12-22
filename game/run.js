// One run: the whole simulation without any drawing or sound. step(dt, input) moves the world, everything visible or audible is reported through emit(type, data)
// input = { x, y: -1 to 1, a: aim angle, fire, mine, dash, ability }
import { RULES, TAU, random } from './rules.js';
import { SHIPS } from './ships.js';
import { MODULES, FUSED, maxOf, offers } from './modules.js';
import { WEAPONS, ABILITIES } from './weapons.js';
import { makeMap, makeSector, rock } from './sector.js';
import { KINDS, AI, ELITES, FACTIONS } from './enemies.js';
import { BOSSES, bossAI } from './bosses.js';
import { MATERIALS, powerOf } from './station.js';

const CELL = 64, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const blankBag = () => Object.fromEntries(Object.keys(MATERIALS).map(k => [k, 0]));

export function createRun({ ship: shipId = 'viper', station = [], bank = blankBag(), seed = Date.now(), emit = () => {} } = {}) {
  const rnd = random(seed), kind = SHIPS[shipId], power = powerOf(station);
  const run = {
    rnd, emit, kind, shipId, seed, map: makeMap(rnd), path: [], own: { ...kind.start }, bank, banked: blankBag(),
    t: 0, time: 0, level: 1, xp: 0, kills: 0, rerolls: 1 + Math.round(power.fabricator), picks: 0, choices: [], over: null, stat: {},
    foes: [], shots: [], bolts: [], gems: [], zones: [], beams: [], wing: [], rocks: [], wrecks: [], R: 1000, grid: new Map()
  };
  const ship = run.ship = { x: 0, y: 0, vx: 0, vy: 0, a: -Math.PI / 2, r: 9, hull: 1, shield: 0, safe: 0, dash: 0, dashWait: 0, abilityWait: 0, gunWait: 0, wait: 0, hold: blankBag(), flux: 0, fortress: 0, beam: null, timers: {} };

  // --- Numbers of the ship from the hull, the station and the modules ---
  run.refresh = () => {
    const m = id => run.own[id] ?? 0, g = kind.gun, s = run.stat, before = s.hull ?? 0;
    s.hull = kind.hull + power.medbay * 10 + m('plating') * 25;
    s.shield = kind.shield + power.shield * 6 + m('shield') * 15;
    s.shieldRate = RULES.shieldRate * (1 + m('shield') * 0.2);
    s.speed = kind.speed * (1 + m('engine') * 0.09);
    s.dashWait = 1.5 * (1 - m('engine') * 0.09);
    s.magnet = RULES.magnet * (1 + m('magnet') * 0.4);
    s.mining = kind.mining * (1 + m('drill') * 0.35 + power.drill * 0.08);
    s.reach = 120 + m('drill') * 14;
    s.crit = 0.05 + m('crit') * 0.08;
    s.tempo = 1 + m('cooler') * 0.12;
    s.blast = 1 + m('payload') * 0.15;
    s.ore = 1 + m('greed') * 0.2;
    s.hold = Math.round(kind.hold + power.storage * 12 + m('greed') * 15);
    s.repair = m('repair') * 0.5;
    s.power = 1 + power.armory * 0.05 + (run.level - 1) * 0.02;
    s.gun = { ...g, dmg: g.dmg * (1 + m('core') * 0.22) * (m('twin') ? (1 + m('twin') * 0.45) / (1 + m('twin')) * 1.05 : 1), rate: g.rate * (1 + m('coils') * 0.16), count: g.count + m('twin') * (g.count > 2 ? 2 : 1), spread: g.spread + m('twin') * 0.05, pierce: g.pierce + m('pierce'), bounce: m('bounce') };
    if (s.hull > before) ship.hull = Math.min(s.hull, ship.hull + (before ? s.hull - before : s.hull));
    const n = m('drones') >= FUSED ? 6 : m('drones') ? Math.min(5, 1 + Math.ceil(m('drones') * 0.7)) : 0;
    while (run.wing.length < n) run.wing.push({ x: ship.x, y: ship.y });
  };
  run.fieldRadius = () => (44 + (run.own.field ?? 0) * 7) * run.stat.blast;
  run.holdFull = () => Object.values(ship.hold).reduce((a, b) => a + b, 0);

  // --- Looking around ---
  run.near = (x, y, r) => {
    const out = [];
    for (let i = Math.floor((x - r - 24) / CELL); i <= Math.floor((x + r + 24) / CELL); i++) for (let j = Math.floor((y - r - 24) / CELL); j <= Math.floor((y + r + 24) / CELL); j++)
      for (const f of run.grid.get(i * 4096 + j) ?? []) if (!f.dead && Math.hypot(f.x - x, f.y - y) < r + f.r) out.push(f);
    return out;
  };
  run.nearest = (from, r, skip = []) => {
    let best = null, d = Infinity;
    for (const f of run.near(from.x, from.y, r)) if (f !== from && !skip.includes(f)) { const e = dist(f, from); if (e < d) { d = e; best = f; } }
    return best;
  };
  run.gemNear = (from, r) => { let best = null, d = r; for (const g of run.gems) if (!g.dead && g.kind !== 'xp' && g.kind !== 'flux') { const e = dist(g, from); if (e < d) { d = e; best = g; } } return best; };

  // --- Damage and drops ---
  run.drop = (kind, n, x, y, push = 60) => {
    if (n <= 0) return;
    const old = run.gems.length >= RULES.maxGems && run.gems.find(g => g.kind === kind);
    if (old) { old.n += n; return; }
    const a = rnd() * TAU, v = rnd.in(0.3, 1) * push;
    run.gems.push({ kind, n, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, seed: rnd() });
  };
  run.hurt = (f, dmg, { crit = rnd() < run.stat.crit, quiet, raw } = {}) => {
    if (f.dead) return;
    if (!raw) dmg *= run.stat.power * (crit ? 2 : 1);
    if (f.guard > 0) dmg *= 0.4;
    f.hp -= dmg;
    f.hit = quiet ? Math.max(f.hit, 0.04) : 0.09;
    if (!raw) { run.damage = (run.damage ?? 0) + dmg; emit('damage', { x: f.x, y: f.y - f.r, n: dmg, crit, quiet }); }
    if (f.hp <= 0) kill(f, raw);
  };
  function kill(f, foreign) {
    f.dead = true;
    emit('die', { x: f.x, y: f.y, r: f.r, color: f.color, boss: f.boss, kind: f.kind });
    for (const g of f.stolen ?? []) run.drop(g.kind, g.n, f.x, f.y);
    if (f.elite === 'volatile') run.zone(f.x, f.y, 60, 0.5, 18, '#ffaa3c');
    if (f.kind === 'cluster') for (let i = 0; i < 4; i++) run.spawn('drone', f.x + rnd.in(-12, 12), f.y + rnd.in(-12, 12), { team: f.team, poor: true });
    if (!foreign) run.kills++;
    if (f.poor && rnd() < 0.6) return;
    let xp = f.xp;
    while (xp > 0) { const n = xp > 8 ? 5 : 1; run.drop('xp', n, f.x, f.y, 90); xp -= n; }
    if (rnd() < (f.elite ? 1 : 0.16)) run.drop('iron', f.elite ? 8 : 3, f.x, f.y);
    if (f.elite) { run.drop('crystal', 4, f.x, f.y); if (rnd() < 0.5) run.drop('heal', 25, f.x, f.y); } else if (rnd() < 0.025) run.drop('heal', 15, f.x, f.y);
    if (f.kind === 'nest') run.drop('module', 1, f.x, f.y, 20);
    if (f.boss) {
      for (let i = 0; i < 10; i++) { run.drop('iron', 6, f.x, f.y, 200); run.drop('crystal', 3, f.x, f.y, 200); run.drop('plasma', 1, f.x, f.y, 200); }
      run.drop('dark', 2 + run.depth / 2, f.x, f.y); run.drop('module', 1, f.x, f.y, 40); run.drop('heal', 60, f.x, f.y);
      for (const o of run.foes) if (!o.dead && !o.boss) { o.dead = true; emit('die', { x: o.x, y: o.y, r: o.r, color: o.color }); }
      run.bolts.length = run.beams.length = run.zones.length = 0;
      run.boss = null;
      charge();
    }
  }
  run.blast = (x, y, r, dmg, color = '#ffb35c', push = 120) => {
    emit('blast', { x, y, r, color });
    for (const f of run.near(x, y, r)) { run.hurt(f, dmg); if (!f.boss && f.mass < 50) { const d = dist(f, { x, y }) || 1; f.vx += (f.x - x) / d * push / f.mass; f.vy += (f.y - y) / d * push / f.mass; } }
    for (const o of run.rocks) if (Math.hypot(o.x - x, o.y - y) < r + o.r) dig(o, dmg * 0.4);
  };
  run.clear = (x, y, r) => { for (const b of run.bolts) if (Math.hypot(b.x - x, b.y - y) < r) { b.life = 0; emit('spark', { x: b.x, y: b.y, color: b.color, n: 2 }); } };
  run.zone = (x, y, r, wait, dmg, color) => run.zones.push({ x, y, r, wait, t: 0, dmg, color });
  function wound(dmg, from, color) {
    if (ship.safe > 0 || run.over) return false;
    dmg *= 1 + RULES.damageUp * (run.depth - 1);
    ship.wait = RULES.shieldWait;
    ship.safe = RULES.invulnerable;
    const soak = Math.min(ship.shield, dmg);
    ship.shield -= soak;
    ship.hull -= dmg - soak;
    emit('wound', { x: ship.x, y: ship.y, n: dmg, shield: soak === dmg, a: from ? Math.atan2(ship.y - from.y, ship.x - from.x) : 0, color });
    if (ship.hull <= 0) { ship.hull = 0; end(false, 'Your ship was destroyed'); }
    return true;
  }
  function batter(dmg) {
    const s = run.station;
    s.hull = Math.max(0, s.hull - dmg);
    s.hit = 0.1;
    if (!(s.warned > run.t)) { s.warned = run.t + 9; emit('alert', { text: 'Station under attack' }); }
    if (s.hull <= 0) end(false, 'The station was lost');
  }
  function end(won, reason) {
    run.over = { won, reason };
    emit('over', { won, x: ship.x, y: ship.y });
  }
  // Mining a rock. Large ones crumble on the way and fall apart into smaller ones
  function dig(o, dmg) {
    if (o.dead) return;
    const before = o.hp;
    o.hp -= dmg;
    o.hit = 0.05;
    const n = Math.max(2, Math.round(o.r / 5)), give = Math.floor(before / o.max * n) - Math.floor(Math.max(0, o.hp) / o.max * n);
    if (give > 0 && o.ore !== 'flux') {
      const amount = give * (o.ore === 'dark' ? rnd() < 0.4 ? 1 : 0 : o.ore === 'plasma' ? 1 : 2);
      run.drop(o.ore === 'stone' ? 'iron' : o.ore, Math.max(o.ore === 'dark' ? 0 : 1, Math.round(amount * (o.ore === 'stone' ? 0.5 : 1) * run.sector.kind.ore)), o.x, o.y, o.r * 3);
      emit('crumble', { x: o.x, y: o.y, r: o.r * 0.5, ore: o.ore });
    }
    if (o.hp > 0) return;
    o.dead = true;
    emit('crumble', { x: o.x, y: o.y, r: o.r, ore: o.ore, end: true });
    if (o.ore === 'flux') { run.drop('flux', 1, o.x, o.y, 10); wave(5 + run.depth * 1.5, o.x, o.y); }
    if (o.r > 22 && o.ore !== 'flux') for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + rnd(), p = rock(rnd, o.x + Math.cos(a) * o.r * 0.55, o.y + Math.sin(a) * o.r * 0.55, o.r * rnd.in(0.38, 0.5), o.ore); p.vx = Math.cos(a) * 26; p.vy = Math.sin(a) * 26; run.rocks.push(p); }
  }

  // --- Enemies ---
  run.spawn = (id, x, y, { team = run.enemy, elite, poor, asleep } = {}) => {
    if (run.foes.length >= RULES.maxFoes + (id === 'nest' ? 20 : 0)) return null;
    const k = KINDS[id], e = ELITES[elite] ?? {}, hp = k.hp * (1 + RULES.hpUp * (run.depth - 1)) * (e.hp ?? 1);
    const f = { ...k, kind: id, x, y, vx: 0, vy: 0, a: rnd() * TAU, hp, max: hp, r: k.r * (e.size ?? 1), size: e.size ?? 1, speed: k.speed * (e.speed ?? 1), touch: k.touch * (e.touch ?? 1), elite, poor, team, color: FACTIONS[team]?.color ?? '#d08cff', side: rnd() < 0.5 ? -1 : 1, seed: rnd(), t: 0, wait: rnd.in(0.8, 2), burst: 3, hit: 0, look: 0, to: ship, asleep };
    if (elite) f.xp *= 4;
    run.foes.push(f);
    return f;
  };
  // Buys enemies for the budget and puts them just behind the edge of the screen, or around a place
  function wave(budget, x, y, team = run.enemy) {
    const list = Object.entries(KINDS).filter(([, k]) => k.from <= run.depth && k.cost), a = rnd() * TAU;
    budget *= run.sector.kind.foes;
    for (let i = 0; budget > 0 && i < 30; i++) {
      const [id, k] = rnd.of(list.filter(([, k]) => k.cost <= Math.max(1, budget)));
      budget -= k.cost;
      const b = a + rnd.in(-0.7, 0.7), d = x === undefined ? rnd.in(390, 460) : rnd.in(150, 240), px = (x ?? ship.x) + Math.cos(b) * d, py = (y ?? ship.y) + Math.sin(b) * d;
      const elite = run.depth > 1 && rnd() < 0.03 + run.depth * 0.006 ? rnd.of(Object.keys(ELITES)) : undefined;
      run.spawn(id, px, py, { team, elite });
    }
  }
  function summonBoss(id) {
    const b = BOSSES[id], a = rnd() * TAU, hp = b.hp;
    run.boss = { ...b, kind: id, boss: true, x: ship.x + Math.cos(a) * 420, y: ship.y + Math.sin(a) * 420, vx: 0, vy: 0, a: a + Math.PI, hp, max: hp, size: 1, mass: 60, color: FACTIONS[b.team]?.color ?? '#d08cff', side: 1, seed: 0, t: 0, move: 0, rest: 1.5, hit: 0, to: ship };
    run.foes.push(run.boss);
    emit('boss', { name: b.name, id });
  }
  function charge() { run.phase = 'charge'; run.station.charge = 0; emit('alert', { text: 'Jump drive is charging', sound: 'drive' }); }

  // --- Sectors ---
  run.enter = id => {
    const node = run.map.flat().find(n => n.id === id);
    run.path.push(id);
    run.node = node;
    run.sector = makeSector(node, rnd);
    run.depth = run.sector.depth;
    const teams = Object.keys(FACTIONS).sort(() => rnd() - 0.5);
    run.enemy = node.boss ? BOSSES[node.boss].team === 'void' ? teams[0] : BOSSES[node.boss].team : teams[0];
    run.rival = teams.find(t => t !== run.enemy);
    Object.assign(run, { R: run.sector.R, rocks: run.sector.rocks, wrecks: run.sector.wrecks, foes: [], shots: [], bolts: [], gems: [], zones: [], beams: [], t: 0, phase: 'gather', boss: null, threat: 0, budget: 0, waveWait: 7, fleetWait: RULES.fleetEvery * rnd.in(0.8, 1.4), stormWait: 3, bossWait: node.boss ? 6 : 0 });
    const hull = RULES.stationHull + power.shield * 150;
    run.station = { x: 0, y: 0, r: 34, hull, max: hull, flux: 0, need: run.sector.need, charge: 0, hit: 0, guns: Array.from({ length: Math.round(power.turret) }, (_, i) => ({ wait: i * 0.2, a: 0 })), time: RULES.driveTime * (1 - Math.min(0.5, power.reactor * 0.1)) };
    Object.assign(ship, { x: 0, y: 60, vx: 0, vy: 0, flux: 0, safe: 2, shield: run.stat.shield, beam: null });
    for (const p of run.sector.nests) { run.spawn('nest', p.x, p.y); for (let i = 0; i < 3; i++) run.spawn('gunner', p.x + rnd.in(-60, 60), p.y + rnd.in(-60, 60), { asleep: true }); }
    for (const v of run.sector.veins) for (let i = 0; i < 2 + Math.floor(run.depth / 2); i++) run.spawn(rnd() < 0.6 ? 'drone' : 'gunner', v.x + rnd.in(-90, 90), v.y + rnd.in(-90, 90), { asleep: true });
    run.goods = null;
    index();
    emit('enter', { node, name: run.sector.kind.name });
  };
  run.nodes = () => run.node ? run.node.next : run.map[0].map(n => n.id);
  run.canJump = () => run.phase === 'ready' && run.docked;
  run.jump = () => {
    if (!run.canJump()) return false;
    unload(1e9);
    if (!run.node.next.length) { end(true, 'You made it home'); return true; }
    return true;
  };

  // --- Modules: a new level, a found module and the shelf in the dock ---
  run.offer = () => { run.choices = offers(run.own, rnd); if (!run.choices.length) { run.picks = 0; ship.hull = run.stat.hull; } return run.choices; };
  run.take = id => { run.own[id] = (run.own[id] ?? 0) + 1; run.refresh(); emit('module', { id, level: run.own[id] }); };
  run.pick = i => { const id = run.choices[i]; if (!id) return false; run.take(id); run.picks = Math.max(0, run.picks - 1); run.choices = []; return true; };
  run.reroll = () => { if (run.rerolls < 1) return false; run.rerolls--; run.offer(); return true; };
  const price = base => Math.round(base * (1 + 0.22 * (run.depth - 1)));
  run.shelf = () => run.goods ??= { list: offers(run.own, rnd).map(id => ({ id, cost: price(RULES.offer * (MODULES[id].kind === 'auto' ? 1.25 : 1)), sold: false })), reroll: price(RULES.reroll), repair: price(RULES.repair) };
  const spend = n => { if (bank.iron < n) return false; bank.iron -= n; return true; };
  run.buy = i => { const g = run.shelf().list[i]; if (!g || g.sold || (run.own[g.id] ?? 0) >= maxOf(g.id) + (MODULES[g.id].fuse ? 1 : 0) || !spend(g.cost)) return false; g.sold = true; run.take(g.id); return true; };
  run.restock = () => { const g = run.shelf(); if (!spend(g.reroll)) return false; g.reroll = Math.round(g.reroll * 1.6); g.list = (run.goods = null, run.shelf().list); run.goods = g; return true; };
  run.fix = () => { const g = run.shelf(); if (ship.hull >= run.stat.hull || !spend(g.repair)) return false; ship.hull = Math.min(run.stat.hull, ship.hull + run.stat.hull * 0.35); return true; };
  function unload(most) {
    for (const k of Object.keys(ship.hold)) {
      const n = Math.min(ship.hold[k], Math.ceil(most));
      if (!n) continue;
      ship.hold[k] -= n; bank[k] += n; run.banked[k] += n;
      emit('unload', { kind: k, n });
      if ((most -= n) <= 0) return;
    }
  }

  // --- One step ---
  function index() {
    run.grid.clear();
    for (const f of run.foes) { if (f.dead) continue; const k = Math.floor(f.x / CELL) * 4096 + Math.floor(f.y / CELL); const c = run.grid.get(k); if (c) c.push(f); else run.grid.set(k, [f]); }
  }
  run.step = (dt, input) => {
    run.t += dt;
    if (run.over) { drift(dt); return; }
    run.time += dt;
    index();
    flyShip(dt, input);
    if (run.over) return;
    fireAll(dt, input);
    mine(dt, input);
    moveFoes(dt);
    moveShots(dt);
    moveBolts(dt);
    hazards(dt);
    gather(dt);
    place(dt);
    direct(dt);
    for (const k of ['foes', 'rocks', 'gems']) if (run[k].some(o => o.dead || o.gone)) run[k] = run[k].filter(o => !o.dead && !o.gone);
    run.shots = run.shots.filter(s => s.life > 0);
    run.bolts = run.bolts.filter(b => b.life > 0);
  };
  function drift(dt) { for (const o of [...run.rocks, ...run.bolts, ...run.shots]) { o.x += o.vx * dt; o.y += o.vy * dt; } }

  function flyShip(dt, input) {
    const s = run.stat, len = Math.hypot(input.x, input.y), k = Math.min(1, dt * kind.accel / s.speed * 1.4);
    ship.a = input.a;
    if (ship.dash > 0) {
      ship.dash -= dt;
      if (kind.ram) for (const f of run.near(ship.x, ship.y, ship.r + 8)) if (f.rammed !== ship.dashId) { f.rammed = ship.dashId; run.hurt(f, kind.ram); }
    } else {
      const u = len > 1 ? input.x / len : input.x, v = len > 1 ? input.y / len : input.y;
      ship.vx += (u * s.speed - ship.vx) * k * (len ? 1 : 0.45);
      ship.vy += (v * s.speed - ship.vy) * k * (len ? 1 : 0.45);
    }
    ship.thrust = len > 0.1;
    ship.dashWait = Math.max(0, ship.dashWait - dt);
    ship.abilityWait = Math.max(0, ship.abilityWait - dt);
    ship.safe = Math.max(0, ship.safe - dt);
    ship.fortress = Math.max(0, ship.fortress - dt);
    if (input.dash && !ship.dashWait) {
      const a = len > 0.1 ? Math.atan2(input.y, input.x) : ship.a;
      ship.vx = Math.cos(a) * s.speed * 3; ship.vy = Math.sin(a) * s.speed * 3;
      ship.dash = 0.17; ship.dashWait = s.dashWait; ship.dashId = run.t; ship.safe = Math.max(ship.safe, 0.28);
      emit('dash', { x: ship.x, y: ship.y, a });
    }
    if (input.ability && !ship.abilityWait) { ABILITIES[kind.ability].use(run); ship.abilityWait = ABILITIES[kind.ability].wait / s.tempo; emit('shake', { power: 5 }); }
    ship.x += ship.vx * dt; ship.y += ship.vy * dt;
    for (const o of run.rocks) { const d = dist(o, ship), r = o.r * 0.86 + ship.r; if (d < r && d) { const u = (ship.x - o.x) / d, v = (ship.y - o.y) / d, hit = ship.vx * u + ship.vy * v; ship.x = o.x + u * r; ship.y = o.y + v * r; if (hit < 0) { ship.vx -= u * hit * 1.5; ship.vy -= v * hit * 1.5; o.vx += u * hit * 6 / o.r; o.vy += v * hit * 6 / o.r; } } }
    if ((ship.wait -= dt) <= 0) ship.shield = Math.min(s.shield, ship.shield + s.shieldRate * dt);
    ship.hull = Math.min(s.hull, ship.hull + s.repair * dt);
    // The void beyond the edge eats the ship
    run.outside = Math.hypot(ship.x, ship.y) > run.R;
    if (run.outside) { ship.hull -= RULES.edgeDamage * dt; if (ship.hull <= 0) { ship.hull = 0; end(false, 'Lost in the void'); } }
  }
  function fireAll(dt, input) {
    const s = run.stat, g = s.gun;
    ship.gunWait -= dt;
    if (input.fire && ship.gunWait <= 0) {
      ship.gunWait = 1 / g.rate;
      for (let i = 0; i < g.count; i++) {
        const wide = g.count > 1 ? (i / (g.count - 1) - 0.5) * Math.max(g.spread, 0.09 * (g.count - 1)) : 0, a = ship.a + wide + rnd.in(-0.02, 0.02) + (g.count > 5 ? rnd.in(-0.06, 0.06) : 0), v = g.speed * (g.count > 5 ? rnd.in(0.85, 1.1) : 1);
        run.shots.push({ kind: 'bullet', gun: true, x: ship.x + Math.cos(a) * 12, y: ship.y + Math.sin(a) * 12, vx: Math.cos(a) * v + ship.vx * 0.3, vy: Math.sin(a) * v + ship.vy * 0.3, a, life: g.life, size: g.size, dmg: g.dmg, pierce: g.pierce, bounce: g.bounce, color: g.color, hits: [] });
      }
      emit('shot', { x: ship.x, y: ship.y, a: ship.a, id: g.sound, color: g.color });
    }
    for (const [id, level] of Object.entries(run.own)) if (WEAPONS[id] && level) { ship.timers[id] = (ship.timers[id] ?? 0.5) - dt * s.tempo; if (ship.timers[id] <= 0) ship.timers[id] = WEAPONS[id](run, level); }
    run.wing.forEach((d, i) => { const a = run.t * 1.6 + i / run.wing.length * TAU, x = ship.x + Math.cos(a) * 34, y = ship.y + Math.sin(a) * 34, k = Math.min(1, dt * 9); d.x += (x - d.x) * k; d.y += (y - d.y) * k; d.a = a + Math.PI / 2; });
  }
  function mine(dt, input) {
    ship.beam = null;
    if (!input.mine) return;
    const s = run.stat, u = Math.cos(ship.a), v = Math.sin(ship.a);
    let best = null, d = s.reach;
    for (const list of [run.rocks, run.near(ship.x + u * d / 2, ship.y + v * d / 2, d / 2)]) for (const o of list) {
      const along = (o.x - ship.x) * u + (o.y - ship.y) * v, side = (o.x - ship.x) * v - (o.y - ship.y) * u, wide = o.r * 0.9 + 3;
      if (along < 0 || Math.abs(side) > wide) continue;
      const at = along - Math.sqrt(Math.max(0, wide * wide - side * side));
      if (at < d) { d = Math.max(4, at); best = o; }
    }
    ship.beam = { len: d, hit: best, x: ship.x + u * d, y: ship.y + v * d };
    if (!best) return;
    if (best.kind) { run.hurt(best, s.mining * (kind.burn ? 0.9 : 0.35) * dt, { crit: false, quiet: true }); return; }
    dig(best, s.mining * dt);
  }
  function moveFoes(dt) {
    for (const f of run.foes) {
      if (f.dead) continue;
      f.hit = Math.max(0, f.hit - dt);
      f.guard = Math.max(0, (f.guard ?? 0) - dt);
      const d = dist(f, ship);
      if (f.asleep) { if (d < 270 || f.hp < f.max) f.asleep = false; else { f.x += Math.cos(run.t + f.seed * 9) * 5 * dt; f.y += Math.sin(run.t + f.seed * 9) * 5 * dt; continue; } }
      if (f.boss) bossAI(f, run, dt);
      else {
        // Whom to attack: another faction nearby, the station while it is charging, otherwise the ship
        if ((f.look -= dt) <= 0) {
          f.look = 0.5 + f.seed * 0.3;
          f.to = run.phase === 'charge' && f.seed < 0.5 ? run.station : ship;
          if (run.mixed) { const other = run.near(f.x, f.y, 190).filter(o => o.team !== f.team).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (other && dist(other, f) < dist(f.to, f)) f.to = other; }
        }
        if (f.to.dead) f.to = ship;
        AI[f.kind](f, run, dt);
      }
      f.x += f.vx * dt; f.y += f.vy * dt;
      for (const o of run.near(f.x, f.y, f.r)) if (o !== f && o.mass >= f.mass) {
        const e = dist(o, f) || 1, over = f.r + o.r - e;
        if (over > 0 && !f.boss) { f.x += (f.x - o.x) / e * over * 0.3; f.y += (f.y - o.y) / e * over * 0.3; }
        if (o.team !== f.team && over > 0 && !(f.bite > run.t)) { f.bite = run.t + 0.5; run.hurt(o, f.touch, { raw: true }); run.hurt(f, o.touch, { raw: true }); }
      }
      if (f.state !== 'dash' && !f.boss && f.speed) for (const o of run.rocks) { const e = dist(o, f), r = o.r * 0.86 + f.r; if (e < r && e) { f.x = o.x + (f.x - o.x) / e * r; f.y = o.y + (f.y - o.y) / e * r; } }
      if (d < f.r + ship.r - 2 && f.touch) {
        const hit = wound(f.touch, f, f.color);
        if (hit && ship.fortress <= 0 && !f.boss && f.mass < 50) { f.vx = (f.x - ship.x) / (d || 1) * 160; f.vy = (f.y - ship.y) / (d || 1) * 160; }
        if (f.kind === 'drone' && hit) run.hurt(f, f.max, { raw: true });
        if (ship.fortress > 0) run.hurt(f, 90 * dt, { quiet: true, crit: false });
      }
      const st = run.station;
      if (Math.hypot(f.x, f.y) < f.r + st.r && !f.boss && f.speed) { if (!(f.bite > run.t)) { f.bite = run.t + 0.7; batter(f.touch); if (f.kind === 'drone') run.hurt(f, f.max, { raw: true }); } const e = Math.hypot(f.x, f.y) || 1; f.x = f.x / e * (f.r + st.r); f.y = f.y / e * (f.r + st.r); }
      // Whoever stays far behind comes back from another side
      if (d > 900 && !f.boss && f.speed && !f.loot && f.to === ship) { const a = rnd() * TAU; f.x = ship.x + Math.cos(a) * 420; f.y = ship.y + Math.sin(a) * 420; }
    }
  }
  function moveShots(dt) {
    for (const s of run.shots) {
      s.life -= dt;
      if (s.kind === 'missile') {
        if (!s.to || s.to.dead) s.to = run.nearest(s, 340);
        if (s.to) { const a = Math.atan2(s.to.y - s.y, s.to.x - s.x); s.a += Math.max(-7 * dt, Math.min(7 * dt, Math.atan2(Math.sin(a - s.a), Math.cos(a - s.a)))); }
        const v = Math.min(330, Math.hypot(s.vx, s.vy) + 260 * dt); s.vx = Math.cos(s.a) * v; s.vy = Math.sin(s.a) * v;
      }
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.kind === 'mine') s.arm -= dt;
      const hit = !(s.arm > 0) && run.near(s.x, s.y, s.size + (s.kind === 'mine' ? 6 : 1)).find(f => !s.hits.includes(f));
      const boom = () => { s.life = 0; run.blast(s.x, s.y, s.blast, s.dmg, s.color); emit('sound', { id: 'boom', x: s.x, y: s.y, vol: 0.6 }); if (s.split) for (let i = 0; i < s.split; i++) { const a = rnd() * TAU; run.shots.push({ ...s, split: 0, x: s.x + Math.cos(a) * 34, y: s.y + Math.sin(a) * 34, life: 5, arm: 0.25, dmg: s.dmg * 0.5, blast: s.blast * 0.7, hits: [] }); } };
      if (hit) {
        if (s.blast) { boom(); continue; }
        s.hits.push(hit);
        run.hurt(hit, s.dmg);
        if (hit.mass < 50) { hit.vx += s.vx * 0.05 / hit.mass; hit.vy += s.vy * 0.05 / hit.mass; }
        emit('spark', { x: s.x, y: s.y, color: s.color, n: 3 });
        if (s.bounce > 0) { const to = run.nearest(s, 150, s.hits); if (to) { s.bounce--; s.a = Math.atan2(to.y - s.y, to.x - s.x); const v = Math.hypot(s.vx, s.vy); s.vx = Math.cos(s.a) * v; s.vy = Math.sin(s.a) * v; s.life = Math.max(s.life, 0.45); continue; } }
        if (s.pierce-- <= 0) s.life = 0;
      } else if (s.life > 0 && s.kind !== 'mine') {
        const o = run.rocks.find(o => !o.dead && Math.hypot(o.x - s.x, o.y - s.y) < o.r * 0.86);
        if (o) { if (s.blast) boom(); else { s.life = 0; dig(o, s.dmg * 0.3); emit('spark', { x: s.x, y: s.y, color: '#b9b3a8', n: 2 }); } }
      }
      if (s.life <= 0 && s.kind === 'missile' && !hit) emit('spark', { x: s.x, y: s.y, color: s.color, n: 3 });
    }
  }
  function moveBolts(dt) {
    for (const b of run.bolts) {
      b.life -= dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.arm > 0) { b.arm -= dt; continue; }
      const d = dist(b, ship);
      if (ship.fortress > 0 && d < 26) { b.life = 0; run.shots.push({ kind: 'bullet', x: b.x, y: b.y, vx: -b.vx * 2, vy: -b.vy * 2, a: b.a + Math.PI, life: 0.8, size: 3, dmg: 14, pierce: 0, color: '#ffd76a', hits: [] }); continue; }
      if (d < b.r + ship.r - 2 && ship.safe <= 0) { wound(b.dmg, b, b.color); b.life = 0; } else if (Math.hypot(b.x, b.y) < run.station.r) { batter(b.dmg); b.life = 0; } else if (run.mixed) { const f = run.near(b.x, b.y, b.r).find(f => f.team !== b.team); if (f) { run.hurt(f, b.dmg, { raw: true }); b.life = 0; } }
      if (b.life > 0 && !b.kind && run.rocks.some(o => Math.hypot(o.x - b.x, o.y - b.y) < o.r * 0.8)) b.life = 0;
      if (b.life <= 0) { emit('spark', { x: b.x, y: b.y, color: b.color, n: 2 }); if (b.blast) { emit('blast', { x: b.x, y: b.y, r: b.blast, color: b.color }); if (d < b.blast) wound(b.dmg, b, b.color); } }
    }
  }
  function hazards(dt) {
    for (const z of run.zones) { z.t += dt; if (z.t >= z.wait) { z.dead = true; emit('blast', { x: z.x, y: z.y, r: z.r, color: z.color, strike: z.strike }); if (dist(z, ship) < z.r + 4) wound(z.dmg, z, z.color); if (z.strike) for (const f of run.near(z.x, z.y, z.r)) run.hurt(f, 40, { raw: true }); } }
    run.zones = run.zones.filter(z => !z.dead);
    for (const b of run.beams) {
      b.t = (b.t ?? 0) + dt; b.a += b.spin * dt * (b.t > b.warn ? 1 : 0.4);
      if (b.owner.dead) b.t = 99;
      if (b.t < b.warn) continue;
      const u = Math.cos(b.a), v = Math.sin(b.a), x = ship.x - b.owner.x, y = ship.y - b.owner.y, along = x * u + y * v;
      if (along > 0 && along < b.len && Math.abs(x * v - y * u) < b.w / 2 + ship.r - 3) wound(b.dmg, b.owner, b.color);
    }
    run.beams = run.beams.filter(b => b.t < b.life);
    if (run.sector.kind.storm && (run.stormWait -= dt) <= 0) {
      run.stormWait = rnd.in(0.7, 1.5);
      const a = rnd() * TAU, d = rnd() < 0.35 ? 20 : rnd.in(60, 260);
      run.zones.push({ x: ship.x + ship.vx * 0.6 + Math.cos(a) * d, y: ship.y + ship.vy * 0.6 + Math.sin(a) * d, r: 38, wait: 1.1, t: 0, dmg: 16, color: '#6ff0d0', strike: true });
    }
  }
  function gather(dt) {
    let load = run.holdFull();
    for (const o of run.rocks) { o.hit = Math.max(0, o.hit - dt); o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.spin * dt; o.vx *= 1 - 0.3 * dt; o.vy *= 1 - 0.3 * dt; }
    for (const g of run.gems) {
      g.t += dt;
      const d = dist(g, ship), ore = g.kind in ship.hold, full = ore && load >= run.stat.hold, reach = run.stat.magnet * (g.kind === 'xp' ? 1.25 : 1);
      if (!full && g.t > 0.25 && (d < reach || g.pull)) { g.pull = true; const v = 130 + g.t * 60 + 220 * Math.max(0, 1 - d / 120); g.vx = (ship.x - g.x) / (d || 1) * v; g.vy = (ship.y - g.y) / (d || 1) * v; } else { g.pull = false; g.vx *= 1 - 2.5 * dt; g.vy *= 1 - 2.5 * dt; }
      g.x += g.vx * dt; g.y += g.vy * dt;
      if (d > 13 || g.t < 0.2) continue;
      if (full) { if (!(run.fullWait > run.t)) { run.fullWait = run.t + 6; emit('note', { text: 'Hold is full, unload at the station' }); } continue; }
      g.dead = true;
      if (ore) { const n = Math.max(1, Math.floor(g.n * run.stat.ore + rnd())); ship.hold[g.kind] += n; load += n; emit('ore', { kind: g.kind, n }); }
      if (g.kind === 'xp') { run.xp += g.n; emit('xp', {}); while (run.xp >= RULES.xp(run.level)) { run.xp -= RULES.xp(run.level); run.level++; run.picks++; run.refresh(); emit('level', { level: run.level }); } }
      if (g.kind === 'heal') { ship.hull = Math.min(run.stat.hull, ship.hull + g.n); emit('heal', { n: g.n }); }
      if (g.kind === 'flux') { ship.flux++; emit('note', { text: 'Flux cell! Bring it to the station', sound: 'flux' }); }
      if (g.kind === 'module') { run.picks++; emit('level', { level: run.level, found: true }); }
    }
  }
  // The station, its guns and wrecks
  function place(dt) {
    const st = run.station, d = Math.hypot(ship.x, ship.y);
    st.hit = Math.max(0, st.hit - dt);
    st.hull = Math.min(st.max, st.hull + dt * 3);
    run.docked = d < RULES.dock;
    if (run.docked) {
      run.unloadWait = (run.unloadWait ?? 0) - dt;
      if (run.unloadWait <= 0 && run.holdFull() > 0) { run.unloadWait = 0.07; unload(2 + run.holdFull() * 0.05); }
      ship.hull = Math.min(run.stat.hull, ship.hull + dt * (1.2 + power.medbay * 1.2));
      if (ship.flux && run.phase === 'gather') { st.flux += ship.flux; ship.flux = 0; emit('note', { text: st.flux >= st.need ? 'All flux delivered' : `Flux ${st.flux} of ${st.need}`, sound: 'flux' }); if (st.flux >= st.need) charge(); }
    }
    for (const g of st.guns) {
      g.wait -= dt;
      const to = g.wait <= 0 && run.nearest(st, 280);
      if (!to) continue;
      g.wait = 0.55; g.a = Math.atan2(to.y, to.x);
      run.shots.push({ kind: 'bullet', x: Math.cos(g.a) * 26, y: Math.sin(g.a) * 26, vx: Math.cos(g.a) * 420, vy: Math.sin(g.a) * 420, a: g.a, life: 0.7, size: 3, dmg: 9 * (1 + 0.25 * (run.depth - 1)), pierce: 0, color: '#ff8060', hits: [] });
    }
    if (run.phase === 'charge') { st.charge += dt / st.time; if (st.charge >= 1) { st.charge = 1; run.phase = 'ready'; emit('alert', { text: 'Drive ready. Dock and jump', sound: 'drive' }); } }
    for (const w of run.wrecks) {
      if (w.open) continue;
      w.near = dist(w, ship) < 58;
      if (w.near) { w.done += dt / 3.2; if (w.done >= 1) {
        w.open = true;
        run.drop(rnd() < 0.3 ? 'module' : 'heal', rnd() < 0.3 ? 1 : 20, w.x, w.y, 30);
        for (let i = 0; i < 5; i++) run.drop('iron', 3 + run.depth, w.x, w.y, 90);
        for (let i = 0; i < 3; i++) run.drop(rnd() < 0.3 ? 'plasma' : 'crystal', 2, w.x, w.y, 90);
        emit('open', { x: w.x, y: w.y });
        if (rnd() < 0.45) { emit('alert', { text: 'It was a trap' }); wave(6 + run.depth * 2, w.x, w.y); }
      } } else w.done = Math.max(0, w.done - dt * 0.2);
    }
  }
  // Sends waves: the longer in the sector, the more of them
  function direct(dt) {
    run.threat = 1 + run.t / RULES.threatEvery;
    run.mixed = run.foes.some(f => f.team !== run.enemy && !f.boss) && !run.boss;
    if (run.bossWait > 0 && (run.bossWait -= dt) <= 0) summonBoss(run.node.boss);
    const rate = (0.36 + run.depth * 0.09) * (0.65 + run.threat * 0.27) * (run.phase === 'charge' ? 2.3 : 1) * (run.boss ? 0.25 : 1);
    run.budget += rate * dt;
    if ((run.waveWait -= dt) <= 0 && !run.bossWait) { run.waveWait = run.phase === 'charge' ? 3.5 : rnd.in(5, 9); if (run.foes.filter(f => !f.asleep).length < RULES.maxFoes * 0.75) { wave(run.budget); run.budget = 0; } }
    if (run.depth > 1 && !run.node.boss && (run.fleetWait -= dt) <= 0) {
      run.fleetWait = RULES.fleetEvery * rnd.in(1, 1.7);
      wave(7 + run.depth * 2.2, undefined, undefined, run.rival);
      emit('alert', { text: `${FACTIONS[run.rival].name} fleet incoming`, color: FACTIONS[run.rival].color, sound: 'horn' });
    }
  }
  run.refresh();
  return run;
}
