// What biomes are in the game. engine/2d/biomes.js knows the shape of patches, cosmos.js lays them on orbits around suns, here is chosen what is in them: by the zone (the table Zones), around other suns by the rarity of a biome (the tables Biomes and Rarities) and by the distance from the start.
// A modular biome is put together for every patch from the table Modules: a look, a ground and riches. So there are hundreds of them and a new module gives many more
import { createBiomes, onTable, rowOf, rowsOf } from 'engine';
import { KINDS } from '../data/modules.js';
import { share, zoneAt } from './zones.js';

const SQUARE = 8000, SHARE = 0.25;   // without suns one patch lies in every square of this size (px), how many of them a common biome takes
export const UNEVEN = 1.24, SIZES = [0.8, 1.2];   // how far the edge of a patch can reach against its radius, sizes against that of the row
const oddsOf = r => rowOf('rarities', r.rarity)?.odds ?? 1;
export const full = row => ({ ...row, size: row.radius });
const mixed = (...parts) => {   // [[mix, how much of the whole]] => one mix
  const all = {};
  for (const [mix, k] of parts) { const list = Object.entries(mix ?? {}).filter(([, n]) => n > 0), sum = list.reduce((s, [, n]) => s + n, 0); for (const [id, n] of list) all[id] = (all[id] ?? 0) + n / sum * k; }
  return all;
};
let modules = null;
onTable(() => { modules = null; });

// How often riches are met in a zone: as the rarest ore in them
const rich = (zone, m) => Math.min(1, ...Object.entries(m.ores ?? {}).filter(([id, n]) => n > 0 && rowOf('asteroids', id)).map(([id]) => share(zone, rowOf('asteroids', id).materials)));
// Puts a modular biome together. base = its row in Biomes, far = distance from the start, given = modules that are chosen already: { look, ground, riches }, zone = its riches are those of a zone
export function compose(rnd, base, far = Infinity, given = {}, zone = null) {
  modules ??= Object.fromEntries(Object.keys(KINDS).map(kind => [kind, rowsOf('modules').filter(m => m.kind === kind)]));
  const [look, ground, riches] = Object.keys(KINDS).map(kind => { const one = rnd.weighted(modules[kind].map(m => [m, zone && kind === 'riches' ? rich(zone, m) : (m.from ?? 0) <= far ? oddsOf(m) : 0])); return given[kind] ?? one; }), parts = [look, ground, riches];
  return full({
    id: [base.id, ...parts.map(m => m.id)].join('/'), of: base.id, parts, name: `${look.name} ${ground.name.toLowerCase()}: ${riches.name.toLowerCase()}`, from: base.from,
    rarity: parts.reduce((a, b) => oddsOf(b) < oddsOf(a) ? b : a).rarity,
    sky: look.sky, light: look.light, balls: look.balls, mist: look.mist, color: look.color, color2: look.color2,
    radius: ground.radius, crowd: ground.crowd, gap: ground.gap, worlds: ground.worlds, kinds: mixed([ground.stones, 1 - riches.share], [riches.ores, riches.share]), planets: riches.planets
  });
}

// The widest a patch can be, from edge to edge
export const widest = () => Math.max(1500, ...rowsOf('biomes').map(b => b.modular ? 0 : b.radius), ...rowsOf('modules').map(m => m.kind === 'ground' ? m.radius : 0)) * SIZES[1] * UNEVEN * 2;

// The zone a patch belongs to, given by its edge nearest to the start, so nothing of it lies in an easier one
export const zoneOfPatch = (x, y, r) => zoneAt(Math.max(0, Math.hypot(x, y) - r * UNEVEN));
// The biome of a place: { row, r }, null = ordinary space. mine = { id: weight } biomes at home around a sun, no matter how rare they are elsewhere. then = without zones, as it was before there were any
export function chooseBiome(rnd, x, y, mine = {}, then = false) {
  const far = Math.hypot(x, y), size = SIZES[0] + rnd() * (SIZES[1] - SIZES[0]);
  if (!then && zoneAt(far)) {
    const all = rowsOf('biomes').map(row => [row, (zoneOfPatch(x, y, (row.radius ?? 0) * size)?.biomes?.[row.id] ?? 0) * SHARE]), one = rnd.weighted([...all, [null, Math.max(0.01, 1 - all.reduce((s, [, n]) => s + n, 0))]]);
    if (!one?.modular) return one && { row: full(one), r: one.radius * size };
    let row = compose(rnd, one, far, {}, zoneAt(far));
    const zone = zoneOfPatch(x, y, row.radius * size), [look, ground] = row.parts;
    if (zone !== zoneAt(far)) row = compose(rnd, one, far, { look, ground }, zone);
    return { row, r: row.radius * size };
  }
  const all = rowsOf('biomes').filter(row => far - (row.radius ?? 0) * size * UNEVEN >= (row.from ?? 0)).map(row => [row, (mine[row.id] > 0 ? mine[row.id] : (row.often ?? 1) * oddsOf(row)) * SHARE]);
  const one = rnd.weighted([...all, [null, Math.max(0.01, 1 - all.reduce((s, [, n]) => s + n, 0))]]);
  if (!one) return null;
  const row = one.modular ? compose(rnd, one, far) : full(one);
  return { row, r: row.radius * size };
}

// Space without suns, as it was in games saved before there were any
export const createBiomeMap = ({ seed }) => createBiomes({ seed, square: SQUARE, rows: () => rowsOf('biomes').map(full), choose: (rnd, x, y) => chooseBiome(rnd, x, y, {}, true) });
