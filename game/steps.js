// The way through the game, one short line in the HUD and in the dock once the base stands: always a single goal, from the scanner over weapons and robots to the jump drive and its five shards. Nothing has to be done in this order, a step that is done already is skipped, and one that was undone comes back. Before the base stands the goal is to build it (base.js)
// The HUD reads data.step: null | { sign, text, cost: [{ id, have, need }] }, drawn by ui/goal.js
import { rowOf, rowsOf } from 'engine';
import { nameOf } from '../data/names.js';
import { isGood } from '../data/wares.js';
import { levelOf, partOf, priceOf, upgradeOf } from '../ships/levels.js';
import { rankOf, sizeOf } from '../ships/sizes.js';
import { oresOf } from './factory.js';
import { lacks } from './gates.js';
import { raised } from './levels.js';
import { costOf } from './price.js';
import { SHARD } from './sensor.js';
import { tr } from '../lang/index.js';

const EVERY = 0.3;   // seconds between looks at what is done
const ROOMS = { research: ['VÝZKUMNÉ CENTRUM', 'research'], factory: ['TOVÁRNU', 'factory'], armory: ['ZBROJNICI', 'cannon'], hangar: ['HANGÁR', 'wrench'], sensor: ['SENZOR', 'sensor'], drive: ['SKOKOVÉ JÁDRO', 'drive'] };   // what to build, and its sign

