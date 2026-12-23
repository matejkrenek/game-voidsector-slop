// The factory of the base: makes goods (table Factory goods) from ore and from other goods, one order after another. It goes on while the ship is away, over a planet and in the build mode, but not behind the menu. Without the room, or once the storage is full, it waits. A higher level of the room is faster.
// An order takes everything it needs at once, from the hold and the storage, and keeps it in its bag: { id, n: pieces still to be made, all: how many were ordered, steps: [{ id, n }] goods to be made one after another, the last one is what was ordered, bag: { id: amount } }. Every finished piece goes to the storage at once
// The dock shows it (workshop.js)
import { rowOf, rowsOf } from 'engine';
import { partsOfGood, wareOf, waresOf } from '../data/wares.js';

// dock = from dock.js, its storage. room() = the row of the factory with the numbers of its level, or null. onDone() = the last order is finished
export function createFactory({ data }, { room, dock, onDone = () => {} }) {
  let queue = [], t = 0, full = false;   // t: how long the first piece of the first order has been made, in seconds of level 1
  const held = id => Math.floor((data[id] ?? 0) + (data.store?.[id] ?? 0)), known = o => !!rowOf('goods', o.id) && o.steps.every(s => rowOf('goods', s.id));
  // How to get goods { id: amount }: need = of everything on the way, use = what is taken from what there is, steps = what has to be made, from the simplest one, lacks = [{ id, n }] of ore. have(id) = how much there is, fresh = has to be made even when there is some
  function plan(goals, have = held, fresh = false) {
    const need = { ...goals }, use = {}, steps = [], lacks = [];
    for (const g of [...rowsOf('goods')].reverse()) {
      const n = need[g.id];
      if (!n) continue;
      const took = fresh && goals[g.id] ? 0 : Math.min(n, Math.max(0, have(g.id)));
      if (took) use[g.id] = took;
      if (n === took) continue;
      steps.unshift({ id: g.id, n: n - took });
      for (const [id, k] of partsOfGood(g)) need[id] = (need[id] ?? 0) + k * (n - took);
    }
    for (const { id } of rowsOf('materials')) if (need[id]) { const n = Math.min(need[id], Math.max(0, have(id))); if (n) use[id] = n; if (n < need[id]) lacks.push({ id, n: need[id] - n }); }
    return { need, use, steps, lacks };
  }
  const speed = () => room()?.power ?? 1, time = steps => steps.reduce((sum, { id, n }) => sum + (rowOf('goods', id)?.time ?? 0) * n, 0);
  // Takes n pieces of a thing out of the hold, then out of the storage
  function pull(id, n) { const first = Math.min(n, Math.floor(data[id] ?? 0)); if (first) data[id] -= first; if (n > first) data.store[id] -= n - first; }
  const api = {
    plan, held,
    // Seconds that it takes at the level of the room
    seconds: steps => Math.ceil(time(steps) / speed()),
    // What is being made already and will come to the storage
    coming: id => queue.filter(o => o.id === id).reduce((n, o) => n + o.n, 0),
    // Orders n pieces, or as many as there is ore for. keep = { id: amount } that must be left. Returns how many were ordered
    order(id, n = 1, keep = {}) {
      const have = k => held(k) - (keep[k] ?? 0);
      let p = null;
      while (n > 0 && (p = plan({ [id]: n }, have, true)).lacks.length) n--;
      if (n <= 0) return 0;
      for (const [k, v] of Object.entries(p.use)) pull(k, v);
      // The same thing again joins the last order when that one has not begun, or has only this one step
      const last = queue.at(-1);
      if (last?.id === id && (queue.length > 1 || last.steps.length === 1 && p.steps.length === 1)) {
        const all = [...last.steps, ...p.steps];
        Object.assign(last, { n: last.n + n, all: last.all + n, steps: rowsOf('goods').map(g => ({ id: g.id, n: all.filter(s => s.id === g.id).reduce((sum, s) => sum + s.n, 0) })).filter(s => s.n) });
        for (const [k, v] of Object.entries(p.use)) last.bag[k] = (last.bag[k] ?? 0) + v;
      } else queue.push({ id, n, all: n, steps: p.steps, bag: p.use });
      return n;
    },
    // Gives up an order, what it has not used comes back
    cancel(order) {
      const i = queue.indexOf(order);
      if (i < 0) return false;
      if (!i) { t = 0; full = false; }
      queue.splice(i, 1);
      dock.giveBack(Object.entries(order.bag).filter(([, n]) => n > 0).map(([id, n]) => ({ id, n })));
    },
    // Orders for the dock: { order, id, n, all, left: seconds, now: the good that is just made, part: 0 to 1 of the whole order }
    get list() {
      return queue.map((order, i) => { const begun = i ? 0 : t, left = time(order.steps) - begun, whole = Math.max(1, time(plan({ [order.id]: order.all }, () => 0, true).steps)); return { order, id: order.id, n: order.n, all: order.all, now: order.steps[0]?.id, left: Math.ceil(left / speed()), part: Math.max(0, Math.min(1, 1 - left / whole)) }; });
    },
    get full() { return full; },
    get busy() { return queue.length > 0; },
    update(dt) {
      if (!queue.length || !room()) return;
      t += dt * speed();
      while (queue.length) {
        const order = queue[0], step = order.steps[0];
        if (!step || !known(order)) { api.cancel(order); continue; }   // the table has changed
        const row = rowOf('goods', step.id), last = order.steps.length === 1;
        if (t < row.time) break;
        full = last && dock.room < 1;
        if (full) { t = row.time; break; }
        t -= row.time;
        for (const [id, n] of partsOfGood(row)) order.bag[id] = Math.max(0, (order.bag[id] ?? 0) - n);
        if (last) { dock.store(step.id, 1); order.n--; } else order.bag[step.id] = (order.bag[step.id] ?? 0) + 1;
        if (--step.n > 0) continue;
        order.steps.shift();
        if (order.steps.length) continue;
        queue.shift();
        dock.giveBack(Object.entries(order.bag).filter(([, n]) => n > 0).map(([id, n]) => ({ id, n })));   // nothing, unless the table has changed
        if (!queue.length) { t = 0; onDone(order.id); }
      }
    },
    // Plain data for the saved game
    get state() { return { queue, t: Math.round(t * 10) / 10 }; },
    load(was) { queue = (was?.queue ?? []).filter(o => o?.id && o.steps && o.bag).map(o => ({ ...o, steps: o.steps.map(s => ({ ...s })), bag: Object.fromEntries(Object.entries(o.bag).filter(([id]) => wareOf(id))) })); t = was?.t ?? 0; full = false; }
  };
  return api;
}
export const oresOf = (factory, id) => { const { need } = factory.plan({ [id]: 1 }, () => 0, true); return rowsOf('materials').filter(m => need[m.id]); };
export const columnsOf = need => { const all = waresOf().filter(w => need[w.id]); return [all.filter(w => !w.layer), all.filter(w => Number(w.layer) === 1), all.filter(w => Number(w.layer) === 2)]; };
