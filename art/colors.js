// The one look of ships and their parts: a dark body, an edge only a little lighter so that it blends in, a faint structure and the main colour just on what glows.
// Drawings are text, one letter = one pixel. '#' = edge, it becomes E (lit) or F (in shade, at the bottom)
export const MAIN = '#3fdc78';
export const COLORS = { K: '#182b22', J: '#1e352a', L: '#243f32', M: '#2b4a3b', E: '#355a48', F: '#1f372c', P: MAIN };
export const RED = { K: '#2a191a', J: '#352021', L: '#402728', M: '#4c2f2f', E: '#603b3a', F: '#382324', P: '#ff4d40' };   // enemies

export const mirrored = half => half.trim().split(/\s+/).map(r => r + [...r].slice(0, -1).reverse().join(''));   // from the left half and the middle column
export const drawing = (rows, colors = COLORS) => {
  const at = (x, y) => rows[y]?.[x] ?? '.';
  return { main: colors.P, colors, w: rows[0].length, h: rows.length, rows: rows.map((r, y) => [...r].map((c, x) => c !== '#' ? c : at(x, y + 1) === '.' && at(x, y - 1) !== '.' ? 'F' : 'E').join('')) };
};
// Sockets of a hull: [id, name, kinds, pixel, how: 'both' sides, 'under' the hull]
export const socketList = list => list.map(([id, name, kinds, at, how]) => ({ id, name, kinds: [].concat(kinds), at, both: how.includes('both'), under: how.includes('under') }));
