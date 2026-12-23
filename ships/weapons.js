// How weapons shoot. The key is the id of the effect at the muzzle (art/effects.js), so a gun drawn in the Sprites view shoots like the one whose effect its muzzle has.
// shot = sprite (art/shots.js), every = seconds between shots, speed in game pixels per second, wait = seconds before the first one,
// from = speed at the start and push = how fast it gains the rest, trail = effect behind it, spread in radians, kick = shake of the camera
import { effectOf, spriteOf } from 'engine';

const WEAPONS = {
  'fire-cannon': { shot: 'bolt', every: 0.3, speed: 420 },
  'fire-twin': { shot: 'needle', every: 0.17, speed: 520 },
  'fire-gatling': { shot: 'tracer', every: 0.07, speed: 560, spread: 0.09 },
  'fire-rail': { shot: 'beam', every: 1.1, speed: 1500, kick: 0.22 },
  'fire-turret': { shot: 'orb', every: 0.42, speed: 260 },
  'fire-missile': { shot: 'rocket', every: 0.9, speed: 380, from: 60, push: 420, trail: 'trail-rocket' },
  'fire-pod': { shot: 'mini-rocket', every: 0.35, speed: 400, from: 140, push: 600, trail: 'trail-rocket', spread: 0.14 },
  'fire-torpedo': { shot: 'heavy-rocket', every: 1.6, speed: 240, from: 20, push: 160, trail: 'trail-torpedo', kick: 0.18 }
};
const KIND = { rocket: 'fire-missile', extra: 'fire-turret', 'enemy-rocket': 'fire-pod' }, TRAILS = { flame: 'trail', 'flame-big': 'trail-big', 'flame-ion': 'trail-ion' };
const known = id => id && effectOf(id) ? id : null;
// The effect of a mark: the one chosen in the Sprites view, or by the part
export const effectAt = m => known(m.effect) ?? (m.name === 'muzzle' ? known('fire-' + m.part) ?? KIND[spriteOf(m.part)?.part] ?? 'fire-cannon' : known(TRAILS[m.name]));
export const weaponAt = m => WEAPONS[effectAt(m)] ?? WEAPONS['fire-' + m.part] ?? WEAPONS[KIND[spriteOf(m.part)?.part]] ?? WEAPONS['fire-cannon'];
export const isRocket = m => !!spriteOf(m.part)?.part?.endsWith('rocket');
// All effects of a ship, each once: engines, weapons, the ability
export const effectsOf = marks => [...new Set([...marks.filter(m => m.name !== 'muzzle'), ...marks.filter(m => m.name === 'muzzle')].map(effectAt).filter(Boolean)), 'shockwave'];
