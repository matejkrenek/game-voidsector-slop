// What is said, read from data/dialogues. A node is { id, name, lines, asks: [node with ask and do], kids: [node] }
import merchant from '../data/dialogues/merchant.js';

const nodes = new Map();
(function add(n) { nodes.set(n.id, n); for (const k of [...(n.kids ?? []), ...(n.asks ?? [])]) add(k); })(merchant);
export const nodeOf = id => nodes.get(id);
export const linesOf = id => nodes.get(id)?.lines ?? [];
const last = new Map();
// One at random, never the same twice in a row. fill = { word: what stands for {word} }
export function oneOf(id, fill = {}) {
  const all = linesOf(id), free = all.length > 1 ? all.filter(l => l !== last.get(id)) : all, line = free[Math.floor(Math.random() * free.length)] ?? '';
  last.set(id, line);
  return line.replace(/\{(\w+)\}/g, (_, k) => fill[k] ?? '…');
}
