// What can be done in the dock of the base (base.js): rooms are built to it, the armoury sells ammo and weapons, the garage repairs and refuels, the hangar sells wings, engines and equipment, the factory makes the chosen material all the time, also when the ship is away, until the storage is full, a storage makes room for more materials. Everything is paid with materials from the hold and the storage of the base.
// The core alone unloads the cargo into the storage and tops the ship up a little, for nothing. All numbers are in the Database: Building blocks (rooms, storage), Materials (how fast they are made), Base services, Ship parts (their prices).
// Everything is done by pointing: at a module of the base, which opens what it does, at a free place beside it, where a room is added, and in the detail of the ship (from the hangar or the armoury) at a part or an empty mount.
// The screen Dock (ui/screens.js) reads data.dock: { marks: [{ key, kind: 'block' | 'free' | 'mount', name, sign, on: something is fitted, x, y, w, h: middle and size in parts of the picture }], lit: key of the chosen one, panel: is its list open,
//   title, at, rows: [{ sign, name, cost, can, full: 0 to 1, count, note, fitted, open }], gain, look(key), pick(key), use(), hover(i), move(dx, dy), back(), leave() } and data.store, data.stored, data.max_store.
// gain = what the chosen row would add, shown around the module or the ship like the numbers of an ally: { key, at, r, from: places in parts of the picture, list: [{ id: of a sign, now, next, most, unit }] or { id, name } for what a room makes possible }
import { makeSprite, rowOf, rowsOf, spriteOf, twin, wholeSprite } from 'engine';
import { KINDS } from '../art/parts.js';
import { choices, fit, hullOf } from '../ships/build.js';
import { placeOn } from '../ships/craft.js';
import { abilityOf, mountsOf } from '../ships/stats.js';
import { AMMO } from '../ships/supplies.js';
import { canPay, costOf, pay } from './price.js';

const SERVICES = { armory: ['bullets', 'rockets'], garage: ['repair', 'fuel'] }, SOLD = { armory: ['gun', 'rocket'], hangar: ['wing', 'engine', 'extra'] };
const SELLER = kind => Object.keys(SOLD).find(role => SOLD[role].includes(kind));
const SIGNS = { '': 'base', armory: 'cannon', garage: 'wrench', hangar: 'wing', factory: 'build', wing: 'wing', storage: 'cargo', engine: 'nitro', extra: 'build', repair: 'hp', gun: 'cannon', rocket: 'rockets' };
const FLOOR = '#04080a';   // under the ship in its detail, so that it stands out
const TRIAL = 'dock-trial';
const ASIDE = 68, EDGE = 26;   // how far beside the middle of the picture a module is while its list is open on the left, free space around the whole base

