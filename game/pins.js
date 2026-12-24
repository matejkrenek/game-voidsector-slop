// Pinned recipes: what a part, a room, a good or an upgrade costs, kept in the HUD until it is made (ui/pins.js). Pinned by a key from the list the player looks at: in the dock, in the build mode or in the archive. A click on its name in the HUD takes it off
// A recipe is recognised by its name, `pin` of a row where the name says too little. row.recipe = [{ id, need }] where the row has no price of its own, false = it cannot be pinned
// The HUD reads data.pins: [{ name, sign, cost: [{ id, need, have }], ready, off() }] and data.pin, the text of the button on a screen with a list, '' = nothing to pin is chosen
import { wareOf } from '../data/wares.js';
import { costFrom } from './price.js';
import { renamed } from '../data/names.js';
import { language, tr } from '../lang/index.js';

const MOST = 3;
const nameOf = row => row.pin ?? row.name;
const recipeOf = row => (row?.recipe ?? (['tile', undefined].includes(row?.as) ? row?.cost : null) ?? []) || [];

export function createPins({ data, sfx }, { say }) {
  let pins = [];   // { name, sign, icon: id of a sprite, cost: [{ id, need }] }
  // The chosen thing on the screen that is open
  function chosen(screen) {
    if (screen === 'dock') return data.dock?.panel ? data.dock.rows[data.dock.at] : null;
    if (screen === 'archive') return data.archive?.rows[data.archive.at];
    return screen === 'build' ? data.build?.items[data.build.over >= 0 ? data.build.over : data.build.at] : null;
  }
  const tell = () => { data.pins = pins.map(p => { const cost = costFrom(p.cost, data); return { ...p, cost, ready: cost.every(c => c.have >= c.need), off() { api.drop(p.name); sfx.play('tick'); } }; }); };
  const has = name => pins.some(p => p.name === name);
  const translate = () => { pins = pins.map(p => ({ ...p, name: renamed(p.name) })); };
  const api = {
    // Pins the chosen recipe, or takes it off
    toggle(screen) {
      const row = chosen(screen), cost = recipeOf(row);
      if (!row || !has(nameOf(row)) && !cost.length) return false;
      if (has(nameOf(row))) { api.drop(nameOf(row)); sfx.play('tick'); return true; }
      if (pins.length >= MOST) { say('pin', tr('PŘIPNOUT JDE NEJVÝŠ {0}', MOST), tr('NĚJAKÝ RECEPT NEJDŘÍV ODEPNI')); sfx.play('error'); return false; }
      pins.push({ name: nameOf(row), sign: row.sign ?? 'pin', icon: typeof row.icon === 'string' ? row.icon : undefined, cost: cost.map(({ id, need }) => ({ id, need })) });
      sfx.play('part-install', { vol: 0.6 });
      tell();
      return true;
    },
    // It has been made, or it is not wanted any more
    drop(name) { pins = pins.filter(p => p.name !== name); tell(); },
    made(row) { if (recipeOf(row).length) api.drop(nameOf(row)); },
    get list() { return pins; },
    update(screen) { const row = chosen(screen); data.pin = !row ? '' : has(nameOf(row)) ? tr('ODEPNOUT') : recipeOf(row).length ? tr('PŘIPNOUT') : ''; tell(); },
    // Plain data for the saved game
    get state() { return pins; },
    load(was) { pins = (was ?? []).filter(p => p.name && p.cost?.every(c => wareOf(c.id) && c.need > 0)).slice(0, MOST); translate(); tell(); }
  };
  language.watch(() => { translate(); tell(); });
  return api;
}
