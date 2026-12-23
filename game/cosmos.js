// The order of space: suns, orbits around them, and planets, belts of asteroids and biomes on the orbits. All of it is given by the seed, so nothing is stored. game/field.js fills space by it.
// Each row of the table Suns is met only once. The home sun lies as far from the start as one of its orbits, so the game begins on that orbit. Others lie in the middle of parts of space a hundred kilometres large, the rows of the table around the home one, farther away suns nobody has named, each a little different.
// Between them there is almost nothing but a few asteroids.
// Biomes lie on orbits of their own, as wide as the largest of them, so they never lie over each other. Planets inside of a biome are its own.
// sun: { key, row, name: of an unnamed one, x, y, r, heat: how far from its middle its heat reaches, orbits: [{ i, r, belt }], lanes: [{ i, r }] orbits of biomes, out: where its system ends }
import { createBiomes, random, rowOf, rowsOf } from 'engine';

const PART = 1e6, HOME = 12000, TURN = Math.PI * 2;   // size of a part of space (px), how far the home sun is from the start
const FIRST = 900, STEP = 2300, WIDER = 110, LOOSE = 0.12;   // free space between the heat and the first orbit, between orbits, how much more after each, how uneven they are
const WORLD = 1900, PLANETS = 0.85, ASIDE = 90;   // length of an orbit for one planet, how often there is one, how far from the line it can be (px)
const SIZES = [0.8, 1.2], UNEVEN = 1.24;   // sizes of biomes against their row, how far the edge of one can reach against its radius
const REST = 0.01, BELT = 420, APART = 330, OLD = 5000;   // so that places are never all full, how wide a belt is to each side, planets keep so far from biomes, free space around what an older game knows
const LIKES = 4, HATES = 0.2;   // how many times more often a planet lies where it belongs, near the sun or far from it, and where it does not
const far = Math.hypot, sizeOf = Math.max;

// old = this far from the start space is as it was before there were suns, for games saved then. alone = a row of Biomes: nothing but one patch of it
export function createCosmos({ seed, old = 0, alone = null }) {
  const parts = new Map(), usual = () => rowsOf('biomes');
  const homeRow = () => rowsOf('suns').find(r => r.home) ?? rowsOf('suns')[0];

  const width = () => sizeOf(1500, ...usual().map(b => b.size)) * SIZES[1] * UNEVEN * 2;   // of an orbit for biomes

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
    const out = orbits.at(-1).r + STEP, wide = width(), lanes = [];
    for (let r = heat + wide / 2; r < out; r += wide) lanes.push({ i: lanes.length, r });
    return { key, row, name, x, y, r: row.r, heat, orbits, lanes, wide, out: sizeOf(out, lanes.at(-1).r + wide / 2) };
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
  const made = new Map();
  function patchAt(s, o, i, middle, step) {
    const key = [s.key, o.i, i].join('/');
    if (made.has(key)) return made.get(key);
    if (made.size > 3000) made.clear();
    const rnd = random('orbit-biome', seed, key), a = middle, x = s.x + Math.cos(a) * o.r, y = s.y + Math.sin(a) * o.r, size = SIZES[0] + rnd() * (SIZES[1] - SIZES[0]), mix = Object.entries(s.row.biomes ?? {}).filter(([id, n]) => n > 0 && rowOf('biomes', id)), away = far(x, y);
    const most = Math.min(s.wide, 2 * o.r * Math.sin(step / 2)) / 2 / UNEVEN;   // so that neighbours do not touch
    const all = usual().filter(row => row.common > 0).map(row => ({ key, row, x, y, r: Math.min(row.size * size, most), n: row.common * (mix.length ? mix.find(([id]) => id === row.id)?.[1] ?? 0 : 1) })).filter(p => p.n > 0 && away - most * UNEVEN >= sizeOf(p.row.from ?? 0, old ? old + OLD : 0)), sum = all.reduce((n, p) => n + p.n, 0);
    const p = all.length ? rnd.weighted([...all.map(p => [p, p.n]), [null, sizeOf(REST, mix.length ? sum * 0.25 : 1 - sum)]]) : null;
    if (p) {   // a small one wanders in its part of the orbit
      const free = most - p.r, b = rnd() * TURN, d = Math.sqrt(rnd()) * free;
      p.x += Math.cos(b) * d; p.y += Math.sin(b) * d;
    }
    made.set(key, p);
    return p;
  }
  function places(x, y, r) {
    const list = [];
    walk('lanes', x, y, r + width() / 2, 0, (...at) => { const p = patchAt(...at); if (p) list.push(p); });
    return list;
  }
  const now = createBiomes({ seed, rows: usual, only: alone, places }), was = old && !alone ? createBiomes({ seed, rows: usual }) : null;
  const first = p => p.key.startsWith('first/'), known = p => first(p) || far(p.x, p.y) - p.far < old;
  const near = (x, y, r = 0) => was ? [...was.near(x, y, r).filter(known), ...now.near(x, y, r).filter(p => !first(p))] : now.near(x, y, r);
  function at(x, y) {
    for (const p of near(x, y)) { const deep = 1 - far(x - p.x, y - p.y) / p.edge(Math.atan2(y - p.y, x - p.x)); if (deep > 0) return { row: p.row, patch: p, deep }; }
    return null;
  }
  const before = (x, y) => old > 0 && far(x, y) < old;

  // Planets on orbits that may lie within r of a place: [{ key, x, y, sun, warm: 1 on the first orbit to 0 on the last one }]
  function worlds(x, y, r) {
    const list = [];
    walk('orbits', x, y, r + ASIDE, WORLD, (s, o, i, middle, step) => {
      if (o.belt) return;
      const key = [s.key, o.i, i].join('/'), rnd = random('orbit-planet', seed, key), a = middle + (rnd() - 0.5) * 0.6 * step, d = o.r + (rnd() - 0.5) * 2 * ASIDE, u = s.x + Math.cos(a) * d, v = s.y + Math.sin(a) * d;
      if (rnd() > PLANETS || far(u - x, v - y) > r || before(u, v) || far(u, v) < 960 || near(u, v, APART).length) return;
      list.push({ key, x: u, y: v, sun: s, warm: 1 - o.i / sizeOf(1, s.orbits.length - 1) });
    });
    return list;
  }

  return {
    at, near, worlds, suns, before,
    // The nearest patch of a biome within `rings` steps
    find(id, x, y, rings = 6) { return near(x, y, rings * 3600).filter(p => p.row.id === id).sort((a, b) => far(a.x - x, a.y - y) - far(b.x - x, b.y - y))[0] ?? null; },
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
