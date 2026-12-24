// What can be done in the dock of the base (base.js): the armoury sells ammo and weapons, the hangar repairs, refuels, rebuilds the ship to another size and sells wings, engines and equipment, a storage makes room for more materials. A multi-purpose room is only for looks, so it is not pointed at. Everything is paid with materials from the hold and the storage of the base.
// The sensor is told there what to look for (sensor.js), a turret works by itself (turrets.js), and rooms get higher levels (levels.js). The core alone tops the ship up a little, for nothing. Materials are moved between the hold and the storage by hand, in the core or in a storage. Mining sites (sites.js) are looked at in the core. New rooms are put down in the build mode (builder.js). All numbers are in the Database: Building blocks (storage), Base services, Ship parts (their prices).
// Without robots (robots.js) parts, sizes of the ship and levels of rooms are not bought at once either: a chosen part is an outline on the ship and is filled from its hold as long as the ship stands there, also over more visits. Robots are bought in the core, they finish what was begun.
// Only what the player has the blueprint for is offered (blueprints.js), one tile stands for all the rest of its kind. The scanner is made in the core. In the factory goods are ordered (workshop.js), with the tree of what they need. In the research centre blueprints are put in the queue, and it shows what is studied, what waits, what is still in pieces and what is known.
// Higher levels (ships/levels.js) are sold in the hangar and the armoury, each once the player has its blueprint: of a part at its mount, one after another, of abilities, the mining beam and magazines in a list of the hangar.
// A part is taken off at its mount, a part of its price comes back (column `back` of Ship parts), so that its room can be demolished too (demolish.js).
// Everything is done by pointing: at a module of the base, which opens what it does, and in the detail of the ship (from the hangar or the armoury) at a part or an empty mount.
// The screen Dock (ui/screens.js) reads data.dock: { marks: [{ key, kind: 'block' | 'mount', name, sign, on: something is fitted, duty: what waits there for the player, x, y, w, h: middle and size in parts of the picture }], lit: key of the chosen one, panel: is its list open,
//   title, icon, at, rows: [{ as: its shape and group: the name over it (ui/panel.js), icon: a sprite or a canvas, sign: when there is none, colors: of lamps, name, cost, can, full, after: 0 to 1, now and with this bought, text, count, note: what it replaces, why: why it cannot be, plus: what a higher level brings, seen whatever else is said, back: what comes back, like a cost, fitted: true or a word, ship, base: amounts of a material, shift(way): moves it, from, to: { icon, now, most } of the ship and the base }],
//   gain, look(key), pick(key), use(), hover(i), move(dx, dy): between marks, back(), leave() } and data.store, data.stored, data.max_store.
// gain = what the chosen row would add, shown around the module or the ship like the numbers of an ally: { key, at, r, from: places in parts of the picture, list: [{ id: of a sign, now, next, most, unit }] or { id, name } for what a room makes possible }
import { compose, makeSprite, rowOf, rowsOf, spriteOf, twin, wholeSprite } from 'engine';
import { KINDS } from '../art/parts.js';
import { choices, fit, hullOf } from '../ships/build.js';
import { NUMERALS, TOP, atPart, gains, levelOf, lineOf, partOf, priceOf, trained, tuned, upgradeOf } from '../ships/levels.js';
import { baseOf, inSize, rankOf, sizeOf, sizeRows } from '../ships/sizes.js';
import { placeOn } from '../ships/craft.js';
import { abilityOf, mountsOf, partRow, statsOf } from '../ships/stats.js';
import { AMMO, heldOf } from '../ships/supplies.js';
import { isGood, pictureOf as pictureOfWare, wareName, wareOf, waresOf } from '../data/wares.js';
import { kindName, teaches, mountName, nameOf, partName, rarityName, siteName, upgradeName, roomHelp } from '../data/names.js';
import { lookOf } from './decor.js';
import { SIGNS as LINE_SIGNS, blueprintName, signOf, thingOf } from './blueprints.js';
import { lineKey } from './factory.js';
import { atLevel, highest, raised } from './levels.js';
import { BACK, canPay, costFrom, costOf, pay } from './price.js';
import { ABILITIES, TOOLS } from './owned.js';
import { ROBOT } from './robot.js';
import { kitOf } from './start.js';
import { filled, hands, levelRow, loadOf, missing, take } from './robots.js';
import { plusOf } from './plus.js';
import { strength, wholeBlock } from './turrets.js';
import { clock } from './workshop.js';
import { SHARD, SIGNAL } from './sensor.js';
import { stageName } from './drive.js';
import { tr } from '../lang/index.js';

const SERVICES = { armory: ['bullets', 'rockets'], hangar: ['repair', 'fuel'] };
export const SOLD = { armory: ['gun', 'rocket'], hangar: ['wing', 'engine', 'extra'], '': ['scanner'] };
const SCANNER = 'scanner';   // the kind of the part sold in the core
const SELLER = kind => Object.keys(SOLD).find(role => SOLD[role].includes(kind));
const SIGNS = { '': 'base', armory: 'cannon', hangar: 'wrench', corridor: 'corridor', turret: 'turret', sensor: 'sensor', wing: 'wing', storage: 'cargo', engine: 'nitro', extra: 'build', repair: 'hp', gun: 'cannon', rocket: 'rockets', research: 'research', factory: 'factory', scanner: 'scan', drive: 'drive' };
const FLOOR = '#04080a';   // under the ship in its detail, so that it stands out
const TRIAL = 'dock-trial', PLAN = 'dock-plan';
const ASIDE = 78, EDGE = 26;   // how far beside the middle of the picture a module is while its list is open on the left, free space around the whole base

