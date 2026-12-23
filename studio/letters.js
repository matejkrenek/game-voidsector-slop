// Letters of the logo of the studio: heavy blocks cut out of steel plate, swollen and a little crooked like titles of old platformers. Units: the logo is W wide and stands on y = 0
import * as THREE from 'three';

export const W = 10, DEPTH = 1.7;
// A row: y of its bottom, height, how much the top rises in the middle, how much wider the top or the bottom is, how letters lean (degrees)
export const ROWS = {
  SLOP: { y: 5.15, h: 2.75, arch: 0.75, top: 0.1, bottom: 0, lean: [3.5, -2, 2, -3.5] },
  HARD: { y: 0.05, h: 3.3, arch: 0, top: 0, bottom: 0.14, lean: [-1.5, 1.2, -1.2, 1.5] }
};
// On a grid of 100 x 100, y down: the outline first, then what is cut out of it
const LETTERS = {
  S: [[16, 0, 100, 0, 100, 27, 37, 27, 37, 37, 100, 37, 100, 84, 84, 100, 0, 100, 0, 73, 63, 73, 63, 63, 0, 63, 0, 16]],
  L: [[0, 0, 37, 0, 37, 70, 100, 70, 100, 84, 84, 100, 0, 100]],
  O: [[16, 0, 84, 0, 100, 16, 100, 84, 84, 100, 16, 100, 0, 84, 0, 16], [36, 26, 36, 74, 64, 74, 64, 26]],
  P: [[0, 0, 84, 0, 100, 16, 100, 52, 84, 68, 37, 68, 37, 100, 0, 100], [37, 27, 37, 41, 63, 41, 63, 27]],
  H: [[0, 0, 37, 0, 37, 36, 63, 36, 63, 0, 100, 0, 100, 100, 63, 100, 63, 64, 37, 64, 37, 100, 0, 100]],
  A: [[16, 0, 84, 0, 100, 16, 100, 100, 63, 100, 63, 68, 37, 68, 37, 100, 0, 100, 0, 16], [37, 27, 37, 41, 63, 41, 63, 27]],
  R: [[0, 0, 84, 0, 100, 16, 100, 48, 88, 58, 100, 72, 100, 100, 63, 100, 63, 78, 54, 68, 37, 68, 37, 100, 0, 100], [37, 27, 37, 41, 63, 41, 63, 27]],
  D: [[0, 0, 80, 0, 100, 20, 100, 80, 80, 100, 0, 100], [37, 27, 37, 73, 63, 73, 63, 27]],
  I: [[0, 0, 100, 0, 100, 100, 0, 100]],
  T: [[0, 0, 100, 0, 100, 32, 68, 32, 68, 100, 32, 100, 32, 32, 0, 32]]
};
const BOLTS = { S: [84, 13, 17, 87, 82, 60], L: [18, 13, 18, 85, 82, 85], O: [18, 22, 82, 22, 18, 78, 82, 78], P: [18, 13, 18, 88, 82, 34], H: [18, 12, 18, 88, 82, 12, 82, 88], A: [18, 88, 82, 88, 19, 22, 81, 22], R: [18, 12, 18, 88, 82, 88, 81, 24], D: [18, 13, 18, 87, 81, 26, 81, 74] };

const pairs = list => Array.from({ length: list.length / 2 }, (_, i) => [list[i * 2], list[i * 2 + 1]]);
// More points on straight lines, so that they can bend
const dense = ring => ring.flatMap(([x, y], i) => { const [p, q] = ring[(i + 1) % ring.length], n = Math.max(1, Math.round(Math.abs(p - x) / 12)); return Array.from({ length: n }, (_, k) => [x + (p - x) * k / n, y + (q - y) * k / n]); });
function shapeOf(rings, place) {
  const [outline, ...holes] = rings.map(r => dense(pairs(r)).map(([x, y]) => new THREE.Vector2(...place(x, y)))), shape = new THREE.Shape(outline);
  shape.holes = holes.map(h => new THREE.Path(h));
  return shape;
}
// bevel eats into the shape, so that letters stay as large as they are drawn
export function solid(shape, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 40 });
  return g.translate(0, 0, bevel);
}
// The letters of a row, each around its own middle: { ch, x, y, geometry, bolts: [[x, y]] }
export function rowOfLetters(word) {
  const { y: base, h, arch, top, bottom, lean } = ROWS[word], gap = 0.2, one = (W - gap * (word.length - 1)) / word.length;
  return [...word].map((ch, i) => {
    const left = -W / 2 + i * (one + gap), cx = left + one / 2, cy = base + h / 2, a = lean[i] * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    const place = (gx, gy) => {
      const v = 1 - gy / 100; let x = left + gx / 100 * one;
      const y = v * (h + arch * (1 - (x / (W / 2)) ** 2)) - h / 2;
      x = x * (1 + top * v + bottom * (1 - v)) - cx;
      return [x * cos - y * sin, x * sin + y * cos];
    };
    return { ch, x: cx, y: cy, geometry: solid(shapeOf(LETTERS[ch], place), DEPTH, 0.15), bolts: pairs(BOLTS[ch]).map(p => place(...p)) };
  });
}
// A letter in a box from x, y, only straight
export const plainLetter = (ch, x, y, w, h, depth) => solid(shapeOf(LETTERS[ch], (gx, gy) => [x + gx / 100 * w, y + (1 - gy / 100) * h]), depth, 0.05);
