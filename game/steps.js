// What to do next once the base stands, one short line in the HUD and in the dock until the player has a better mining beam, from then on they find their own way. Nothing has to be done in this order, a step that is done already is skipped
// The HUD reads data.step: null | { sign, text, cost: [{ id, have, need }] }, drawn by ui/goal.js
import { rowsOf } from 'engine';
import { isGood } from '../data/wares.js';
import { priceOf, upgradeOf } from '../ships/levels.js';
import { costOf } from './price.js';

const EVERY = 0.3;   // seconds between looks at what is done
const ROOMS = { research: ['VÝZKUMNÉ CENTRUM', 'research'], factory: ['TOVÁRNU', 'factory'], hangar: ['HANGÁR', 'wrench'] };   // what to build, and its sign

export function createSteps({ data }, { base, blueprints, owned, pilot }) {
  let wait = 0;
  const step = (sign, text, cost = []) => ({ sign, text, cost });
  // The way to a blueprint: its fragments, the research centre, research. null = it is known
  function learnt(kind, id, name) {
    if (blueprints.knows(kind, id)) return null;
    const { lists } = blueprints, of = list => list.find(b => b.opens === kind && b[kind] === id);
    if (of([...lists.studied, ...lists.queued])) return step('research', 'ZKOUMÁ SE: ' + name);
    if (of(lists.waiting)) return step('research', 'DEJ ZKOUMAT V CENTRU: ' + name);
    const row = rowsOf('blueprints').find(b => b.opens === kind && b[kind] === id);
    return step('scan', `NASKENUJ ÚLOMKY [T]: ${name} ${of(lists.partly)?.got ?? 0}/${row.pieces}`);
  }
  // Something that is paid, goods for it have to be made first
  function paid(sign, text, row, what) { const cost = costOf(row, data); return step(sign, cost.some(c => isGood(c.id) && c.have < c.need) ? 'VYROB V TOVÁRNĚ NA ' + what : text, cost); }
  function room(role) {
    if (base.blocks.some(b => b.role === role)) return null;
    const row = rowsOf('blocks').find(r => r.role === role), [name, sign] = ROOMS[role];
    if (!row) return null;
    return base.roles.includes(role) ? step(sign, 'DOSTAV ' + name) : paid(sign, `POSTAV ${name} [B]`, row, name);
  }
  function next() {
    const scanner = rowsOf('parts').find(r => r.id === 'scanner'), found = blueprints.lists.waiting.length + blueprints.lists.partly.length > 0;
    if (owned.level('beam') > 1) return null;
    if (!pilot.abilities.scan && scanner) return step('scan', 'VYROB SKENER V SÍDLE', costOf(scanner, data));
    // The first fragment comes before the room where it is studied
    if (!found && !base.roles.includes('research')) return step('scan', 'NASKENUJ ÚLOMEK VE VRAKU [T]');
    return room('research') ?? learnt('room', 'factory', 'TOVÁRNA') ?? room('factory') ?? learnt('room', 'hangar', 'HANGÁR') ?? room('hangar') ?? learnt('upgrade', 'beam-2', 'TĚŽIČKA II') ?? paid('beam', 'VYLEPŠI TĚŽIČKU V HANGÁRU', priceOf(upgradeOf('beam', 2)), 'TĚŽIČKU II');
  }
  return {
    reset() { wait = 0; data.step = null; },
    update(dt) {
      if (!base.built || data.goal?.tow) { data.step = null; wait = 0; return; }
      if ((wait -= dt) <= 0) { wait = EVERY; data.step = next(); }
    }
  };
}