// home = { drive: from drive.js, shards: from shards.js, jump(): the way home begins }. blueprints = from blueprints.js. owned = from owned.js, levels of abilities and tools. decor = from decor.js: decorations are hung on the ship and on the base from here. sensor = from sensor.js. shop() = from workshop.js, what the factory offers. duties() = from duties.js, what waits in rooms
export function createDock(stage, pilot, base, sites, decor, sensor, robots, blueprints, owned, shop = () => null, pins = null, home = null, duties = () => null) {
  const { data, camera, particles, sfx } = stage, ship = pilot.body;
  let on = false, dress = '', grown = 0, sizeKey = '', detail = false, open = '', sub = '', lit = '', marks = [], shade = 0, trial = null, at = 0, rows = [], wait = 0, gain = null, eye = { x: 0, y: 0 }, works = [], planned = '', flow = 0, clank = 0;   // works: what is being made by hand: { key: path of a mount, 'size' or 'level:' and what, id: of a part, a size or a row of Upgrades, need, got }, planned: what the picture of those parts was made from.
  // detail: the ship is looked at instead of the base. open, lit: keys of marks, whose list is open and which is pointed at. sub: the list opened from that one, 'mining', 'levels', or 'targets' or 'endless' of a factory. trial: the ship as it would look with the chosen part, { key, box: of that part }. dress: what is being decorated, 'ship' or 'base'

  // --- Supplies of the ship: loaded and in reserve together
  const keysOf = id => id === 'repair' ? ['hp'] : AMMO.includes(id) ? [id, 'spare_' + id] : [id];
  const amount = id => keysOf(id).reduce((n, k) => n + (data[k] ?? 0), 0), most = id => keysOf(id).reduce((n, k) => n + (data['max_' + k] ?? 0), 0);
  function add(id, n) { for (const k of keysOf(id)) { const m = Math.max(0, Math.min(n, data['max_' + k] - data[k])); data[k] += m; n -= m; } }
  function sparks() { for (let i = 0; i < 5; i++) particles.play('base-weld', ship.x + (Math.random() - 0.5) * ship.r, ship.y + (Math.random() - 0.5) * ship.r); ship.lit = 0.8; }

  // --- What the core does by itself when the ship comes
  function measureStore() { data.max_store = base.blocks.reduce((n, b) => n + (b.storage ?? 0), 0); data.stored = Object.values(data.store).reduce((n, v) => n + v, 0); }
  function serve() {
    measureStore();
    for (const s of rowsOf('services')) { const n = Math.ceil(most(s.id) * (s.core ?? 0)) - amount(s.id); if (n > 0) { add(s.id, n); if (s.sound) sfx.play(s.sound); } }
  }

  const perOf = (row, power) => Math.max(1, Math.round(row.per * power));   // how much a room fills for the price, more at a higher level
  // --- Rows of the list. run() returns false when it cannot be done
  function service(id) {
    const plain = rowOf('services', id), full = most(id), missing = full - amount(id);
    if (!plain || !full) return [];
    const row = { ...plain, per: perOf(plain, Math.max(1, ...base.blocks.filter(b => SERVICES[b.role]?.includes(id)).map(b => b.power))) };
    const one = costOf(row, data), units = Math.max(1, Math.min(Math.ceil(missing / row.per), ...one.map(c => Math.floor(c.have / c.need)))), cost = missing > 0 ? costOf(row, data, units) : [], can = missing > 0 && canPay(cost);
    return [{ as: 'gauge', group: tr('Zásoby'), sign: SIGNS[id] ?? id, name: nameOf('services', row), cost, can, full: amount(id) / full, after: (amount(id) + (missing > 0 ? units * row.per : 0)) / full, text: `${Math.ceil(amount(id))}/${full}`, gain: () => ({ list: [{ id: SIGNS[id] ?? id, now: amount(id), next: Math.min(full, amount(id) + (missing > 0 ? units * row.per : 0)), most: full }] }), run() { if (!can) return false; pay(cost, data); add(id, units * row.per); if (row.sound) sfx.play(row.sound); sparks(); } }];
  }
  // --- Made by hand
  const workAt = path => works.find(w => w.key === path || w.key === twin(path) && spriteOf(w.id)?.part === 'wing'), able = () => !robots.level;
  // Into the hold, then into the storage. What fits nowhere is left in the hold, nothing gets lost
  function giveBack(list) {
    for (const { id, n } of list) { const now = Math.max(0, Math.min(n, data.max_cargo - heldNow())); data[id] = (data[id] ?? 0) + now; data[id] += n - now - (base.built ? stash(id, n - now) : 0); }
    data.cargo = heldNow();
  }
  function drop(work) { works = works.filter(w => w !== work); giveBack(Object.entries(work.got).map(([id, n]) => ({ id, n }))); }
  const loose = key => key === 'size' || key.startsWith('level:');   // not a part of the ship
  function begin(key, id, cost) { const was = loose(key) ? works.find(w => w.key === key) : workAt(key); if (was) drop(was); works.push({ key, id, ...loadOf(cost) }); sfx.play('pit-drop', { x: ship.x, y: ship.y }); }
  // Can it still be made? The ship or the base may have changed meanwhile
  function stands({ key, id }) {
    if (key === 'size') return has('hangar') && sizeRows().some(r => r.id === id) && rankOf(id) > Math.max(grown, rankOf(sizeOf(pilot.build.hull)));
    if (loose(key)) return has('hangar') && rowOf('upgrades', id)?.level === owned.level(rowOf('upgrades', id)?.of) + 1;
    const mount = mountsOf(pilot.build.hull, pilot.build.parts).find(m => m.path === key), kind = spriteOf(id)?.part, level = levelOf(id);
    return !!mount && mount.kinds.includes(kind) && mount.part !== id && sells(kind) && (level < 2 || mount.part === atPart(id, level - 1));
  }
  function done({ key, id }) { if (key === 'size') resize(inSize(pilot.build.hull, id), rankOf(id)); else if (loose(key)) lift(rowOf('upgrades', id).of); else mountPart(key, id); }
  function mountPart(path, id) {
    const { build } = pilot, wing = spriteOf(id).part === 'wing', { parts } = fit(build, path, id, wing);
    pilot.ship(hullOf(build.hull), parts, false);
    base.fitted(mountsOf(build.hull, parts).filter(m => m.path === path || wing && m.path === twin(path)).map(boxOf).map(b => ({ ...b, x: b.x + base.at.x, y: b.y + base.at.y })));
    ship.lit = 0.8;
  }
  // Pieces go from the hold into the first thing that needs them. Robots pay for the rest at once
  function make(dt) {
    clank -= dt; flow = Math.min(2, flow + dt * hands().flow);
    for (const work of [...works]) {
      if (!stands(work)) { drop(work); continue; }
      const rest = costFrom(missing(work), data);
      if (robots.level && canPay(rest)) { pay(rest, data); work.got = { ...work.need }; }
      while (!robots.level && flow >= 1 && (take(work, data, 1) || take(work, data.store, 1))) {
        flow--;
        const m = !loose(work.key) && mountsOf(pilot.build.hull, pilot.build.parts).find(m => m.path === work.key), [x, y] = m ? placeOn(ship, m.at) : [ship.x + (Math.random() - 0.5) * ship.r, ship.y + (Math.random() - 0.5) * ship.r];
        particles.play('base-weld', x, y);
        if (clank <= 0) { clank = 0.16; sfx.play('base-weld', { x, y }); }
      }
      if (filled(work) < 1) continue;
      works = works.filter(w => w !== work);
      done(work);
    }
    data.cargo = heldNow();
  }
  // What a thing in the making looks like in the list, and giving it up
  const making = work => ({ cost: costFrom(missing(work), data), can: true, about: tr('Materiál si bere z lodi a ze skladu'), run: () => false });
  const giveUp = work => work ? [{ sign: 'cargo', name: tr('Zrušit, vrátit materiál'), cost: [], can: true, run: () => drop(work) }] : [];
  // A part for the mount that was pointed at, wings always on both sides
  function fitting(mount, part) {
    const { build } = pilot, name = partName, level = levelOf(part.id), row = rowsOf('parts').find(r => r.part === partOf(part.id)), price = costOf(level > 1 ? priceOf(upgradeOf(lineOf(part.id), level), row) : row, data), look = { as: 'tile', group: level > 1 ? tr('Vylepšení') : kindName(part.part) || KINDS[part.part], icon: part.id, sign: SIGNS[part.part], about: level > 1 ? teaches(lineOf(part.id), level) : undefined };
    if (mount.part && partOf(mount.part) === part.id) return [{ ...look, icon: mount.part, name: name(mount.part), cost: [], can: true, fitted: true, run: () => false }];
    if (!price.length) return [];
    // What comes off, with other wings also weapons that have no mount there
    const next = fit(build, mount.path, part.id, part.part === 'wing').parts, off = level > 1 ? [] : [...new Set(Object.entries(build.parts).filter(([path, id]) => next[path] !== id).map(([, id]) => name(id)))], can = able() || canPay(price), work = workAt(mount.path), gain = () => gainOf(build, next, mount, part.id);
    if (work?.id === part.id) return [{ ...look, name: name(part.id), next, gain, ...making(work) }];
    return [{ ...look, name: name(part.id), cost: price, can, next, gain, note: off.join(', '), run() {
      if (!can) return false;
      if (able()) return begin(mount.path, part.id, price);
      pay(price, data);
      mountPart(mount.path, part.id);
    } }];
  }
  // Taking a part off, wings on both sides with the weapons on them. An engine gives way to the one the ship has started with. A part of what they cost comes back, also of their levels
  function takingOff(mount) {
    const { build } = pilot, { path, part: id } = mount, kind = spriteOf(id)?.part, wing = kind === 'wing', first = kitOf(hullOf(build.hull))[path] ?? null;
    if (!id || kind === SCANNER || id === first) return [];
    const next = fit(build, path, first, wing).parts, off = Object.entries(build.parts).filter(([p, was]) => next[p] !== was), full = statsOf(build.hull, next, owned.level).cargo < heldOf(data);
    const sum = {};
    for (const [p, was] of off) {
      if (spriteOf(was)?.part === 'wing' && p !== path) continue;   // the price of wings is for both
      const row = rowsOf('parts').find(r => r.part === partOf(was)), steps = [row, ...Array.from({ length: levelOf(was) - 1 }, (_, i) => priceOf(upgradeOf(lineOf(was), i + 2), row))];
      for (const step of steps) for (const { id, need } of costOf(step, data)) sum[id] = (sum[id] ?? 0) + need * (row?.back ?? BACK) / 100;
    }
    const back = Object.entries(sum).map(([id, n]) => ({ id, n: Math.floor(n) })).filter(b => b.n > 0), armed = off.some(([, was]) => spriteOf(was)?.part !== kind);
    return [{ sign: 'back', name: first ? tr('Vrátit původní motor') : armed ? tr('Sundat i se zbraněmi') : tr('Sundat'), cost: [], can: !full, why: full ? tr('Náklad by se nevešel') : '', about: back.length ? tr('Vrátí část ceny') : '', back: back.map(({ id, n }) => ({ id, need: n, have: n })), next, gain: () => gainOf(build, next, mount, id), run() {
      if (full) return false;
      pilot.ship(hullOf(build.hull), next, false);
      giveBack(back);
      base.fitted([boxOf(mount)].map(b => ({ ...b, x: b.x + base.at.x, y: b.y + base.at.y })));
      ship.lit = 0.8;
    } }];
  }
  // Only the numbers that change, that of the dash once the ship has it, and maneuvers that come or go with the parts. The lines lead from the mount
  function gainOf(build, next, mount, id) {
    const was = abilityOf(build.hull, build.parts, owned.level), will = abilityOf(build.hull, next, owned.level);
    return { from: placeOn(ship, mount.at), list: spriteOf(id)?.part === SCANNER ? changes(SCANNER, levelOf(id) - 1) : Object.keys(was).filter(id => was[id] !== will[id] && (id !== 'boost' || pilot.abilities.nitro)).map(id => ({ id, now: was[id], next: will[id], most: Math.max(was[id], will[id]), unit: id === 'boost' ? 's' : '' })).concat(rowsOf('moves').filter(r => trained(r.id, build.parts) !== trained(r.id, next)).map(r => ({ id: r.id, name: (trained(r.id, next) ? tr('Umí: ') : tr('Ztratí: ')) + nameOf('moves', r).toLowerCase() }))) };
  }
  // One tile for everything of a group that the player has no blueprint for. Nothing when there is no such thing
  const hidden = (n, group) => n ? [{ as: 'tile', group, sign: 'unknown', name: tr('Neznámé'), tag: n + '×', about: tr('Najdi úlomky, naskenuj a vyzkoumej'), cost: [], can: false, run: () => false }] : [];
  // The next level of the part on a mount
  function raising(mount) {
    const line = mount.part && lineOf(mount.part), level = levelOf(mount.part) + 1;
    if (!line || !sells(spriteOf(mount.part).part)) return [];
    if (level > TOP) return [{ as: 'tile', group: tr('Vylepšení'), icon: mount.part, name: tr('Úroveň ') + NUMERALS[TOP], about: tr('Výš už to nejde'), cost: [], can: true, fitted: tr('NEJVYŠŠÍ'), run: () => false }];
    if (!upgradeOf(line, level) || !partRow(mount.part)) return [];
    return blueprints.knows('upgrade', line + '-' + level) ? fitting(mount, spriteOf(atPart(mount.part, level))) : hidden(1, tr('Vylepšení'));
  }
  // --- Levels of abilities and tools
  function lift(of) {
    owned.raise(of);
    base.fitted([{ x: ship.x, y: ship.y, w: ship.r, h: ship.r }]);
    ship.lit = 1;
  }
  // What changes between two levels, in the numbers of its row
  function changes(of, level) {
    const now = tuned(of, level), next = tuned(of, level + 1), by = (id, k, times = 1, unit = '', less = false) => { const [a, b] = [now, next].map(r => Math.round(r[k] * times * 10) / 10); return { id, now: a, next: b, most: Math.max(a, b), unit, less }; };
    if (of === 'shockwave') return [by('damage', 'damage'), by('range', 'radius', 0.1, ' m'), by('clock', 'every', 1, ' s', true)];
    if (of === 'dash') return [{ id: 'nitro', now: now.count ?? 1, next: next.count ?? 1, most: TOP, unit: '×' }, by('range', 'speed', now.time * 0.1, ' m')];
    if (of === 'light') { const far = [now, next].map(r => r.speed * r.time / 10); return [{ id: 'range', now: far[0], next: far[1], most: far[1], unit: ' m' }, { id: 'fuel', now: now.fuel, next: next.fuel, most: now.fuel, unit: '×', less: true }, by('clock', 'every', 1, ' s', true)]; }
    if (of === 'guard') return [by('range', 'react', 1, ' s'), by('clock', 'every', 1, ' s', true)];
    if (of === 'scanner') return [by('range', 'reach', 0.1, ' m'), by('clock', 'time', 1, ' s', true)];
    if (of === 'beam') return [by('beam', 'power', 100, '%'), by('range', 'reach', 0.1, ' m'), ...rowsOf('materials').filter(m => (m.beam ?? 1) === level + 1).map(m => ({ id: m.id, name: nameOf('materials', m) }))];
    const { hull, parts } = pilot.build, [was, will] = [level, level + 1].map(n => statsOf(hull, parts, () => n)), reload = [level, level + 1].map(n => Math.round(rowOf('supplies', 'bullets').time / gains(of, n)('quick') * 10) / 10);
    return [...AMMO.filter(k => will[k]).map(k => ({ id: k, now: was[k], next: will[k], most: will[k] })), { id: 'clock', now: reload[0], next: reload[1], most: reload[0], unit: ' s', less: true }];
  }
  const climbing = () => [...TOOLS, ...ABILITIES].filter(owned.has);
  function climb() {
    const known = of => owned.level(of) >= TOP || blueprints.knows('upgrade', of + '-' + (owned.level(of) + 1)), all = climbing();
    return [...all.filter(known).flatMap(of => {
      const now = owned.level(of), up = upgradeOf(of, now + 1), look = { as: 'tile', group: tr('Vylepšení'), sign: LINE_SIGNS[of] };
      if (!up) return now >= TOP ? [{ ...look, name: upgradeName(of, now), about: tr('Výš už to nejde'), cost: [], can: true, fitted: tr('NEJVYŠŠÍ'), run: () => false }] : [];
      const cost = costOf(priceOf(up), data), can = able() || canPay(cost), work = works.find(w => w.key === 'level:' + of);
      return [{ ...look, name: upgradeName(of, now + 1), cost, can, gain: () => ({ list: changes(of, now) }), run() { if (!can) return false; if (able()) return begin('level:' + of, up.id, cost); pay(cost, data); lift(of); }, ...(work && making(work)) }, ...giveUp(work)];
    }), ...hidden(all.filter(of => !known(of)).length, tr('Vylepšení'))];
  }
  // The scanner of the ship, in the core
  function scanning() {
    const mount = mountsOf(pilot.build.hull, pilot.build.parts).find(m => m.kinds.includes(SCANNER)), work = mount && workAt(mount.path);
    if (!mount) return [];
    return [...[...choices(mount).flatMap(p => fitting(mount, p)).map(r => ({ ...r, about: r.about ?? tr('Čte úlomky blueprintů, drž T'), gain: r.fitted ? undefined : () => ({ list: [{ id: 'scan', name: tr('Skenování úlomků') }] }) })), ...raising(mount).map(r => ({ ...r, gain: r.gain && (() => ({ list: changes(SCANNER, levelOf(mount.part)) })) }))].map(r => ({ ...r, next: undefined })), ...giveUp(work)];
  }
  // --- Sizes of the ship (ships/sizes.js). One is paid once, grown = the largest one so far, it and smaller ones are then free
  // Pictures of the ship in all sizes against each other
  function sizeIcons(hull, parts) {
    const key = baseOf(hull) + JSON.stringify(parts);
    if (key === sizeKey) return;
    sizeKey = key;
    const all = sizeRows().map(({ id }) => ({ id, canvas: compose(hullOf(inSize(hull, id)), parts).canvas })), side = Math.max(...all.flatMap(a => [a.canvas.width, a.canvas.height]));
    for (const { id, canvas: c } of all) makeSprite({ id: 'dock-size-' + id, name: 'Size of the ship', hidden: true, w: side, h: side, draw: g => g.drawImage(c, (side - c.width) >> 1, (side - c.height) >> 1) });
  }
  function sizing() {
    const { hull, parts } = pilot.build, now = rankOf(sizeOf(hull));
    sizeIcons(hull, parts);
    const known = row => rankOf(row.id) <= Math.max(grown, now) || blueprints.knows('size', row.id);
    return [...sizeRows().filter(known).map(row => {
      const to = inSize(hull, row.id), rank = rankOf(row.id), cost = rank > Math.max(grown, now) ? costOf(row, data) : [], full = statsOf(to, parts, owned.level).cargo < heldOf(data), can = (able() || canPay(cost)) && !full, work = works.find(w => w.key === 'size' && w.id === row.id);
      return { as: 'tile', group: tr('Velikost lodi'), icon: 'dock-size-' + row.id, name: nameOf('sizes', row), cost, can, fitted: rank === now, why: full && rank !== now ? tr('Náklad by se nevešel') : '', gain: rank === now ? undefined : () => sizeGain(hull, to, parts), run() { if (rank === now || !can) return false; if (able() && cost.length) return begin('size', row.id, cost); pay(cost, data); resize(to, rank); }, ...(work && making(work)) };
    }), ...hidden(sizeRows().filter(r => !known(r)).length, tr('Velikost lodi'))];
  }
  function sizeGain(from, to, parts) {
    const [was, will] = [from, to].map(id => ({ ...abilityOf(id, parts, owned.level), mounts: mountsOf(id, parts).length }));
    return { close: 0.55, list: Object.keys(was).filter(id => was[id] !== will[id]).map(id => ({ id, now: was[id], next: will[id], most: Math.max(was[id], will[id]) })) };   // close: large numbers need more room at the edge of the picture
  }
  // The tanks and magazines hold what was in them, the hull is as damaged as it was
  function resize(to, rank) {
    const { parts } = pilot.build, health = data.hp / Math.max(1, data.max_hp), kept = ['fuel', ...AMMO.flatMap(k => [k, 'spare_' + k])].map(k => [k, data[k]]);
    grown = Math.max(grown, rank, rankOf(sizeOf(pilot.build.hull)));
    pilot.ship(hullOf(to), parts, false);
    data.hp = Math.ceil(data.max_hp * health);
    for (const [k, n] of kept) data[k] = Math.min(n, data['max_' + k]);
    base.fitted([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => ({ x: ship.x + u * ship.r * 0.5, y: ship.y + v * ship.r * 0.5, w: ship.r * 0.8, h: ship.r * 0.8 })));
    ship.lit = 1;
  }
  // What a room makes possible: supplies against what the core does alone, what is sold there, more storage
  function use(row) {
    const list = (SERVICES[row.role] ?? []).map(id => ({ id: SIGNS[id] ?? id, now: Math.round((rowOf('services', id).core ?? 0) * 100), next: 100, most: 100, unit: '%' }));
    for (const kind of SOLD[row.role] ?? []) list.push({ id: SIGNS[kind], name: kindName(kind) });
    if (row.role === 'turret') list.push({ id: 'damage', name: Math.round(strength(row)) + '/s' });
    if (row.role === 'turret' || row.role === 'sensor') list.push({ id: 'range', name: Math.round(row.reach / 10) });
    if (row.role === 'research') list.push({ id: 'research', name: tr('Zkoumá blueprinty') });
    if (row.role === 'factory') list.push({ id: 'factory', name: tr('Zpracuje rudu') });
    if (row.role === 'drive') list.push({ id: 'drive', name: tr('Cesta domů') });
    if (row.role === 'multi') list.push({ id: 'star', name: tr('Jen na parádu') });
    if (row.storage && row.role === 'storage') list.push({ id: 'cargo', now: data.max_store, next: data.max_store + row.storage, most: data.max_store + row.storage });
    return { list };
  }
  // --- What can be pointed at, from the middle of the core
  const has = role => base.blocks.some(b => b.role === role), sells = kind => SELLER(kind) === '' || has(SELLER(kind)), roomOf = role => rowsOf('blocks').find(r => r.role === role && spriteOf(r.part) && costOf(r, data).length);
  function boxOf({ box: { x, y, w, h } }) { const [u, v] = placeOn(ship, { x, y }), side = Math.abs(Math.cos(ship.rot)) > 0.7; return { x: u - base.at.x, y: v - base.at.y, w: side ? w : h, h: side ? h : w }; }
  function pointed() {
    if (dress) return decor.places(dress, { ship: { x: ship.x - base.at.x, y: ship.y - base.at.y, rot: ship.rot, sprite: ship.sprite }, spots: base.spots, modules: base.modules.filter(m => !['corridor', 'turret', 'sensor'].includes(m.row.role)) }).map(p => ({ ...p, kind: 'mount', place: true, on: decor.has(dress, p.key) }));
    if (detail) return mountsOf(pilot.build.hull, pilot.build.parts).filter(m => has('hangar') || m.kinds.some(sells)).map(m => {
      return { key: m.path, kind: 'mount', mount: m, on: !!m.part, name: m.part ? partName(m.part) : mountName(m.name), ...boxOf(m) };
    });
    return base.modules.filter(m => !['corridor', 'multi'].includes(m.row.role)).map(m => ({ ...m, key: 'block' + m.x + ',' + m.y, kind: 'block', duty: duties()?.of(m.block) ?? '', name: nameOf('blocks', m.row) + (m.row.role === 'drive' ? m.row.level > 1 ? ', ' + stageName(m.row.level - 1).toLowerCase() : '' : m.row.level > 1 ? tr(', úroveň ') + m.row.level : ''), sign: ['turret', 'sensor'].includes(m.row.role) || m.row.role === 'factory' && shop()?.making(m.block) ? '' : SIGNS[m.row.role ?? ''] }));   // those two show by their heads what they are, a factory by a picture of what it makes
  }
  // --- Materials between the ship and the storage
  const step = () => Math.max(10, Math.round(data.max_cargo / 100) * 10), heldNow = () => Math.floor(heldOf(data));
  // way: 1 = to the base, -1 = to the ship. Returns false when nothing could be moved
  function carry(id, way, most = step()) {
    measureStore();
    const n = Math.floor(way > 0 ? Math.min(most, data[id] ?? 0, data.max_store - data.stored) : Math.min(most, data.store[id] ?? 0, data.max_cargo - heldNow()));
    if (n <= 0) return false;
    data[id] = (data[id] ?? 0) - way * n; data.store[id] = (data.store[id] ?? 0) + way * n; data.stored += way * n;
    data.cargo = heldNow();
    const sound = wareOf(id).pickup;
    if (sound) sfx.play(sound, { vol: 0.7 });
  }
  function shift(way) { const ok = rows[at]?.shift?.(way) !== false; if (on) list(); return ok; }
  function goods() {
    const some = waresOf().filter(m => data.store[m.id] >= 1 || data[m.id] >= 1), all = { as: 'store', from: { icon: ship.sprite, now: heldNow(), most: Math.floor(data.max_cargo) }, to: { icon: 'block-home', now: Math.floor(data.stored), most: data.max_store }, name: tr('Uložit vše'), cost: [], can: heldNow() > 0 && data.stored < data.max_store, run: () => some.filter(m => carry(m.id, 1, Infinity) !== false).length > 0 };
    return [all, ...some.map(m => ({ as: 'move', group: isGood(m.id) ? tr('Z továrny') : '', icon: pictureOfWare(m), sign: m.id, name: wareName(m.id), cost: [], can: true, ship: Math.floor(data[m.id] ?? 0), base: Math.floor(data.store[m.id] ?? 0), shift: way => carry(m.id, way), run: () => carry(m.id, -1) }))];
  }

  // --- Decorations for the place that was pointed at. The one that hangs there comes off when chosen again
  function hanging(mark) {
    const all = decor.choices(dress, mark.key).map(({ row, count, fitted, use }) => ({ as: 'good', ...lookOf(row), name: nameOf('decorations', row), cost: [], can: true, count, fitted, hang: row.id, run: use }));
    return all.length ? all : [{ sign: 'bauble', name: tr('Prodávají obchodníci'), cost: [], can: false, run: () => false }];
  }
  const adorning = side => ({ as: 'tile', sign: 'star', icon: rowsOf('decorations').find(r => r.make === 'sprite' && spriteOf(r.sprite) && decor.sideOf(r) === side && decor.owned(r.id))?.sprite, name: side === 'ship' ? tr('Ozdobit loď') : tr('Ozdobit základnu'), cost: [], can: true, run: () => adorn(side) });

  // --- Mining sites that stand
  const mining = () => sites.list.slice(0, 10).map(s => ({ icon: s.kind === 'ring' ? 'ring-icon' : sites.icon, name: siteName(s), count: s.rings > 1 ? s.rings : 0, cost: [], can: true, fitted: s.building ? tr('STAVÍ SE') : Math.round(s.rate) + '/MIN', gain: s.rate ? () => ({ list: Object.entries(s.mix).map(([id, part]) => ({ id, name: Math.round(s.rate * part * 10) / 10 + '/min' })) }) : undefined, run: () => false }));
  const further = (id, look, name) => ({ as: 'tile', ...look, name, cost: [], can: true, run() { sub = id; at = 0; } });
  // --- Levels of a room (levels.js)
  // What the next level changes
  function growing(row) {
    const next = atLevel(row, row.level + 1), by = (id, now, then, unit = '') => ({ id, now, next: then, most: then, unit });
    if (row.role === 'storage') return [by('cargo', data.max_store, data.max_store + next.storage - row.storage)];
    if (row.role === 'sensor') return [by('range', Math.round(row.reach / 10), Math.round(next.reach / 10))];
    if (row.role === 'turret') return [by('damage', strength(row), strength(next), '/s')];
    if (row.role === 'factory') return [by('factory', Math.round(row.power * 100), Math.round(next.power * 100), '%')];
    if (row.role === 'research') return [by('research', Math.round(row.power * 100), Math.round(next.power * 100), '%')];
    return (SERVICES[row.role] ?? []).map(id => { const s = rowOf('services', id); return by(SIGNS[id] ?? id, perOf(s, row.power), perOf(s, next.power)); });
  }
  // Robots of the core
  function helpers() {
    if (!robots.level && !blueprints.knows('robots', '1')) return hidden(1, tr('Vylepšení'));
    const now = levelRow(robots.level), { next } = robots, look = { as: 'tile', group: tr('Robůtci'), icon: ROBOT };
    if (!next) return [{ ...look, name: nameOf('robots', now), about: tr('Výš už to nejde'), cost: [], can: true, fitted: tr('NEJVYŠŠÍ'), run: () => false }];
    const cost = costOf(next, data), can = canPay(cost), by = (id, k, by = 1, unit = '') => ({ id, now: Math.round((now?.[k] ?? 0) * by * 10) / 10, next: Math.round(next[k] * by * 10) / 10, most: next[k] * by, unit });
    return [{ ...look, name: nameOf('robots', next), cost, can, plus: now ? tr('Rychlejší stavba, odtah z větší dálky') : tr('Stavějí ze skladu a umí odtah'), limit: cost.reduce((n, c) => n + c.need, 0) > data.max_store + data.max_cargo && tr('Na tolik materiálu chce větší sklad'), gain: () => ({ list: [by('robot', 'count'), by('wrench', 'speed', 1, '×'), by('range', 'tow', 0.1, ' m')] }), run() {
      if (!can) return false;
      pay(cost, data); robots.load(robots.level + 1); base.welcome();
    } }];
  }
  function raise({ row, block }) {
    const top = highest(row);
    if (top < 2) return [];
    const look = { as: 'tile', group: tr('Vylepšení'), icon: wholeBlock(row), plus: plusOf(row, data.max_store), cost: [], can: true, run: () => false };
    if (base.raising(block)) return [{ ...look, name: tr('Úroveň ') + (row.level + 1), ...(able() ? { fitted: tr('CHCE MATERIÁL'), about: tr('Bere si ho ze skladu, nebo ho dones lodí') } : { fitted: tr('STAVÍ SE') }) }];
    if (row.level >= top) return [{ ...look, name: tr('Úroveň ') + row.level, plus: '', about: tr('Výš už to nejde'), fitted: tr('NEJVYŠŠÍ') }];
    const cost = costOf(raised(row, row.level + 1), data);
    return [{ ...look, name: tr('Úroveň ') + (row.level + 1), pin: nameOf('blocks', row) + ' ' + (row.level + 1), cost, can: able() || canPay(cost), gain: () => ({ list: growing(row) }), run: () => base.raise(block, cost) }];
  }
  // The jump drive (drive.js): its next stage, which waits for its shard, and all shards. Once it is whole, the way home
  function driving({ row, block }) {
    const { drive, shards, jump } = home, all = rowsOf('drive'), { next, built } = drive, where = s => nameOf('zones', rowOf('zones', String(s.zone)));
    const shard = (s, i) => ({ as: 'tile', group: tr('Střepy'), icon: shards.has(s.zone) ? 'shard-' + s.id : undefined, sign: 'shard', name: tr('Střep ') + s.id, tag: tr('PÁSMO ') + s.zone, about: where(s), cost: [], can: shards.has(s.zone), fitted: i < built && tr('V JÁDRU'), run: () => false }), list = all.map(shard);
    if (!next) return [{ as: 'tile', group: tr('Pohon je hotový'), icon: wholeBlock(row), name: tr('Skočit domů'), cost: [], can: true, run: jump }, ...list];
    const look = { as: 'tile', group: tr('Pohon'), icon: wholeBlock(row), name: stageName(built + 1), about: tr('Střep a díly z továrny') };
    if (base.raising(block)) return [{ ...look, cost: [], can: true, run: () => false, ...(able() ? { fitted: tr('CHCE MATERIÁL'), about: tr('Bere si ho ze skladu, nebo ho dones lodí') } : { fitted: tr('STAVÍ SE') }) }, ...list];
    const cost = costOf(raised(row, row.level + 1), data), has = shards.has(next.zone);
    return [{ ...look, pin: nameOf('blocks', row) + ' ' + (built + 1), cost, can: has && (able() || canPay(cost)), why: has ? '' : tr('Chybí střep: {0}', where(next)), run: () => has && base.raise(block, cost) }, ...list];
  }
  // What the sensor looks for
  const many = n => n ? n + (n === 1 ? tr(' MÍSTO') : n < 5 ? tr(' MÍSTA') : tr(' MÍST')) : tr('NIC');
  const looking = mark => { const on = mark.block.seeks === SIGNAL; return { as: 'tile', group: tr('Hledat'), sign: 'scan', name: tr('Signál blueprintu'), cost: [], can: true, fitted: on && tr('HLEDÁ SE'), tag: many(sensor.count(mark, SIGNAL)), about: on ? tr('Přestat hledat') : tr('Ukáže směr a zhruba vzdálenost'), run() { sensor.seek(mark.block, SIGNAL); sfx.play(on ? 'lock-search' : 'lock-on'); } }; };
  const shardAhead = mark => { const on = mark.block.seeks === SHARD; return home?.shards.next ? [{ as: 'tile', group: tr('Hledat'), icon: 'shard-' + home.shards.next.stage, sign: 'shard', name: tr('Další střep'), cost: [], can: true, fitted: on && tr('HLEDÁ SE'), about: on ? tr('Přestat hledat') : tr('Ukáže směr k dalšímu střepu'), run() { sensor.seek(mark.block, SHARD); sfx.play(on ? 'lock-search' : 'lock-on'); } }] : []; };
  const seeking = mark => [...shardAhead(mark), looking(mark), ...rowsOf('materials').map(m => { const on = mark.block.seeks === m.id; return { as: 'tile', group: tr('Hledat'), icon: m.ore, sign: m.id, name: nameOf('materials', m), cost: [], can: true, fitted: on && tr('HLEDÁ SE'), tag: many(sensor.count(mark, m.id)), about: rarityName(m.rarity) + (on ? tr(', přestat hledat') : tr(', ukáže cestu k nejbližšímu')), tone: rowOf('rarities', m.rarity)?.color, run() { sensor.seek(mark.block, m.id); sfx.play(on ? 'lock-search' : 'lock-on'); } }; })];
  // The research centre. Clicking puts a blueprint into the queue or takes it out
    function pictureOf(b) {
    const { kind, row } = thingOf(b);
    return { sign: signOf(b), icon: !row ? undefined : kind === 'room' ? wholeBlock(row) : kind === 'part' ? row.part : kind === 'robots' ? ROBOT : kind === 'site' ? row.id === 'ring' ? 'ring-icon' : sites.icon : undefined };
  }
  function studying() {
    const { studied, queued, waiting, partly, known, unknown } = blueprints.lists, tile = (b, group, more) => ({ as: 'tile', group, ...pictureOf(b), name: blueprintName(b), cost: [], can: true, run: () => blueprints.toggle(b.id), ...more }), able = b => b.opens !== 'room' || !!costOf(thingOf(b).row, data).length;
    const all = [
      ...studied.map(b => ({ as: 'gauge', group: tr('Zkoumá se'), sign: 'research', name: blueprintName(b), cost: [], can: true, full: blueprints.part, after: 0, text: clock(b.left), fitted: tr('BĚŽÍ'), run: () => false })),
      ...queued.map((b, i) => tile(b, tr('Ve frontě'), { tag: i + 2 + '.  ' + clock(b.left), about: tr('Vyřadit z fronty') })),
      ...waiting.map(b => tile(b, tr('Čeká na výzkum'), { tag: clock(b.left), about: tr('Začít zkoumat') })),
      ...partly.map(b => tile(b, tr('Úlomky'), { tag: b.got + '/' + b.pieces, about: tr('Chybí ') + (b.pieces - b.got) + (b.pieces - b.got === 1 ? tr(' úlomek') : tr(' úlomky')), run: () => false }))
    ];
    return [
      ...(all.length ? all : [{ sign: 'scan', name: tr('Naskenuj ve vesmíru úlomky'), cost: [], can: true, run: () => false }]), ...hidden(unknown, tr('Nenalezené')),
      ...known.map(b => ({ as: 'good', group: tr('Umím'), ...pictureOf(b), name: blueprintName(b), about: able(b) ? tr('Vyzkoumáno') : tr('Zatím nejde postavit'), cost: [], can: true, run: () => false }))
    ];
  }
  const turnTo = name => { sub = name; at = 0; };   // of a factory
  function work(role, mark) {
    if (role === 'storage') return goods();
    if (role === 'research') return studying();
    if (role === 'drive') return home ? driving(mark) : [];
    if (role === 'factory') return shop()?.rows(lineKey(mark.block), turnTo) ?? [];
    if (!role) return [...goods(), ...scanning(), ...helpers(), ...(sites.list.length ? [further('mining', { icon: 'ring-icon' }, tr('Těžba'))] : []), adorning('base'), { as: 'tile', sign: 'nitro', name: tr('Odletět'), cost: [], can: true, run: base.leave }];
    const services = (SERVICES[role] ?? []).flatMap(service), ship = { as: 'tile', icon: role === 'armory' ? 'gatling' : pilot.body.sprite, name: role === 'armory' ? tr('Zbraně') : tr('Vylepšit loď'), cost: [], can: true, run: enter };
    return role === 'armory' ? [ship, ...services] : [ship, further('levels', { sign: 'nitro' }, tr('Schopnosti a výbava')), adorning('ship'), ...sizing(), ...giveUp(works.find(w => w.key === 'size')), ...services];
  }
  function rowsAt(mark) {
    if (mark.place) return hanging(mark);
    if (mark.kind === 'mount') {
      const { kinds } = mark.mount, away = [...new Set(kinds.map(SELLER))].filter(role => role && !has(role));
      const sold = choices(mark.mount).filter(p => sells(p.part)), row = p => rowsOf('parts').find(r => r.part === p.id), known = p => mark.mount.part && p.id === partOf(mark.mount.part) || blueprints.knows('part', row(p)?.id), groups = [...new Set(sold.map(p => p.part))];
      return [
        ...raising(mark.mount),
        ...groups.flatMap(kind => { const all = sold.filter(p => p.part === kind); return [...all.filter(known).flatMap(p => fitting(mark.mount, p)), ...hidden(all.filter(p => !known(p) && costOf(row(p), data).length).length, kindName(kind))]; }), ...giveUp(workAt(mark.key)), ...takingOff(mark.mount),
        ...away.map(role => { const room = roomOf(role), found = room && blueprints.knows('room', room.id); return { icon: found ? room.part : undefined, sign: found ? SIGNS[role] : 'unknown', name: found ? tr('Chybí ') + nameOf('blocks', room).toLowerCase() : tr('Chybí neznámá místnost'), cost: [], can: false, run: () => false }; })
      ];
    }
    if (sub === 'mining') return mining();
    if (sub === 'levels') return climb();
    if (sub === 'targets') return shop()?.targets(lineKey(mark.block)) ?? [];
    if (sub === 'endless') return shop()?.endless(lineKey(mark.block), turnTo) ?? [];
    const { role } = mark.row;
    return [...(role === 'sensor' ? seeking(mark) : role === 'turret' ? [] : work(role, mark)), ...(role && role !== 'drive' ? raise(mark) : [])];
  }
  function list() {
    measureStore();
    marks = pointed();
    const mark = marks.find(m => m.key === open);
    if (!mark) open = '';
    if (!marks.some(m => m.key === lit)) lit = marks[0]?.key ?? '';
    rows = mark ? rowsAt(mark) : [];
    at = Math.max(0, Math.min(at, rows.length - 1));
    const row = rows[at], g = row?.gain?.();
    tryOn(row?.next ?? null);
    decor.look(dress, open, row?.hang ?? null);
    gain = g?.list.length ? { key: open + sub + at + g.list.map(l => l.next).join(), about: g.close ? { ...mark, w: mark.w * g.close, h: mark.h * g.close } : mark, ...g } : null;
    Object.assign(data.dock, { title: sub ? { mining: tr('Těžba'), levels: tr('Schopnosti a výbava'), targets: tr('Vyrobit na stavbu'), endless: tr('Vyrábět pořád') }[sub] : mark?.name ?? '', icon: sub === 'mining' ? 'ring-icon' : mark?.kind === 'block' ? wholeBlock(mark.row) : null, help: sub || mark?.kind !== 'block' ? '' : roomHelp(mark.row), panel: !!mark, lit, rows, at, tree: row?.tree?.() ?? null });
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
  function close() { open = sub = ''; at = 0; }
  // The detail of the ship and back
  function enter() { close(); detail = true; lit = ''; base.peek(true); }
  function adorn(side) { close(); dress = side; detail = side === 'ship'; lit = ''; base.peek(detail); }
  function pick(key) {
    const mark = marks.find(m => m.key === key);
    if (!mark) { back(); return; }
    lit = key;
    open = key; sub = ''; at = Math.max(0, rowsAt(mark).findIndex(r => r.fitted));
    list();
  }
  function back() {
    if (sub) { sub = ''; at = 0; } else if (open) close(); else if (detail || dress) { detail = false; dress = ''; lit = ''; base.peek(false); } else return base.leave();
    list();
  }
  // Arrows: the nearest mark that way. In an open list the UI moves (ui/panel.js)
  function move(dx, dy) {
    if (!open) {
      const now = marks.find(m => m.key === lit) ?? marks[0], way = m => (m.x - now.x) * dx + (m.y - now.y) * dy, off = m => Math.abs((m.x - now.x) * dy) + Math.abs((m.y - now.y) * dx);
      lit = marks.filter(m => way(m) > 2 && way(m) * 2 > off(m)).sort((a, b) => way(a) + off(a) * 2 - way(b) - off(b) * 2)[0]?.key ?? now.key;
    }
    list();
  }
  data.dock = {
    marks: [], lit: '', panel: false, title: '', rows: [], at: 0,
    use() { if (!open) { if (lit) pick(lit); else move(0, 0); return true; } const row = rows[at], ok = row?.run() !== false; if (ok && row?.cost.length) pins?.made(row); if (on) list(); return ok; },
    look(key) { if (!open && key !== lit) { lit = key; list(); } },
    hover(i) { if (rows[i] && i !== at) { at = i; list(); } },
    shift, pick, move, back, leave: base.leave
  };
  const spot = (x, y) => { const p = camera.toScreen(x, y); return [p.x / camera.w, p.y / camera.h]; };
  // What the camera shows: the whole base, a module beside its list, or the ship
  function aim() {
    const mark = marks.find(m => m.key === open), side = open ? detail ? ASIDE - 10 : ASIDE : 0;
    let x = ship.x - base.at.x, y = ship.y - base.at.y, zoom = Math.min(6, camera.h * (open ? 0.23 : 0.27) / ship.r);
    if (!detail && mark) ({ x, y } = mark), zoom = Math.min(2.5, camera.h * 0.5 / Math.max(mark.w, mark.h));
    else if (!detail) {
      const { frame } = base, w = frame.w + EDGE * 2, h = frame.h + EDGE * 2;
      x = frame.x - base.at.x; y = frame.y - base.at.y; zoom = Math.min(rowOf('films', 'dock').zoom, camera.w / w, camera.h / h);
    }
    eye.x = base.at.x + x - side / zoom; eye.y = base.at.y + y;
    camera.zoomTo(zoom);
  }
  // The ship with the parts in the making, seen under it
  function outlined(parts) {
    const { hull } = pilot.build, next = parts.reduce((build, { key, id }) => ({ ...build, parts: fit(build, key, id, spriteOf(id)?.part === 'wing').parts }), pilot.build).parts, key = hull + JSON.stringify(next);
    if (key === planned) return;
    planned = key;
    makeSprite(wholeSprite(PLAN, 'Ship with parts in the making', hullOf(hull), next, { turns: 4 }));
    stage.gfx.prepare([PLAN]);
  }
  // The detail: a dark floor under the ship
  function light(g) {
    const { x, y } = base.at, { half, top } = base.bay;
    g.layer('dock-floor', { z: -200 });
    g.rect(x - half - 2, y + top - 2, half * 2 + 4, 52 - top, FLOOR, { alpha: 0.92 * shade });
    const parts = works.filter(w => !loose(w.key));
    if (parts.length) { outlined(parts); g.layer('dock-plan', { z: -150 }); g.sprite(PLAN, ship.x, ship.y, { rot: ship.rot, alpha: (0.35 + 0.4 * Math.max(...parts.map(filled))) * shade, flash: 0.35, flashColor: '#3fdc78' }); }
    if (trial) { g.layer('ship'); g.sprite(TRIAL, ship.x, ship.y, { rot: ship.rot }); ship.decor?.(g, { sprite: TRIAL, x: ship.x, y: ship.y, rot: ship.rot, time: stage.time }); }
  }
  function shut() { on = detail = false; dress = ''; decor.look('', '', null); shade = 0; trial = null; gain = null; close(); lit = ''; base.peek(false); }
  const stash = (id, n) => { measureStore(); n = Math.max(0, Math.min(n, data.max_store - data.stored)); data.store[id] = (data.store[id] ?? 0) + n; data.stored += n; return n; };
  return {
    // How a blueprint looks in a list: { sign, icon }
    pictureOf,
    // Before every picture, the camera moves
    draw(g) {
      if (shade > 0 && base.at) light(g);
      if (!on) return;
      const { x, y } = base.at, about = gain && (detail ? { x: ship.x - x, y: ship.y - y, w: 2 * Math.max(...marks.map(m => (trial && m.key === open ? trial.box : m)).map(m => Math.abs(m.x + x - ship.x) + m.w / 2)), h: 0 } : gain.about), size = camera.zoom / camera.h;
      data.dock.marks = marks.map(all => {
        const m = trial && all.key === open ? { ...all, ...trial.box, on: true } : all, [u, v] = spot(x + m.x, y + m.y);
        return { key: m.key, kind: m.kind, apart: dress === 'base', name: m.name, sign: m.sign, on: m.on, duty: m.duty, x: u, y: v, w: m.w * camera.zoom / camera.w, h: m.h * size };
      });
      data.dock.gain = gain && { ...gain, at: spot(x + about.x, y + about.y), r: Math.max(about.w, about.h) / 2 * size, from: gain.from ? spot(...gain.from) : spot(x + about.x, y + about.y) };
    },
    // The storage of the base, also while the ship is away: how much it can still take, and putting something there, which returns how much of it fitted in
    get room() { measureStore(); return data.max_store - data.stored; },
    store: stash,
    // Supplies that a room fills: [{ id, part: how full, 0 to 1, can: it can be paid }]
    offers: role => (SERVICES[role] ?? []).flatMap(id => service(id).map(s => ({ id, part: s.full, can: s.can }))),
    // Has a factory, a block of the plan, something to make?
    making: block => !!shop()?.busy(block),
    // Materials [{ id, n }] of something that was given up
    giveBack,
    // Things made by hand that are not finished, for the saved game, and what they need, as in base.js
    get works() { return works; }, set works(all) { works = (all ?? []).filter(w => w.key && w.id && w.need && w.got).map(w => ({ ...w })); },
    get needs() { return works.map(w => { const m = marks.find(m => m.key === w.key); return { x: m ? m.x + base.at.x : ship.x, y: m ? m.y + base.at.y - m.h / 2 : ship.y - ship.r, cost: missing(w).map(c => ({ ...c, held: (data[c.id] ?? 0) >= 1 })) }; }); },
    // Are rooms of the base what is pointed at?
    get yard() { return on && !detail && !dress; },
    // Is the ship looked at, not the base?
    get detail() { return on && detail; },
    // What a room would make possible, for the build mode: [{ id: of a sign, name } or { id, now, next, unit }]
    adds: row => use(row).list,
    // Is the ship drawn here with another part?
    get trying() { return !!trial; },
    // The largest size that was paid, for the saved game
    get grown() { return grown; }, set grown(n) { grown = n; },
    reset() { shut(); grown = 0; works = []; planned = ''; sizeKey = ''; data.store = {}; data.stored = data.max_store = 0; },
    // The ship has come, or it is leaving. The list of the core is open at once, on putting everything from the hold into the storage
    open() { on = true; detail = false; dress = ''; close(); lit = ''; serve(); list(); const core = marks.find(m => m.row && !m.row.role); if (core) { pick(core.key); at = 0; list(); } aim(); camera.follow(eye, { smooth: 5, now: false }); },
    close: shut,
    update(dt) {
      shade = Math.max(0, Math.min(1, shade + (detail ? dt : -dt) * 4));
      if (!on) return;
      if (works.length) make(dt);
      if ((wait -= dt) <= 0) { wait = 0.1; list(); }
      aim();
    }
  };
}
