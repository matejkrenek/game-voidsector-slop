// The order of space: suns, orbits around them, and planets, belts of asteroids and biomes on the orbits. All of it is given by the seed, so nothing is stored. game/field.js fills space by it.
// Each row of the table Suns is met only once. The home sun lies as far from the start as one of its orbits, so the game begins on that orbit. Others lie in the middle of parts of space a hundred kilometres large, the rows of the table around the home one, farther away suns nobody has named, each a little different.
// Between them there is almost nothing but a few asteroids. The system of the home one reaches over all zones (zones.js).
// Biomes lie on orbits of their own, as wide as the largest of them, so they never lie over each other. Planets inside of a biome are its own.
// sun: { key, row, name: of an unnamed one, x, y, r, heat: how far from its middle its heat reaches, orbits: [{ i, r, belt }], lanes: [{ i, r }] orbits of biomes, out: where its system ends, shines: how far its light is seen, count, known: how many orbits and lanes are its own, those behind them only fill the last zones }
import { createBiomes, random, rowsOf } from 'engine';
import { UNEVEN, chooseBiome, createBiomeMap, full, widest, zoneOfPatch } from './biomes.js';
import { lastZone, zoneAt, zones } from './zones.js';

const PART = 1e6, HOME = 13000, TURN = Math.PI * 2;   // size of a part of space (px), how far the home sun is from the start
const FIRST = 900, STEP = 2300, WIDER = 110, LOOSE = 0.12;   // free space between the heat and the first orbit, between orbits, how much more after each, how uneven they are
const WORLD = 1900, PLANETS = 0.85, ASIDE = 90;   // length of an orbit for one planet, how often there is one, how far from the line it can be (px)
const BELT = 420, APART = 330, OLD = 5000, BEHIND = 11000, SIDES = 16;   // how wide a belt is to each side, planets keep so far from biomes, free space around what an older game knows, how far the last zone reaches, how many directions from the start are tried for the first patch of a biome
const RING = 8000;   // a step of find (px)
const LIKES = 4, HATES = 0.2;   // how many times more often a planet lies where it belongs, near the sun or far from it, and where it does not
const far = Math.hypot, sizeOf = Math.max;

