// Demolishing in the build mode (builder.js): what stands in the base (base.js) or as a mining site (sites.js) can go only when nothing depends on it, otherwise the player is told what does.
// The core goes the last, after all modules and sites. The armoury stays while the ship has guns or rockets, the hangar while it has what is sold there, a storage while its materials have nowhere else to be, and a module or a corridor while it is the only way to another.
// An outline that waits for materials (building without robots) can be given up at any time, everything that was brought there comes back to the ship.
// A part of the price, also of higher levels, comes back (column `back` of Building blocks and Mining sites), as much of it as fits into the storage, or into the ship after the core
import { spriteOf } from 'engine';
import { nameOf } from '../data/names.js';
import { waresOf } from '../data/wares.js';
import { heldOf } from '../ships/supplies.js';
import { SOLD } from './dock.js';
import { again, paidFor } from './levels.js';
import { BACK } from './price.js';
import { kitOf } from './start.js';
import { hullOf } from '../ships/build.js';
import { tr } from '../lang/index.js';

const MANY = { gun: 'KANÓNY', rocket: 'RAKETY', wing: 'KŘÍDLA', engine: 'NOVÉ MOTORY', extra: 'VYBAVENÍ' };

export function createDemolition(stage, pilot, { base, sites, dock }) {
  const { data } = stage, space = () => Math.max(0, Math.floor(data.max_cargo - heldOf(data)));
  // Kinds of parts on the ship that come from a room. The engines it has started with do not
  function worn(role) {
    const { hull, parts } = pilot.build, kit = kitOf(hullOf(hull));
    return (SOLD[role] ?? []).filter(kind => Object.entries(parts).some(([path, id]) => spriteOf(id)?.part === kind && kit[path] !== id));
  }
  // Why a block of the base has to stay, '' = it can go. left = how much more the storage takes without it
  function holds({ plan, entries, outlined, row, core, others, ordered, cut }, left) {
    if (plan) return cut.length ? tr('ODŘÍZLO BY SE: ') + nameOf('blocks', cut.find(r => r.role !== 'corridor') ?? cut[0]).toUpperCase() : '';
    if (outlined) return tr('NEJDŘÍV ZRUŠ OBRYS');
    if (ordered) return tr('JEŠTĚ SE STAVÍ');
    if (core) return others ? tr('SÍDLO POTŘEBUJÍ OSTATNÍ MODULY') : sites.count ? tr('SÍDLO POTŘEBUJÍ TĚŽEBNÍ STAVBY') : base.busy ? tr('UVNITŘ JE LOĎ') : left < 0 ? tr('MATERIÁL ZE SKLADU SE NEVEJDE DO LODI') : '';
    const kinds = base.roles.filter(role => role === row?.role).length > 1 ? [] : worn(row?.role), lost = cut.find(r => r.role !== 'corridor') ?? cut[0];
    if (row?.role === 'factory' && dock.making(entries.at(-1).block)) return tr('TOVÁRNA JEŠTĚ VYRÁBÍ');
    if (row?.role === 'drive' && row.level > 1) return tr('JÁDRO UŽ MÁ V SOBĚ STŘEP');
    return kinds.length ? tr('LOĎ MÁ ') + kinds.map(k => tr(MANY[k])).join(tr(' A ')) : left < 0 ? tr('MATERIÁL ZE SKLADU BY SE NEVEŠEL') : lost ? tr('ODŘÍZLO BY SE: ') + nameOf('blocks', lost).toUpperCase() : '';
  }
  // What comes back: [{ id, n }] in whole pieces, at most `left` together, and whether that is all of it
  function refund(row, times, left) {
    let whole = true;
    const list = waresOf().map(m => { const all = Math.floor((row?.['cost_' + m.id] ?? 0) * times * (row?.back ?? BACK) / 100), n = Math.min(all, Math.max(0, left)); left -= n; if (n < all) whole = false; return { id: m.id, n }; });
    return { back: list.filter(b => b.n > 0), whole };
  }
  return {
    // What would be demolished at a point: { ok, why, text, back }, null = nothing stands there
    look(x, y) {
      const block = base.pick(x, y), site = block ? null : sites.pick(x, y), what = block ?? site;
      if (!what) return null;
      if (block?.plan) {   // an outline gives back everything that was brought to it
        const why = holds(block);
        return { block, site, ok: !why, why, back: Object.entries(block.plan.got).map(([id, n]) => ({ id, n })), text: tr('ZRUŠIT OBRYS: ') + nameOf('blocks', block.row).toUpperCase() };
      }
      const room = dock.room, left = block?.core ? space() - Math.ceil(data.stored) : room - (block?.row?.storage ?? 0), why = block ? holds(block, left) : site.ordered ? tr('JEŠTĚ SE STAVÍ') : '', { back, whole } = refund(what.row && paidFor(block && base.roles.filter(role => role === what.row.role).length > 1 ? again(what.row) : what.row), block?.squares ?? 1, left), name = (what.row ? nameOf(block ? 'blocks' : 'sites', what.row) : tr('Modul')).toUpperCase();
      return { block, site, ok: !why, why, back, text: whole ? name : name + tr(', NĚCO SE NEVEJDE DO ') + (block?.core ? tr('LODI') : tr('SKLADU')) };
    },
    show(want) { base.doom(want?.block ?? null, want?.ok); sites.doom(want?.site ?? null, want?.ok); },
    run({ ok, block, site, back }) {
      if (!ok) return false;
      if (block?.plan) { base.cancel(block); dock.giveBack(back); return true; }
      if (block?.core) for (const [id, n] of Object.entries(data.store)) { data[id] = (data[id] ?? 0) + n; data.store[id] = 0; }
      const load = block ? base.demolish(block) : sites.demolish(site);
      for (const { id, n } of back) if (block?.core) data[id] = (data[id] ?? 0) + n; else dock.store(id, n);
      for (const [id, n] of Object.entries(load ?? {})) dock.store(id, Math.floor(n));
      if (block?.core) data.stored = data.max_store = 0;   // there is no storage any more
      data.cargo = Math.floor(heldOf(data));
      return true;
    }
  };
}
