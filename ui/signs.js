// Small signs instead of words, drawn in a square of 10
const SIGNS = {
  iron: g => { g.moveTo(3, 1); g.lineTo(8, 1.5); g.lineTo(9.5, 6); g.lineTo(6, 9.3); g.lineTo(1.5, 8); g.lineTo(0.7, 4); g.closePath(); },
  crystal: g => { g.moveTo(5, 0.3); g.lineTo(8.5, 5); g.lineTo(5, 9.7); g.lineTo(1.5, 5); g.closePath(); g.moveTo(1.5, 5); g.lineTo(8.5, 5); },
  plasma: g => { g.arc(5, 5, 4.2, 0, 7); g.moveTo(6.6, 5); g.arc(5, 5, 1.6, 0, 7); },
  dark: g => { g.rect(1, 1, 8, 8); g.moveTo(1, 1); g.lineTo(9, 9); g.moveTo(9, 1); g.lineTo(1, 9); },
  titanium: g => { g.moveTo(3.4, 1.6); g.lineTo(9.6, 1.6); g.lineTo(6.6, 8.4); g.lineTo(0.4, 8.4); g.closePath(); },
  uranium: g => { g.arc(5, 5, 0.8, 0, 7); for (let i = 0; i < 3; i++) { const a = i * 2.094 - 2.094; g.moveTo(5 + Math.cos(a) * 2.2, 5 + Math.sin(a) * 2.2); g.arc(5, 5, 4.4, a, a + 1.047); g.lineTo(5 + Math.cos(a + 1.047) * 2.2, 5 + Math.sin(a + 1.047) * 2.2); g.closePath(); } },
  gold: g => { g.moveTo(2.6, 2.4); g.lineTo(7.4, 2.4); g.lineTo(9.6, 8); g.lineTo(0.4, 8); g.closePath(); g.moveTo(3.4, 5.4); g.lineTo(6.6, 5.4); },
  amber: g => { g.moveTo(5, 0.6); g.lineTo(9.4, 9); g.lineTo(0.6, 9); g.closePath(); g.moveTo(5, 0.6); g.lineTo(5, 9); },
  heart: g => { g.moveTo(5, 0); g.quadraticCurveTo(5.6, 4.4, 10, 5); g.quadraticCurveTo(5.6, 5.6, 5, 10); g.quadraticCurveTo(4.4, 5.6, 0, 5); g.quadraticCurveTo(4.4, 4.4, 5, 0); g.closePath(); },
  // Goods from the factory (data/goods.js): processed ore, then assemblies
  plate: g => { g.rect(0.8, 2.4, 8.4, 5.2); g.moveTo(2.6, 5); g.lineTo(3.2, 5); g.moveTo(6.8, 5); g.lineTo(7.4, 5); },
  lens: g => { g.moveTo(5, 0.4); g.quadraticCurveTo(9.4, 5, 5, 9.6); g.quadraticCurveTo(0.6, 5, 5, 0.4); },
  alloy: g => { g.moveTo(1, 4.6); g.lineTo(5, 0.8); g.lineTo(9, 4.6); g.moveTo(1, 9); g.lineTo(5, 5.2); g.lineTo(9, 9); g.moveTo(1, 4.6); g.lineTo(1, 9); g.moveTo(9, 4.6); g.lineTo(9, 9); },
  cell: g => { g.rect(1.8, 2, 6.4, 7.6); g.moveTo(3.6, 0.6); g.lineTo(6.4, 0.6); g.moveTo(3.6, 5.8); g.lineTo(6.4, 5.8); },
  rod: g => { g.rect(3.2, 0.6, 3.6, 8.8); g.moveTo(3.2, 3.4); g.lineTo(6.8, 3.4); g.moveTo(3.2, 6.6); g.lineTo(6.8, 6.6); },
  wire: g => { g.moveTo(0.4, 5); for (const x of [2.2, 5, 7.8]) { g.moveTo(x + 1.8, 5); g.arc(x, 5, 1.8, 0, 7); } g.moveTo(0.4, 9); g.lineTo(9.6, 9); },
  fibre: g => { for (const s of [-1, 1]) { g.moveTo(5 + s * 3.4, 0.4); g.bezierCurveTo(5 + s * 3.4, 4, 5 - s * 3.4, 6, 5 - s * 3.4, 9.6); } },
  resin: g => { g.moveTo(5, 0.4); g.quadraticCurveTo(9, 5, 8, 7.4); g.quadraticCurveTo(5, 11.4, 2, 7.4); g.quadraticCurveTo(1, 5, 5, 0.4); g.moveTo(5, 5); g.lineTo(5, 7.4); },
  spark: g => { g.moveTo(5, 0); g.lineTo(5, 10); g.moveTo(0, 5); g.lineTo(10, 5); g.moveTo(3, 3); g.lineTo(7, 7); g.moveTo(7, 3); g.lineTo(3, 7); },
  circuit: g => { g.rect(2.4, 2.4, 5.2, 5.2); for (const v of [3.6, 6.4]) { g.moveTo(v, 0.2); g.lineTo(v, 2.4); g.moveTo(v, 7.6); g.lineTo(v, 9.8); g.moveTo(0.2, v); g.lineTo(2.4, v); g.moveTo(7.6, v); g.lineTo(9.8, v); } },
  frame: g => { g.rect(0.9, 0.9, 8.2, 8.2); g.rect(3.4, 3.4, 3.2, 3.2); g.moveTo(0.9, 0.9); g.lineTo(3.4, 3.4); g.moveTo(9.1, 9.1); g.lineTo(6.6, 6.6); },
  optics: g => { g.moveTo(0.2, 5); g.quadraticCurveTo(5, -1, 9.8, 5); g.quadraticCurveTo(5, 11, 0.2, 5); g.moveTo(6.6, 5); g.arc(5, 5, 1.6, 0, 7); },
  reactor: g => { for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](5 + Math.cos(a) * 4.7, 5 + Math.sin(a) * 4.7); } g.moveTo(6.7, 5); g.arc(5, 5, 1.7, 0, 7); },
  processor: g => { g.rect(0.9, 0.9, 8.2, 8.2); g.moveTo(3, 3.4); g.lineTo(7, 3.4); g.moveTo(3, 5.4); g.lineTo(7, 5.4); g.moveTo(3, 7.2); g.lineTo(5, 7.2); },
  armour: g => { g.moveTo(5, 0.4); g.lineTo(9, 2); g.quadraticCurveTo(9, 7.4, 5, 9.7); g.quadraticCurveTo(1, 7.4, 1, 2); g.closePath(); g.moveTo(5, 0.4); g.lineTo(5, 9.7); },
  phase: g => { g.moveTo(5, 5); for (let i = 1; i <= 24; i++) { const a = i * 0.55, r = i * 0.19; g.lineTo(5 + Math.cos(a) * r, 5 + Math.sin(a) * r); } },
  starcore: g => { g.moveTo(9.6, 5); g.arc(5, 5, 4.6, 0, 7); for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 1.1 : 3; g[i ? 'lineTo' : 'moveTo'](5 + Math.cos(a) * r, 5 + Math.sin(a) * r); } },
  factory: g => { g.moveTo(0.8, 9.2); g.lineTo(0.8, 4.4); g.lineTo(3.6, 6.2); g.lineTo(3.6, 4.4); g.lineTo(6.4, 6.2); g.lineTo(6.8, 0.8); g.lineTo(8.8, 0.8); g.lineTo(9.2, 9.2); g.closePath(); },
  sun: g => { g.arc(5, 5, 2.3, 0, 7); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(5 + Math.cos(a) * 3.6, 5 + Math.sin(a) * 3.6); g.lineTo(5 + Math.cos(a) * 5, 5 + Math.sin(a) * 5); } },
  other: g => { g.rect(2, 2, 6, 6); },
  nitro: g => { for (const y of [0.8, 4.8]) { g.moveTo(1.2, y + 4.4); g.lineTo(5, y); g.lineTo(8.8, y + 4.4); } },
  boost: g => { g.moveTo(1.2, 4.8); g.lineTo(5, 0.8); g.lineTo(8.8, 4.8); g.moveTo(5, 1); g.lineTo(5, 9.6); g.moveTo(2.2, 7); g.lineTo(2.2, 9.6); g.moveTo(7.8, 7); g.lineTo(7.8, 9.6); },
  light: g => { g.moveTo(9.8, 5); g.lineTo(6.6, 3.8); g.lineTo(5.4, 0.6); g.moveTo(9.8, 5); g.lineTo(6.6, 6.2); g.lineTo(5.4, 9.4); for (const [x, y] of [[0.2, 5], [1.6, 2.4], [1.6, 7.6]]) { g.moveTo(x, y); g.lineTo(5, y); } },
  // Maneuvers: around its own axis, and over and back
  roll: g => { g.moveTo(5, 2.6); g.lineTo(5, 7.4); g.moveTo(2.6, 5); g.lineTo(7.4, 5); for (const a of [0.3, 3.44]) { const x = 5 + Math.cos(a + 2.2) * 4.5, y = 5 + Math.sin(a + 2.2) * 4.5, s = a < 1 ? 1 : -1; g.moveTo(5 + Math.cos(a) * 4.5, 5 + Math.sin(a) * 4.5); g.arc(5, 5, 4.5, a, a + 2.2); g.moveTo(x + s * 0.4, y - s * 2.4); g.lineTo(x, y); g.lineTo(x + s * 2.4, y + s * 0.4); } },
  loop: g => { g.moveTo(1, 8.4); g.lineTo(6, 8.4); g.arc(6, 5, 3.4, Math.PI / 2, -Math.PI / 2, true); g.lineTo(1.4, 1.6); g.moveTo(3.8, -0.4); g.lineTo(1.4, 1.6); g.lineTo(3.8, 3.8); },
  // Something in the way, and an arrow that stops before it
  guard: g => { g.moveTo(9, 0.8); g.lineTo(9, 9.2); g.moveTo(0.4, 5); g.lineTo(6, 5); g.moveTo(3.4, 2.2); g.lineTo(6.2, 5); g.lineTo(3.4, 7.8); },
  pulse: g => { g.arc(5, 5, 1, 0, 7); g.moveTo(9.4, 5); g.arc(5, 5, 4.4, 0, 7); },
  // The mining beam: a ray into a rock
  beam: g => { g.moveTo(0.4, 9.6); g.lineTo(5.4, 4.6); g.moveTo(6, 7.4); g.lineTo(5, 3); g.lineTo(7.6, 0.6); g.lineTo(9.6, 3.4); g.lineTo(8.8, 6.6); g.closePath(); },
  // How long something takes
  clock: g => { g.arc(5, 5, 4.4, 0, 7); g.moveTo(5, 2.2); g.lineTo(5, 5); g.lineTo(7.2, 6.4); },
  cannon: g => { g.arc(5, 5, 3, 0, 7); for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { g.moveTo(5 + x * 1.6, 5 + y * 1.6); g.lineTo(5 + x * 5, 5 + y * 5); } },
  // The base: a hangar with an open gate
  base: g => { g.moveTo(0.8, 9.2); g.lineTo(0.8, 4); g.lineTo(5, 0.8); g.lineTo(9.2, 4); g.lineTo(9.2, 9.2); g.lineTo(6.8, 9.2); g.lineTo(6.8, 5.6); g.lineTo(3.2, 5.6); g.lineTo(3.2, 9.2); g.closePath(); },
  // A planet in a mining ring, and an outpost: a drill on its legs
  ring: g => { g.arc(5, 5, 1.8, 0, 7); g.moveTo(9.4, 5); g.arc(5, 5, 4.4, 0, 7); g.moveTo(5, 0.6); g.lineTo(5, 3.2); g.moveTo(5, 9.4); g.lineTo(5, 6.8); },
  outpost: g => { g.moveTo(5, 0.6); g.lineTo(1, 9.2); g.moveTo(5, 0.6); g.lineTo(9, 9.2); g.moveTo(2.8, 5.4); g.lineTo(7.2, 5.4); g.moveTo(5, 5.4); g.lineTo(5, 9.4); },
  corridor: g => { g.moveTo(0.6, 3); g.lineTo(9.4, 3); g.moveTo(0.6, 7); g.lineTo(9.4, 7); g.moveTo(5, 3); g.lineTo(5, 7); },
  build: g => { g.rect(0.8, 0.8, 8.4, 8.4); g.moveTo(5, 3); g.lineTo(5, 7); g.moveTo(3, 5); g.lineTo(7, 5); },
  // A robot of the base: a beetle with its feelers
  robot: g => { g.moveTo(8, 6.2); g.arc(5, 6.2, 3, 0, 7); g.moveTo(3.4, 3.6); g.lineTo(2, 0.8); g.moveTo(6.6, 3.6); g.lineTo(8, 0.8); g.moveTo(2, 5.4); g.lineTo(0.2, 4.4); g.moveTo(8, 5.4); g.lineTo(9.8, 4.4); g.moveTo(2.2, 7.8); g.lineTo(0.6, 9.4); g.moveTo(7.8, 7.8); g.lineTo(9.4, 9.4); },
  wrench: g => { g.moveTo(1.2, 8.8); g.lineTo(5.6, 4.4); g.moveTo(9.2, 2.6); g.arc(6.8, 3.2, 2.5, -0.25, 4.5, false); },
  // The base: a turret, its strength, a sensor and how far something reaches
  turret: g => { g.moveTo(3.4, 5.2); g.lineTo(3.4, 0.6); g.moveTo(6.6, 5.2); g.lineTo(6.6, 0.6); g.moveTo(8.6, 7); g.arc(5, 7, 3, -0.6, 6.9 - 0.6 - 0.62); },
  damage: g => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 3.4 : 4.9; g.moveTo(5 + Math.cos(a) * 1.5, 5 + Math.sin(a) * 1.5); g.lineTo(5 + Math.cos(a) * r, 5 + Math.sin(a) * r); } },
  sensor: g => { g.moveTo(1.4, 1.8); g.arc(5.4, 3.4, 4.3, 3.5, 0.95, true); g.moveTo(4, 5.4); g.lineTo(7.4, 1.4); g.moveTo(5, 7.6); g.lineTo(3.4, 9.6); g.moveTo(5, 7.6); g.lineTo(6.8, 9.6); },
  range: g => { g.moveTo(5.9, 5); g.arc(5, 5, 0.9, 0, 7); for (const a of [-0.7, 2.44]) { g.moveTo(5 + Math.cos(a) * 4.4, 5 + Math.sin(a) * 4.4); g.arc(5, 5, 4.4, a, a + 1.4); } },
  wing: g => { g.moveTo(5, 0.8); g.lineTo(9.2, 7.6); g.lineTo(5, 5.8); g.lineTo(0.8, 7.6); g.closePath(); g.moveTo(3.6, 9.2); g.lineTo(6.4, 9.2); },
  // Blueprints: a scanner, a research centre (a flask) and what nobody knows yet
  scan: g => { for (const s of [-1, 1]) for (const t of [-1, 1]) { g.moveTo(5 + s * 4.4, 5 + t * 2); g.lineTo(5 + s * 4.4, 5 + t * 4.4); g.lineTo(5 + s * 2, 5 + t * 4.4); } g.moveTo(1.8, 5); g.lineTo(8.2, 5); },
  research: g => { g.moveTo(3.2, 0.8); g.lineTo(6.8, 0.8); g.moveTo(4, 0.8); g.lineTo(4, 4); g.lineTo(1, 9.2); g.lineTo(9, 9.2); g.lineTo(6, 4); g.lineTo(6, 0.8); g.moveTo(2.8, 6.6); g.lineTo(7.2, 6.6); },
  // The jump drive: a ring around a star, and a shard for it
  drive: g => { g.arc(5, 5, 4.4, 0, 7); g.moveTo(5, 2); g.quadraticCurveTo(5.4, 4.6, 8, 5); g.quadraticCurveTo(5.4, 5.4, 5, 8); g.quadraticCurveTo(4.6, 5.4, 2, 5); g.quadraticCurveTo(4.6, 4.6, 5, 2); },
  shard: g => { g.moveTo(6.4, 0.4); g.lineTo(8.4, 5); g.lineTo(4, 9.6); g.lineTo(1.6, 6); g.closePath(); g.moveTo(6.4, 0.4); g.lineTo(4.8, 6); g.lineTo(4, 9.6); },
  unknown: g => { g.moveTo(2.4, 3.2); g.arc(5, 3.2, 2.6, Math.PI, Math.PI * 2.4); g.quadraticCurveTo(5, 5.6, 5, 7); g.moveTo(5, 8.6); g.lineTo(5, 9.8); },
  // Merchants and their decorations
  bauble: g => { g.arc(5, 6, 3.4, 0, 7); g.moveTo(5, 2.6); g.lineTo(5, 0.4); g.moveTo(1.8, 5.4); g.lineTo(8.2, 5.4); },
  lamps: g => { g.moveTo(0.4, 1.4); g.quadraticCurveTo(5, 5.6, 9.6, 1.4); for (const [x, y] of [[1.6, 5.2], [5, 7.2], [8.4, 5.2]]) { g.moveTo(x + 1, y); g.arc(x, y, 1, 0, 7); } },
  snow: g => { for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI, x = Math.sin(a) * 4.6, y = Math.cos(a) * 4.6; g.moveTo(5 - x, 5 - y); g.lineTo(5 + x, 5 + y); } },
  star: g => { for (let i = 0; i < 10; i++) { const a = (i / 5 - 0.5) * Math.PI, r = i % 2 ? 2.1 : 4.9; g[i ? 'lineTo' : 'moveTo'](5 + Math.cos(a) * r, 5.3 + Math.sin(a) * r); } g.closePath(); },
  // A biome: a cloud. A recipe pinned to the HUD
  biome: g => { g.moveTo(2.6, 8.4); g.bezierCurveTo(-0.8, 8, 0.2, 4.2, 2.8, 4.8); g.bezierCurveTo(3, 1, 8, 1, 7.6, 4.6); g.bezierCurveTo(10.6, 4.8, 10, 8.4, 7.4, 8.4); g.closePath(); },
  pin: g => { g.moveTo(3, 0.8); g.lineTo(7, 0.8); g.moveTo(3.8, 0.8); g.lineTo(3.4, 4); g.lineTo(1.6, 6); g.lineTo(8.4, 6); g.lineTo(6.6, 4); g.lineTo(6.2, 0.8); g.moveTo(5, 6); g.lineTo(5, 9.8); },
  cross: g => { g.moveTo(1.6, 1.6); g.lineTo(8.4, 8.4); g.moveTo(8.4, 1.6); g.lineTo(1.6, 8.4); },
  ask: g => { g.moveTo(2.4, 3.2); g.bezierCurveTo(2.6, -0.4, 8, 0, 7.6, 3.4); g.bezierCurveTo(7.4, 5, 5, 4.8, 5, 7); g.moveTo(5, 8.8); g.lineTo(5, 9.8); },
  // How quickly a ship turns, and its mounts
  turn: g => { g.arc(5, 5.4, 3.8, 3.4, 8.2); g.moveTo(0.2, 2.2); g.lineTo(1.4, 4.8); g.lineTo(4, 3.6); },
  mounts: g => { g.rect(3.4, 3.4, 3.2, 3.2); for (const [x, y] of [[0.8, 0.8], [9.2, 0.8], [0.8, 9.2], [9.2, 9.2]]) { g.moveTo(x, y); g.lineTo(x < 5 ? 3.4 : 6.6, y < 5 ? 3.4 : 6.6); } },
  back: g => { g.moveTo(4.6, 1.4); g.lineTo(1, 5); g.lineTo(4.6, 8.6); g.moveTo(1, 5); g.lineTo(9.4, 5); },
  cargo: g => { g.rect(0.8, 1.5, 8.4, 7.5); g.moveTo(0.8, 4); g.lineTo(9.2, 4); g.moveTo(5, 4); g.lineTo(5, 6); }
};
export const SOLID = {
  heat: g => { g.moveTo(5.4, 0); g.bezierCurveTo(6, 2.4, 9, 3.8, 8.8, 6.6); g.bezierCurveTo(8.7, 8.8, 7, 10, 5, 10); g.bezierCurveTo(2.8, 10, 1.2, 8.6, 1.2, 6.6); g.bezierCurveTo(1.2, 5.2, 2, 4.2, 2.8, 3.4); g.bezierCurveTo(3, 4.6, 3.6, 5, 4.2, 5); g.bezierCurveTo(5, 3.6, 4.6, 1.8, 5.4, 0); g.closePath(); },
  hp: g => { g.moveTo(5, 9.4); g.lineTo(0.6, 4.8); g.bezierCurveTo(-0.8, 2.2, 2.8, -0.8, 5, 2.4); g.bezierCurveTo(7.2, -0.8, 10.8, 2.2, 9.4, 4.8); g.closePath(); },
  fuel: g => { g.moveTo(5, 0.2); g.bezierCurveTo(6, 2.6, 8.6, 4.2, 8.6, 6.4); g.arc(5, 6.4, 3.6, 0, Math.PI); g.bezierCurveTo(1.4, 4.2, 4, 2.6, 5, 0.2); g.closePath(); },
  bullets: g => { for (const x of [0.6, 3.9, 7.2]) { g.moveTo(x, 9.5); g.lineTo(x, 3.2); g.quadraticCurveTo(x + 0.2, 1, x + 1.1, 0.5); g.quadraticCurveTo(x + 2, 1, x + 2.2, 3.2); g.lineTo(x + 2.2, 9.5); g.closePath(); } },
  rockets: g => { g.moveTo(5, 0); g.quadraticCurveTo(7, 1.8, 7, 4); g.lineTo(7, 6); g.lineTo(9.2, 8.8); g.lineTo(6.6, 8.2); g.lineTo(5, 10); g.lineTo(3.4, 8.2); g.lineTo(0.8, 8.8); g.lineTo(3, 6); g.lineTo(3, 4); g.quadraticCurveTo(3, 1.8, 5, 0); g.closePath(); }
};
export function sign(g, id, x, y, size, color) {
  g.save(); g.translate(x, y); g.scale(size / 10, size / 10); g.beginPath();
  if (SOLID[id]) { SOLID[id](g); g.fillStyle = color; g.fill(); }
  else { (SIGNS[id] ?? SIGNS.other)(g); g.strokeStyle = color; g.lineWidth = 1.5; g.stroke(); }
  g.restore();
}
