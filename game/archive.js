// The archive: what the player has discovered so far, material by material, blueprint by blueprint, with everything the scanner reads (readings.js). A thing appears in it when it is scanned for the first time, a material also when it gets into the ship or the base, a good once the factory has made it, a blueprint with its first fragment.
// What is known about a thing comes from the tables, so a new row is there by itself. It is saved with the game.
// The screen Archive reads data.archive, a panel of the same shape as data.dock (dock.js): { title, rows, at, use(), hover(i), entry: null | the chosen thing for ui/archive.js: { key, icon, sign, ...as in ui/web.js } }. First there is a list of chapters, then the things of one
import { canvasOf, composeBuilding, picture as pixels, rowOf, rowsOf } from 'engine';
import { ENEMY } from '../buildings/outposts.js';
import MERCHANTS, { KINDS } from '../data/merchants.js';
import { nameOf, rarityName } from '../data/names.js';
import { isGood, partsOfGood, wareName, waresOf } from '../data/wares.js';
import { NUMERALS } from '../ships/levels.js';
import { asteroidSprite } from '../space/asteroid.js';
import { stationOf, wreckOf } from '../space/ruin.js';
import { design } from './architect.js';
import { blueprintName, thingOf } from './blueprints.js';
import { costOf } from './price.js';

const HOW = 'Naskenuj, až to potkáš', MINED = 'Vytěž nebo naskenuj';   // how an unknown thing is discovered
const GROUPS = { room: 'Místnosti', part: 'Díly lodi', ability: 'Schopnosti', upgrade: 'Vylepšení', size: 'Velikosti lodi', site: 'Těžební stavby', robots: 'Robůtci' };
const PLACES = [
  ['wreck', 'Vrak lodi', 'Bývá v něm úlomek', () => wreckOf('archive').canvas], ['station', 'Opuštěná stanice', 'Bývá v ní úlomek', () => stationOf('archive').canvas], ['geode', 'Geoda', 'Úlomek je uvnitř', () => pixels(asteroidSprite(rowOf('asteroids', 'geode'), 1))],
  ['outpost', 'Stanice nepřátel', 'Vozí rudu do základny', () => building('outpost', 6)], ['base', 'Základna nepřátel', 'Roste z rudy', () => building('base', 14)]
];
const building = (kind, size) => composeBuilding({ id: 'archive-' + kind, name: kind, blocks: design(kind, 'archive', size).blocks, color: ENEMY }).canvas;
const line = (id, name, value = '', more) => ({ id, name, value: String(value), ...more }), gauge = (id, value, most, more) => line(id, '', Math.round(value * 10) / 10, { part: value / Math.max(1, most), ...more }), clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const metres = px => Math.round(px / 10) + ' m', nameless = { sign: 'unknown', name: '???', can: false };
// A sun is painted by a shader in the game, here it is only a ball of its colours
function ball({ color, hot, dark }) {
  const c = canvasOf(48, 48), g = c.getContext('2d'), k = g.createRadialGradient(24, 24, 2, 24, 24, 23);
  k.addColorStop(0, hot); k.addColorStop(0.55, color); k.addColorStop(1, dark);
  g.fillStyle = k; g.beginPath(); g.arc(24, 24, 23, 0, 7); g.fill();
  return c;
}

