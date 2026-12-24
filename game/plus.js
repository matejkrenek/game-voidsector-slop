// What the next level of a room brings, in one line for the player: the panel of the dock shows it under the name of an upgrade, also when something is missing for it
import { atLevel } from './levels.js';
import { strength } from './turrets.js';

const percent = row => Math.round(row.power * 100), faster = (now, next) => `${percent(next)} % místo ${percent(now)} %`, supplies = (now, next) => 'Doplní víc za stejnou cenu: ' + faster(now, next);
const LINES = {
  storage: (now, next, most) => `Větší sklad: ${most + next.storage - now.storage} místo ${most}`,
  sensor: (now, next) => `Vidí dál: ${Math.round(next.reach / 10)} m místo ${Math.round(now.reach / 10)} m`,
  turret: (now, next) => `Větší poškození: ${Math.round(strength(next))}/s místo ${Math.round(strength(now))}/s`,
  factory: (now, next) => 'Vyrábí rychleji: ' + faster(now, next),
  research: (now, next) => 'Zkoumá rychleji: ' + faster(now, next),
  hangar: supplies, armory: supplies
};
// row = with the numbers of its level now, most = what the whole storage of the base holds
export const plusOf = (row, most) => LINES[row.role]?.(row, atLevel(row, row.level + 1), most) ?? '';
