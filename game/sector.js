// The star map of a run and the contents of one sector. Pure data from a seed
import { RULES, TAU } from './rules.js';

// Kinds of sectors. mix = share of enemies, see enemies.js; ore = multiplier of ore, foes = multiplier of enemies
export const KINDS = {
  belt: { name: 'Asteroid belt', text: 'Plenty of ore, few patrols', ore: 1.4, foes: 0.85, rocks: 90, wrecks: 1, nests: 0, sky: ['#0b1026', '#1b2a52', '#3f5f8f'] },
  nest: { name: 'Hive territory', text: 'Nests hold free modules', ore: 0.9, foes: 1.2, rocks: 55, wrecks: 1, nests: 3, sky: ['#170b1f', '#451c48', '#a03a5c'] },
  storm: { name: 'Ion storm', text: 'Lightning strikes, double ore', ore: 2, foes: 0.95, rocks: 65, wrecks: 1, nests: 0, storm: true, sky: ['#081a22', '#0f4650', '#2fa08a'] },
  graves: { name: 'Ship graveyard', text: 'Wrecks full of salvage', ore: 0.8, foes: 1, rocks: 45, wrecks: 5, nests: 0, sky: ['#14110f', '#3d2e22', '#94673a'] },
  boss: { name: 'Something huge', text: 'It hunts your station', ore: 1, foes: 0.4, rocks: 34, wrecks: 0, nests: 0, sky: ['#1c070d', '#5a1220', '#c0392f'] }
};
// Layers of the map, every node leads to one or two nodes of the next layer
export function makeMap(rnd) {
  const layers = [];
  for (let i = 0; i < RULES.sectors; i++) {
    const boss = RULES.bosses[i + 1], count = boss || i === 0 ? 1 : rnd() < 0.45 ? 2 : 3, bag = ['belt', 'nest', 'storm', 'graves'];
    layers.push(Array.from({ length: count }, (_, n) => ({
      id: i + '-' + n, layer: i, boss, kind: boss ? 'boss' : i === 0 ? 'belt' : bag.splice(Math.floor(rnd() * bag.length), 1)[0],
      x: (i + 0.5) / RULES.sectors + rnd.in(-0.015, 0.015), y: (n + 0.5) / count + rnd.in(-0.06, 0.06), next: []
    })));
  }
  for (let i = 0; i < layers.length - 1; i++) {
    const a = layers[i], b = layers[i + 1];
    a.forEach((node, n) => {
      const at = Math.min(b.length - 1, Math.round(n / Math.max(1, a.length - 1) * (b.length - 1)));
      node.next = a.length === 1 ? b.map(x => x.id) : [...new Set([b[at].id, ...(rnd() < 0.7 ? [b[Math.max(0, Math.min(b.length - 1, at + (rnd() < 0.5 ? 1 : -1)))].id] : [])])];
    });
    for (const [m, to] of b.entries()) if (!a.some(n => n.next.includes(to.id))) a[Math.min(a.length - 1, m)].next.push(to.id);
  }
  return layers;
}
// What a rock hides: chance grows with depth
const oreOf = (rnd, depth) => { const v = rnd() - depth * 0.02; return v < 0.02 ? 'dark' : v < 0.09 ? 'plasma' : v < 0.28 ? 'crystal' : v < 0.72 ? 'iron' : 'stone'; };
export const rock = (rnd, x, y, r, ore) => ({ x, y, r, ore, hp: r * r * 0.11 * (ore === 'flux' ? 1.6 : 1), max: r * r * 0.11 * (ore === 'flux' ? 1.6 : 1), vx: rnd.in(-6, 6), vy: rnd.in(-6, 6), a: rnd() * TAU, spin: rnd.in(-0.25, 0.25), look: Math.floor(rnd() * 5), hit: 0 });

export function makeSector(node, rnd) {
  const kind = KINDS[node.kind], depth = node.layer + 1, R = RULES.radius + RULES.radiusUp * depth, rocks = [], wrecks = [], nests = [], spots = [];
  // Places far enough from the station and from each other
  const spot = (near, far, gap) => {
    for (let i = 0; i < 80; i++) {
      const a = rnd() * TAU, d = R * rnd.in(near, far), p = { x: Math.cos(a) * d, y: Math.sin(a) * d };
      if (spots.every(s => Math.hypot(s.x - p.x, s.y - p.y) > gap) || i === 79) { spots.push(p); return p; }
    }
  };
  const need = node.boss ? 0 : Math.min(5, 3 + Math.floor(depth / 3)), veins = [];
  if (!node.boss) for (let i = 0; i < need + 2; i++) {
    const p = spot(0.38, 0.85, 330), v = rock(rnd, p.x, p.y, 30, 'flux');
    v.vx = v.vy = 0;
    veins.push(v);
    rocks.push(v);
    for (let j = 0; j < 5; j++) { const a = rnd() * TAU, d = rnd.in(62, 130); rocks.push(rock(rnd, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, rnd.in(10, 22), oreOf(rnd, depth))); }
  }
  for (let i = 0; i < kind.wrecks; i++) wrecks.push({ ...spot(0.3, 0.85, 260), a: rnd() * TAU, look: i % 3, done: 0, open: false });
  for (let i = 0; i < kind.nests; i++) nests.push(spot(0.45, 0.85, 300));
  // Belts: rocks gather along arcs around the station
  const arcs = Array.from({ length: 4 }, () => ({ d: rnd.in(0.25, 0.9) * R, a: rnd() * TAU, len: rnd.in(0.8, 2.2) }));
  for (let i = 0; i < kind.rocks; i++) {
    const arc = arcs[i % arcs.length], a = arc.a + rnd() * arc.len, d = arc.d + rnd.in(-90, 90), x = Math.cos(a) * d, y = Math.sin(a) * d, r = rnd() < 0.25 ? rnd.in(24, 36) : rnd.in(9, 20);
    if (Math.hypot(x, y) > 190 && rocks.every(o => Math.hypot(o.x - x, o.y - y) > o.r + r + 4)) rocks.push(rock(rnd, x, y, r, oreOf(rnd, depth)));
  }
  return { node, kind, depth, R, rocks, wrecks, nests, veins, need };
}
