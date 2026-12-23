// The one look of ships and their parts: a dark body, an edge only a little lighter so that it blends in, a faint structure and the main colour just on what glows.
// Drawings are text, one letter = one pixel. '#' = edge, it becomes E (lit) or F (in shade, at the bottom)
export const MAIN = '#3fdc78';
const COLORS = { K: '#182b22', J: '#1e352a', L: '#243f32', M: '#2b4a3b', E: '#355a48', F: '#1f372c', P: MAIN };

export const mirrored = half => half.trim().split(/\s+/).map(r => r + [...r].slice(0, -1).reverse().join(''));   // from the left half and the middle column
export const drawing = rows => {
  const at = (x, y) => rows[y]?.[x] ?? '.';
  return { main: MAIN, colors: COLORS, w: rows[0].length, h: rows.length, rows: rows.map((r, y) => [...r].map((c, x) => c !== '#' ? c : at(x, y + 1) === '.' && at(x, y - 1) !== '.' ? 'F' : 'E').join('')) };
};
