// Which weapon of the Database (data/weapons.js) a muzzle shoots with and which effects a ship has
import { effectOf, rowOf, rowsOf, spriteOf } from 'engine';
import { guardEffects } from './guard.js';
import { levelOf, lineOf, partOf, weaponLevel } from './levels.js';
import { lightEffects } from './light.js';
import { moveEffects } from './moves.js';

const KIND = { rocket: 'missile', extra: 'turret', 'enemy-rocket': 'pod' }, TRAILS = { flame: 'trail', 'flame-big': 'trail-big', 'flame-ion': 'trail-ion' };
const known = id => id && effectOf(id) ? id : null;
// The row of the part with the numbers of its level, else the one whose effect was chosen for the muzzle in the Sprites view, else by the kind of the part
export function weaponAt(m) {
  const all = rowsOf('weapons'), level = levelOf(m.part), id = partOf(m.part);
  if (level > 1) return weaponLevel(weaponAt({ ...m, part: id }), lineOf(id), level);
  return all.find(w => w.part === m.part) ?? (m.effect && all.find(w => w.effect === m.effect)) ?? rowOf('weapons', KIND[spriteOf(m.part)?.part] ?? 'cannon');
}
// The effect of a mark: the one chosen in the Sprites view, or that of the weapon or flame
export const effectAt = m => known(m.effect) ?? known(m.name === 'muzzle' ? weaponAt(m).effect : TRAILS[m.name]);
export const isRocket = m => !!spriteOf(m.part)?.part?.endsWith('rocket');
// All effects of a ship, each once: engines, weapons, the ability, maneuvers
export const effectsOf = marks => [...new Set([...marks.filter(m => m.name !== 'muzzle'), ...marks.filter(m => m.name === 'muzzle')].map(effectAt).concat(known(rowOf('abilities', 'shockwave').effect), moveEffects(), lightEffects(), guardEffects()).filter(Boolean))];
