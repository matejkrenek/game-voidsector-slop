// Where rooms of the base can stand and how corridors join them, without any pictures: works with lists of blocks of a plan (engine/2d/building.js), positions are in squares.
// A corridor is a line of tiles (art/blocks.js), each one square, open only to the sides where it goes on. Its tile is chosen by those sides, so a corridor can be led out of another one anywhere
import { blocksOf, cellsOf, linksOf, spriteOf } from 'engine';
import { tr } from '../lang/index.js';

export const REACH = 22;   // how many squares from the core the base can grow
const STEPS = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // north, east, south, west, a set of sides is a sum of 1, 2, 4, 8
const TILES = [['block-tube', 0b0101], ['block-bend', 0b0011], ['block-tee', 0b0111], ['block-cross', 0b1111]];
const turned = (sides, turn) => (sides << turn | sides >> 4 - turn) & 15;
const LOOKS = new Map(TILES.flatMap(([part, sides]) => [0, 1, 2, 3].map(turn => [turned(sides, turn), { part, turn }])).reverse());
for (let i = 0; i < 4; i++) LOOKS.set(1 << i, LOOKS.get(i % 2 ? 0b1010 : 0b0101));   // an end goes straight on
export const isTile = b => TILES.some(([part]) => part === b.part);
const sidesOf = b => turned(TILES.find(([part]) => part === b.part)[1], b.turn);
export const tileOf = ({ x, y, sides }) => ({ ...LOOKS.get(sides), x, y });

export const isAt = (b, { x, y }) => b.x === x && b.y === y;
// What is ordered at once, entry: { block }, { up: { x, y } } = a block gets a higher level (levels.js), or { cells: [{ x, y, sides }] } of a corridor, with its joints for pictures, also those that stand already and get another side. Returns the blocks with it, the places of the old ones in the list stay
export function added(blocks, entry) {
  if (entry.block) return [...blocks, entry.block];
  if (entry.up) return blocks.map(b => isAt(b, entry.up) ? { ...b, level: (b.level ?? 1) + 1 } : b);
  const all = [...blocks];
  for (const c of entry.cells) {
    const i = all.findIndex(b => b.x === c.x && b.y === c.y && isTile(b));
    if (i < 0) all.push(tileOf(c)); else all[i] = tileOf({ ...c, sides: c.sides | sidesOf(all[i]) });
  }
  return all;
}
const standing = blocks => blocksOf({ blocks });
function mapOf(list) {
  const map = new Map();
  for (const b of list) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) map.set(x + ',' + y, b);
  return map;
}
// The way of the ship out of the core stays free
const kept = (x, y, w = 1, h = 1) => x <= 3 && x + w > -3 && y + h > 4 || x < -REACH || y < -REACH || x + w > REACH + 1 || y + h > REACH + 1;
const opens = (b, side) => (b.sprite.ports ?? 'nesw').includes('nesw'[(side - b.turn + 4) % 4]);
export const blockOn = (blocks, x, y) => standing(blocks).find(b => x >= b.x && y >= b.y && x < b.x + b.w && y < b.y + b.h) ?? null;
export const canPass = (blocks, x, y) => !kept(x, y) && !blockOn(blocks, x, y);
// Joints that are new after something was added: [{ x, y, turn }]
export function newJoints(before, after) { const key = l => [l.x, l.y, l.turn].join(), old = new Set(linksOf(standing(before)).map(key)); return linksOf(standing(after)).filter(l => !old.has(key(l))).map(({ x, y, turn }) => ({ x, y, turn })); }

