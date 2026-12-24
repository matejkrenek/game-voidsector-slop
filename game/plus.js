// What the next level of a room brings, in one line for the player: the panel of the dock shows it under the name of an upgrade, also when something is missing for it
import { atLevel } from './levels.js';
import { strength } from './turrets.js';
import { tr } from '../lang/index.js';

const percent = row => Math.round(row.power * 100), faster = (now, next) => tr('{0} % místo {1} %', percent(next), percent(now)), supplies = (now, next) => tr('Doplní víc za stejnou cenu: ') + faster(now, next);
const LINES = {
  storage: (now, next, most) => tr('Větší sklad: {0} místo {1}', most + next.storage - now.storage, most),
  sensor: (now, next) => tr('Vidí dál: {0} m místo {1} m', Math.round(next.reach / 10), Math.round(now.reach / 10)),
  turret: (now, next) => tr('Větší poškození: {0}/s místo {1}/s', Math.round(strength(next)), Math.round(strength(now))),
  factory: (now, next) => tr('Vyrábí rychleji: ') + faster(now, next),
  research: (now, next) => tr('Zkoumá rychleji: ') + faster(now, next),
  hangar: supplies, armory: supplies
};
// row = with the numbers of its level now, most = what the whole storage of the base holds
export const plusOf = (row, most) => LINES[row.role]?.(row, atLevel(row, row.level + 1), most) ?? '';
