// The archive: what the player has discovered so far, material by material, blueprint by blueprint, with everything the scanner reads (readings.js). A thing appears in it when it is scanned for the first time, a material also when it gets into the ship or the base, a good once the factory has made it, a blueprint with its first fragment.
// What is known about a thing comes from the tables, so a new row is there by itself. It is saved with the game.
// The screen Archive reads data.archive, a panel of the same shape as data.dock (dock.js): { title, rows, at, use(), hover(i), entry: null | the chosen thing for ui/archive.js: { key, icon, sign, ...as in ui/web.js } }. First there is a list of chapters, then the things of one
import { canvasOf, composeBuilding, picture as pixels, random, rowOf, rowsOf } from 'engine';
import { ENEMY } from '../buildings/outposts.js';
import MERCHANTS, { KINDS } from '../data/merchants.js';
import { biomeName, nameOf, rarityName, roomHelp } from '../data/names.js';
import { isGood, partsOfGood, wareName, waresOf } from '../data/wares.js';
import { NUMERALS } from '../ships/levels.js';
import { asteroidSprite } from '../space/asteroid.js';
import { stationOf, wreckOf } from '../space/ruin.js';
import { design } from './architect.js';
import { blueprintName, teachesOf, thingOf } from './blueprints.js';
import { compose, full } from './biomes.js';
import { costOf } from './price.js';
import { beginsAt } from './zones.js';
import { decimal, tr } from '../lang/index.js';

const HOW = 'Naskenuj, až to potkáš', MINED = 'Vytěž nebo naskenuj', FLOWN = 'Vleť do něj', HIDDEN = 'Leží někde na planetě', INSIDE = 0.06;   // how an unknown thing is discovered
const GROUPS = { room: 'Místnosti', part: 'Díly lodi', ability: 'Schopnosti', upgrade: 'Vylepšení', size: 'Velikosti lodi', site: 'Těžební stavby', robots: 'Robůtci' };
const PLACES = [
  ['wreck', 'Vrak lodi', 'Úlomky a součástky, řeže ho těžička II', () => wreckOf('archive').canvas], ['station', 'Opuštěná stanice', 'Bývá v ní úlomek', () => stationOf('archive').canvas], ['geode', 'Geoda', 'Úlomek je uvnitř', () => pixels(asteroidSprite(rowOf('asteroids', 'geode'), 1))],
  ['outpost', 'Stanice nepřátel', 'Vozí rudu do základny', () => building('outpost', 6)], ['base', 'Základna nepřátel', 'Roste z rudy', () => building('base', 14)]
];
const ON = { human: 'Zbylo po lidech', monument: 'Nikdo neví, kdo to postavil', enemy: 'Základna nepřátel', bones: 'Kostra neznámého tvora' };   // places on planets (landmarks.js), by their kind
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

// A modular biome again from its key: biomes/mix/look-polar/ground-deep/riches-iron
function madeOf(key) {
  const [, base, ...ids] = key.split('/'), [look, ground, riches] = ids.map(id => rowOf('modules', id)), row = rowOf('biomes', base);
  return row && look && ground && riches ? compose({ weighted: list => list[0][0] }, row, Infinity, { look, ground, riches }) : null;
}
// A piece of a biome: its mist in a round window and a few of its asteroids
function patchOf({ id, color, color2, kinds }) {
  const c = canvasOf(72, 72), g = c.getContext('2d'), rnd = random('archive', id), all = Object.entries(kinds ?? {}).filter(([k, n]) => n > 0 && rowOf('asteroids', k));
  g.beginPath(); g.arc(36, 36, 35, 0, 7); g.clip();
  g.fillStyle = '#070b14'; g.fillRect(0, 0, 72, 72);
  for (const [x, y, r, tint] of [[22, 24, 40, color], [52, 46, 38, color2], [30, 60, 26, color2]]) { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, tint + 'c0'); k.addColorStop(1, tint + '00'); g.fillStyle = k; g.fillRect(0, 0, 72, 72); }
  g.fillStyle = '#dfeaf5'; for (let i = 0; i < 14; i++) { g.globalAlpha = 0.3 + rnd() * 0.6; g.fillRect(Math.floor(rnd() * 72), Math.floor(rnd() * 72), 1, 1); }
  g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  for (const [x, y, most] of [[24, 28, 34], [51, 45, 28], [29, 55, 18], [54, 18, 14]]) { const img = pixels(asteroidSprite(rowOf('asteroids', rnd.weighted(all)), 1 + Math.floor(rnd() * 5))), k = Math.min(1, most / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k); g.drawImage(img, Math.round(x - w / 2), Math.round(y - h / 2), w, h); }
  return c;
}

