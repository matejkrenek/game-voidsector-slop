// What can be done in the dock of the base (base.js): rooms are built to it, the armoury sells ammo and weapons, the garage repairs and refuels, the hangar sells wings, engines and equipment, the factory makes the chosen material all the time, also when the ship is away, until the storage is full, a storage makes room for more materials. Everything is paid with materials from the hold and the storage of the base.
// The core alone unloads the cargo into the storage and tops the ship up a little, for nothing. All numbers are in the Database: Building blocks (rooms, storage), Materials (how fast they are made), Base services, Ship parts (their prices).
// The screens Dock and Place (ui/screens.js) read data.dock: { title, at, rows: [{ sign, name, cost, can, full: 0 to 1, count, note, open }], gain, use(), hover(i), move(by), back(), leave(), place: { move(dx, dy), put() } } and data.store, data.stored, data.max_store.
// gain = what the chosen row would add, shown around the ship like the numbers of an ally: { key, at, r, from: places in parts of the picture, list: [{ id: of a sign, now, next, most, unit }] or { id, name } for what a room makes possible }
import { assemble, partsOf, rowOf, rowsOf, twin } from 'engine';
import { KINDS } from '../art/parts.js';
import { fit, hullOf } from '../ships/build.js';
import { placeOn } from '../ships/craft.js';
import { abilityOf, socketAt } from '../ships/stats.js';
import { AMMO } from '../ships/supplies.js';
import { canPay, costOf, pay } from './price.js';

const SERVICES = { armory: ['bullets', 'rockets'], garage: ['repair', 'fuel'] }, SOLD = { armory: ['gun', 'rocket'], hangar: ['wing', 'engine', 'extra'] };
const SIGNS = { armory: 'cannon', garage: 'wrench', hangar: 'wing', factory: 'build', wing: 'wing', storage: 'cargo', engine: 'nitro', extra: 'build', repair: 'hp', gun: 'cannon', rocket: 'rockets' };
const ASIDE = 34;   // how far beside the ship the camera looks, because the list is on the left

