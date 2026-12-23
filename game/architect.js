// Puts together outposts and bases of the enemy (strongholds.js), block by block, each one from its own seed. The same step makes a new building and lets a base grow later, so a grown one looks as if it had been built so.
// Works with the list of blocks of a plan (engine/2d/building.js), the first one is the core, positions are in squares
import { cellsOf, mirrorBlock, random, spriteOf } from 'engine';
import { atOnce } from '../space/pixels.js';

// What can stand next to something: [block, how often]. Halls lead further, rooms and defences are mostly ends
const HALLS = [['plaza', 3], ['hall', 4], ['corridor', 2]];
const ROOMS = [['habitat', 3], ['store', 3], ['tank', 3], ['factory', 1.6], ['reactor', 1.4], ['dock', 1.6], ['hangar', 1.2], ['dome', 1.6], ['solar', 1.4], ['dish', 0.8], ['multi', 1]];
const GUNS = { outpost: [['tower-gatling', 5], ['tower-cannon', 3]], base: [['tower-gatling', 4], ['tower-cannon', 4], ['tower-missile', 2], ['tower-rail', 0.8]] };
const CORES = { outpost: [['core', 3], ['rig', 2]], base: [['nexus', 2], ['ring', 2], ['fortress', 3]] };
const JOINS = ['core', 'rig', 'nexus', 'ring', 'fortress', 'plaza', 'hall', 'corridor', 'factory', 'habitat', 'store', 'reactor', 'multi'];   // these can have neighbours on all their open sides
const GUN = { outpost: 5, base: 5 }, TRIES = 90, CHOICE = 5;   // one gun for so many blocks, how many places are tried, from how many good ones the one nearest to the core is taken, rather at the end of a hall
const name = b => b.part.slice(6), isGun = b => name(b).startsWith('tower-');
const sized = b => { const [w, h] = cellsOf(spriteOf(b.part), b.turn); return { ...b, w, h }; };
const opens = (b, side) => (spriteOf(b.part).ports ?? 'nesw').includes('nesw'[(side - b.turn + 4) % 4]);
const meet = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export function coreOf(kind, seed) {
  const part = 'block-' + random(seed, 'core').weighted(CORES[kind]), [w, h] = cellsOf(spriteOf(part));
  return { part, x: -(w - 1) / 2, y: -(h - 1) / 2, turn: 0 };
}
// The blocks that step n adds: one, for an outpost also its mirror image. Nothing when there is no room
export function nextBlocks(blocks, kind, seed, n) {
  const rnd = random(seed, 'step', n), all = blocks.map(sized), guns = all.filter(isGun).length, ends = all.filter(b => ['hall', 'corridor', 'plaza'].includes(name(b)));
  const beside = b => all.filter(o => o !== b && meet({ x: b.x - 1, y: b.y - 1, w: b.w + 2, h: b.h + 2 }, o)).length, loose = ends.filter(b => beside(b) < 2);   // halls that lead nowhere yet
  const from = all.filter(b => JOINS.includes(name(b))), good = [], gun = guns < Math.floor((all.length + 2) / GUN[kind]), hall = rnd() < (loose.length > 1 || ends.length > all.length * 0.35 ? 0.1 : 0.55);
  let list = gun ? GUNS[kind] : hall ? HALLS : ROOMS;
  for (let i = 0; i < TRIES && good.length < CHOICE; i++) {
    if (i === TRIES / 2 && !good.length) list = ROOMS;
    const at = loose.length && rnd() < 0.5 ? rnd.pick(loose) : rnd.pick(from), side = Math.floor(rnd() * 4), part = 'block-' + rnd.weighted(list), turn = isGun({ part }) ? 0 : (side + 2) % 4;
    if (!at || !opens(at, side)) continue;
    const [w, h] = cellsOf(spriteOf(part), turn), along = side % 2 ? at.h - h : at.w - w, long = side % 2 ? h : w, slide = Math.max(1 - long, Math.min(along + long - 1, Math.floor(along / 2) + (along ? Math.floor(rnd() * 3) - 1 : 0)));
    const block = { part, turn, x: side === 1 ? at.x + at.w : side === 3 ? at.x - w : at.x + slide, y: side === 0 ? at.y - h : side === 2 ? at.y + at.h : at.y + slide };
    if (!opens(block, side + 2 & 3)) continue;
    const both = (kind === 'outpost' ? mirrorBlock(block, 'sides') : [block]).map(sized);
    if (both.length > 1 && meet(...both) || both.some(b => all.some(o => meet(b, o)))) continue;
    good.push({ both, far: Math.hypot(block.x + w / 2, block.y + h / 2) - (loose.includes(at) ? 6 : 0) });
  }
  return good.sort((a, b) => a.far - b.far)[0]?.both.map(({ part, x, y, turn }) => ({ part, x, y, turn })) ?? [];
}
// A whole new building with about `size` blocks besides its core: { blocks, step: the number of the next step }
export function design(...of) { return atOnce(designing(...of)); }
// The same as a chore, block by block
export function* designing(kind, seed, size) {
  let blocks = [coreOf(kind, seed)], step = 0;
  while (blocks.length <= size && step < size * 3) { blocks = [...blocks, ...nextBlocks(blocks, kind, seed, step++)]; yield; }
  return { blocks, step };
}
