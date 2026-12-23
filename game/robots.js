// Robots of the player's base, an upgrade of its core bought level by level (table Robots of the base). Without them the player builds alone: what is put down is only an outline and materials have to be carried into it by the ship (base.js, dock.js), and nobody comes for a ship without fuel.
// With them everything is built as soon as it is paid. A higher level means more of them, faster work and a longer way they come for the ship. The level belongs to the game, not to the building, so they stay when the core is demolished
import { rowOf } from 'engine';

export const TOP = 3;
export const levelRow = level => rowOf('robots', String(level));
export const hands = () => rowOf('robots', 'hands');

export function createRobots(level = 0) {
  return {
    get level() { return level; },
    // Games saved before robots were bought had them from the start, with no limits: they get the highest level
    load(was = TOP) { level = Math.max(0, Math.min(TOP, Math.floor(was))); },
    get count() { return levelRow(level)?.count ?? 0; },
    get speed() { return levelRow(level)?.speed ?? 1; },
    get tow() { return level ? levelRow(level).tow : 0; },
    // The row with the price of the next level, null = there is none
    get next() { return level < TOP ? levelRow(level + 1) : null; }
  };
}

// --- What is carried by hand: a load { need: { material: n }, got: { material: n } }
export const loadOf = cost => ({ need: Object.fromEntries(cost.map(c => [c.id, c.need])), got: {} });
const sum = all => Object.values(all).reduce((n, v) => n + v, 0);
// How much of it is there, 0 to 1
export const filled = ({ need, got }) => sum(need) ? Math.min(1, sum(got) / sum(need)) : 1;
export const missing = ({ need, got }) => Object.entries(need).map(([id, n]) => ({ id, need: n - (got[id] ?? 0) })).filter(c => c.need > 0);
// Moves at most n pieces from the hold of the ship, one kind at a time. Returns { id, n } or null when there is nothing to take
export function take(load, data, n) {
  const next = missing(load).find(c => Math.floor(data[c.id] ?? 0) > 0);
  if (!next) return null;
  const many = Math.min(n, next.need, Math.floor(data[next.id]));
  data[next.id] -= many; load.got[next.id] = (load.got[next.id] ?? 0) + many;
  return { id: next.id, n: many };
}
