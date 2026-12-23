// What can be done with a merchant (merchants.js) while talking: buying the decorations it has brought for the ship and the base, one piece of each, asking, and a trail to a fragment of a blueprint (finds.js), one at a time, priced by the zone it lies in (the table Zones). What it has and its main currency are other every time (market.js). Paid with materials from the hold and the storage of the base (price.js), what is bought waits in the dock (decor.js).
// The screen Trade reads data.trade, a panel of the same shape as data.dock (dock.js): { title, icon, rows, at, use(), hover(i), back() }
import { dialogueOf, lineOf, rowOf, spriteOf } from 'engine';
import { wayTo } from './merchants.js';
import { PLACES } from '../data/decorations.js';
import { PLACE_NAMES, nameOf } from '../data/names.js';
import { lookOf } from './decor.js';
import { canPay, pay } from './price.js';

const ASKED = 4, SEEK = 1500;   // how many questions are offered at a time, how far they know about ore
const SHOPS = [['ship', 'Na loď'], ['base', 'Na základnu']];
const ORDER = PLACES.map(([k]) => k);

// close() = the talk ends
export function createTrade(stage, { player, field, base, decor, finds, market, radio, close }) {
  const { data, sfx } = stage;
  let who = null, shop = '', at = 0, rows = [], node = null, asks = [], asked = new Set(), greets = null, greeting = '';   // shop: '' = the first list, node: whose questions are offered, greets: whom the first line is ready for
  // Lines are chosen ahead, so that the voice has time to make them: id => text
  const drawn = new Map();
  function draw(m, id, fill) { if (!drawn.has(id)) { const text = lineOf(id, fill); drawn.set(id, text); radio.prepare(m, text); } return drawn.get(id); }
  function take(id, fill) { const text = drawn.get(id) ?? lineOf(id, fill); drawn.delete(id); return text; }
  const say = (id, fill) => { radio.finish(); radio.say(who, take(id, fill), 0); };
  // What the game knows for a question, null = it cannot be asked now
  function facts(id) {
    if (id === who.id + '-home') return base.built ? wayTo(player, base.at) : null;
    if (id !== who.id + '-ore') return {};
    const o = field.seek(player, SEEK, () => true), s = o && field.ore(o, player);
    return s ? { ...wayTo(player, o), what: nameOf('materials', rowOf('materials', s.material)).toLowerCase() } : null;
  }
  function offer(n) {
    node = n;
    const all = (n?.asks ?? []).filter(a => a.ask.trim() && facts(a.id));
    for (let i = all.length; i > 1;) { const j = Math.floor(Math.random() * i--); [all[i], all[j]] = [all[j], all[i]]; }
    asks = all.sort((a, b) => asked.has(a.id) - asked.has(b.id)).slice(0, ASKED);
  }
  function ask(a) {
    const known = facts(a.id);
    asked.add(a.id);
    if (!known) return false;
    say(a.id, known);
    if (a.do === 'shop') shop = 'ship';
    // Questions that follow from the answer, or another one instead of this
    if (a.asks.some(q => q.ask.trim())) offer(a);
    else if (node.id !== who.id + '-talk') offer(dialogueOf(who.id + '-talk'));
    else { const fresh = node.asks.filter(o => o.ask.trim() && !asked.has(o.id) && !asks.includes(o) && facts(o.id)); asks = asks.flatMap(o => o !== a ? [o] : fresh.length ? [fresh[Math.floor(Math.random() * fresh.length)]] : []); }
  }
  const priceOf = row => market.price(row, who), stock = side => who.stock.map(id => rowOf('decorations', id)).filter(r => r && decor.sideOf(r) === side);
  const goods = side => stock(side).sort((p, q) => ORDER.indexOf(p.place) - ORDER.indexOf(q.place)).map(r => {
    const cost = priceOf(r), can = canPay(cost);
    return { as: 'good', group: PLACE_NAMES[r.place] ?? '', ...lookOf(r), name: nameOf('decorations', r), cost, can, count: decor.owned(r.id), good: r, run() {
      if (!canPay(priceOf(r))) { say(who.id + '-poor'); return false; }
      pay(cost, data); decor.add(r.id); who.stock.splice(who.stock.indexOf(r.id), 1); sfx.play('merchant-sale'); say(who.id + '-thanks');
    } };
  });
  const currency = (m = who) => nameOf('materials', rowOf('materials', m.wants)).toLowerCase();
  function trails() {
    const o = finds.offer(player);
    if (!o) return [];
    const cost = priceOf(o.row), can = canPay(cost);
    return [{ as: 'tile', sign: 'scan', name: 'Stopa: ' + o.name, about: 'Ukáže cestu k úlomku', cost, can, run() {
      if (!canPay(priceOf(o.row))) { say(who.id + '-poor'); return false; }
      pay(cost, data); finds.trail(o.key); sfx.play('merchant-sale'); say(who.id + '-trail', wayTo(player, o));
    } }];
  }
  function list() {
    if (!who) return;
    const pictures = { ship: player.sprite, base: 'block-home' };
    if (shop && !stock(shop).length) { at = SHOPS.findIndex(s => s[0] === shop); shop = ''; }   // all is sold
    const main = 'Platí se hlavně: ' + currency(), empty = id => !stock(id).length;
    for (const a of asks) if (!drawn.has(a.id)) { const known = facts(a.id); if (known) draw(who, a.id, known); }
    rows = shop ? goods(shop) : [
      ...SHOPS.map(([id, name]) => ({ as: 'tile', group: main, icon: pictures[id], name, cost: [], tag: empty(id) ? 'VYPRODÁNO' : '', can: !empty(id), run() { if (empty(id)) return false; shop = id; at = 0; } })), ...trails().map(r => ({ ...r, group: main })),
      ...asks.map(a => ({ as: 'ask', group: 'Zeptat se', name: a.ask, cost: [], can: true, run: () => ask(a) })),
      { sign: 'back', name: 'Rozloučit se', cost: [], can: true, run: close }
    ];
    at = Math.max(0, Math.min(at, rows.length - 1));
    Object.assign(data.trade, { title: shop ? SHOPS.find(s => s[0] === shop)[1] : who.name, icon: pictures[shop] ?? who.sprite, rows, at });
  }
  data.trade = {
    title: '', rows: [], at: 0,
    use() { const ok = rows[at]?.run() !== false; list(); return ok; },
    hover(i) { if (rows[i] && i !== at) { at = i; list(); } },
    back() { if (!shop) return close(); at = SHOPS.findIndex(s => s[0] === shop); shop = ''; list(); }
  };
  return {
    open(merchant) {
      who = merchant; shop = ''; at = 0; asked = new Set();
      data.stored = Object.values(data.store ?? {}).reduce((n, v) => n + v, 0);
      data.max_store = base.blocks.reduce((n, b) => n + (b.storage ?? 0), 0);
      offer(dialogueOf(who.id + '-talk'));
      list();
    },
    // What is chosen, shown large beside the merchant
    draw(g) {
      const r = who && shop ? rows[at]?.good : null;
      if (!r) return;
      const s = spriteOf(r.sprite), x = who.x + who.r + 26, y = who.y - 6, { time } = stage, float = Math.sin(time * 2) * 1.5;
      g.layer('merchant-good', { z: 1000 });
      g.glow(x, y, 34, r.color1 ?? '#ffb84d', { alpha: 0.35 });
      if (s) return g.sprite(r.sprite, x, y + float, { scale: Math.max(s.w, s.h) > 13 ? 1 : 2 });
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2 + time * 0.3, u = x + Math.cos(a) * 15, v = y + Math.sin(a) * 15, color = r.make === 'snow' ? '#ffffff' : r['color' + (i % 4 + 1)], on = r.make === 'snow' || Math.sin(time * 2.6 - i * 1.9) > -0.2 ? 1 : 0.4;
        g.glow(u, v, 7, color, { alpha: 0.6 * on }); g.rect(u - 1, v - 1, 2, 2, color, { alpha: on });
      }
    },
    // m is near and may be talked to. The first line does not wait for the second one, so they are made as one text
    expect(m) { if (greets !== m) { drawn.clear(); greets = m; greeting = [lineOf(m.id + '-talk'), lineOf(m.id + '-wants', { what: currency(m) })].filter(Boolean).join(' '); radio.prepare(m, greeting); draw(m, m.id + '-bye'); draw(m, m.id + '-thanks'); } },
    hello(m) { this.expect(m); greets = null; return greeting; },
    bye(m) { radio.finish(); radio.say(m, take(m.id + '-bye'), 0); },
    close() { who = null; shop = ''; },
    update() { list(); }   // prices and what the player has change meanwhile
  };
}