// old = this far from the start space is as it was before there were suns, for games saved then. kept = this far it is as it was before there were zones. alone = a row of Biomes: nothing but one patch of it
export function createCosmos({ seed, old = 0, kept = 0, alone = null }) {
  const parts = new Map();
  const homeRow = () => rowsOf('suns').find(r => r.home) ?? rowsOf('suns')[0];

  // --- Suns
  function sun(key, row, x, y, on = 0, name = '') {
    const rnd = random('sun', seed, key), heat = row.r + row.heat, orbits = [];
    let r = heat + FIRST;
    for (let i = 0; i < row.orbits; i++) { orbits.push({ i, r, belt: false }); r += (STEP + i * WIDER) * (1 + rnd() * LOOSE); }
    if (on) {   // the start lies on one of them, those behind it move with it
      const near = orbits.reduce((a, b) => Math.abs(b.r - on) < Math.abs(a.r - on) ? b : a), by = on - near.r;
      if (near === orbits.at(-1) || by >= 0) for (const o of orbits) { if (o.i >= near.i) o.r += by; } else { const k = (on - heat - FIRST) / Math.max(1, near.r - heat - FIRST); for (const o of orbits) o.r = heat + FIRST + (o.r - heat - FIRST) * k; }
      near.start = true;
    }
    for (const o of orbits) o.belt = rnd() < row.belts && !o.start;
    let out = orbits.at(-1).r + STEP;
    const count = orbits.length, wide = widest(), lanes = [], laid = () => { for (let r = lanes.length ? lanes.at(-1).r + wide : heat + wide / 2; r < out; r += wide) lanes.push({ i: lanes.length, r }); return out = sizeOf(out, lanes.at(-1).r + wide / 2); }, shines = laid(), known = lanes.length;
    if (on) {
      const more = random('sun-behind', seed, key), end = on + lastZone().from + BEHIND;
      for (let r = orbits.at(-1).r; r < end;) { const i = orbits.length; r += (STEP + i * WIDER) * (1 + more() * LOOSE); orbits.push({ i, r, belt: more() < row.belts }); }
      out = sizeOf(out, end); laid();
    }
    return { key, row, name, x, y, r: row.r, heat, orbits, lanes, wide, out, shines, count, known };
  }
  function inPart(cx, cy) {
    const key = cx + ',' + cy;
    if (parts.has(key)) return parts.get(key);
    if (parts.size > 200) parts.clear();
    const rnd = random('sun-place', seed, key), home = homeRow();
    let made = null;
    if (home && !cx && !cy) {
      const a = rnd() * TURN, d = sizeOf(HOME, home.r + home.heat + FIRST, old ? old + home.r + home.heat + 1500 : 0);
      made = sun('home', home, Math.cos(a) * d, Math.sin(a) * d, d);
    } else if (home) {
      const x = (cx + (rnd() - 0.5) * 0.5) * PART, y = (cy + (rnd() - 0.5) * 0.5) * PART, named = around().get(key), rows = rowsOf('suns').filter(r => r !== home);
      if (named) made = sun(key, named, x, y);
      else {   // one of its own: the body of one, the colours of another
        const body = rnd.pick([home, ...rows]), look = rnd.pick([home, ...rows]), r = Math.round(body.r * (0.6 + rnd() * 0.9));
        made = sun(key, { ...look, r, heat: Math.round(body.heat * (0.8 + rnd() * 0.5)), burns: body.burns, top: Math.round(look.top * (0.7 + rnd() * 0.6) / 100) * 100, grain: look.grain * (0.7 + rnd() * 0.7), spots: rnd(), flares: rnd(), churn: 0.4 + rnd() * 1.6, orbits: 5 + Math.floor(rnd() * 7) }, x, y, 0, 'VS-' + (1000 + Math.floor(rnd() * 9000)));
      }
    }
    parts.set(key, made);
    return made;
  }
  // Which parts around the home one have the other rows of the table: nearer rings first, each in an order of its own
  let named = null;
  function around() {
    if (named) return named;
    const home = homeRow(), rows = rowsOf('suns').filter(r => r !== home), rnd = random('sun-order', seed), list = [];
    for (let ring = 1; list.length < rows.length; ring++) {
      const places = [];
      for (let y = -ring; y <= ring; y++) for (let x = -ring; x <= ring; x++) if (sizeOf(Math.abs(x), Math.abs(y)) === ring) places.push([rnd(), x + ',' + y]);
      list.push(...places.sort((a, b) => a[0] - b[0]).map(p => p[1]));
    }
    return named = new Map(rows.map((row, i) => [list[i], row]));
  }
  // Those whose system may reach into a circle
  function suns(x, y, r = 0) {
    if (alone) return [];
    const list = [], c = v => Math.round(v / PART);
    for (let cy = c(y - r - PART / 4); cy <= c(y + r + PART / 4); cy++) for (let cx = c(x - r - PART / 4); cx <= c(x + r + PART / 4); cx++) { const s = inPart(cx, cy); if (s && far(s.x - x, s.y - y) < s.out + r) list.push(s); }
    return list;
  }

  // --- Places on orbits. Every orbit is cut into equally long parts, what is in one is given by its number
  // which = 'orbits' or 'lanes', long = length of a part, 0 = as long as a lane is wide.
  // Calls find(sun, orbit, number, angle: of the middle of the part, step) for all parts that may reach into a circle
  function walk(which, x, y, r, long, find) {
    for (const s of suns(x, y, r)) {
      const d = far(x - s.x, y - s.y), a = Math.atan2(y - s.y, x - s.x);
      for (const o of s[which]) {
        if (Math.abs(d - o.r) > r) continue;
        const n = sizeOf(3, Math.floor(o.r * TURN / (long || s.wide))), step = TURN / n, wide = Math.min(Math.PI, r / sizeOf(1, Math.min(d, o.r)) * 1.6 + step), from = Math.floor((a - wide) / step), to = Math.min(from + n - 1, Math.ceil((a + wide) / step));
        for (let k = from; k <= to; k++) { const i = (k % n + n) % n; find(s, o, i, (i + 0.5) * step, step); }
      }
    }
  }
  // then = as it was before there were zones
  const mades = [new Map(), new Map()];
  function patchAt(then, s, o, i, middle, step) {
    if (then && o.i >= s.known) return null;
    const made = mades[+then], key = [s.key, o.i, i].join('/');
    if (made.has(key)) return made.get(key);
    if (made.size > 3000) made.clear();
    const rnd = random('orbit-biome', seed, key), x = s.x + Math.cos(middle) * o.r, y = s.y + Math.sin(middle) * o.r;
    const most = Math.min(s.wide, 2 * o.r * Math.sin(step / 2)) / 2 / UNEVEN;   // so that neighbours do not touch
    const one = !then || far(x, y) - most * UNEVEN >= (old ? old + OLD : 0) ? chooseBiome(rnd, x, y, s.row.biomes, then) : null, r = one && Math.min(one.r, most);
    const a = rnd() * TURN, d = Math.sqrt(rnd()) * (most - r); let p = one && { key, row: one.row, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r };   // a small one wanders in its part of the orbit
    if (p && !then && zoneAt(far(x, y))) {   // it must not reach into a zone where it does not belong
      const fits = q => zoneOfPatch(q.x, q.y, r).biomes?.[p.row.of ?? p.row.id] > 0;
      p = [p, { ...p, x, y }].find(fits) ?? null;
    } else if (p && far(p.x, p.y) - r * UNEVEN < (p.row.from ?? 0)) p = null;
    made.set(key, p);
    return p;
  }
  const placesFor = then => (x, y, r) => {
    const list = then ? [] : sure().filter(p => far(p.x - x, p.y - y) < p.r * UNEVEN + r);
    walk('lanes', x, y, r + widest() / 2, 0, (...at) => { const p = patchAt(then, ...at); if (p && (then || !sure().some(o => far(o.x - p.x, o.y - p.y) < (o.r + p.r) * UNEVEN))) list.push(p); });
    return list;
  };
  // One patch of every biome of a zone always lies where the zone begins
  let sured = null;
  function sure() {
    if (sured) return sured;
    sured = [];
    const s = inPart(0, 0);
    for (const zone of zones()) for (const row of rowsOf('biomes')) {
      if (row.modular || !(zone.biomes?.[row.id] > 0) || sured.some(p => p.row.id === row.id)) continue;
      const r = row.radius, d = zone.from + r * UNEVEN + 300, a = random('biome-first', seed, row.id)() * TURN;
      for (let i = 0; i < SIDES; i++) {
        const p = { key: 'sure/' + row.id, row: full(row), x: Math.cos(a + i / SIDES * TURN) * d, y: Math.sin(a + i / SIDES * TURN) * d, r }, clear = (o, r) => far(o.x - p.x, o.y - p.y) > p.r * UNEVEN + r;
        if (s && !clear(s, s.heat) || sured.some(o => !clear(o, o.r * UNEVEN)) || kept && !fresh(p, r * UNEVEN)) continue;
        sured.push(p);
        break;
      }
    }
    return sured;
  }
  const now = createBiomes({ seed, rows: () => [], only: alone && full(alone), places: placesFor(false) }), then = kept && !alone ? createBiomes({ seed, rows: () => rowsOf('biomes').map(full), places: placesFor(true) }) : null, was = old && !alone ? createBiomeMap({ seed }) : null;
  const first = p => p.key.startsWith('first/'), known = p => first(p) || far(p.x, p.y) - p.far < old;
  // What a saved game knows, and everything else where it does not lie over that
  const before = (x, y, r = 0) => was ? [...was.near(x, y, r).filter(known), ...then.near(x, y, r).filter(p => !first(p))] : then.near(x, y, r), stays = p => far(p.x, p.y) - p.far < kept;
  const fresh = (p, wide) => far(p.x, p.y) - wide >= kept && !before(p.x, p.y, wide).some(stays), news = new WeakMap();
  const isNew = p => { if (!news.has(p)) news.set(p, fresh(p, p.far)); return news.get(p); };
  const near = (x, y, r = 0) => then ? [...before(x, y, r).filter(stays), ...now.near(x, y, r).filter(isNew)] : now.near(x, y, r);
  // among = patches around, when more places next to each other are asked for
  function at(x, y, among = near(x, y)) {
    for (const p of among) { const deep = 1 - far(x - p.x, y - p.y) / p.edge(Math.atan2(y - p.y, x - p.x)); if (deep > 0) return { row: p.row, patch: p, deep }; }
    return null;
  }
  const sunless = (x, y) => old > 0 && far(x, y) < old, isKept = (x, y) => far(x, y) < kept;

  // Planets on orbits that may lie within r of a place: [{ key, x, y, sun, warm: 1 on the first orbit to 0 on the last one }]
  function worlds(x, y, r) {
    const list = [];
    walk('orbits', x, y, r + ASIDE, WORLD, (s, o, i, middle, step) => {
      if (o.belt) return;
      const strange = o.i >= s.count;   // it was not there before there were zones
      const key = [s.key, o.i, i].join('/'), rnd = random('orbit-planet', seed, key), a = middle + (rnd() - 0.5) * 0.6 * step, d = o.r + (rnd() - 0.5) * 2 * ASIDE, u = s.x + Math.cos(a) * d, v = s.y + Math.sin(a) * d;
      if (rnd() > PLANETS || far(u - x, v - y) > r || sunless(u, v) || strange && isKept(u, v) || far(u, v) < 960 || (isKept(u, v) ? before(u, v, APART) : near(u, v, APART)).length) return;
      list.push({ key, x: u, y: v, sun: s, warm: sizeOf(0, 1 - o.i / sizeOf(1, s.count - 1)) });
    });
    return list;
  }

  return {
    at, near, worlds, suns, sunless, isKept,
    // Is a place in the system of a sun? In known space of a saved game as it was then
    ordered: (x, y) => suns(x, y).some(s => !isKept(x, y) || far(s.x - x, s.y - y) < s.shines),
    // The nearest patch that fits(patch) within `rings` steps
    find(fits, x, y, rings = 6) { return near(x, y, rings * RING).filter(fits).sort((a, b) => far(a.x - x, a.y - y) - far(b.x - x, b.y - y))[0] ?? null; },
    // What asteroids are like at a place: 'burnt' = none, 'void', 'belt', null = by chance
    kind(x, y) {
      const s = suns(x, y).sort((a, b) => far(a.x - x, a.y - y) - far(b.x - x, b.y - y))[0], d = s && far(s.x - x, s.y - y);
      return !s ? 'void' : d < s.heat - s.row.heat * 0.45 ? 'burnt' : d < s.heat ? 'void' : s.orbits.some(o => o.belt && Math.abs(o.r - d) < BELT) ? 'belt' : null;
    },
    // How often each kind of planet lies on a warm or a cold orbit: [[row, weight]] by its place (`climate`)
    fit: (all, warm) => all.map(([row, n]) => { const want = { hot: warm > 0.6, mild: warm > 0.3 && warm < 0.8, cold: warm < 0.45 }[row.climate]; return [row, want === undefined ? n : n * (want ? LIKES : HATES)]; }),
    // Is the heat of a sun so near?
    hot: (x, y, r = 0) => suns(x, y, r).some(s => far(s.x - x, s.y - y) < s.heat + r),
    // The sun of a row of the table, wherever it is
    sun(id) {
      if (homeRow()?.id === id) return inPart(0, 0);
      const key = [...around()].find(([, row]) => row.id === id)?.[0];
      return key ? inPart(...key.split(',').map(Number)) : null;
    }
  };
}
