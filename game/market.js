// What a merchant brings and what they want for it. Every visit is different: a few goods nobody has seen yet, one piece of each, and one material as the main currency, in which most of every price is.
// Goods are rows of the table Decorations of the merchant's kind. What was not offered yet comes first, then the rest without that of the last visit, what the player already has as the last.
// The currency is something the player can mine now: the beam is strong enough and it is met around here (or some of it is in the hold or the storage). Nobody wants the same one twice in a row, and it is rather not one of the last visits of others either.
// Prices in tables stay as they are, here they are only counted over by `worth` of materials: MAIN of it in the currency, the rest in something at least as dear, so that the currency is the larger number too.
import { rowOf, rowsOf, spriteOf } from 'engine';
import { waresOf } from '../data/wares.js';
import { costFrom } from './price.js';
import { beginsAt } from './zones.js';

const EACH = 3;   // goods for the ship and for the base
const MAIN = 0.75, SMALL = 12;   // the part of a price in the main currency, up to which worth it is the whole price
const REACH = 2500;   // how much farther from the start than the player a material may begin (px)
const any = list => list[Math.floor(Math.random() * list.length)], worthOf = id => Number(rowOf('materials', id)?.worth) || 5;

// level() = of the mining beam
export function createMarket(data, player, decor, level) {
  let shown = {}, before = {}, used = [], own = {};   // { kind: ids } offered ever and by the last one, currencies from the oldest, { merchant: its last one }
  function pick(kind, side) {
    const { owned, worn } = decor.state, has = id => owned[id] > 0 || [worn.ship, worn.base].some(w => Object.values(w).includes(id));
    const rank = r => !shown[kind]?.includes(r.id) ? 0 : before[kind]?.includes(r.id) ? 3 : has(r.id) ? 2 : 1;
    const left = rowsOf('decorations').filter(r => r.kind === kind && decor.sideOf(r) === side && (r.make !== 'sprite' || spriteOf(r.sprite))).map(r => ({ r, rank: rank(r) })), chosen = [];
    while (left.length && chosen.length < EACH) {
      const least = Math.min(...left.map(o => o.rank)), best = left.filter(o => o.rank === least), other = best.filter(o => !chosen.some(c => c.place === o.r.place)), one = any(other.length ? other : best);   // rather for different places
      left.splice(left.indexOf(one), 1);
      chosen.push(one.r);
    }
    return chosen.map(r => r.id);
  }
  function currency(who) {
    const far = Math.hypot(player.x, player.y), beam = level(), some = id => (data[id] ?? 0) + (data.store?.[id] ?? 0) >= 1;
    const all = rowsOf('materials').filter(m => (Number(m.beam) || 1) <= beam && (beginsAt(m.id) <= far + REACH || some(m.id))).map(m => m.id), other = all.length > 1 ? all.filter(id => id !== own[who]) : all, last = used.filter(id => other.includes(id)), tired = last.slice(last.length - Math.floor(other.length / 2)), wants = any(other.filter(id => !tired.includes(id))) ?? 'iron';
    used = [...used.filter(id => id !== wants), wants]; own[who] = wants;
    return { wants, extra: any(all.filter(id => id !== wants && worthOf(id) >= worthOf(wants)).sort((a, b) => worthOf(a) - worthOf(b)).slice(0, 2)) ?? null };
  }
  return {
    // For one who has just come: { stock: ids of goods, wants: the main currency, extra: the other one or null }
    visit({ id, kind }) {
      const stock = [...pick(kind, 'ship'), ...pick(kind, 'base')];
      shown[kind] = [...new Set([...shown[kind] ?? [], ...stock])]; before[kind] = stock;
      return { stock, ...currency(id) };
    },
    // What the merchant wants for a row with a price: [{ id, have, need }]
    price(row, { wants, extra }) {
      const worth = waresOf().reduce((n, w) => n + (Number(row['cost_' + w.id]) || 0) * worthOf(w.id), 0), rest = extra && worth > SMALL ? Math.round(worth * (1 - MAIN) / worthOf(extra)) : 0;
      if (!worth) return [];
      return costFrom([{ id: wants, need: Math.max(1, Math.round((worth - rest * (rest ? worthOf(extra) : 0)) / worthOf(wants))) }, ...rest ? [{ id: extra, need: rest }] : []], data);
    },
    get state() { return { shown, before, used, own }; },
    load(was) { shown = { ...was?.shown }; before = { ...was?.before }; used = [...was?.used ?? []]; own = { ...was?.own }; }
  };
}
