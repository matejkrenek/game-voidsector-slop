// Health, fuel, ammo and cargo of the player's ship in the game. They are kept in the data of the stage, where the HUD reads them: hp, fuel, bullets and rockets (what is loaded), each with max_, spare_bullets and spare_rockets, reload_bullets and reload_rockets (0 to 1, 0 = no reloading), cargo.
// They are refilled in the base (game/dock.js), by a new ship and in the debug menu. Their rules are in the Database, table Fuel and ammo
import { rowOf, rowsOf } from 'engine';
import { waresOf } from '../data/wares.js';
import { gains } from './levels.js';

export const AMMO = ['bullets', 'rockets'];
const CLICK = 0.3;   // seconds between clicks of an empty weapon while the trigger is held
export const heldOf = data => waresOf().reduce((sum, m) => sum + (data[m.id] ?? 0), 0);

// level(id) = levels of tools of the ship, the magazines load faster
export function createSupplies({ data, sfx, input }, level = () => 1) {
  let warned = 0, clicked = 0;
  const play = id => { if (id) sfx.play(id); }, busy = k => data['reload_' + k] > 0;
  function limit(k, most, fresh) {
    if (fresh || data[k] >= data['max_' + k]) data[k] = most;   // what was full stays full
    data['max_' + k] = most; data[k] = Math.min(data[k], most);
  }
  const KEEPS = ['hp', 'fuel', ...AMMO.flatMap(k => [k, 'spare_' + k])];
  const api = {
    // Everything the ship has as plain data. After fit() load() gives it back, within what the ship can take
    get state() { return Object.fromEntries([...KEEPS, ...waresOf().map(m => m.id)].map(k => [k, data[k] ?? 0])); },
    load(all) { for (const k of KEEPS) if (all[k] >= 0) data[k] = Math.min(all[k], data['max_' + k]); for (const { id } of waresOf()) data[id] = all[id] ?? 0; data.cargo = heldOf(data); },
    // Numbers from statsOf(). fresh = another ship, everything is full
    fit(stats, fresh) {
      limit('hp', stats.health, fresh); limit('fuel', stats.fuel, fresh);
      for (const k of AMMO) { const { spare } = rowOf('supplies', k); limit(k, stats[k], fresh); limit('spare_' + k, stats[k] * spare, fresh); if (fresh) data['reload_' + k] = 0; }
      data.max_cargo = stats.cargo;
      if (fresh) data.time = 0;   // the sounds of the UI do not compare it with the ship before
      sfx.prepare(rowsOf('supplies').flatMap(r => [r.alarm, r.empty, r.start, r.done]).filter(Boolean));
    },
    get hasFuel() { return data.fuel > 0; },
    burn(n) { data.fuel = Math.max(0, data.fuel - n); },
    has: (k, n) => !busy(k) && data[k] >= n,
    take(k, n) { if (!api.has(k, n)) return false; data[k] -= n; return true; },
    // The trigger of an empty weapon. A finger has no key for reloading, so there it starts by itself
    click(k) {
      if (busy(k) || data.time < clicked) return;
      clicked = data.time + CLICK;
      play(rowOf('supplies', k).empty);
      if (input.way === 'touch') api.reload([k]);
    },
    reload(kinds = AMMO) {
      const now = kinds.filter(k => !busy(k) && data[k] < data['max_' + k]), can = now.filter(k => data['spare_' + k] > 0);
      for (const k of can) data['reload_' + k] = 0.001;
      if (can.length) play(rowOf('supplies', can[0]).start); else if (now.length) play(rowOf('supplies', now[0]).empty);
    },
    update(dt) {
      data.time += dt;
      if (data.time < clicked - CLICK) clicked = 0;
      for (const k of AMMO) if (busy(k)) {
        const row = rowOf('supplies', k), t = data['reload_' + k] + dt / Math.max(0.01, row.time) * gains('magazine', level('magazine'))('quick');
        data['reload_' + k] = t < 1 ? t : 0;
        if (t < 1) continue;
        const n = Math.min(data['max_' + k] - data[k], data['spare_' + k]);
        data[k] += n; data['spare_' + k] -= n;
        play(row.done);
      }
      data.cargo = heldOf(data);
      // Once when the fuel gets low and once when it is gone
      const { warn, alarm } = rowOf('supplies', 'fuel'), state = data.fuel <= 0 ? 2 : data.fuel < data.max_fuel * warn ? 1 : 0;
      data.warn_fuel = warn;
      if (state > warned) play(alarm);
      warned = state;
    }
  };
  return api;
}
