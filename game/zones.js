// Zones of space, rings around the start (the table Zones): which one is where and what lies in it. What they do to the ship is in gates.js
import { onTable, rowOf, rowsOf } from 'engine';

const SPACE = 60000;   // farther than this the zones say nothing about what lies there: it is the space around other suns
let rows = null, begins = null;
onTable(() => { rows = begins = null; });
// Number(): a value changed in the Database can be a text
export const zones = () => rows ??= [...rowsOf('zones')].sort((a, b) => a.from - b.from);
// The zone this far from the start. Without `always` null where zones do not say what lies there
export function zoneAt(far, always) {
  if (!always && far > SPACE) return null;
  return zones().findLast(z => z.from <= far) ?? zones()[0];
}
export const zoneRow = id => rowOf('zones', String(id));
export const lastZone = () => zones().at(-1);
// How often a thing with a mix of materials is met in a zone, 0 = one of them is not there at all
export const share = (zone, materials) => Math.min(1, ...Object.entries(materials ?? {}).filter(([id, n]) => n > 0 && rowOf('materials', id)).map(([id]) => zone.ores?.[id] ?? 0));
// How far from the start a material is met first, 0 = everywhere
export function beginsAt(id) {
  begins ??= new Map(rowsOf('materials').map(m => [m.id, zones().find(z => z.ores?.[m.id] > 0)?.from ?? m.from ?? 0]));
  return begins.get(id) ?? 0;
}