// home = { drive: from drive.js, shards: from shards.js, over(): has the player been home already }
export function createSteps({ data }, { base, blueprints, owned, pilot, robots, factory, home }) {
  let wait = 0;
  const step = (sign, text, cost = []) => ({ sign, text, cost });
  const roomRow = role => rowsOf('blocks').find(r => r.role === role && costOf(r, data).length);
  const parts = id => rowsOf('parts').find(r => r.id === id);
  // The way to a blueprint: its fragments, the research centre, research. null = it is known
  function learnt(kind, id, name) {
    if (blueprints.knows(kind, id)) return null;
    const { lists } = blueprints, of = list => list.find(b => b.opens === kind && b[kind] === id);
    if (of([...lists.studied, ...lists.queued])) return step('research', tr('ZKOUMÁ SE: ') + name);
    if (of(lists.waiting)) return step('research', tr('DEJ ZKOUMAT V CENTRU: ') + name);
    const row = rowsOf('blueprints').find(b => b.opens === kind && b[kind] === id);
    return step('scan', tr('NASKENUJ ÚLOMKY [T]: {0} {1}/{2}', name, of(lists.partly)?.got ?? 0, row.pieces));
  }
  // Something that is paid, goods for it have to be made first
  function paid(sign, text, row, what) { const cost = costOf(row, data); return step(sign, cost.some(c => isGood(c.id) && c.have < c.need) ? tr('VYROB V TOVÁRNĚ NA ') + what : text, cost); }
  function room(role) {
    if (base.blocks.some(b => b.role === role)) return null;
    const row = roomRow(role), [word, sign] = ROOMS[role], name = tr(word);
    if (!row) return null;
    return base.roles.includes(role) ? step(sign, tr('DOSTAV ') + name) : paid(sign, tr('POSTAV {0} [B]', name), row, name);
  }
  const known = (role, name) => { const row = roomRow(role); return row && learnt('room', row.id, name); };
  const beam = level => owned.level('beam') >= level ? null : learnt('upgrade', 'beam-' + level, tr('TĚŽIČKA ') + 'I'.repeat(level)) ?? paid('beam', tr('VYLEPŠI TĚŽIČKU V HANGÁRU'), priceOf(upgradeOf('beam', level)), tr('TĚŽIČKU ') + 'I'.repeat(level));
  // The first weapon, and the armoury where it is fitted
  function weapon() {
    if (['cannon', 'rockets'].some(id => pilot.abilities[id])) return null;
    return learnt('part', 'cannon', tr('KANÓN')) ?? known('armory', tr('ZBROJNICE')) ?? room('armory') ?? paid('cannon', tr('NASAĎ KANÓN VE ZBROJNICI'), parts('cannon'), tr('KANÓN'));
  }
  function crew() {
    if (robots.level || !robots.next) return null;
    return learnt('robots', '1', tr('ROBŮTCI')) ?? paid('robot', tr('KUP ROBŮTKY V SÍDLE'), robots.next, tr('ROBŮTKY'));
  }
  // --- What the zone of a shard needs (gates.js), one thing after another
  function shield(level) {
    const row = parts('shield'), now = Math.max(0, ...Object.values(pilot.build.parts).filter(id => id && partOf(id) === 'shield').map(levelOf));
    if (now >= level) return null;
    if (!now) return learnt('part', 'shield', tr('JÁDRO ŠTÍTU')) ?? paid('hp', tr('NASAĎ JÁDRO ŠTÍTU V HANGÁRU'), row, tr('JÁDRO ŠTÍTU'));
    const name = tr('ŠTÍT ') + 'I'.repeat(now + 1);
    return learnt('upgrade', 'shield-' + (now + 1), name) ?? paid('hp', tr('VYLEPŠI ŠTÍT V HANGÁRU'), priceOf(upgradeOf('shield', now + 1), row), name);
  }
  function middle() { return rankOf(sizeOf(pilot.build.hull)) >= rankOf('middle') ? null : learnt('size', 'middle', tr('VÝPRAVNÁ LOĎ')) ?? paid('wrench', tr('ZVĚTŠI LOĎ V HANGÁRU'), rowOf('sizes', 'middle'), tr('VÝPRAVNOU LOĎ')); }
  const READY = { weapon, 'shield-1': () => shield(1), 'shield-2': () => shield(2), 'shield-3': () => shield(3), middle };
  function ready(zone) {
    if (!lacks(zone, pilot.build).missing.length) return null;
    for (const z of rowsOf('zones').filter(z => z.from <= zone.from).sort((a, b) => a.from - b.from)) { const first = READY[z.needs]?.(); if (first) return first; }
    return null;
  }
  // --- Stages of the jump drive
  function hunting(stage, n) {
    const { next } = home.shards, zone = rowOf('zones', String(stage.zone)), place = nameOf('zones', zone).toUpperCase();
    if (next?.loose) return step('shard', tr('SEBER {0}. STŘEP: {1}', n, place));
    const boss = next?.boss && rowsOf('guardians').find(g => g.zone === String(stage.zone));   // it lets in only a ship with a part of its own (lairs.js)
    return ready(zone) ?? (boss ? READY[boss.needs]?.() : null) ?? known('sensor', tr('SENZOR')) ?? room('sensor') ?? (base.modules.some(m => m.row.role === 'sensor' && m.block.seeks === SHARD) ? null : step('sensor', tr('NASTAV SENZOR NA DALŠÍ STŘEP'))) ?? step('shard', next?.boss ? tr('{0}. STŘEP MÁ {1}: {2}', n, next.boss.toUpperCase(), place) : tr('{0}. STŘEP DRŽÍ HLAVNÍ BÁZE: {1}', n, place));
  }
  function drive() {
    const { module, built, next, whole } = home.drive, n = built + 1;
    if (whole) return home.over() ? null : step('drive', tr('VRAŤ SE NA ZÁKLADNU, SKOČÍŠ DOMŮ'));
    if (!next) return null;
    if (!home.shards.has(next.zone)) return hunting(next, n);
    if (base.raising(module.block)) return step('drive', tr('DOSTAV {0}. ETAPU POHONU', n));
    const row = raised(module.row, module.row.level + 1), tough = Math.max(1, ...costOf(row, data).filter(c => isGood(c.id) && c.have < c.need).flatMap(c => oresOf(factory(), c.id).map(m => m.beam ?? 1)));
    return beam(tough) ?? paid('drive', tr('POSTAV {0}. ETAPU VE SKOKOVÉM JÁDRU', n), row, tr('{0}. ETAPU POHONU', n));
  }
  function next() {
    const scanner = parts('scanner'), found = blueprints.lists.waiting.length + blueprints.lists.partly.length > 0;
    if (!pilot.abilities.scan && scanner) return step('scan', tr('VYROB SKENER V SÍDLE'), costOf(scanner, data));
    // The first fragment comes before the room where it is studied
    if (!found && !base.roles.includes('research') && !blueprints.knows('room', 'factory')) return step('scan', tr('NASKENUJ ÚLOMEK VE VRAKU [T]'));
    return room('research') ?? learnt('room', 'factory', tr('TOVÁRNA')) ?? room('factory') ?? weapon() ?? known('hangar', tr('HANGÁR')) ?? room('hangar') ?? beam(2) ?? crew() ?? known('drive', tr('SKOKOVÉ JÁDRO')) ?? room('drive') ?? drive();
  }
  return {
    reset() { wait = 0; data.step = null; },
    update(dt) {
      if (!base.built || data.goal?.tow) { data.step = null; wait = 0; return; }
      if ((wait -= dt) <= 0) { wait = EVERY; data.step = next(); }
    }
  };
}
