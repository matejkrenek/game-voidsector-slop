// A film is written in the seconds of its original cut, the table Cutscenes may say other lengths of its parts. This is how one becomes the other.
// ends = { part (field of the row): where it ends in the original }. Returns [{ from, to (in the original), at, long (really) }]
import { rowOf } from 'engine';

export function partsNow(id, ends) {
  const row = rowOf('films', id);
  let from = 0, at = 0;
  return Object.entries(ends).map(([k, to]) => { const p = { from, to, at, long: row[k] }; from = to; at += p.long; return p; });
}
// The really passed seconds at the time t of the original
export function realTime(parts, t) { const p = parts.find(p => t < p.to) ?? parts.at(-1); return p.at + (t - p.from) / (p.to - p.from) * p.long; }
