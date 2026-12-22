// Rocks, planets, planets, the station and pick-ups. Everything is computed once and kept
import { INK, canvasOf, hash, keep, mix, plot, step } from 'engine';
import { PARTS, GRID } from '../game/station.js';

export const ORE = { stone: ['#6b6470', '#8d8590'], iron: ['#77685f', '#d8a878'], crystal: ['#55607c', '#8fd4ff'], plasma: ['#6b4c66', '#ff86c8'], dark: ['#4a4068', '#c39cff'], flux: ['#2f5a4c', '#7dffb0'] };
const smooth = t => t * t * (3 - 2 * t);
// Soft noise that repeats after `size` cells
export function noise(x, y, size, seed = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j), at = (a, b) => hash((a % size + size) % size + seed * 57, (b % size + size) % size + seed * 131);
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}
export const rockImage = (r, ore, look, flash) => {
  r = Math.max(4, Math.round(r / 2) * 2);
  return keep(['rock', r, ore, look, flash].join('|'), () => {
    const n = r * 2 + 6, c = n / 2, [base, vein] = ORE[ore], tones = [mix(base, '#0a0a1a', 0.62), mix(base, '#0a0a1a', 0.34), base, mix(base, '#fff2e0', 0.3)], seed = look * 13 + r;
    const edge = a => r * (0.84 + 0.2 * noise(a / Math.PI * 4 + 8, seed, 8, 3) + 0.07 * noise(a / Math.PI * 9 + 9, seed, 9, 4) - 0.06), on = (x, y) => Math.hypot(x - c, y - c) < edge(Math.atan2(y - c, x - c));
    const pits = Array.from({ length: 2 + (r >> 3) }, (_, i) => { const a = hash(i, seed) * 6.3, d = hash(i, seed + 5) * r * 0.6; return [c + Math.cos(a) * d, c + Math.sin(a) * d, r * (0.1 + hash(i, seed + 9) * 0.13)]; });
    return plot(n, n, (x, y) => {
      if (!on(x, y)) return on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) ? flash ? '#ffffff' : INK : '';
      if (flash) return '#ffffff';
      let lit = 0.6 - ((x - c) + (y - c) * 1.15) / r * 0.42 + (noise(x / 4, y / 4, 64, seed) - 0.5) * 0.35;
      for (const [px, py, pr] of pits) { const d = Math.hypot(x - px, y - py); if (d < pr) lit -= x + y < px + py ? 0.36 : -0.08; else if (d < pr + 1.2 && x + y > px + py) lit += 0.18; }
      if (ore !== 'stone') { const v = noise(x / 5 + 20, y / 5, 64, seed + 2), k = ore === 'flux' ? 0.5 : 0.64; if (v > k) return v > k + 0.13 ? mix(vein, '#ffffff', 0.45) : lit > 0.32 ? vein : mix(vein, INK, 0.4); }
      return tones[step(Math.max(0, Math.min(1, lit)), x, y, 3)];
    });
  });
};
// --- Pick-ups ---
const G = { k: INK, w: '#ffffff' }, gem = (a, b, c) => ({ ...G, a, b, c });
const BIT = ['.kkkk.', 'kwaabk', 'kaabbk', 'kabbck', 'kbbcck', '.kkkk.'], SHARD = ['..kk..', '.kwak.', 'kwaabk', 'kaabck', '.kbck.', '..kk..'], DOT = ['.k.', 'kak', 'kbk', '.k.'];
const CELL = ['..kkkk..', '.kccccck', '.kwaabk.', '.kwaabk.', '.kaabbk.', '.kaabbk.', '.kccccck', '..kkkk..'], CROSS = ['..kkkk..', '..kwak..', 'kkkaakkk', 'kwaaaabk', 'kaaaabbk', 'kkkabkkk', '..kbbk..', '..kkkk..'];
const CHIP = ['.k.kk.k.', 'kkkkkkkk', '.kwaabk.', 'kkaccbkk', 'kkaccbkk', '.kaabbk.', 'kkkkkkkk', '.k.kk.k.'];
const three = c => gem(mix(c, '#ffffff', 0.35), c, mix(c, INK, 0.45));
export const PICKUPS = {
  iron: [BIT, three('#c9a27c')], crystal: [SHARD, three('#7fc8ff')], plasma: [BIT, three('#ff7fc0')], dark: [SHARD, three('#b48cff')],
  xp: [DOT, three('#5cff8a')], heal: [CROSS, three('#ff5c6e')], flux: [CELL, { ...three('#7dffb0'), c: '#5d6a86' }], module: [CHIP, { ...three('#ffd76a'), c: '#ffffff' }]
};
// --- Station: 15 pixels per part ---
const SIDE = 15;
const FACE = { core: ['#41ff7a', 'ring'], storage: [PARTS.storage.color, 'box'], turret: [PARTS.turret.color, 'gun'], shield: [PARTS.shield.color, 'ring'], drill: [PARTS.drill.color, 'bolt'], armory: [PARTS.armory.color, 'cross'], medbay: [PARTS.medbay.color, 'plus'], hangar: [PARTS.hangar.color, 'door'], fabricator: [PARTS.fabricator.color, 'dots'], reactor: [PARTS.reactor.color, 'sun'] };
const MARK = {
  ring: (x, y) => { const d = Math.hypot(x, y); return d < 4.500 && d > 2.300 || d < 1.200; }, box: (x, y) => Math.max(Math.abs(x), Math.abs(y)) <= 3 && (Math.abs(x) === 3 || Math.abs(y) === 3 || y === 0), gun: (x, y) => Math.abs(x) <= 1 && y <= 2 || Math.hypot(x, y - 1) < 3.200,
  bolt: (x, y) => Math.abs(x) + y < 4 && y > -4 && Math.abs(x) <= 3 && (y + 6) % 3 !== 0, cross: (x, y) => Math.abs(Math.abs(x) - Math.abs(y)) < 1 && Math.abs(x) < 4, plus: (x, y) => Math.min(Math.abs(x), Math.abs(y)) <= 1 && Math.max(Math.abs(x), Math.abs(y)) <= 4,
  door: (x, y) => Math.abs(x) <= 4 && y >= -2 && y <= 3 && (y + 4) % 2 === 0, dots: (x, y) => Math.abs(x) % 3 === 2 && Math.abs(y) % 3 === 2 || !x && !y, sun: (x, y) => { const d = Math.hypot(x, y); return d < 2.500 || d < 5 && (!x || !y || Math.abs(x) === Math.abs(y)); }
};
export const partImage = (id, dim = false) => keep('part|' + id + dim, () => {
  const [c, m] = FACE[id], h = SIDE >> 1, body = mix('#2a3148', c, 0.16);
  return plot(SIDE, SIDE, (x, y) => {
    const u = x - h, v = y - h, e = Math.min(x, y, SIDE - 1 - x, SIDE - 1 - y), col = !e ? INK : MARK[m](u, v) ? c : e === 1 ? x < h && y < SIDE - 2 || y < h ? mix(body, '#ffffff', 0.35) : mix(body, INK, 0.5) : hash(x, y + 7) < 0.05 ? mix(body, INK, 0.3) : body;
    return dim ? mix(col, INK, 0.55) : col;
  });
});
export const stationImage = parts => keep('station|' + JSON.stringify(parts), () => {
  const c = canvasOf(GRID.w * (SIDE - 1) + 1, GRID.h * (SIDE - 1) + 1), g = c.getContext('2d');
  for (const p of parts) g.drawImage(partImage(p.id), p.x * (SIDE - 1), p.y * (SIDE - 1));
  return c;
});
export const PART_SIZE = SIDE - 1;
// --- Planets in the background ---
export const planetImage = (seed, r, colors) => keep(['planet', seed, r, colors[2]].join('|'), () => {
  const n = r * 2 + 40, c = n / 2, [a, b, d] = colors, belt = hash(seed, 3) < 0.5, tilt = 0.34;
  const tones = [mix(a, '#05060f', 0.75), mix(a, '#05060f', 0.35), mix(a, b, 0.7), b, mix(b, d, 0.6), mix(d, '#ffffff', 0.15)];
  return plot(n, r * 2 + 4, (x, y) => {
    const u = x - c, v = y - r - 2, dist = Math.hypot(u, v), e = Math.hypot(u, (v + u * 0.18) / tilt), ring = belt && e > r * 1.18 && e < r * 1.42 && !(e > r * 1.29 && e < r * 1.32);
    if (ring && (v + u * 0.18 > 0 || dist > r)) return tones[step(0.55 - u / r * 0.2, x, y, 4)];
    if (dist > r) return '';
    const z = Math.sqrt(1 - (dist / r) ** 2), lit = (-u - v * 0.9) / r * 0.6 + z * 0.45, band = noise(u / 26 + 9, (v + u * 0.18) / 7 + 40, 64, seed) - 0.5;
    return tones[step(Math.max(0, Math.min(1, lit + 0.12 + band * 0.45)), x, y, 5)];
  });
});