// --- Demolishing. Everything is by the places of blocks in the list
function joinsOf(blocks) {
  const next = new Map(standing(blocks).map(b => [b.i, new Set()]));
  for (const { a, b } of linksOf(standing(blocks))) { next.get(a.i).add(b.i); next.get(b.i).add(a.i); }
  return next;
}
// What goes together with the block on a square: a room alone, a corridor as far as it leads without branching
export function stretch(blocks, x, y) {
  const at = blockOn(blocks, x, y);
  if (!at) return [];
  const gone = [at.i], next = joinsOf(blocks), plain = i => isTile(blocks[i]) && next.get(i).size <= 2;
  if (plain(at.i)) for (const i of gone) for (const j of next.get(i)) if (plain(j) && !gone.includes(j)) gone.push(j);
  return gone;
}
// What would lose its way to the core without them
export function cutOff(blocks, gone) {
  const next = joinsOf(blocks), reach = without => { const seen = new Set(without.includes(0) ? [] : [0]); for (const i of seen) for (const j of next.get(i) ?? []) if (!without.includes(j)) seen.add(j); return seen; }, after = reach(gone);
  return [...reach([])].filter(i => !gone.includes(i) && !after.has(i));
}
// The blocks that are left. Corridors that led to something that is gone are closed on that side
export function without(blocks, gone) {
  const closed = new Map(), close = (b, side) => closed.set(b.i, (closed.get(b.i) ?? 0) | 1 << side);
  for (const { a, b, turn } of linksOf(standing(blocks))) { if (gone.includes(b.i)) close(a, turn ? 1 : 2); if (gone.includes(a.i)) close(b, turn ? 3 : 0); }
  return blocks.map((b, i) => { const sides = isTile(b) && closed.has(i) ? sidesOf(b) & ~closed.get(i) : 0; return sides ? tileOf({ x: b.x, y: b.y, sides }) : b; }).filter((_, i) => !gone.includes(i));
}
export const cellOf = b => ({ x: b.x, y: b.y, sides: sidesOf(b) });

// A room with its left top corner on a square, and the corridor that joins it to the nearest thing: { ok, why, entries: in the order of building, cells: new squares of the corridor }
export function placeRoom(blocks, part, x, y) {
  const [w, h] = cellsOf(spriteOf(part)), block = { part, x, y, turn: 0 }, stand = standing(blocks), n = blocks.length;
  if (kept(x, y, w, h)) return { ok: false, why: x <= 3 && x + w > -3 && y > 0 && y <= REACH ? tr('TUDY SE LÉTÁ ZE ZÁKLADNY') : tr('MOC DALEKO OD ZÁKLADNY'), entries: [{ block }], cells: 0 };
  if (stand.some(b => x < b.x + b.w && b.x < x + w && y < b.y + b.h && b.y < y + h)) return { ok: false, why: tr('TADY NENÍ MÍSTO'), entries: [{ block }], cells: 0 };
  if (linksOf(standing([...blocks, block])).some(l => l.a.i === n || l.b.i === n)) return { ok: true, why: '', entries: [{ block }], cells: 0 };
  const way = route(blocks, { block: { ...standing([block])[0], i: -1 } }, null);
  return way ? { ok: true, why: '', entries: [{ cells: way.cells.reverse() }, { block }], cells: way.fresh } : { ok: false, why: tr('CHODBA TUDY NEPROJDE'), entries: [{ block }], cells: 0 };
}
// A corridor from one place to another, a place is a square: that of a room means the room, a free one that the corridor ends there
export function placeCorridor(blocks, a, b) {
  const at = p => { const block = blockOn(blocks, p.x, p.y); return block && !isTile(block) ? { block } : { x: p.x, y: p.y }; }, from = at(a), to = at(b);
  const no = why => ({ ok: false, why, entries: [], cells: 0 });
  if (from.block ? from.block.i === to.block?.i : !to.block && from.x === to.x && from.y === to.y) return no(tr('VYBER JINÉ MÍSTO'));
  if (![a, b].some(p => blockOn(blocks, p.x, p.y))) return no(tr('JEDEN KONEC MUSÍ BÝT U ZÁKLADNY'));
  const way = route(blocks, from, to);
  if (!way) return no(tr('CHODBA TUDY NEPROJDE'));
  const entry = { cells: way.cells };
  return added(blocks, entry).some((b, i) => b.part !== blocks[i]?.part || b.turn !== blocks[i].turn) ? { ok: true, why: '', entries: [entry], cells: way.fresh } : no(tr('UŽ JE PROPOJENO'));
}