// biome() = the biome the ship is in: { row, deep }, null = none. looks: { enemy(id), pilot(id): pictures of ships, blueprint(row): { sign, icon } }. stocked() = is there a base with a storage
export function createArchive(stage, { blueprints, pins, landmarks, biome, looks, stocked }) {
  const { data, sfx } = stage, pictures = new Map();
  let found = new Set(), chapter = '', at = 0, rows = [], wait = 0;   // found: 'materials/iron', chapter: the open one
  const picture = (key, make) => { if (!pictures.has(key)) pictures.set(key, make()); return pictures.get(key); }, most = (list, k) => Math.max(...list.map(r => r[k] ?? 0));

  // --- What is in a chapter: [{ key, name, icon and sign, or art() = a picture that is made once it is seen, or look() = both, sub, color, group, known, how: to discover it, lines() }]
  const thing = (table, r, more) => ({ key: table + '/' + r.id, name: nameOf(table, r), known: found.has(table + '/' + r.id), how: tr(HOW), ...more });
  // What it costs. A level of a part costs also some of the price of that part, so it depends on which one it is, and the dock says how much
  const priced = b => { const { row } = thingOf(b); return row && !(row.dearer > 0 && b.opens === 'upgrade') ? costOf(row, data) : []; };
  function partLines(id) {
    const r = rowOf('parts', id), w = r && rowsOf('weapons').find(w => w.id === r.part);
    return [...w ? [line('damage', tr('Zásah'), w.damage), line('clock', tr('Výstřel'), decimal(Math.round(w.every * 100) / 100) + ' s')] : [], ...[['health', 'hp', tr('Trup')], ['cargo', 'cargo', tr('Náklad')], ['fuel', 'fuel', tr('Palivo')]].filter(([k]) => r?.[k] > 0).map(([k, id, name]) => line(id, name, '+' + r[k]))];
  }
  const owned = (w, side) => [line('cargo', tr('V lodi'), data[w.id] ?? 0, side), ...stocked() ? [line('base', tr('V základně'), Math.floor(data.store[w.id] ?? 0), side)] : []];
  const CHAPTERS = {
    materials: ['Materiály', 'iron', () => rowsOf('materials').map(m => thing('materials', m, { icon: m.ore, sign: m.id, sub: rarityName(m.rarity), color: m.color, how: tr(MINED), lines: () => [
      line('beam', tr('Těžička'), NUMERALS[m.beam ?? 1]), line('range', beginsAt(m.id) ? tr('Od') : tr('Všude'), beginsAt(m.id) ? metres(beginsAt(m.id)) : ''), gauge('damage', m.hard, most(rowsOf('materials'), 'hard'), { name: tr('Tvrdost'), value: '' }), ...owned(m, { side: 1 })] }))],
    goods: ['Výrobky', 'factory', () => rowsOf('goods').map(w => thing('goods', w, { icon: w.icon, sign: w.id, recipe: partsOfGood(w).map(([id, need]) => ({ id, need })), sub: +w.layer === 2 ? tr('Polotovar') : tr('Fabrikát'), color: w.color, how: tr('Vyrob v továrně'), lines: () => [line('clock', tr('Výroba'), clock(w.time)), ...owned(w), ...partsOfGood(w).map(([id, n]) => line(id, wareName(id), n))] }))],
    blueprints: ['Blueprinty', 'research', () => {
      const { studied, queued, waiting, partly, known } = blueprints.lists, state = new Map([[studied, tr('Zkoumá se')], [queued, tr('Ve frontě')], [waiting, tr('Čeká na výzkum')], [partly, tr('Chybí úlomky')], [known, tr('Vyzkoumáno')]].flatMap(([list, text]) => list.map(b => [b.id, [b, text]])));
      return Object.keys(GROUPS).flatMap(kind => rowsOf('blueprints').filter(b => b.opens === kind).map(b => {
        const [now, text] = state.get(b.id) ?? [];
        return { key: 'blueprints/' + b.id, name: blueprintName(b), group: tr(GROUPS[kind]), known: !!now, recipe: priced(b), pin: b.opens === 'room' && thingOf(b).row ? nameOf('blocks', thingOf(b).row) : undefined, how: tr('Najdi a naskenuj úlomek'), look: () => looks.blueprint(b), sub: text, about: ['room', 'site'].includes(b.opens) ? roomHelp(thingOf(b).row) : teachesOf(b), lines: () => [...text === tr('Chybí úlomky') ? [line('scan', tr('Úlomky'), `${now.got}/${b.pieces}`)] : [], ...text !== tr('Vyzkoumáno') ? [line('clock', tr('Výzkum'), clock(now.left))] : [], ...kind === 'part' ? partLines(b.part) : [], ...priced(b).map(c => line(c.id, wareName(c.id), c.need))] };
      }));
    }],
    biomes: ['Biomy', 'biome', () => [...rowsOf('biomes').filter(b => !b.modular).map(full), ...[...found].filter(key => key.startsWith('biomes/') && key.split('/').length > 2).map(madeOf)].filter(Boolean).map(b => {
      const kinds = Object.entries(b.kinds ?? {}).flatMap(([id, n]) => Object.entries(rowOf('asteroids', id)?.materials ?? {}).map(([m, k]) => [m, n * k])), sum = {};
      for (const [id, n] of kinds) if (n > 0 && rowOf('materials', id)) sum[id] = (sum[id] ?? 0) + n;
      const all = Object.values(sum).reduce((n, v) => n + v, 0);
      return { key: 'biomes/' + b.id, name: biomeName(b), known: found.has('biomes/' + b.id), how: tr(FLOWN), sub: rarityName(b.rarity), color: b.color === '#4a6a60' ? undefined : b.color2, art: () => picture('biomes/' + b.id, () => patchOf(b)), lines: () => [
        line('other', tr('Asteroidy'), b.crowd > 60 ? tr('hustě') : b.crowd > 20 ? tr('středně') : tr('řídce')), ...Object.entries(b.planets ?? {}).filter(([id, n]) => n > 0 && rowOf('planets', id)).map(([id]) => line('ring', nameOf('planets', rowOf('planets', id)).replace(/ planeta?$/, ''))),
        ...Object.entries(sum).sort((p, q) => q[1] - p[1]).map(([id, n]) => line(id, wareName(id), Math.round(n / all * 100) + ' %'))] };
    })],
    planets: ['Planety', 'ring', () => rowsOf('planets').map(p => { const mix = Object.entries(p.materials ?? {}).filter(([id, n]) => n > 0 && rowOf('materials', id)), sum = mix.reduce((n, [, v]) => n + v, 0); return thing('planets', p, { icon: 'planets-' + p.id, sub: rarityName(p.rarity), lines: () => [line('outpost', tr('Ložiska'), p.deposits), ...mix.map(([id, v]) => line(id, nameOf('materials', rowOf('materials', id)), Math.round(v / sum * 100) + ' %'))] }); })],
    suns: ['Slunce', 'sun', () => rowsOf('suns').map(s => thing('suns', s, { art: () => picture('suns/' + s.id, () => ball(s)), color: s.color, sub: tr('Slunce'), lines: () => [line('heat', tr('Povrch'), s.top + ' °C'), line('range', tr('Žár sahá'), metres(s.heat), { side: 1 })] }))],
    enemies: ['Nepřátelé', 'damage', () => rowsOf('enemies').map(e => { const like = rowsOf('enemies').filter(o => o.kind === e.kind), of = (id, k, more) => gauge(id, e[k], most(like, k), more); return thing('enemies', e, { group: e.kind === 'boss' ? tr('Bossové') : tr('Lodě'), art: () => picture('enemies/' + e.id, () => looks.enemy(e.id)), color: '#ff4d40', sub: e.kind === 'boss' ? tr('Boss') : tr('Nepřítel'), lines: () => [of('hp', 'health'), ...e.shield ? [of('guard', 'shield', { color: '#8ae0ff' })] : [], of('damage', 'damage', { value: '×' + decimal(e.damage) }), of('nitro', 'push', { value: '' }), line('range', tr('Vidí na'), metres(e.sight)), ...e.cargo ? [line('cargo', tr('Uveze'), e.cargo)] : []] }); })],
    pilots: ['Lodě pilotů', 'wing', () => rowsOf('ships').map(s => { const of = (id, k) => gauge(id, s[k], most(rowsOf('ships'), k)); return thing('pilots', s, { name: nameOf('ships', s), art: () => picture('pilots/' + s.id, () => looks.pilot(s.id)), sub: tr('Loď'), lines: () => [of('hp', 'health'), of('fuel', 'fuel'), of('cargo', 'cargo'), line('other', tr('Váha'), s.mass + ' t')] }); })],
    merchants: ['Obchodníci', 'bauble', () => MERCHANTS.map(m => thing('merchants', m, { name: tr(m.name), icon: m.sprite, sub: nameOf('merchants', KINDS.find(k => k.id === m.kind)), lines: () => [line('guard', tr('Štít'), tr('nezničitelný'))] }))],
    places: ['Místa', 'base', () => [...PLACES.map(([id, name, text, make]) => ({ key: 'places/' + id, name: tr(name), group: tr('Ve vesmíru'), known: found.has('places/' + id), how: tr(HOW), art: () => picture('places/' + id, make), sub: tr(text), lines: () => [] })), ...landmarks().rows.map(r => ({ key: 'places/' + r.id, name: nameOf('landmarks', r), group: tr('Na planetách'), known: found.has('places/' + r.id), how: tr(HIDDEN), look: () => ({ icon: landmarks().thumb(r.id) ?? undefined, sign: 'base' }), sub: tr(ON[r.kind]), lines: () => [] }))]]
  };
  const lookOf = e => e.look?.() ?? { icon: e.icon ?? e.art?.(), sign: e.sign };
  const inside = id => CHAPTERS[id][2]();

  function list() {
    let entry = null, title = tr('Databáze');
    if (chapter) {
      const all = inside(chapter), many = chapter === 'blueprints', hidden = many ? all.filter(e => !e.known).length : 0, seen = many ? all.filter(e => e.known) : all;   // unknown blueprints are one tile, there are too many of them
      rows = seen.map(e => ({ as: 'tile', group: e.group, cost: [], recipe: e.known && e.recipe || [], pin: e.pin, run: () => false, ...e.known ? { ...lookOf(e), name: e.name, can: true, about: e.about ?? e.sub } : { ...nameless, about: e.how } }));
      if (hidden) rows.push({ as: 'tile', group: tr('Neznámé'), cost: [], run: () => false, ...nameless, name: hidden + '×', about: tr('Najdi a naskenuj úlomky') });
      at = Math.max(0, Math.min(at, rows.length - 1));
      const e = seen[at];
      if (e?.known) entry = { key: e.key, ...lookOf(e), title: e.name.toUpperCase(), sub: e.sub, color: e.color, lines: e.lines() };
      title = tr(CHAPTERS[chapter][0]);
    } else {
      rows = Object.keys(CHAPTERS).map(id => { const all = inside(id); return { as: 'tile', sign: CHAPTERS[id][1], name: tr(CHAPTERS[id][0]), tag: id === 'biomes' ? String(all.filter(e => e.known).length) : `${all.filter(e => e.known).length}/${all.length}`, cost: [], can: true, run() { chapter = id; at = 0; } }; });
      rows.push(...pins.list.map(p => ({ as: 'tile', group: tr('Připnuté'), icon: p.icon, sign: p.sign, name: p.name, tag: tr('ODEPNOUT'), cost: [], can: true, run() { pins.drop(p.name); } })));
      at = Math.max(0, Math.min(at, rows.length - 1));
    }
    Object.assign(data.archive, { title, rows, at, entry });
  }
  data.archive = {
    title: '', rows: [], at: 0, entry: null,
    use() { const ok = rows[at]?.run() !== false; if (ok) data.archive.scroll = data.archive.to = 0; list(); return ok || undefined; },
    hover(i) { if (rows[i] && i !== at) { at = i; list(); } }
  };
  const nameFor = key => { const [id, , more] = key.split('/'), biome = more && madeOf(key); return biome ? biomeName(biome) : inside(id).find(e => e.key === key)?.name; }, signFor = key => { const [id, one] = key.split('/'); return id === 'materials' || id === 'goods' ? one : CHAPTERS[id][1]; };
  const held = () => waresOf().filter(w => data[w.id] >= 1 || data.store?.[w.id] >= 1).map(w => (isGood(w.id) ? 'goods/' : 'materials/') + w.id);   // materials and goods the player has
  const api = {
    // Enters what is not there yet: ['materials/iron', 'planets/moon']. Returns if something was new
    discover(keys, quiet) {
      const fresh = [...new Set(keys)].filter(key => !found.has(key) && nameFor(key));
      if (!fresh.length) return false;
      fresh.forEach(key => found.add(key));
      if (!quiet) blueprints.say(signFor(fresh[0]), tr('NOVÝ OBJEV: ') + nameFor(fresh[0]).toUpperCase(), (fresh.length > 1 ? tr('A TAKÉ ') + fresh.slice(1).map(nameFor).join(', ').toUpperCase() : tr('ZAPSÁNO V DATABÁZI')) + ' [I]');
      return true;
    },
    // The screen is opened, on what has been chosen the last time
    open: list,
    // Back to the chapters. false = it was there already, so the screen closes
    back() { if (!chapter) return false; at = Object.keys(CHAPTERS).indexOf(chapter); chapter = ''; data.archive.scroll = data.archive.to = 0; list(); return true; },
    // Once in a step of the game: materials and goods that have got into the ship or the base in any way. open = the screen is seen
    update(dt, open) {
      if ((wait -= dt) <= 0) { wait = 0.5; const at = biome(); if (at?.deep > INSIDE) api.discover(['biomes/' + at.row.id]); }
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
