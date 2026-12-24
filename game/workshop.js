// What the dock offers in a factory (factory.js): orders in its queue, what it makes all the time, goods the mining beam already brings ore for, and things to be built: parts, rooms and upgrades the player has the blueprint for. Choosing one of those orders everything that is still missing for it.
// The tree of the chosen thing is data.dock.tree, drawn by ui/tree.js: { name, columns: [[{ id, name, color, icon, need, have, soon: what is being made, from: [ids] }]] of ore, processed ore and assemblies }
import { rowsOf, spriteOf } from 'engine';
import { nameOf, partName, upgradeName } from '../data/names.js';
import { partsOfGood, pictureOf, wareName, wareOf, isGood } from '../data/wares.js';
import { TOP, atPart, levelOf, lineOf, partOf, priceOf, upgradeOf } from '../ships/levels.js';
import { rankOf, sizeOf, sizeRows } from '../ships/sizes.js';
import { SIGNS } from './blueprints.js';
import { stageName } from './drive.js';
import { columnsOf, lineKey, oresOf } from './factory.js';
import { highest, raised } from './levels.js';
import { plusOf } from './plus.js';
import { costOf } from './price.js';
import { ABILITIES, TOOLS } from './owned.js';
import { ROBOT } from './robot.js';
import { wholeBlock } from './turrets.js';
import { tr } from '../lang/index.js';

const ONCE = r => !['storage', 'factory', 'multi', 'turret'].includes(r.role);   // rooms that are built only once
const BACK = '#03110a';   // behind the picture of what a factory makes
export const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