// decor = from decor.js: decorations are hung on the ship and on the base from here
export function createDock(stage, pilot, base, decor) {
  const { data, camera, particles, sfx } = stage, ship = pilot.body;
  let on = false, dress = '', detail = false, open = '', lit = '', marks = [], shade = 0, trial = null, at = 0, rows = [], wait = 0, gain = null, makes = '', made = 0, eye = { x: 0, y: 0 };   // detail: the ship is looked at instead of the base. open, lit: keys of marks, whose list is open and which is pointed at. trial: the ship as it would look with the chosen part, { key, box: of that part }. makes: the material of the factory, made: how much of the next piece is done. dress: what is being decorated, 'ship' or 'base'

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
  // A part for the mount that was pointed at, wings always on both sides
  function fitting(mount, part) {
    const { build } = pilot, name = id => rowsOf('parts').find(r => r.part === id)?.name ?? '', row = rowsOf('parts').find(r => r.part === part.id), price = costOf(row, data), sign = SIGNS[part.part];
    if (mount.part === part.id) return [{ sign, name: name(part.id) || part.name, cost: [], can: true, fitted: true, run: () => false }];
    if (!price.length) return [];
    // What comes off, with other wings also weapons that have no mount there
    const next = fit(build, mount.path, part.id, part.part === 'wing').parts, off = [...new Set(Object.entries(build.parts).filter(([path, id]) => next[path] !== id).map(([, id]) => name(id)))], can = canPay(price);
    return [{ sign, name: row.name, cost: price, can, next, gain: () => gainOf(build, next, mount), note: off.join(', '), run() {
      if (!can) return false;
      pay(price, data);
      pilot.ship(hullOf(build.hull), next, false);
      const news = mountsOf(build.hull, next).filter(m => m.path === mount.path || part.part === 'wing' && m.path === twin(mount.path)).map(boxOf).map(b => ({ ...b, x: b.x + base.at.x, y: b.y + base.at.y }));
      base.fitted(news); ship.lit = 0.8;
    } }];
  }
  // Only the numbers that change. The lines lead from the mount
  function gainOf(build, next, mount) {
    const was = abilityOf(build.hull, build.parts), will = abilityOf(build.hull, next);
    return { from: placeOn(ship, mount.at), list: Object.keys(was).filter(id => was[id] !== will[id]).map(id => ({ id, now: was[id], next: will[id], most: Math.max(was[id], will[id]), unit: id === 'boost' ? 's' : '' })) };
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
  // A room for the free place that was pointed at
  function room(row, spot) {
    const place = base.rooms.at(row.part, spot), cost = costOf(row, data), can = canPay(cost);
    return place ? [{ sign: SIGNS[row.role], name: row.name, cost, can, place, row, gain: () => use(row), run() { if (!base.rooms.put(row, place)) return false; close(); } }] : [];
  }

  // --- What can be pointed at, from the middle of the core
  const has = role => base.blocks.some(b => b.role === role), offered = () => rowsOf('blocks').filter(r => r.role && spriteOf(r.part) && (r.role === 'storage' || !has(r.role)));
  function boxOf({ box: { x, y, w, h } }) { const [u, v] = placeOn(ship, { x, y }), side = Math.abs(Math.cos(ship.rot)) > 0.7; return { x: u - base.at.x, y: v - base.at.y, w: side ? w : h, h: side ? h : w }; }
  function pointed() {
    if (dress) return decor.places(dress, { ship: { x: ship.x - base.at.x, y: ship.y - base.at.y, rot: ship.rot, sprite: ship.sprite }, modules: base.modules }).map(p => ({ ...p, kind: 'mount', place: true, on: decor.has(dress, p.key) }));
    if (detail) return mountsOf(pilot.build.hull, pilot.build.parts).filter(m => has('hangar') || m.kinds.some(k => has(SELLER(k)))).map(m => {
      return { key: m.path, kind: 'mount', mount: m, on: !!m.part, name: m.part ? spriteOf(m.part).name : m.name, ...boxOf(m) };
    });
    return [
      ...base.modules.map(m => ({ ...m, key: 'block' + m.x + ',' + m.y, kind: 'block', name: m.row.name, sign: SIGNS[m.row.role ?? ''] })),
      ...(base.job ? [] : base.rooms.spots(offered().map(r => r.part)).map(({ x, y }) => ({ key: 'free' + x + ',' + y, kind: 'free', name: 'Build', x, y, w: 18, h: 18 })))
    ];
  }
  // What the material lies in, only to look at
  const lying = () => rowsOf('materials').filter(m => data.store[m.id] >= 1).map(m => ({ sign: m.id, name: m.name, cost: [], can: true, full: data.store[m.id] / data.max_store, amount: Math.floor(data.store[m.id]), run: () => false }));
  // Decorations for the place that was pointed at. The one that hangs there comes off when chosen again
  function hanging(mark) {
    const all = decor.choices(dress, mark.key).map(({ row, count, fitted, use }) => ({ icon: row.sprite, sign: row.make === 'snow' ? 'snow' : 'lamps', name: row.name, cost: [], can: true, count, fitted, hang: row.id, run: use }));
    return all.length ? all : [{ sign: 'bauble', name: 'Merchants sell them', cost: [], can: false, run: () => false }];
  }
  const adorning = side => ({ sign: 'star', name: 'Decorate ' + side, cost: [], can: true, open: true, run: () => adorn(side) });
  function rowsAt(mark) {
    if (mark.place) return hanging(mark);
    if (mark.kind === 'free') return offered().flatMap(r => room(r, mark));
    if (mark.kind === 'mount') {
      const { kinds } = mark.mount, away = [...new Set(kinds.map(SELLER))].filter(role => role && !has(role));
      return [...choices(mark.mount).filter(p => has(SELLER(p.part))).flatMap(p => fitting(mark.mount, p)), ...away.map(role => ({ sign: SIGNS[role], name: 'Needs ' + (rowsOf('blocks').find(r => r.role === role)?.name ?? ''), cost: [], can: false, run: () => false }))];
    }
    const { role } = mark.row;
    if (role === 'factory') return products().map(product);
    if (role === 'storage') return lying();
    if (role === 'hangar') return [{ sign: 'wing', name: 'Upgrade ship', cost: [], can: true, open: true, run: enter }, adorning('ship')];
    if (!role) return [{ sign: 'nitro', name: 'Fly out', cost: [], can: true, run: base.leave }, adorning('base'), ...lying()];
    return [...(SERVICES[role] ?? []).flatMap(service), ...(role === 'armory' ? [{ sign: 'cannon', name: 'Weapons', cost: [], can: true, open: true, run: enter }] : [])];
  }
  function list() {
    measureStore();
    marks = pointed();
    const mark = marks.find(m => m.key === open);
    if (!mark) open = '';
    if (!marks.some(m => m.key === lit)) lit = base.job ? '' : marks[0]?.key ?? '';   // nothing is in the way of building
    rows = mark ? rowsAt(mark) : [];
    at = Math.max(0, Math.min(at, rows.length - 1));
    const row = rows[at], g = row?.gain?.();
    base.rooms.show(row?.place ?? null, row?.row);
    tryOn(row?.next ?? null);
    decor.look(dress, open, row?.hang ?? null);
    gain = g?.list.length ? { key: open + at + g.list.map(l => l.next).join(), about: row.place ?? mark, ...g } : null;
    Object.assign(data.dock, { title: mark?.kind === 'free' ? 'Build' : mark?.name ?? '', panel: !!mark, lit, rows, at });
  }
  // The chosen part is seen on the ship before it is paid
  function tryOn(next) {
    const key = next ? open + JSON.stringify(next) : '';
    if (key === (trial?.key ?? '')) return;
    if (!next) { trial = null; return; }
    const { hull } = pilot.build;
    makeSprite(wholeSprite(TRIAL, 'Ship with the chosen part', hullOf(hull), next, { turns: 4 }));
    stage.gfx.prepare([TRIAL]);
    trial = { key, box: boxOf(mountsOf(hull, next).find(m => m.path === open)) };
  }
  function close() { open = ''; at = 0; }
  // The detail of the ship and back
  function enter() { close(); detail = true; lit = ''; base.peek(true); }
  function adorn(side) { close(); dress = side; detail = side === 'ship'; lit = ''; base.peek(detail); }
  function pick(key) {
    const mark = marks.find(m => m.key === key);
    if (!mark) { back(); return; }
    lit = key;
    open = key; at = Math.max(0, rowsAt(mark).findIndex(r => r.fitted));
    list();
  }
  function back() {
    if (open) close(); else if (detail || dress) { detail = false; dress = ''; lit = ''; base.peek(false); } else return base.leave();
    list();
  }
  // Arrows: rows of the open list, else the nearest mark that way
  function move(dx, dy) {
    if (open) { if (dy && rows.length) at = (at + dy + rows.length) % rows.length; } else {
      const now = marks.find(m => m.key === lit) ?? marks[0], way = m => (m.x - now.x) * dx + (m.y - now.y) * dy, off = m => Math.abs((m.x - now.x) * dy) + Math.abs((m.y - now.y) * dx);
      lit = marks.filter(m => way(m) > 2 && way(m) * 2 > off(m)).sort((a, b) => way(a) + off(a) * 2 - way(b) - off(b) * 2)[0]?.key ?? now.key;
    }
    list();
  }
  data.dock = {
    marks: [], lit: '', panel: false, title: '', rows: [], at: 0,
    use() { if (!open) { if (lit) pick(lit); else move(0, 0); return true; } const ok = rows[at]?.run() !== false; if (on) list(); return ok; },
    look(key) { if (!open && key !== lit) { lit = key; list(); } },
    hover(i) { if (rows[i] && i !== at) { at = i; list(); } },
    pick, move, back, leave: base.leave
  };
  const spot = (x, y) => { const p = camera.toScreen(x, y); return [p.x / camera.w, p.y / camera.h]; };
  // What the camera shows: the whole base, a module beside its list, or the ship
  function aim() {
    const mark = marks.find(m => m.key === open), side = open ? detail ? ASIDE - 10 : ASIDE : 0;
    let x = ship.x - base.at.x, y = ship.y - base.at.y, zoom = Math.min(6, camera.h * (open ? 0.23 : 0.27) / ship.r);
    if (!detail && mark) ({ x, y } = mark), zoom = mark.kind === 'free' ? 1.4 : Math.min(2.5, camera.h * 0.5 / Math.max(mark.w, mark.h));
    else if (!detail) {
      const seen = base.job ? [...marks, base.job] : marks, from = k => Math.min(...seen.map(m => m[k] - m[k === 'x' ? 'w' : 'h'] / 2)) - EDGE, to = k => Math.max(...seen.map(m => m[k] + m[k === 'x' ? 'w' : 'h'] / 2)) + EDGE, [l, t, r, b] = [from('x'), from('y'), to('x'), to('y')];
      x = (l + r) / 2; y = (t + b) / 2; zoom = Math.min(rowOf('films', 'dock').zoom, camera.w / (r - l), camera.h / (b - t));
    }
    eye.x = base.at.x + x - side / zoom; eye.y = base.at.y + y;
    camera.zoomTo(zoom);
  }
  // The detail: a dark floor under the ship
  function light(g) {
    const { x, y } = base.at;
    g.layer('dock-floor', { z: -200 });
    g.rect(x - 32, y - 28, 64, 78, FLOOR, { alpha: 0.92 * shade });
    if (trial) { g.layer('ship'); g.sprite(TRIAL, ship.x, ship.y, { rot: ship.rot }); ship.decor?.(g, { sprite: TRIAL, x: ship.x, y: ship.y, rot: ship.rot, time: stage.time }); }
  }
  function shut() { on = detail = false; dress = ''; decor.look('', '', null); shade = 0; trial = null; gain = null; close(); lit = ''; base.peek(false); base.rooms.show(null); }
  return {
    // Before every picture, the camera moves
    draw(g) {
      if (shade > 0 && base.at) light(g);
      if (!on) return;
      const { x, y } = base.at, about = gain && (detail ? { x: ship.x - x, y: ship.y - y, w: 2 * Math.max(...marks.map(m => (trial && m.key === open ? trial.box : m)).map(m => Math.abs(m.x + x - ship.x) + m.w / 2)), h: 0 } : gain.about), size = camera.zoom / camera.h;
      data.dock.marks = marks.map(all => {
        const m = trial && all.key === open ? { ...all, ...trial.box, on: true } : all, [u, v] = spot(x + m.x, y + m.y);
        return { key: m.key, kind: m.kind, name: m.name, sign: m.sign, on: m.on, x: u, y: v, w: m.w * camera.zoom / camera.w, h: m.h * size };
      });
      data.dock.gain = gain && { ...gain, at: spot(x + about.x, y + about.y), r: Math.max(about.w, about.h) / 2 * size, from: gain.from ? spot(...gain.from) : spot(x + about.x, y + about.y) };
    },
    // Is the ship drawn here with another part?
    get trying() { return !!trial; },
    // Plain data of the factory for the saved game
    get state() { return { makes, made }; },
    load(was) { makes = was?.makes ?? ''; made = was?.made ?? 0; },
    reset() { shut(); makes = ''; made = 0; data.store = {}; data.stored = data.max_store = 0; },
    // The ship has come, or it is leaving
    open() { on = true; detail = false; dress = ''; close(); lit = ''; serve(); list(); aim(); camera.follow(eye, { smooth: 5, now: false }); },
    close: shut,
    update(dt) {
      produce(dt);
      shade = Math.max(0, Math.min(1, shade + (detail ? dt : -dt) * 4));
      if (!on) return;
      if ((wait -= dt) <= 0) { wait = 0.1; list(); }
      aim();
    }
  };
}
