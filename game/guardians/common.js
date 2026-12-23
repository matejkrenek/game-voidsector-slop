// What minds of guardians share
import { placeOn, shootFrom } from '../../ships/craft.js';
import { weaponAt } from '../../ships/weapons.js';
import { clamp, turnTo } from '../films.js';

export { clamp, turnTo };
export const TAU = Math.PI * 2;
export const angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Turns a thing by `most` at most, returns how far it still is
export function turnBy(o, to, most) { const d = turnTo(o.rot, to); o.rot += Math.max(-most, Math.min(most, d)); return Math.abs(d); }
// The muzzles of a boss with a weapon
export const muzzles = (boss, weapon) => boss.marks.filter(m => m.name === 'muzzle' && weaponAt(m)?.id === weapon);
// One shot from each of them to the ship of the player, or to `at`. fan = angles around it (rad), damage = times that of the weapon
export function volley({ fx, particles }, arena, boss, weapon, { fan = [0], damage = 1, at = angleTo(boss, arena.ship) } = {}) {
  for (const m of muzzles(boss, weapon)) for (const a of fan) { const w = weaponAt(m); shootFrom({ ...boss, rot: at + a }, m, w, arena.fire, a ? particles.play : fx.play, { damage: w.damage * damage }, placeOn(boss, m)); }
}
// One shot out of nothing but a place, by a part that has a weapon
export function shot({ fx }, arena, part, x, y, rot, damage = 1) {
  const m = { name: 'muzzle', part, x: 0, y: 0 }, w = weaponAt(m);
  shootFrom({ x, y, rot, vx: 0, vy: 0 }, m, w, arena.fire, fx.play, { damage: w.damage * damage }, [x, y]);
}
// How far a place is from a line that begins at x, y in the direction a and is `long`
export function offLine(o, x, y, a, long) { const c = Math.cos(a), s = Math.sin(a), k = Math.max(0, Math.min(long, (o.x - x) * c + (o.y - y) * s)); return Math.hypot(o.x - x - c * k, o.y - y - s * k); }
