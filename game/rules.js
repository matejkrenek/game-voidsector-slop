// Numbers of the game in one place. Distances are game pixels (the screen is 360 high), times are seconds
export const TAU = Math.PI * 2;
export const RULES = {
  sectors: 8, bosses: { 4: 'maw', 8: 'heart' },   // number of jumps in a run and where bosses wait
  radius: 1000, radiusUp: 45,                      // size of a sector
  edgeDamage: 14,                                  // per second in the void beyond the edge
  driveTime: 16, dock: 95,                         // how long the station spins up its jump drive and how near it you can dock
  stationHull: 500, fleetEvery: 45,                // a rival fleet arrives now and then and fights everyone
  threatEvery: 28,                                 // the longer you stay, the more of them come
  maxFoes: 90, maxGems: 260,
  hpUp: 0.3, damageUp: 0.12,                       // growth of enemies with every sector
  magnet: 54, invulnerable: 0.5, shieldWait: 4, shieldRate: 9,
  autos: 4, passives: 5, levels: 5,
  offer: 22, repair: 10, reroll: 6,                // prices at the station in iron, they grow with depth
  xp: level => 4 + level * 3 + Math.floor(level * level * 0.22)
};
export function random(seed) {
  let a = 2166136261;
  for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  const next = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  next.of = list => list[Math.floor(next() * list.length)];
  next.in = (a, b) => a + (b - a) * next();
  return next;
}
export const turnTo = (a, b, most) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + Math.max(-most, Math.min(most, d)); };
