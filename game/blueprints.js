// What the player has learned to build and buy, by the table Blueprints (data/blueprints.js). A blueprint goes through three steps: all its fragments are found (scanner.js calls find()), it waits until the player puts it in the queue of the research centre in the dock (dock.js), and there it is studied, one after another, a higher level of the room faster. Then it is known.
// The research goes on while the ship is away, over a planet and in the build mode, but not behind the menu. Without the room it waits.
// Everything that offers something asks knows(kind, id) first: 'room' (a row of Building blocks), 'part', 'ability', 'size', 'site', 'robots', 'upgrade' (a level, a row of Upgrades). What no blueprint opens is known. An ability is given to the ship once it is known (owned.js).
// To unlock something from the code: learn('cannon'), with the id of its blueprint. It is saved with the game
// The HUD reads data.notice: null | { id: of a sign, title, text, t: seconds since it came, long }, drawn by ui/scan.js on every screen of the game
import { rowOf, rowsOf } from 'engine';
import { nameOf, teaches, turretName } from '../data/names.js';
import { tr } from '../lang/index.js';

const LONG = 5;   // seconds of a notice
const TABLES = { room: 'blocks', part: 'parts', size: 'sizes', site: 'sites', robots: 'robots', upgrade: 'upgrades' };
export const SIGNS = { dash: 'nitro', light: 'light', guard: 'guard', shockwave: 'pulse', beam: 'beam', magazine: 'bullets', gun: 'cannon', rocket: 'rockets', wing: 'wing', engine: 'boost', shield: 'hp', cargo: 'cargo', scanner: 'scan' };   // of abilities and of what has levels

// What a blueprint opens: { kind, id, row: of its table }
export function thingOf({ opens: kind, [kind]: id }) { return { kind, id, row: rowOf(TABLES[kind] ?? (id === 'dash' ? 'moves' : 'abilities'), id) }; }
// A blueprint is called like the thing, a turret so that it is not taken for a weapon of the ship
export function blueprintName(row) { const { kind, id, row: thing } = thingOf(row), name = thing && nameOf(TABLES[kind] ?? (id === 'dash' ? 'moves' : 'abilities'), thing); return !thing ? row.name : thing.role === 'turret' ? turretName(name) : name; }
// The maneuver that comes with a higher level of a part
export function teachesOf(row) { const up = row.opens === 'upgrade' && thingOf(row).row; return up ? teaches(up.of, Number(up.level)) : undefined; }
export const signOf = row => SIGNS[row.opens === 'upgrade' ? thingOf(row).row?.of : row.ability] ?? 'research';

// lab() = the row of the research centre with the numbers of its level, or null
export function createBlueprints(stage, { owned, lab }) {
  const { data, sfx } = stage;
  let known = new Set(), found = new Map(), queue = [], t = 0;   // found: id of a blueprint: numbers of its fragments. t: how long the first of the queue has been studied, in seconds of level 1
  const rows = () => rowsOf('blueprints'), row = id => rowOf('blueprints', id), has = r => !!r && (!!r.start || known.has(r.id));
  const got = id => found.get(id)?.size ?? 0, whole = r => got(r.id) >= r.pieces;
  function say(id, title, text) { data.notice = { id, title, text, t: 0, long: LONG }; }
  function learn(id) {
    const r = row(id);
    if (!r) return;
    known.add(id); found.delete(id);
    if (queue[0] === id) t = 0;
    queue = queue.filter(q => q !== id);
    if (r.opens === 'ability') owned.add(r.ability);
  }
  const api = {
    // May it be offered?
    knows(kind, id) { const r = rows().find(r => r.opens === kind && r[kind] === id); return !r || has(r); },
    has: id => has(row(id)),
    learn,
    // Takes it back, for the debug menu
    forget(id) { known.delete(id); if (row(id)?.opens === 'ability') owned.remove(row(id).ability); },
    say,
    // --- Fragments. Is this one still of use?
    wants: (id, i) => { const r = row(id); return !!r && !has(r) && !whole(r) && !found.get(id)?.has(i); },
    find(id, i) {
      const r = row(id);
      if (!api.wants(id, i)) return;
      found.set(id, new Set([...found.get(id) ?? [], i]));
      say(signOf(r), blueprintName(r).toUpperCase(), whole(r) ? tr('BLUEPRINT JE CELÝ, VYZKOUMEJ HO V SÍDLE') : tr('ÚLOMEK {0}/{1}', got(id), r.pieces));
    },
    // --- Research. Lists for the overview: rows of the table with { got, left: seconds that are left at the level of the room }
    get lists() {
      const all = rows().map(r => ({ ...r, got: got(r.id), left: Math.ceil((r.time - (queue[0] === r.id ? t : 0)) / (lab()?.power ?? 1)) })), of = ids => ids.map(id => all.find(r => r.id === id)).filter(Boolean);
      return { studied: of(queue.slice(0, 1)), queued: of(queue.slice(1)), waiting: all.filter(r => !has(r) && whole(r) && !queue.includes(r.id)), partly: all.filter(r => !has(r) && r.got && !whole(r)), known: all.filter(has), unknown: all.filter(r => !has(r) && !r.got).length };
    },
    get part() { return queue.length ? Math.min(1, t / Math.max(1, row(queue[0])?.time ?? 1)) : 0; },
    // Into the queue, or out of it. What was studied already is lost then
    toggle(id) {
      if (queue.includes(id)) { if (queue[0] === id) t = 0; queue = queue.filter(q => q !== id); return; }
      if (!row(id) || has(row(id)) || !whole(row(id))) return false;
      queue.push(id);
    },
    update(dt) {
      if (data.notice && (data.notice.t += dt) > data.notice.long) data.notice = null;
      while (queue.length && (!row(queue[0]) || has(row(queue[0])))) { queue.shift(); t = 0; }
      const room = queue.length ? lab() : null, r = room && row(queue[0]);
      data.research = r ? { name: blueprintName(r), left: Math.ceil((r.time - t) / (room.power ?? 1)), part: Math.min(1, t / Math.max(1, r.time)), more: queue.length - 1 } : null;   // for the HUD
      if (!r || (t += dt * (room.power ?? 1)) < r.time) return;
      learn(r.id);
      say(signOf(r), tr('VYZKOUMÁNO: ') + blueprintName(r).toUpperCase(), r.opens === 'ability' ? tr('NOVÁ SCHOPNOST LODI') : r.opens === 'upgrade' ? [tr('VYLEPŠÍŠ V HANGÁRU'), teachesOf(r)?.toUpperCase()].filter(Boolean).join(', ') : '');
      sfx.play('unlock');
    },
    // Plain data for the saved game. Games saved before there were blueprints know everything
    get state() { return { known: [...known], found: Object.fromEntries([...found].map(([id, all]) => [id, [...all]])), queue: [...queue], t: Math.round(t * 10) / 10 }; },
    load(was) {
      data.notice = null;
      known = new Set(was ? was.known : rows().map(r => r.id)); found = new Map(Object.entries(was?.found ?? {}).map(([id, all]) => [id, new Set(all)])); queue = [...was?.queue ?? []]; t = was?.t ?? 0;
    }
  };
  return api;
}
