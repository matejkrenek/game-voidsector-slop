// The station: built between runs on a grid, it lasts and flies with you through the sectors. A reactor powers everything next to it
export const GRID = { w: 9, h: 5, core: [4, 2] };
export const MATERIALS = { iron: { name: 'Iron', color: '#c9a27c' }, crystal: { name: 'Crystal', color: '#7fc8ff' }, plasma: { name: 'Plasma', color: '#ff7fc0' }, dark: { name: 'Dark matter', color: '#b48cff' } };
export const PARTS = {
  storage: { name: 'Storage', text: 'Ship hold +12', cost: { iron: 40 }, color: '#80aacc' },
  turret: { name: 'Turret', text: 'Guns that guard the station', cost: { iron: 50, crystal: 10 }, color: '#ff8060' },
  shield: { name: 'Shield node', text: 'Station hull +150, ship shield +6', cost: { iron: 35, crystal: 15 }, color: '#80cccc' },
  drill: { name: 'Drill bay', text: 'Mining +8%', cost: { iron: 45, crystal: 8 }, color: '#e0b060' },
  armory: { name: 'Armory', text: 'Damage +5%', cost: { iron: 50, crystal: 15, plasma: 3 }, color: '#ff5c6e' },
  medbay: { name: 'Repair bay', text: 'Hull +10, faster repairs when docked', cost: { iron: 45, crystal: 12 }, color: '#7dffa0' },
  hangar: { name: 'Hangar', text: 'Room for more ships', cost: { iron: 60, crystal: 20 }, color: '#cc80aa', most: 2 },
  fabricator: { name: 'Fabricator', text: 'One more module reroll in every run', cost: { iron: 60, crystal: 25, plasma: 5 }, color: '#aa80dd', most: 4 },
  reactor: { name: 'Reactor', text: 'Neighbors work 50% better, the drive charges faster', cost: { iron: 70, crystal: 30, plasma: 8, dark: 1 }, color: '#fff07a' }
};
export const blankStation = () => [{ x: 4, y: 2, id: 'core' }, { x: 5, y: 2, id: 'turret' }, { x: 3, y: 2, id: 'storage' }];
const next = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
export const partAt = (list, x, y) => list.find(p => p.x === x && p.y === y);
export const countOf = (list, id) => list.filter(p => p.id === id).length;
// Every further part of a kind is more expensive
export const priceOf = (list, id) => Object.fromEntries(Object.entries(PARTS[id].cost).map(([k, v]) => [k, Math.ceil(v * (1 + 0.45 * countOf(list, id)))]));
export const canPay = (bank, cost) => Object.entries(cost).every(([k, v]) => (bank[k] ?? 0) >= v);
export const pay = (bank, cost, way = -1) => { for (const [k, v] of Object.entries(cost)) bank[k] = (bank[k] ?? 0) + v * way; };
export const canPlace = (list, id, x, y) => x >= 0 && y >= 0 && x < GRID.w && y < GRID.h && !partAt(list, x, y) && list.some(p => next(p, { x, y })) && countOf(list, id) < (PARTS[id].most ?? 99);
// A part can go only when the rest stays connected to the core
export function canRemove(list, part) {
  if (!part || part.id === 'core') return false;
  const rest = list.filter(p => p !== part), seen = [rest.find(p => p.id === 'core')];
  for (const p of seen) for (const q of rest) if (next(p, q) && !seen.includes(q)) seen.push(q);
  return seen.length === rest.length;
}
// Strength of the whole station: how many times each part works, reactors included
export function powerOf(list) {
  const sum = Object.fromEntries(Object.keys(PARTS).map(id => [id, 0]));
  for (const p of list) if (p.id !== 'core') sum[p.id] += p.id === 'hangar' || p.id === 'reactor' || p.id === 'fabricator' ? 1 : 1 + 0.5 * list.filter(q => q.id === 'reactor' && next(p, q)).length;
  return sum;
}
