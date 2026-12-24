// What waits for the player in rooms of the base: a blueprint that can be studied, a factory that stands still, a shard for the jump drive, a ship to be repaired or filled. Such a room has a small amber mark in its corner, in space, in the build mode and in the dock, where its name also says what it is (the marks of dock.js have `duty`).
// Only what can be done right now counts, so a mark goes away by doing it. A new kind of room with something to do gets a line in RULES
import { makeSprite, rowsOf } from 'engine';
import { lineKey } from './factory.js';
import { raised } from './levels.js';
import { canPay, costOf } from './price.js';
import { tr } from '../lang/index.js';

const EVERY = 0.4;   // seconds between two looks
const MARK = 'duty-mark', COLOR = '#ffb52e', INK = '#1a0f02';
const LOW = 0.6;   // a supply of the ship under this part of full is worth a visit, the core alone fills less
const SHAPE = ['..#####..', '.###o###.', '####o####', '####o####', '####o####', '#########', '####o####', '.#######.', '..#####..'];
const waits = n => n === 1 ? tr('1 blueprint čeká na výzkum') : n < 5 ? n + tr(' blueprinty čekají na výzkum') : n + tr(' blueprintů čeká na výzkum');
const FILL = { repair: 'Loď chce opravit', fuel: 'Dochází palivo', bullets: 'Docházejí náboje', rockets: 'Docházejí rakety' };

export function createDuties(stage, { base, dock, blueprints, factory, drive, shards, robots }) {
  let found = new Map(), next = 0;
  const filling = role => tr(FILL[dock.offers(role).find(s => s.part < LOW && s.can)?.id] ?? '');
  // By the role of a room: what is to be done there, '' = nothing
  const RULES = {
    research() { const { length: n } = blueprints.lists.waiting; return n ? waits(n) : ''; },
    factory({ block }) {
      const line = factory.at(lineKey(block));
      if (line.full) return tr('Sklad je plný, výroba stojí');
      return !line.busy && rowsOf('goods').some(g => !factory.plan({ [g.id]: 1 }, factory.held, true).lacks.length) ? tr('Nic nevyrábí') : '';
    },
    drive({ row, block }) { const stageRow = drive.next; return stageRow && shards.has(stageRow.zone) && !base.raising(block) && (!robots.level || canPay(costOf(raised(row, row.level + 1), stage.data))) ? tr('Střep čeká na vložení') : ''; },
    hangar: () => filling('hangar'),
    armory: () => filling('armory')
  };
  function look() {
    if (stage.time < next && next - stage.time <= EVERY) return;
    next = stage.time + EVERY;
    found = new Map(base.modules.map(m => [lineKey(m.block), RULES[m.row.role]?.(m)]).filter(([, text]) => text));
  }
  return {
    prepare() {
      makeSprite({ id: MARK, name: 'Something to do here', hidden: true, w: 9, h: 9, draw(g) { SHAPE.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') { g.fillStyle = c === 'o' ? INK : COLOR; g.fillRect(x, y, 1, 1); } })); } });
      stage.gfx.prepare([MARK]);
    },
    // What waits in a room, a block of the plan, '' = nothing
    of(block) { look(); return found.get(lineKey(block)) ?? ''; },
    draw(g) {
      const { at } = base;
      if (!at || !base.built) return;
      look();
      const beat = 0.5 + 0.5 * Math.sin(stage.time * 3.2);
      for (const m of base.modules) {
        if (!found.has(lineKey(m.block))) continue;
        const x = at.x + m.x + m.w / 2 - 4, y = at.y + m.y - m.h / 2 + 4;
        if (!g.camera.sees(x, y, 20)) continue;
        g.layer('duty-marks', { z: 537 });   // over the picture of what a factory makes
        g.glow(x, y, 11 + 4 * beat, COLOR, { alpha: 0.25 + 0.35 * beat });
        g.sprite(MARK, x, y);
      }
    }
  };
}
