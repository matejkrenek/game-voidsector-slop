// All pictures of the game registered as sprites of the engine: extend({ sprites }). Ships have 32 frames = directions with their own light, see shapes.js
import { TURNS, drawShape } from './shapes.js';
import { PLAYER, ENEMY, WINGMAN, WRECKS } from './ships.js';
import { ORE, PICKUPS, partImage, planetImage, rockImage } from './things.js';
import { FACTIONS } from '../game/enemies.js';
import { PARTS } from '../game/station.js';
import { KINDS } from '../game/sector.js';
import { INK, mix, plot } from 'engine';

const HERO = '#41ff7a', VOID = '#b06cf0';
const picture = (id, name, make, more) => { let c; const get = () => c ??= make(); return { id, name, get w() { return get().width; }, get h() { return get().height; }, draw: g => g.drawImage(get(), 0, 0), ...more }; };
const ship = (id, name, shapes, o) => {
  const shots = [], at = f => shots[f] ??= drawShape(shapes, f / TURNS * Math.PI * 2, o);
  return { id, name, frames: TURNS, icon: TURNS * 3 / 4, get w() { return at(0).width; }, get h() { return at(0).height; }, draw: (g, w, h, f) => g.drawImage(at(f), 0, 0) };
};
const teams = [...Object.entries(FACTIONS).map(([id, f]) => [id, f.color]), ['void', VOID]];
const ENEMIES = Object.entries(ENEMY).flatMap(([kind, shapes]) => (kind === 'maw' ? teams.slice(0, 1) : kind === 'heart' ? teams.slice(3) : teams).flatMap(([team, color]) => (['maw', 'heart', 'nest'].includes(kind) ? [1] : [1, 1.5]).map(size => ship(`${kind}-${team}${size > 1 ? '-giant' : ''}`, `${kind} ${team}`, shapes, { team: color, scale: size }))));
export const rockId = o => `rock-${Math.max(4, Math.round(o.r / 2) * 2)}-${o.ore}-${o.look}`;
const ROCKS = Object.keys(ORE).flatMap(ore => Array.from({ length: 17 }, (_, i) => 4 + i * 2).flatMap(r => [0, 1, 2, 3].map(look => picture(`rock-${r}-${ore}-${look}`, `Rock ${ore}`, () => rockImage(r, ore, look, false), { hidden: r !== 24 || look > 0 }))));
const planets = Object.entries(KINDS).flatMap(([id, k]) => [0, 1].map(i => picture(`planet-${id}-${i}`, `Planet ${k.name}`, () => planetImage(i * 7 + id.length, i ? 46 : 84, i ? [k.sky[1], '#8a93a8', '#e8e2d0'] : k.sky.map((c, j) => j ? c : k.sky[1])))));

