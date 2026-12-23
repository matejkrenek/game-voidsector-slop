// One of several rows by chance, never the same twice in a row when there is another. weight(row) = how often it comes against the others, 0 = never
export function createChance() {
  let last = null;
  return (rows, weight) => {
    const some = rows.filter(r => weight(r) > 0), all = some.length > 1 ? some.filter(r => r.id !== last) : some;
    let left = Math.random() * all.reduce((sum, r) => sum + weight(r), 0);
    const one = all.find(r => (left -= weight(r)) <= 0) ?? all[0] ?? null;
    last = one?.id ?? last;
    return one;
  };
}