export function createDock(stage, pilot, base) {
  const { data, camera, particles, sfx } = stage, ship = pilot.body;
  let on = false, page = '', at = 0, rows = [], wait = 0, gain = null, makes = '', made = 0, eye = { x: 0, y: 0 };   // page: '' = the base, else the role of an open room. makes: the material of the factory, made: how much of the next piece is done

  // --- Supplies of the ship: loaded and in reserve together
  const keysOf = id => id === 'repair' ? ['hp'] : AMMO.includes(id) ? [id, 'spare_' + id] : [id];
  const amount = id => keysOf(id).reduce((n, k) => n + (data[k] ?? 0), 0), most = id => keysOf(id).reduce((n, k) => n + (data['max_' + k] ?? 0), 0);
  function add(id, n) { for (const k of keysOf(id)) { const m = Math.max(0, Math.min(n, data['max_' + k] - data[k])); data[k] += m; n -= m; } }
  function sparks() { for (let i = 0; i < 5; i++) particles.play('base-weld', ship.x + (Math.random() - 0.5) * ship.r, ship.y + (Math.random() - 0.5) * ship.r); ship.lit = 0.8; }

  // --- What the core does by itself when the ship comes
  function measureStore() { data.max_store = base.blocks.reduce((n, b) => n + (b.storage ?? 0), 0); data.stored = Object.values(data.store).reduce((n, v) => n + v, 0); }
  function serve() {
    measureStore();
    for (const { id } of rowsOf('materials')) { const n = Math.max(0, Math.min(data[id] ?? 0, data.max_store - data.stored)); data[id] -= n; data.store[id] = (data.store[id] ?? 0) + n; data.stored += n; }
    for (const s of rowsOf('services')) { const n = Math.ceil(most(s.id) * (s.core ?? 0)) - amount(s.id); if (n > 0) { add(s.id, n); if (s.sound) sfx.play(s.sound); } }
  }

  // --- Rows of the list. run() returns false when it cannot be done
  function service(id) {
    const row = rowOf('services', id), full = most(id), missing = full - amount(id);
    if (!row || !full) return [];
    const one = costOf(row, data), units = Math.max(1, Math.min(Math.ceil(missing / row.per), ...one.map(c => Math.floor(c.have / c.need)))), cost = missing > 0 ? costOf(row, data, units) : [], can = missing > 0 && canPay(cost);
    return [{ sign: SIGNS[id] ?? id, name: row.name, cost, can, full: amount(id) / full, gain: () => ({ list: [{ id: SIGNS[id] ?? id, now: amount(id), next: Math.min(full, amount(id) + (missing > 0 ? units * row.per : 0)), most: full }] }), run() { if (!can) return false; pay(cost, data); add(id, units * row.per); if (row.sound) sfx.play(row.sound); sparks(); } }];
  }
  // A part goes on a free mount, on both sides if there are two, else it takes the place of another one
  function fitting(part) {
    const { build } = pilot, row = rowsOf('parts').find(r => r.part === part.id), mounts = assemble(hullOf(build.hull), build.parts).sockets.filter(s => s.kinds.includes(part.part) && !/-l(\/|$)/.test(s.path));
    const partAt = s => build.parts[s.path] ?? build.parts[twin(s.path)], to = mounts.find(s => !partAt(s)) ?? mounts.find(s => partAt(s) !== part.id), cost = costOf(row, data), can = !!to && canPay(cost);
    if (!cost.length || !mounts.length) return [];
    // What comes off, with other wings also weapons that have no mount there
    const next = to ? fit(build, to.path, part.id, true).parts : build.parts, off = [...new Set(Object.entries(build.parts).filter(([path, id]) => next[path] !== id).map(([, id]) => rowsOf('parts').find(r => r.part === id)?.name ?? ''))];
    return [{ sign: SIGNS[part.part], name: row.name, cost: to ? cost : [], can, gain: () => to && gainOf(build, next, to.path), count: Object.values(build.parts).filter(id => id === part.id).length, note: off.join(', '), run() {
      if (!can) return false;
      pay(cost, data);
      pilot.ship(hullOf(build.hull), next, false);
      sfx.play('part-install'); sparks();
    } }];
  }
  // Only the numbers that change. The lines lead from the mount, the one on the right in the picture
  function gainOf(build, next, path) {
    const was = abilityOf(build.hull, build.parts), will = abilityOf(build.hull, next), places = [path, twin(path)].filter(Boolean).map(p => placeOn(ship, socketAt(build.hull, next, p)));
    return { from: places.sort((p, q) => q[0] - p[0])[0], list: Object.keys(was).filter(id => was[id] !== will[id]).map(id => ({ id, now: was[id], next: will[id], most: Math.max(was[id], will[id]) })) };
  }
  // --- The factory
  const madeOf = id => rowOf('materials', id)?.made ?? 0, products = () => rowsOf('materials').filter(m => m.made > 0);
  function produce(dt) {
    if (!base.blocks.some(b => b.role === 'factory')) return;
    if (!madeOf(makes)) makes = products()[0]?.id ?? '';
    measureStore();
    if (!makes || data.stored >= data.max_store) return;
    made += dt * madeOf(makes) / 60;
    const n = Math.min(Math.floor(made), data.max_store - data.stored);
    if (n > 0) { made %= 1; data.store[makes] = (data.store[makes] ?? 0) + n; }
  }
  const product = m => ({ sign: m.id, name: m.name, cost: [], can: true, full: m.id === makes ? data.stored >= data.max_store ? 1 : made : undefined,
    gain: () => ({ list: m.id === makes ? [{ id: m.id, name: m.made + '/min' }] : [...new Set([madeOf(makes) ? makes : m.id, m.id])].map(id => ({ id, now: id === makes ? madeOf(id) : 0, next: id === m.id ? m.made : 0, most: Math.max(m.made, madeOf(makes)), unit: '/min' })) }),
    run() { if (m.id === makes) return false; makes = m.id; made = 0; sfx.play('part-install'); } });
  // What a room makes possible: supplies against what the core does alone, what is sold there, more storage
  function use(row) {
    const list = (SERVICES[row.role] ?? []).map(id => ({ id: SIGNS[id] ?? id, now: Math.round((rowOf('services', id).core ?? 0) * 100), next: 100, most: 100, unit: '%' }));
    for (const kind of SOLD[row.role] ?? []) list.push({ id: SIGNS[kind], name: KINDS[kind] });
    if (row.role === 'factory') for (const m of products()) list.push({ id: m.id, name: m.made + '/min' });
    if (row.storage) list.push({ id: 'cargo', now: data.max_store, next: data.max_store + row.storage, most: data.max_store + row.storage });
    return { list };
  }
  function room(row) {
    const { job } = base, count = base.blocks.filter(b => b.id === row.id).length, many = row.role === 'storage';
    if (count && !many) return { sign: SIGNS[row.role], name: row.name, cost: [], can: true, open: true, run() { turn(row.role); } };
    if (job?.row.id === row.id) return { sign: SIGNS[row.role], name: row.name, cost: [], can: false, full: job.t, run: () => false };
    const cost = costOf(row, data), can = !job && canPay(cost);
    return { sign: 'build', name: row.name, cost, can, count, gain: () => use(row), run() { if (!can || !base.rooms.start(row)) return false; stage.show('place'); } };
  }
  function list() {
    rows = page ? [...(SERVICES[page] ?? []).flatMap(service), ...(SOLD[page] ?? []).flatMap(partsOf).flatMap(fitting), ...(page === 'factory' ? products().map(product) : []), { sign: 'back', name: 'Back', cost: [], can: true, run: back }]
      : [...rowsOf('blocks').filter(r => r.role).map(room), { sign: 'back', name: 'Leave', cost: [], can: true, run: base.leave }];
    at = Math.min(at, rows.length - 1);
    measureStore();
    Object.assign(data.dock, { title: page ? rowsOf('blocks').find(r => r.role === page)?.name ?? '' : 'Base', rows, at });
    const g = rows[at].gain?.();
    gain = g?.list.length ? { key: page + at + g.list.map(l => l.next).join(), ...g } : null;
  }
  function turn(to) { page = to; at = 0; base.peek(!!to); list(); }
  function back() { if (page) turn(''); else base.leave(); }
  data.dock = {
    title: '', rows: [], at: 0,
    use() { const ok = rows[at]?.run() !== false; if (on) list(); return ok; },
    hover(i) { if (rows[i] && i !== at) { data.dock.at = at = i; wait = 0; } }, move(by) { data.dock.at = at = (at + by + rows.length) % rows.length; wait = 0; }, back, leave: base.leave,
    place: { move: base.rooms.move, put() { const ok = base.rooms.put(); if (ok) stage.show('dock'); return ok; } }
  };
  const spot = ([x, y]) => { const p = camera.toScreen(x, y); return [p.x / camera.w, p.y / camera.h]; };
  return {
    // Before every picture, the camera moves
    draw() { data.dock.gain = on && gain && { ...gain, at: spot([ship.x, ship.y]), r: ship.r * camera.zoom / camera.h, from: spot(gain.from ?? [ship.x, ship.y]) }; },
    // Plain data of the factory for the saved game
    get state() { return { makes, made }; },
    load(was) { makes = was?.makes ?? ''; made = was?.made ?? 0; },
    reset() { on = false; makes = ''; made = 0; gain = null; page = ''; at = 0; base.peek(false); data.store = {}; data.stored = data.max_store = 0; },
    // The ship has come, or it is leaving
    open() { on = true; page = ''; at = 0; serve(); list(); eye = { x: base.at.x - ASIDE, y: base.at.y }; camera.follow(eye, { smooth: 5, now: false }); },
    close() { on = false; },
    // placing = the screen Place is open. Whatever is built is watched from further away
    update(dt, placing) {
      produce(dt);
      if (!on) return;
      if (!placing) base.rooms.stop();
      const room = base.rooms.at;   // while a room is placed the camera looks between it and the ship
      eye.x = base.at.x + (room ? room.x * 0.6 : -ASIDE); eye.y = base.at.y + (room ? room.y * 0.6 : 0);
      camera.zoomTo(placing || base.job ? 1 : rowOf('films', 'dock').zoom);
      if ((wait -= dt) <= 0) { wait = 0.1; list(); }
    }
  };
}