// Icons of modules, 9 x 9. Letters: a the colour of the module, b light, c dark, w white
const ICONS = {
  twin: ['#7dffa0', '..b...b..', '..a...a..', '..a...a..', '.........', '..b...b..', '..a...a..', '.cac.cac.', '.ccccccc.', '...ccc...'],
  coils: ['#ff7a4a', '....b....', '.aaaaaaa.', '.b.......', '.aaaaaaa.', '.......b.', '.aaaaaaa.', '.b.......', '.aaaaaaa.', '....c....'],
  core: ['#7df0ff', '...ccc...', '..caaac..', '.caabaac.', 'caabwbaac', 'cabwwwbac', 'caabwbaac', '.caabaac.', '..caaac..', '...ccc...'],
  pierce: ['#ffe28a', '....b....', '...bab...', '..b.a.b..', '.ccc.ccc.', '....a....', '.ccc.ccc.', '....a....', '....a....', '....a....'],
  bounce: ['#a8ff7a', '........b', '.......ba', 'c.....ba.', 'cb...ba..', 'cab.ba...', 'c.aba....', 'c..a.....', 'c........', 'ccccccccc'],
  missiles: ['#ffb35c', '......bbb', '.....baab', '....baaab', '...baaab.', '.cbaaab..', '.caaab...', 'c.aac....', 'w.cc.....', 'ww..c....'],
  drones: ['#a8ff7a', '.b.....b.', 'aaa...aaa', 'cac...cac', '....b....', '...bwb...', '...aaa...', '...c.c...', '.b.....b.', 'aaa...aaa'],
  arc: ['#9ad0ff', '.....bb..', '....ba...', '...ba....', '..bwaaa..', '....wa...', '...ba....', '..ba.....', '.ba......', '.b.......'],
  mines: ['#ff6b5c', '....b....', '.b.aaa.b.', '..aaaaa..', '.aabwaaa.', 'baaw.aaac', '.aaaaaac.', '..aaaac..', '.c.ccc.c.', '....c....'],
  rail: ['#d3a2ff', '........w', '.......w.', '.c....w..', '..c..w...', '..cbw....', '..bab....', '.babcc...', 'cab...c..', 'cc.......'],
  field: ['#ffe06a', '..bbbbb..', '.b.....b.', 'b..aaa..b', 'b.a...a.b', 'b.a.w.a.b', 'b.a...a.b', 'b..aaa..b', '.b.....b.', '..bbbbb..'],
  plating: ['#a9b6cc', 'bbbbbbbbb', 'baaaaaaac', 'bacaaacac', 'baaaaaaac', '.baaaaac.', '.baaaaac.', '..baaac..', '...bac...', '....c....'],
  shield: ['#80e0ff', '...bbb...', '..b...a..', '.b.....a.', 'b...w...a', 'b..www..a', 'b...w...a', '.b.....a.', '..a...a..', '...aaa...'],
  engine: ['#ff9d5c', '..ccccc..', '..caaac..', '.caaaaac.', '.ccccccc.', '..bbbbb..', '..bwwwb..', '...bwb...', '...bwb...', '....b....'],
  magnet: ['#ff5c6e', '.aaa.aaa.', 'aac...aac', 'aac...aac', 'aac...aac', 'aac...aac', 'aaaaaaaac', '.aaaaaac.', '..ccccc..', '.........'].map((r, i) => i === 1 ? 'wwc...wwc' : r),
  drill: ['#e8a83c', '.ccccccc.', '.caaaaac.', '..bbbbb..', '..caaac..', '...bbb...', '...cac...', '....b....', '....a....', '....w....'],
  crit: ['#ff5c6e', '....a....', '..aaaaa..', '.a..a..a.', '.a.....a.', 'aaa.w.aaa', '.a.....a.', '.a..a..a.', '..aaaaa..', '....a....'],
  cooler: ['#9ad0ff', '....b....', '.b..a..b.', '..a.a.a..', '...aaa...', 'baaawaaab', '...aaa...', '..a.a.a..', '.b..a..b.', '....b....'],
  payload: ['#ff8a3c', '......w..', '.....b...', '...cc....', '..aaaa...', '.abbaaac.', '.abaaaac.', '.aaaaaac.', '..aaaac..', '...ccc...'],
  greed: ['#ffd76a', '...bbb...', '..baaac..', '.baawaac.', '.baaaaac.', '..baaac..', '...ccc...', '.bbb.bbb.', 'baac.baac', '.cc...cc.'],
  repair: ['#7dffa0', '.bb....b.', 'b.......b', 'ba.....ab', '.aa...aa.', '..aa.aa..', '...aaa...', '..aac....', '.aac.....', 'aac......']
};
export const MODULE_COLORS = Object.fromEntries(Object.entries(ICONS).map(([id, [c]]) => [id, c]));
const icons = Object.entries(ICONS).map(([id, [c, ...rows]]) => picture('mod-' + id, id, () => {
  const pal = { a: c, b: mix(c, '#ffffff', 0.45), c: mix(c, INK, 0.5), w: '#ffffff' }, on = (x, y) => pal[rows[y]?.[x]];
  return plot(11, 11, (x, y) => on(x - 1, y - 1) || (on(x - 2, y - 1) || on(x, y - 1) || on(x - 1, y - 2) || on(x - 1, y) ? INK : ''));
}));
export default [
  ...Object.entries(PLAYER).map(([id, s]) => ship('ship-' + id, id, s, { team: HERO })),
  ...ENEMIES, ship('wingman', 'Wingman', WINGMAN, { team: '#a8ff7a' }),
  ...WRECKS.map((s, i) => picture('wreck-' + i, 'Wreck ' + (i + 1), () => drawShape(s, i * 1.1, {}))),
  ...Object.entries(PICKUPS).map(([id, [rows, colors]]) => ({ id: 'pick-' + id, name: 'Pick-up ' + id, rows, colors })),
  ...['core', ...Object.keys(PARTS)].map(id => picture('part-' + id, 'Station ' + id, () => partImage(id))),
  ...ROCKS, ...planets, ...icons
];
