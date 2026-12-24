// What the scanner of the ship can read besides fragments, and what it says about it: pieces of ore, asteroids, planets, ships, buildings, wrecks and suns. scanner.js chooses one of them, ui/web.js draws it around the thing.
// things() = everything around the ship: [{ of: the thing itself, by which it is known again, x, y, r, extra: from how much farther it can be read, about() }]
// about() = { title, sub, color, lines: as in ui/web.js, but `from` is a place in the world, finds: entries of the archive (archive.js) that are discovered by reading it }, asked again in every step, so that the numbers are true
import { rowOf } from 'engine';
import { KINDS } from '../data/merchants.js';
import { nameOf, rarityName, siteName } from '../data/names.js';
import { wareName } from '../data/wares.js';
import { NUMERALS } from '../ships/levels.js';
import { blueprintName } from './blueprints.js';
import { tr } from '../lang/index.js';

const MOST = 6, SUN = 500;   // materials around one thing, from how far outside of its heat a sun can be read (px)
const ofFind = key => { const [id, i] = key.split('/'); return [id, Number(i)]; };
const line = (id, name, value = '', more) => ({ id, name, value: String(value), ...more }), n = v => Math.ceil(v), entries = load => Object.entries(load ?? {}).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]).slice(0, MOST);
const material = (id, value, more) => line(id, nameOf('materials', rowOf('materials', id)), value, more);
const loaded = load => entries(load).map(([id, v]) => material(id, Math.floor(v)));

