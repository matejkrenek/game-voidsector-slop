// What the scanner of the ship can read besides fragments, and what it says about it: pieces of ore, asteroids, planets, ships, buildings, wrecks and suns. scanner.js chooses one of them, ui/scan.js draws the card.
// things() = everything around the ship: [{ of: the thing itself, by which it is known again, x, y, r, extra: from how much farther it can be read, about() }]
// about() = { title, lines: [{ id: of a material or a sign, color, text, value, low: a warning }] }, asked again in every step, so that the numbers are true
import { rowOf } from 'engine';
import { KINDS } from '../data/merchants.js';
import { nameOf, rarityName, siteName } from '../data/names.js';
import { NUMERALS } from '../ships/levels.js';
import { blueprintName } from './blueprints.js';

const MOST = 5, SUN = 500;   // materials in one card, from how far outside of its heat a sun can be read (px)
const ofFind = key => { const [id, i] = key.split('/'); return [id, Number(i)]; };
const line = (text, value = '', more) => ({ text, value: String(value), ...more }), n = v => Math.ceil(v), entries = load => Object.entries(load ?? {}).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]).slice(0, MOST);
const material = (id, value, more) => { const m = rowOf('materials', id); return line(nameOf('materials', m), value, { id, color: m.color, ...more }); };
const loaded = load => entries(load).map(([id, v]) => material(id, Math.floor(v)));

export function createReadings(stage, { field, targets, allies, merchants, strongholds, sites, base, finds, blueprints, ship, level }) {
  const { data } = stage;
  // How much of each material comes out of an asteroid or a planet, as field.js drops it, and what the beam of the ship does not cut
  function ores(o) {
    const load = {};
    for (const s of field.stonesOf(o)) if (s.material) load[s.material] = (load[s.material] ?? 0) + Math.max(1, Math.round(s.r * 0.5 * rowOf('materials', s.material).amount));
    const list = loaded(load), needs = Math.max(1, ...Object.keys(load).map(id => rowOf('materials', id).beam ?? 1));
    return [...list.length ? list : [line('Bez rudy')], ...needs > level() ? [line('Chce těžičku', NUMERALS[needs], { low: true })] : []];
  }
  const health = o => [line('Trup', `${n(o.health)} / ${n(o.most)}`, { id: 'hp' }), ...o.cover ? [line('Štít', `${n(o.shield)} / ${n(o.cover)}`)] : []];
  const cargo = o => { const list = loaded(o.hold); return list.length ? list : [line('Nic neveze')]; };

  function* all() {
    for (const p of field.loose) yield { of: p, x: p.x, y: p.y, r: p.r, about: () => {
      const m = rowOf('materials', p.material), beam = m.beam ?? 1;
      return { title: nameOf('materials', m), color: m.color, lines: [line(rarityName(m.rarity)), line('Těžička', NUMERALS[beam], { low: beam > level() }), line('V lodi', data[m.id] ?? 0), ...base.built ? [line('V základně', Math.floor(data.store[m.id] ?? 0))] : []] };
    } };
    for (const o of field.rocks) if (o.sprite) yield { of: o, x: o.x, y: o.y, r: o.r, about: () => ({ title: o.find ? 'Geoda' : 'Asteroid', lines: [...ores(o), ...o.find && blueprints.wants(...ofFind(o.find)) ? [line('Uvnitř je úlomek', '', { id: 'scan' })] : []] }) };
    for (const o of field.planets) if (o.sprite) yield { of: o, x: o.x, y: o.y, r: o.r, about: () => ({ title: nameOf('planets', o.row), lines: [line(rarityName(o.row.rarity)), line('Ložiska', `${field.stonesOf(o).length} / ${o.spots.length}`), ...ores(o)] }) };
    for (const t of targets.pool) if (!t.dead) yield { of: t, x: t.x, y: t.y, r: t.r, about: () => ({ title: nameOf('enemies', rowOf('enemies', t.enemy)), color: '#ff4d40', lines: [line(t.boss ? 'Boss' : 'Nepřítel'), ...health(t), ...t.boss ? [] : cargo(t)] }) };
    for (const a of allies.pilots) yield { of: a, x: a.x, y: a.y, r: a.r, about: () => ({ title: a.name, lines: [line(a.ours ? 'Spojenec' : 'Volný pilot'), line('Loď', nameOf('ships', rowOf('ships', a.ship))), ...health(a), ...cargo(a)] }) };
    const { one } = merchants;
    if (one) yield { of: one, x: one.x, y: one.y, r: one.r, about: () => ({ title: one.name, lines: [line(nameOf('merchants', KINDS.find(k => k.id === one.kind))), line('Štít', 'nezničitelný')] }) };
    for (const s of strongholds.around) yield { of: s, x: s.x, y: s.y, r: s.awake.r, about: () => ({ title: s.kind === 'base' ? 'Základna nepřátel' : 'Stanice nepřátel', color: '#ff4d40', lines: [line('Moduly', s.blocks.length), line('Turety', s.awake.heads.size, { low: s.awake.heads.size > 0 }), ...loaded(s.stock)] }) };
    for (const s of sites.around) yield { of: s, x: s.x, y: s.y, r: s.r ?? 30, about: () => ({ title: siteName(s), lines: [line(s.kind === 'ring' ? 'Těžební prstenec' : 'Tvoje stavba', s.kind === 'ring' ? s.rings + '×' : ''), ...entries(Object.fromEntries(Object.entries(s.mix).map(([id, v]) => [id, v * 100]))).map(([id, v]) => material(id, Math.round(v) + ' %'))] }) };
    if (base.built) for (const m of base.modules) if (m.row.id !== 'tube') yield { of: m.block, x: base.at.x + m.x, y: base.at.y + m.y, r: Math.max(m.w, m.h) / 2, about: () => ({ title: nameOf('blocks', m.row), lines: [line('Tvoje základna'), ...m.row.levels > 1 ? [line('Úroveň', NUMERALS[m.row.level ?? 1])] : [], ...m.row.storage ? [line('Pojme', m.row.storage, { id: 'cargo' })] : []] }) };
    for (const p of finds.ruins) yield { of: p, x: p.x, y: p.y, r: p.awake.r, about: () => ({ title: p.kind === 'wreck' ? 'Vrak lodi' : 'Opuštěná stanice', lines: blueprints.wants(p.id, p.i) ? [line('Úlomek', blueprintName(rowOf('blueprints', p.id)), { id: 'scan' })] : [line('Nic užitečného')] }) };
    for (const s of field.cosmos.suns(ship.x, ship.y)) yield { of: s, x: s.x, y: s.y, r: s.r, extra: s.heat - s.r + SUN, about: () => ({ title: s.name || nameOf('suns', s.row), color: s.row.color, lines: [line('Slunce'), line('Povrch', s.row.top + ' °C'), line('Žár sahá', Math.round((s.heat - s.r) / 10) + ' m', { low: true })] }) };
  }
  return { things: () => [...all()] };
}