// looks: { enemy(id), pilot(id): pictures of ships, blueprint(row): { sign, icon } }. stocked() = is there a base with a storage
export function createArchive(stage, { blueprints, looks, stocked }) {
  const { data, sfx } = stage, pictures = new Map();
  let found = new Set(), chapter = '', at = 0, rows = [];   // found: 'materials/iron', chapter: the open one
  const picture = (key, make) => { if (!pictures.has(key)) pictures.set(key, make()); return pictures.get(key); }, most = (list, k) => Math.max(...list.map(r => r[k] ?? 0));

  // --- What is in a chapter: [{ key, name, icon and sign, or art() = a picture that is made once it is seen, or look() = both, sub, color, group, known, how: to discover it, lines() }]
  const thing = (table, r, more) => ({ key: table + '/' + r.id, name: nameOf(table, r), known: found.has(table + '/' + r.id), how: HOW, ...more });
  const cost = row => row ? costOf(row, data).map(c => line(c.id, wareName(c.id), c.need)) : [];
  function partLines(id) {
    const r = rowOf('parts', id), w = r && rowsOf('weapons').find(w => w.id === r.part);
    return [...w ? [line('damage', 'Zásah', w.damage), line('clock', 'Výstřel za', String(Math.round(w.every * 100) / 100).replace('.', ',') + ' s')] : [], ...[['health', 'hp', 'Trup'], ['cargo', 'cargo', 'Náklad'], ['fuel', 'fuel', 'Palivo']].filter(([k]) => r?.[k] > 0).map(([k, id, name]) => line(id, name, '+' + r[k]))];
  }
  const owned = (w, side) => [line('cargo', 'V lodi', data[w.id] ?? 0, side), ...stocked() ? [line('base', 'V základně', Math.floor(data.store[w.id] ?? 0), side)] : []];
  const CHAPTERS = {
    materials: ['Materiály', 'iron', () => rowsOf('materials').map(m => thing('materials', m, { icon: m.ore, sign: m.id, sub: rarityName(m.rarity), color: m.color, how: MINED, lines: () => [
      line('beam', 'Těžička', NUMERALS[m.beam ?? 1]), line('range', 'Výskyt', m.from ? 'od ' + metres(m.from) : 'všude'), gauge('damage', m.hard, most(rowsOf('materials'), 'hard'), { name: 'Tvrdost', value: '' }), ...owned(m, { side: 1 })] }))],
    goods: ['Výrobky', 'factory', () => rowsOf('goods').map(w => thing('goods', w, { icon: w.icon, sign: w.id, sub: +w.layer === 2 ? 'Polotovar' : 'Fabrikát', color: w.color, how: 'Vyrob v továrně', lines: () => [line('clock', 'Výroba', clock(w.time)), ...owned(w), ...partsOfGood(w).map(([id, n]) => line(id, wareName(id), n))] }))],
    blueprints: ['Blueprinty', 'research', () => {
      const { studied, queued, waiting, partly, known } = blueprints.lists, state = new Map([[studied, 'Zkoumá se'], [queued, 'Ve frontě'], [waiting, 'Čeká na výzkum'], [partly, 'Chybí úlomky'], [known, 'Vyzkoumáno']].flatMap(([list, text]) => list.map(b => [b.id, [b, text]])));
      return Object.keys(GROUPS).flatMap(kind => rowsOf('blueprints').filter(b => b.opens === kind).map(b => {
        const [now, text] = state.get(b.id) ?? [];
        return { key: 'blueprints/' + b.id, name: blueprintName(b), group: GROUPS[kind], known: !!now, how: 'Najdi a naskenuj úlomek', look: () => looks.blueprint(b), sub: text, lines: () => [...text === 'Chybí úlomky' ? [line('scan', 'Úlomky', `${now.got}/${b.pieces}`)] : [], ...text !== 'Vyzkoumáno' ? [line('clock', 'Výzkum', clock(now.left))] : [], ...kind === 'part' ? partLines(b.part) : [], ...cost(thingOf(b).row)] };
      }));
    }],
    planets: ['Planety', 'ring', () => rowsOf('planets').map(p => { const mix = Object.entries(p.materials ?? {}).filter(([id, n]) => n > 0 && rowOf('materials', id)), sum = mix.reduce((n, [, v]) => n + v, 0); return thing('planets', p, { icon: 'planets-' + p.id, sub: rarityName(p.rarity), lines: () => [line('outpost', 'Ložiska', p.deposits), ...mix.map(([id, v]) => line(id, nameOf('materials', rowOf('materials', id)), Math.round(v / sum * 100) + ' %'))] }); })],
    suns: ['Slunce', 'sun', () => rowsOf('suns').map(s => thing('suns', s, { art: () => picture('suns/' + s.id, () => ball(s)), color: s.color, sub: 'Slunce', lines: () => [line('heat', 'Povrch', s.top + ' °C'), line('range', 'Žár sahá', metres(s.heat), { side: 1 })] }))],
    enemies: ['Nepřátelé', 'damage', () => rowsOf('enemies').map(e => { const like = rowsOf('enemies').filter(o => o.kind === e.kind), of = (id, k, more) => gauge(id, e[k], most(like, k), more); return thing('enemies', e, { group: e.kind === 'boss' ? 'Bossové' : 'Lodě', art: () => picture('enemies/' + e.id, () => looks.enemy(e.id)), color: '#ff4d40', sub: e.kind === 'boss' ? 'Boss' : 'Nepřítel', lines: () => [of('hp', 'health'), ...e.shield ? [of('guard', 'shield', { color: '#8ae0ff' })] : [], of('damage', 'damage', { value: '×' + String(e.damage).replace('.', ',') }), of('nitro', 'push', { value: '' }), line('range', 'Vidí na', metres(e.sight)), ...e.cargo ? [line('cargo', 'Uveze', e.cargo)] : []] }); })],
    pilots: ['Lodě pilotů', 'wing', () => rowsOf('ships').map(s => { const of = (id, k) => gauge(id, s[k], most(rowsOf('ships'), k)); return thing('pilots', s, { name: nameOf('ships', s), art: () => picture('pilots/' + s.id, () => looks.pilot(s.id)), sub: 'Loď', lines: () => [of('hp', 'health'), of('fuel', 'fuel'), of('cargo', 'cargo'), line('other', 'Váha', s.mass + ' t')] }); })],
    merchants: ['Obchodníci', 'bauble', () => MERCHANTS.map(m => thing('merchants', m, { name: m.name, icon: m.sprite, sub: nameOf('merchants', KINDS.find(k => k.id === m.kind)), lines: () => [line('guard', 'Štít', 'nezničitelný')] }))],
    places: ['Místa', 'base', () => PLACES.map(([id, name, text, make]) => ({ key: 'places/' + id, name, known: found.has('places/' + id), how: HOW, art: () => picture('places/' + id, make), sub: text, lines: () => [] }))]
  };
  const lookOf = e => e.look?.() ?? { icon: e.icon ?? e.art?.(), sign: e.sign };
  const inside = id => CHAPTERS[id][2]();

  function list() {
    let entry = null, title = 'Databáze';
    if (chapter) {
      const all = inside(chapter), many = chapter === 'blueprints', hidden = many ? all.filter(e => !e.known).length : 0, seen = many ? all.filter(e => e.known) : all;   // unknown blueprints are one tile, there are too many of them
      rows = seen.map(e => ({ as: 'tile', group: e.group, cost: [], run: () => false, ...e.known ? { ...lookOf(e), name: e.name, can: true, about: e.sub } : { ...nameless, about: e.how } }));
      if (hidden) rows.push({ as: 'tile', group: 'Neznámé', cost: [], run: () => false, ...nameless, name: hidden + '×', about: 'Najdi a naskenuj úlomky' });
      at = Math.max(0, Math.min(at, rows.length - 1));
      const e = seen[at];
      if (e?.known) entry = { key: e.key, ...lookOf(e), title: e.name.toUpperCase(), sub: e.sub, color: e.color, lines: e.lines() };
      title = CHAPTERS[chapter][0];
    } else {
      rows = Object.keys(CHAPTERS).map(id => { const all = inside(id); return { as: 'tile', sign: CHAPTERS[id][1], name: CHAPTERS[id][0], tag: `${all.filter(e => e.known).length}/${all.length}`, cost: [], can: true, run() { chapter = id; at = 0; } }; });
      at = Math.max(0, Math.min(at, rows.length - 1));
    }
    Object.assign(data.archive, { title, rows, at, entry });
  }
  data.archive = {
    title: '', rows: [], at: 0, entry: null,
    use() { const ok = rows[at]?.run() !== false; if (ok) data.archive.scroll = 0; list(); return ok || undefined; },
    hover(i) { if (rows[i] && i !== at) { at = i; list(); } }
  };
  const nameFor = key => { const [id] = key.split('/'); return inside(id).find(e => e.key === key)?.name; }, signFor = key => { const [id, one] = key.split('/'); return id === 'materials' || id === 'goods' ? one : CHAPTERS[id][1]; };
  const held = () => waresOf().filter(w => data[w.id] >= 1 || data.store?.[w.id] >= 1).map(w => (isGood(w.id) ? 'goods/' : 'materials/') + w.id);   // materials and goods the player has
  const api = {
    // Enters what is not there yet: ['materials/iron', 'planets/moon']. Returns if something was new
    discover(keys, quiet) {
      const fresh = [...new Set(keys)].filter(key => !found.has(key) && nameFor(key));
      if (!fresh.length) return false;
      fresh.forEach(key => found.add(key));
      if (!quiet) blueprints.say(signFor(fresh[0]), 'NOVÝ OBJEV: ' + nameFor(fresh[0]).toUpperCase(), (fresh.length > 1 ? 'A TAKÉ ' + fresh.slice(1).map(nameFor).join(', ').toUpperCase() : 'ZAPSÁNO V DATABÁZI') + ' [I]');
      return true;
    },
    // The screen is opened, on what has been chosen the last time
    open: list,
    // Back to the chapters. false = it was there already, so the screen closes
    back() { if (!chapter) return false; at = Object.keys(CHAPTERS).indexOf(chapter); chapter = ''; data.archive.scroll = 0; list(); return true; },
    // Once in a step of the game: materials and goods that have got into the ship or the base in any way. open = the screen is seen
    update(open) {
      const got = held().filter(key => !found.has(key));
      if (got.length && api.discover(got)) sfx.play('scan-done', { vol: 0.5 });
      if (open) list();
    },
    // Plain data for the saved game. After the supplies and the base: one saved before there was the archive knows the materials it has
    get state() { return [...found]; },
    load(was) { found = new Set(was); chapter = ''; at = 0; pictures.clear(); if (!was) api.discover(held(), true); }
  };
  return api;
}
