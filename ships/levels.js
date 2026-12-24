// Levels of what the ship has, 1 to 3. Numbers and prices of the higher ones are in the Database, table Upgrades (data/upgrades.js)
// A part of a higher level is a sprite of its own, 'cannon@2' (like 'arrow@large' of sizes.js), made here from the drawing of the part, also from one that was edited or drawn in the Sprites view. So builds, saved games, sockets and weapons need nothing more, only who looks a part up in a table asks partOf() and levelOf() first.
// Levels of abilities and tools belong to the ship of the player (game/owned.js)
import { mainOf, makeSprite, onSprite, partsOf, picture, rowOf, rowsOf, spriteOf } from 'engine';
import { waresOf } from '../data/wares.js';

export const TOP = 3, NUMERALS = ['', 'I', 'II', 'III'];
const OWN = ['shield', 'cargo', 'scanner'], KINDS = ['gun', 'rocket', 'wing', 'engine', 'extra', 'scanner'];   // parts with a line of their own, kinds that have levels
export const partOf = id => String(id).split('@')[0];
export const levelOf = id => Number(String(id).split('@')[1]) || 1;
export const atPart = (id, level) => partOf(id) + (level > 1 ? '@' + level : '');
// Which line of the table a part belongs to, null = it has no levels: equipment that does not shoot and has no line of its own
export function lineOf(id) {
  const s = spriteOf(partOf(id));
  if (OWN.includes(partOf(id))) return partOf(id);
  return s?.part === 'extra' ? s.marks?.some(m => m.name === 'muzzle') ? 'gun' : null : KINDS.includes(s?.part) ? s.part : null;
}
export const upgradeOf = (line, level) => level > 1 && line ? rowOf('upgrades', line + '-' + level) ?? null : null;
// by('damage') = how many times more there is at the level, 1 at the first one
export function gains(line, level) { const row = upgradeOf(line, level); return k => 1 + (row?.[k] ?? 0) / 100; }

// Maneuvers that need a better part (`part`, `level` of data/moves.js): can a ship with these parts do it? One such part is enough
export function trained(id, parts) {
  const { part, level } = rowOf('moves', id) ?? {};
  return !part || Object.values(parts ?? {}).some(p => p && lineOf(p) === part && levelOf(p) >= Number(level ?? 1));
}
// Rows of the maneuvers that a line of parts brings at exactly this level
export const movesOf = (line, level) => rowsOf('moves').filter(r => r.part && r.part === line && Number(r.level ?? 1) === level);

const tenth = v => Math.round(v * 10) / 10, SUMS = ['health', 'cargo', 'fuel', 'bullets', 'rockets', 'boost'];
// The row of a part (parts.js) at a level
export function partAt(row, line, level) {
  if (!row || level < 2) return row;
  const by = gains(line, level), more = Object.fromEntries(SUMS.map(k => [k, k === 'boost' ? tenth((row[k] ?? 0) * by('more')) : Math.round((row[k] ?? 0) * by('more'))]));
  return { ...row, ...more, mass: tenth((row.mass ?? 0) * by('mass')), thrust: Math.round((row.thrust ?? 100) * by('thrust')), turn: Math.round((by('turn') - 1) * 100) };
}
export function weaponLevel(row, line, level) { if (level < 2) return row; const by = gains(line, level); return { ...row, damage: tenth(row.damage * by('damage')), every: row.every / by('quick') }; }
// Rows of abilities, tools and the dash at a level
const TUNES = {
  shockwave: (r, by) => ({ radius: Math.round(r.radius * by('reach')), damage: Math.round(r.damage * by('damage')), push: r.push * by('damage'), every: r.every / by('quick') }),
  dash: (r, by, up) => ({ speed: r.speed * by('reach'), count: up.count ?? 1 }),
  light: (r, by) => ({ time: r.time * by('reach'), fuel: r.fuel * (2 - by('thrift')), every: r.every / by('quick') }),
  guard: (r, by) => ({ react: r.react * by('reach'), every: r.every / by('quick') }),
  beam: (r, by) => ({ power: r.power * by('damage'), reach: Math.round(r.reach * by('reach')), pull: Math.round(r.pull * by('reach')) }),
  scanner: (r, by) => ({ reach: Math.round(r.reach * by('reach')), time: r.time / by('quick'), sight: Math.round(r.sight * by('reach')), glance: r.glance / by('quick') })
};
const TABLE = { dash: 'moves', beam: 'tools', scanner: 'tools' };
export function tuned(id, level = 1) {
  const row = rowOf(TABLE[id] ?? 'abilities', id), up = upgradeOf(id, level);
  return up && TUNES[id] ? { ...row, ...TUNES[id](row, gains(id, level), up) } : row;
}
// The price of a level as a row for game/price.js: that of the table and a part of the price of the thing itself
export function priceOf(up, row) {
  return up && Object.fromEntries(waresOf().map(m => 'cost_' + m.id).map(k => [k, (up[k] ?? 0) + Math.ceil((row?.[k] ?? 0) * (up.dearer ?? 0) / 100)]).filter(([, n]) => n > 0));
}

// --- How a higher level looks: lines on the dark body begin to shine in its main colour, at the highest one they are bright and what has already shone is nearly white
const SHINES = [0, 0, 0.5, 0.9], WHITE = [0, 0, 0.15, 0.5], GREY = 90;   // GREY: a colour darker than this and not the main one belongs to the body
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
function levelled(s, level) {
  const flat = picture({ ...s, turns: 0, outline: false }), { width: w, height: h } = flat, g = flat.getContext('2d'), img = g.getImageData(0, 0, w, h), d = img.data, all = new Map();
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (solid(x, y)) {
    const i = (y * w + x) * 4, c = hex([d[i], d[i + 1], d[i + 2]]), one = all.get(c) ?? { n: 0, inside: 0, max: Math.max(d[i], d[i + 1], d[i + 2]), rgb: [d[i], d[i + 1], d[i + 2]] };
    one.n++; if (solid(x - 1, y) && solid(x + 1, y) && solid(x, y - 1) && solid(x, y + 1)) one.inside++;
    all.set(c, one);
  }
  const main = mainOf([...all.keys()], [...all.values()].map(o => o.n), s.main) ?? s.main ?? '#3fdc78', rgb = [1, 3, 5].map(i => parseInt(main.slice(i, i + 2), 16));
  // The lines are the lightest colour of the body that is not its outline
  const body = [...all].filter(([c, o]) => c !== main && o.max < GREY).sort((a, b) => b[1].max - a[1].max), line = (body.find(([, o]) => o.inside > o.n * 0.3) ?? body[0])?.[0];
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const c = hex([d[i], d[i + 1], d[i + 2]]), to = c === line ? mix(all.get(c).rgb, rgb, SHINES[level]) : c === main ? mix(rgb, [255, 255, 255], WHITE[level]) : null;
    if (to) d.set(to, i);
  }
  g.putImageData(img, 0, 0);
  const { rows, frames, src, colors, ...rest } = s;
  return { ...rest, id: atPart(s.id, level), name: `${s.name} ${NUMERALS[level]}`, hidden: true, main, w, h, draw: q => q.drawImage(flat, 0, 0) };
}
const grow = s => { if (s && !String(s.id).includes('@') && lineOf(s.id)) for (let level = 2; level <= TOP; level++) makeSprite(levelled(s, level)); };
// Once the content is in the engine. Later drawings come with every change of a sprite
export function makeLevels() { KINDS.flatMap(partsOf).forEach(grow); onSprite(id => { if (!String(id).includes('@')) grow(spriteOf(id)); }); }