// grown() = the largest size of the ship that was paid
export function createWorkshop({ data, sfx }, { factory, blueprints, owned, robots, pilot, base, sites, grown }) {
  // --- The tree
  function tree(name, goals, fresh) {
    const have = id => factory.held(id) + (goals[id] && !fresh ? factory.coming(id) : 0), { need } = factory.plan(goals, have, fresh);
    return { name, columns: columnsOf(need).map(list => list.map(w => ({ id: w.id, name: wareName(w.id), color: w.color, icon: pictureOf(w), need: need[w.id], have: factory.held(w.id), soon: isGood(w.id) ? factory.coming(w.id) : 0, made: fresh && !!goals[w.id], from: isGood(w.id) ? partsOfGood(w).map(([id]) => id) : [] }))) };
  }
  const short = lacks => tr('Chybí ') + lacks.map(l => wareName(l.id).toLowerCase() + ' ' + l.n).join(', ');
  // --- Orders of one factory, line = its line
  function orders(line) {
    const { list, loop } = line, [now, ...later] = list, name = o => wareName(o.id) + (o.loop ? tr(' pořád') : ' ' + (o.all - o.n) + '/' + o.all), group = tr('Vyrábí se'), { lacks } = line;
    return [
      ...(now ? [{ as: 'gauge', group, sign: now.id, color: wareOf(now.now)?.color, name: name(now), cost: [], can: true, full: now.part, after: 0, text: clock(now.left), fitted: line.full ? tr('SKLAD PLNÝ') : tr('BĚŽÍ'), about: tr('Teď: ') + wareName(now.now).toLowerCase(), run: () => false }] : []),
      ...(!now && loop ? [{ as: 'gauge', group, sign: loop, color: wareOf(loop)?.color, name: wareName(loop) + tr(' pořád'), cost: [], can: true, full: 0, after: 0, text: '', fitted: tr('ČEKÁ'), why: lacks.length ? short(lacks) + tr(' ve skladu') : '', run: () => false }] : []),
      ...(now && !now.loop ? [{ sign: 'cargo', name: tr('Zrušit, vrátit materiál'), cost: [], can: true, run: () => line.cancel(now.order) }] : []),
      ...(loop ? [{ sign: 'cargo', name: now && !now.loop ? tr('Pak už ne: ') + wareName(loop).toLowerCase() + tr(' pořád') : tr('Zastavit'), cost: [], can: true, run() { line.loop = ''; } }] : []),
      ...later.map(o => ({ as: 'good', group: tr('Ve frontě'), icon: pictureOf(wareOf(o.id)), sign: o.id, name: wareName(o.id) + ' ' + o.all + '×', count: o.all, tag: clock(o.left), about: tr('Zrušit, vrátit materiál'), cost: [], can: true, run: () => line.cancel(o.order) }))
    ];
  }
  // --- Goods. Those with ore too tough for the beam are not shown yet. more(good) = the rest of its tile
  function goods(more) {
    const all = rowsOf('goods'), known = g => factory.held(g.id) > 0 || oresOf(factory, g.id).every(m => (m.beam ?? 1) <= owned.level('beam')), rest = all.filter(g => !known(g)).length;
    return [
      ...[1, 2].flatMap(layer => all.filter(g => Number(g.layer) === layer && known(g)).map(g => ({ as: 'good', group: layer === 1 ? tr('Fabrikáty') : tr('Polotovary'), icon: pictureOf(g), sign: g.id, name: wareName(g.id), tag: 'x' + factory.held(g.id), ready: factory.held(g.id) > 0, cost: [], recipe: partsOfGood(g).map(([id, need]) => ({ id, need })), can: true, tree: () => tree(wareName(g.id), { [g.id]: 1 }, true), ...more(g) }))),
      ...(rest ? [{ as: 'good', group: tr('Polotovary'), sign: 'unknown', name: tr('Další'), tag: rest + '×', about: tr('Chtějí rudu pro lepší těžičku'), cost: [], can: false, run: () => false }] : [])
    ];
  }
  // One piece by one click
  const single = line => g => { const p = factory.plan({ [g.id]: 1 }, factory.held, true), can = !p.lacks.length; return { can, why: can ? '' : short(p.lacks), about: tr('Vyrobit 1, ') + clock(line.seconds(p.steps)), run() { if (!line.order(g.id)) return false; sfx.play('part-install', { vol: 0.6 }); } }; };
  // All the time, until it is stopped. done() = one was chosen
  const endless = (line, done) => g => ({ fitted: line.loop === g.id && tr('POŘÁD'), about: line.loop === g.id ? tr('Zastavit') : tr('Vyrábět, dokud je z čeho. Bere jen ze skladu'), run() { line.loop = line.loop === g.id ? '' : g.id; sfx.play('part-install', { vol: 0.6 }); done(); } });
  // --- Things to be built
  function target(line, group, name, row, look) {
    const cost = costOf(row, data), goals = Object.fromEntries(cost.map(c => [c.id, c.need]));
    if (!cost.some(c => isGood(c.id))) return [];
    const have = id => factory.held(id) + factory.coming(id), all = cost.reduce((n, c) => n + c.need, 0), there = cost.reduce((n, c) => n + Math.min(c.need, c.have), 0), missing = cost.filter(c => isGood(c.id) && have(c.id) < c.need), p = factory.plan(goals, id => factory.held(id) + (goals[id] ? factory.coming(id) : 0));
    return [{ as: 'good', group, ...look, name, cost: [], recipe: cost, can: true, tag: there < all ? there + '/' + all : tr('MÁŠ'), ready: there >= all, why: missing.length && p.lacks.length ? short(p.lacks) : '', about: there >= all ? tr('Všechno máš') : missing.length ? tr('Vyrobit chybějící, ') + clock(line.seconds(p.steps)) : tr('Vyrábí se'), tree: () => tree(name, goals), run() {
      // Simple goods first. What the thing itself needs is not used up for the others
      const made = missing.reduce((n, c) => n + line.order(c.id, c.need - have(c.id), goals), 0);
      if (!made) return false;
      sfx.play('part-install', { vol: 0.6 });
    } }];
  }
  function targets(line) {
    const { knows } = blueprints, { build } = pilot, stand = new Set(base.roles), up = tr('Vylepšení');
    const raises = new Map();   // the next level of parts on the ship, each once
    for (const id of Object.values(build.parts)) { const line = lineOf(id), level = levelOf(id) + 1, row = rowsOf('parts').find(r => r.part === partOf(id)); if (line && row && level <= TOP && upgradeOf(line, level) && knows('upgrade', line + '-' + level)) raises.set(atPart(id, level), priceOf(upgradeOf(line, level), row)); }
    return [
      ...rowsOf('parts').filter(r => spriteOf(r.part) && knows('part', r.id)).flatMap(r => target(line, tr('Díly lodi'), nameOf('parts', r), r, { icon: r.part })),
      ...[...raises].flatMap(([id, row]) => target(line, up, partName(id), row, { icon: id })),
      ...[...TOOLS, ...ABILITIES].filter(of => owned.has(of) && owned.level(of) < TOP && knows('upgrade', of + '-' + (owned.level(of) + 1))).flatMap(of => target(line, up, upgradeName(of, owned.level(of) + 1), priceOf(upgradeOf(of, owned.level(of) + 1)), { sign: SIGNS[of] })),
      ...sizeRows().filter(r => rankOf(r.id) > Math.max(grown(), rankOf(sizeOf(build.hull))) && knows('size', r.id)).flatMap(r => target(line, tr('Velikost lodi'), nameOf('sizes', r), r, { icon: pilot.body.sprite })),
      ...rowsOf('blocks').filter(r => r.role && r.role !== 'corridor' && spriteOf(r.part) && knows('room', r.id) && !(ONCE(r) && stand.has(r.role))).flatMap(r => target(line, tr('Základna'), nameOf('blocks', r), base.next(r), { icon: wholeBlock(r) })),
      ...base.modules.filter(m => m.row.role && m.row.level < highest(m.row)).filter((m, i, all) => all.findIndex(o => o.row.id === m.row.id && o.row.level === m.row.level) === i).flatMap(m => target(line, tr('Základna'), m.row.role === 'drive' ? stageName(m.row.level) : nameOf('blocks', m.row) + ' ' + (m.row.level + 1), raised(m.row, m.row.level + 1), { icon: wholeBlock(m.row), plus: plusOf(m.row, data.max_store) })),
      ...(robots.next && (robots.level || knows('robots', '1')) ? target(line, tr('Základna'), nameOf('robots', robots.next), robots.next, { icon: ROBOT }) : []),
      ...rowsOf('sites').filter(r => knows('site', r.id)).flatMap(r => target(line, tr('Základna'), nameOf('sites', r), r, { icon: r.id === 'ring' ? 'ring-icon' : sites.icon }))
    ];
  }
  // What a factory works on: the good that was ordered, not a step on the way to it. on = it is just made, not waiting for ore or for room in the storage
  function making(block) { const line = factory.at(lineKey(block)), id = line.queue[0]?.id ?? line.loop, good = id && wareOf(id); return good ? { good, on: line.queue.length > 0 && !line.full } : null; }
  return {
    making,
    // Over every factory that has something to make: a picture of it, dimmed while it waits
    draw(g) {
      if (!base.at) return;
      for (const m of base.modules) {
        const now = m.row.role === 'factory' && making(m.block);
        if (!now) continue;
        const x = base.at.x + m.x, y = base.at.y + m.y;
        g.layer('factory-signs', { z: 535 });
        g.rect(x - 12, y - 12, 24, 24, BACK, { alpha: 0.85 });
        g.sprite(pictureOf(now.good), x, y, { scale: 2, alpha: now.on ? 1 : 0.4 });
      }
    },
    busy: block => factory.at(lineKey(block)).busy,
    // key = of the factory. open(sub) = opens another list of it, '' = back to this one
    rows(key, open) { const line = factory.at(key); return [...orders(line), { as: 'tile', sign: 'build', name: tr('Vyrobit na stavbu'), about: tr('Vše, co chybí na díl nebo místnost'), cost: [], can: true, run: () => open('targets') }, { as: 'tile', sign: 'factory', name: tr('Vyrábět pořád'), about: tr('Jeden výrobek stále dokola'), cost: [], can: true, run: () => open('endless') }, ...goods(single(line))]; },
    endless: (key, open) => goods(endless(factory.at(key), () => open(''))),
    targets(key) { const all = targets(factory.at(key)); return all.length ? all : [{ sign: 'scan', name: tr('Nejdřív vyzkoumej blueprint'), cost: [], can: true, run: () => false }]; }
  };
}
