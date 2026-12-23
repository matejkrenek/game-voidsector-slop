// The ways robots tow a ship without fuel (rescue.js), drawn so that all are seen before any comes again. All keep the same plan T, so the same song fits
// A way: { id, name, look: { ahead, zoom } how the camera follows, sway(t) = how the ship is thrown about on the way { side, rot }, crew }
// A robot of the crew: { a = where it works, from the nose of the ship, push = it leans on the hull, link = what its cable holds: 'hull' or the number of another robot, cable = when it shoots it, strain = it pulls at once, begins and comes = when it is seen first and when it is in its place, leaves,
//   place(s) = where it is unless it pushes, s = { t, b: the ship [x, y, rot], way, out: the hull from its middle, r: the size of the ship } }
export const T = { come: 1.2, cable: 4, turn: 4.3, pull: 5, base: 7.5, loose: 8.7, drop: 9.5 };   // when what happens, in seconds of the original cut
export const at = ([x, y], a, along, side = 0) => [x + Math.cos(a) * along - Math.sin(a) * side, y + Math.sin(a) * along + Math.cos(a) * side];
const STEP = 7;   // between robots in a line

// They come one by one in a mixed order
const crew = list => list.map((c, i) => {
  const late = (i * 5 % list.length) / list.length;
  return { begins: T.come - 0.4 + late * 0.6, comes: 3 + late * 0.96, leaves: c.push ? T.drop : T.loose + (i >> 1) * 0.15, cable: T.cable, ...c };
});
const rope = (a, long) => ({ a, link: 'hull', place: ({ t, b, way, out }) => at(b, way + a, out + long + 5 * Math.min(1, Math.max(0, t - T.turn)) + Math.sin(t * 3.1 + a * 5) * 2) });

export const TOWS = [
  { id: 'cables', name: 'Cables', look: { ahead: 12, zoom: 1.12 }, crew: crew([rope(0.24, 20), rope(-0.24, 20), rope(0.72, 20), rope(-0.72, 20), { a: 2.75, push: true }, { a: -2.75, push: true }]) },
  {
    id: 'line', name: 'One line', look: { ahead: 28, zoom: 1.1 }, sway: t => ({ side: Math.sin(t * 3.4) * 5, rot: Math.cos(t * 3.4) * 0.12 }),
    crew: crew(Array.from({ length: 6 }, (_, i) => ({
      a: i % 2 ? -0.05 : 0.05, link: i ? i - 1 : 'hull', begins: T.come - 0.4 + (5 - i) * 0.12, comes: 3 + (5 - i) * 0.14, leaves: T.loose - 0.5 + (5 - i) * 0.1, cable: T.cable - 0.3 + i * 0.1,
      place: ({ t, b, way, out }) => at(b, way, out + 12 + i * STEP, Math.sin(t * 3.4 - (i + 1) * 0.75) * (2 + i * 1.3))
    })))
  },
  {
    id: 'shove', name: 'Shove', look: { ahead: 0, zoom: 1.25 }, sway: t => ({ side: Math.sin(t * 6.3) * 4, rot: Math.sin(t * 6.3 + 0.8) * 0.13 }),
    crew: crew([3.05, 2.8, 2.55, 2.3, 2.05, 1.8].flatMap(a => [{ a, push: true }, { a: -a, push: true }]))
  },
  {
    id: 'ring', name: 'Ring', look: { ahead: 6, zoom: 1.12 }, sway: t => ({ side: 0, rot: Math.sin(t * 2) * 0.06 }),
    crew: crew(Array.from({ length: 9 }, (_, i) => ({ a: i % 2 ? 1 : -1, link: (i + 1) % 9, beam: true, leaves: T.loose, place: ({ t, b, r }) => at(b, i / 9 * Math.PI * 2 + (t - 3) * 1.5, r + 11 + Math.sin(t * 4) * 1.5) })))
  },
  {
    id: 'alone', name: 'One is not enough', look: { ahead: 8, zoom: 1.12 },
    crew: crew([{ ...rope(0.1, 24), begins: T.come - 0.5, comes: 2.1, cable: 2.1, strain: true }, ...[3, -3, 2.55, -2.55, 2.1, -2.1].map((a, i) => ({ a, push: true, begins: 3.1 + i * 0.06, comes: 4.2 + i * 0.1 }))])
  }
];