// The best way between two places, { block } or a square, `to` null = whatever is the nearest. It leads through corridors that stand, for almost nothing, likes straight lines and the middle of walls, and keeps away from walls it only passes.
// Returns { cells: from the first to the last, fresh: how many of them are new }, or null
const STEP = 10, USED = 2, TURN = 5, BESIDE = 7, ASIDE = 2;
function route(blocks, from, to) {
  const stand = standing(blocks), map = mapOf(stand), own = from.block, inside = (b, x, y) => x >= b.x && y >= b.y && x < b.x + b.w && y < b.y + b.h, on = (x, y) => map.get(x + ',' + y), room = (x, y) => { const b = on(x, y); return b && !isTile(b) ? b : null; };
  const same = (a, b) => a.x === b.x && a.y === b.y;
  const off = (b, side, x, y) => Math.round(Math.abs(side % 2 ? y + 0.5 - b.y - b.h / 2 : x + 0.5 - b.x - b.w / 2)) * ASIDE;   // from the middle of a wall
  const queue = [], best = new Map();   // queue[cost] = places to go on from: { x, y, dir: the side it came by, back, last: side of the wall where it ends }
  const push = (cost, s) => (queue[cost] ??= []).push(s);
  const enter = (cost, x, y, dir, back) => {
    if (kept(x, y) || own && inside(own, x, y) || room(x, y)) return;
    const used = on(x, y), beside = !used && STEPS.some(([dx, dy]) => on(x + dx, y + dy) && !(back && back.x === x + dx && back.y === y + dy));
    push(cost + (used ? USED : STEP) + (back && back.dir >= 0 && back.dir !== dir ? TURN : 0) + (beside ? BESIDE : 0), { x, y, dir, back });
  };
  if (own) STEPS.forEach(([dx, dy], side) => {
    if (!opens(own, side)) return;
    const long = side % 2 ? own.h : own.w;
    for (let i = 0; i < long; i++) { const x = side % 2 ? dx > 0 ? own.x + own.w : own.x - 1 : own.x + i, y = side % 2 ? own.y + i : dy > 0 ? own.y + own.h : own.y - 1; enter(off(own, side, x, y), x, y, side, null); }
  }); else enter(0, from.x, from.y, -1, null);
  for (let cost = 0; cost < queue.length; cost++) for (const s of queue[cost] ?? []) {
    if (s.last !== undefined) return finish(s);
    const key = s.x + ',' + s.y + ',' + s.dir;
    if (best.has(key)) continue;
    best.set(key, cost);
    if (to ? !to.block && same(s, to) : on(s.x, s.y)) push(cost, { ...s, last: -1 });
    STEPS.forEach(([dx, dy], side) => {
      const x = s.x + dx, y = s.y + dy, b = room(x, y);
      if (b && b.i !== own?.i && (!to || to.block?.i === b.i) && opens(b, side + 2 & 3)) push(cost + off(b, side, x, y) + (s.dir >= 0 && s.dir !== side ? TURN : 0), { ...s, last: side });
      else if (s.dir < 0 || side !== (s.dir + 2 & 3)) enter(cost, x, y, side, s);
    });
  }
  return null;
  function finish(end) {
    const cells = [];
    let out = end.last < 0 ? 0 : 1 << end.last;
    for (let s = end; s; s = s.back) { const into = s.dir < 0 || !s.back && !own ? 0 : 1 << (s.dir + 2 & 3); cells.unshift({ x: s.x, y: s.y, sides: out | into }); out = s.dir < 0 ? 0 : 1 << s.dir; }
    return { cells: cells.map(c => ({ ...c, sides: c.sides || 0b0101 })), fresh: cells.filter(c => !on(c.x, c.y)).length };
  }
}