export function createReadings(stage, { field, targets, allies, merchants, strongholds, sites, base, finds, blueprints, lodes, landmarks, salvage, ship, level }) {
  const { data } = stage;
  // How much of each material comes out of an asteroid, as field.js drops it, each from a stone where it is, and what the beam of the ship does not cut
  function ores(o) {
    const load = {}, where = {};
    for (const s of field.stonesOf(o)) if (s.material) { load[s.material] = (load[s.material] ?? 0) + Math.max(1, Math.round(s.r * 0.5 * rowOf('materials', s.material).amount)); where[s.material] ??= field.placeOf(o, s); }
    const ids = Object.keys(load), needs = Math.max(1, ...ids.map(id => rowOf('materials', id).beam ?? 1));
    return { lines: [...ids.length ? entries(load).map(([id, v]) => material(id, v, { from: where[id] })) : [line('other', tr('Bez rudy'))], ...needs > level() ? [line('beam', tr('Chce těžičku'), NUMERALS[needs], { low: true })] : []], finds: ids.map(id => 'materials/' + id) };
  }
  const health = o => [line('hp', '', n(o.health), { part: o.health / o.most }), ...o.cover ? [line('guard', '', n(o.shield), { part: o.shield / o.cover, color: '#8ae0ff' })] : []];
  const cargo = o => { const list = loaded(o.hold); return list.length ? list : [line('cargo', tr('Nic neveze'))]; };

  // What can be cut out of a wreck: goods, each from a section where it is
  function inside(p) {
    const h = p.kind === 'wreck' && salvage.around.find(h => h.key === p.key), load = {}, where = {};
    if (!h) return [];
    const parts = salvage.left(h);
    for (const s of parts) for (const [id, n] of s.loot) { load[id] = (load[id] ?? 0) + n; where[id] ??= [h.x + s.x, h.y + s.y]; }
    const core = parts.find(s => s.kind === 'core');
    return [...Object.entries(load).map(([id, n]) => line(id, wareName(id), n, { from: where[id] })), ...parts.some(s => s.beam > level()) ? [line('beam', tr('Chce těžičku'), NUMERALS[Math.max(...parts.map(s => s.beam))], { low: true })] : [], ...core ? [line('heat', tr('Reaktor, vybuchne'), '', { from: [h.x + core.x, h.y + core.y], low: true })] : [], ...parts.length ? [] : [line('other', tr('Rozebraný'))]];
  }

  function* all() {
    for (const p of field.loose) yield { of: p, x: p.x, y: p.y, r: p.r, about() {
      const m = rowOf('materials', p.material), beam = m.beam ?? 1;
      return { title: nameOf('materials', m), sub: rarityName(m.rarity), color: m.color, finds: ['materials/' + m.id], lines: [line('beam', tr('Těžička'), NUMERALS[beam], { low: beam > level() }), line('cargo', tr('V lodi'), data[m.id] ?? 0, { side: 1 }), ...base.built ? [line('base', tr('V základně'), Math.floor(data.store[m.id] ?? 0), { side: 1 })] : []] };
    } };
    for (const o of field.rocks) if (o.sprite) yield { of: o, x: o.x, y: o.y, r: o.r, about() {
      const { lines, finds } = ores(o), full = o.find && blueprints.wants(...ofFind(o.find));
      return { title: o.find ? tr('Geoda') : tr('Asteroid'), lines: full ? [...lines, line('scan', tr('Uvnitř je úlomek'))] : lines, finds: o.find ? ['places/geode', ...finds] : finds };
    } };
    for (const o of field.planets) if (o.sprite) yield { of: o, x: o.x, y: o.y, r: o.r, about() {
      const all = lodes.on(o), load = lodes.buried(o), ids = Object.keys(load), needs = Math.max(1, ...ids.map(id => rowOf('materials', id).beam ?? 1));
      return { title: nameOf('planets', o.row), sub: rarityName(o.row.rarity), finds: ['planets/' + o.row.id, ...ids.map(id => 'materials/' + id)], lines: [line('outpost', tr('Ložiska na povrchu'), `${all.filter(l => l.left > 0).length}/${all.length}`), ...landmarks().on(o) ? [line('scan', tr('Něco je na povrchu'))] : [], ...entries(load).map(([id, v]) => material(id, v)), ...needs > level() ? [line('beam', tr('Chce těžičku'), NUMERALS[needs], { low: true })] : []] };
    } };
    for (const t of targets.pool) if (!t.dead) yield { of: t, x: t.x, y: t.y, r: t.r, about: () => ({ title: nameOf('enemies', rowOf('enemies', t.enemy)), sub: t.boss ? tr('Boss') : tr('Nepřítel'), color: '#ff4d40', finds: ['enemies/' + t.enemy, ...entries(t.hold).map(([id]) => 'materials/' + id)], lines: [...health(t), ...t.boss ? [] : cargo(t)] }) };
    for (const a of allies.pilots) yield { of: a, x: a.x, y: a.y, r: a.r, about: () => ({ title: tr(a.name), sub: a.ours ? tr('Spojenec') : tr('Volný pilot'), finds: ['pilots/' + a.ship, ...entries(a.hold).map(([id]) => 'materials/' + id)], lines: [line('wing', tr('Loď'), nameOf('ships', rowOf('ships', a.ship))), ...health(a), ...cargo(a)] }) };
    const { one } = merchants;
    if (one) yield { of: one, x: one.x, y: one.y, r: one.r, about: () => ({ title: tr(one.name), sub: nameOf('merchants', KINDS.find(k => k.id === one.kind)), finds: ['merchants/' + one.id], lines: [line('guard', tr('Štít'), tr('nezničitelný'))] }) };
    for (const s of strongholds.around) yield { of: s, x: s.x, y: s.y, r: s.awake.r, about: () => ({ title: s.kind === 'base' ? tr('Základna nepřátel') : tr('Stanice nepřátel'), color: '#ff4d40', finds: ['places/' + s.kind], lines: [line('build', tr('Moduly'), s.blocks.length), line('turret', tr('Turety'), s.awake.heads.size, { low: s.awake.heads.size > 0 }), ...loaded(s.stock)] }) };
    for (const s of sites.around) yield { of: s, x: s.x, y: s.y, r: s.r ?? 30, about: () => ({ title: siteName(s), sub: tr('Tvoje stavba'), finds: [], lines: [...s.kind === 'ring' ? [line('ring', tr('Prstence'), s.rings)] : [], ...entries(Object.fromEntries(Object.entries(s.mix).map(([id, v]) => [id, v * 100]))).map(([id, v]) => material(id, Math.round(v) + ' %'))] }) };
    if (base.built) for (const m of base.modules) if (m.row.id !== 'tube') yield { of: m.block, x: base.at.x + m.x, y: base.at.y + m.y, r: Math.max(m.w, m.h) / 2, about: () => ({ title: nameOf('blocks', m.row), sub: tr('Tvoje základna'), finds: [], lines: [...m.row.levels > 1 ? [line('build', tr('Úroveň'), NUMERALS[m.row.level ?? 1])] : [], ...m.row.storage ? [line('cargo', tr('Pojme'), m.row.storage)] : []] }) };
    for (const p of finds.ruins) yield { of: p, x: p.x, y: p.y, r: p.awake.r, about: () => ({ title: p.kind === 'wreck' ? tr('Vrak lodi') : tr('Opuštěná stanice'), finds: ['places/' + p.kind], lines: [...inside(p), ...blueprints.wants(p.id, p.i) ? [line('scan', tr('Úlomek'), blueprintName(rowOf('blueprints', p.id)), { from: [p.x + p.awake.spot[0], p.y + p.awake.spot[1]] })] : p.kind === 'wreck' ? [] : [line('other', tr('Nic užitečného'))]] }) };
    for (const s of field.cosmos.suns(ship.x, ship.y)) yield { of: s, x: s.x, y: s.y, r: s.r, extra: s.heat - s.r + SUN, about: () => ({ title: s.name || nameOf('suns', s.row), sub: tr('Slunce'), color: s.row.color, finds: s.name ? [] : ['suns/' + s.row.id], lines: [line('heat', tr('Povrch'), s.row.top + ' °C'), line('range', tr('Žár sahá'), Math.round((s.heat - s.r) / 10) + ' m', { low: true, side: 1 })] }) };
  }
  return { things: () => [...all()] };
}
