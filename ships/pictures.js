// Whole ships as pictures for downloads: the build of every hull as it is saved, with burning engines
import { compose, openStore, picture, spriteOf } from 'engine';
import { hullGroups, hullOf, hulls, isBuild, starter } from './build.js';

export function shipPicture({ hull, parts }) {
  const ship = compose(hullOf(hull), parts), ROOM = 24, c = Object.assign(document.createElement('canvas'), { width: ship.canvas.width + ROOM * 2, height: ship.canvas.height + ROOM * 2 }), g = c.getContext('2d', { willReadFrequently: true });
  for (const m of ship.marks) {
    const s = m.name.startsWith('flame') && spriteOf(m.name);
    if (s) g.drawImage(picture({ ...s, turns: 0 }, 0), ROOM + ship.x + m.x - (s.joint?.[0] ?? s.w >> 1), ROOM + ship.y + m.y - (s.joint?.[1] ?? 0));
  }
  g.drawImage(ship.canvas, ROOM, ROOM);
  // Only as large as what is drawn
  const { data } = g.getImageData(0, 0, c.width, c.height), xs = [], ys = [];
  for (let i = 3; i < data.length; i += 4) if (data[i]) { const p = i >> 2; xs.push(p % c.width); ys.push(Math.floor(p / c.width)); }
  const least = list => list.reduce((a, b) => Math.min(a, b)), most = list => list.reduce((a, b) => Math.max(a, b)), x = least(xs), y = least(ys);
  const out = Object.assign(document.createElement('canvas'), { width: most(xs) - x + 1, height: most(ys) - y + 1 });
  out.getContext('2d').drawImage(c, -x, -y);
  return out;
}

let store, saved = new Map();
export async function allShips() {
  store ??= openStore(all => { saved = new Map(all.map(b => [b.id, b])); }, () => {}, 'ships', isBuild);
  await store.ready;
  return hulls().map(h => ({ id: h.id, name: h.name ?? h.id, canvas: shipPicture(saved.get(h.id) ?? starter(h)) }));
}
export async function showcase() {
  const all = new Map((await allShips()).map(s => [s.id, s]));
  return hullGroups().map(([folder, list]) => ({ name: folder === 'Hulls' ? 'Ships' : folder, items: list.map(h => all.get(h.id)) }));
}
