// A TRIAL, not used by the game unless the address asks for it: ?look=lights | hulls | roofs, and the second round black | glow | plates | cargo. Ways to make blocks of buildings differ from each other.
// lights: the same green bodies, every room has light and corner marks of its own colour. hulls: every room is made of another material, light stays green. roofs: both, and roofs drawn anew, so that they show what is inside
import { COLORS, RED } from './colors.js';
import { any, beam, box, disc, every, octagon, ring, shaped } from './shapes.js';

// Materials of bodies, from the darkest: K J L M, E = lit edge, F = edge in shade
const ramp = (K, J, L, M, E, F) => ({ K, J, L, M, E, F });
const HULLS = {
  green: ramp('#1a3026', '#234033', '#2c5040', '#376550', '#4d8a6c', '#264536'),
  steel: ramp('#1b2530', '#263545', '#324559', '#415a70', '#64849c', '#263645'),
  ochre: ramp('#2b2416', '#3b311d', '#4d4126', '#645433', '#917a4a', '#3b311e'),
  ceramic: ramp('#36424a', '#54646b', '#6b7c82', '#87989d', '#b4c5c7', '#53636a'),
  olive: ramp('#20241a', '#303626', '#404832', '#545e41', '#7a8659', '#2f3525'),
  copper: ramp('#2a1d15', '#40291c', '#553725', '#704a30', '#a06c45', '#3e291c'),
  violet: ramp('#201b2f', '#2e2645', '#3d335a', '#524573', '#7a69a6', '#2d2644'),
  teal: ramp('#12282c', '#1a393e', '#234c52', '#30636a', '#4b9099', '#1b393e'),
  graphite: ramp('#191d20', '#262c2f', '#343b3f', '#474f54', '#68747a', '#272d30')
};
// [material, light] of every block
const SETS = {
  home: ['green', '#3fdc78'], 'home-middle': ['green', '#3fdc78'], 'home-large': ['green', '#3fdc78'], core: ['green', '#3fdc78'], rig: ['ochre', '#3fdc78'],
  armory: ['olive', '#ff9f45'], garage: ['steel', '#5cc4ff'], hangar: ['steel', '#5cc4ff'], multi: ['green', '#ff9fd0'], lab: ['ceramic', '#8df3ff'], store: ['ochre', '#ffd75a'],
  factory: ['copper', '#ff8b3d'], reactor: ['violet', '#b993ff'], sensor: ['teal', '#4fe6d4'], dish: ['teal', '#4fe6d4'], solar: ['steel', '#6fa8ff'],
  habitat: ['ceramic', '#ffdf9e'], dome: ['green', '#8fe06a'], tank: ['steel', '#5cc4ff'], drill: ['ochre', '#ffd75a'], dock: ['steel', '#5cc4ff'], shield: ['violet', '#b993ff']
};
const setOf = id => SETS[id] ?? ['graphite', '#3fdc78'];   // corridors, turrets and armour
const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

// Things on roofs, the same colours everywhere
const THINGS = {
  D: '#0b1114', W: '#ffdf9e', w: '#a9854c', Y: '#e6b53c', y: '#1f1b12', S: '#d3dedd', s: '#8fa0a3', G: '#74cf62', g: '#429a4c', h: '#28602f', V: '#74bdf0', b: '#2f6fb0', c: '#1c3b62',
  r: '#8f4a31', R: '#c46f4a', t: '#2a7c7b', T: '#51b3ac', o: '#a47d2c', O: '#d6a946', n: '#5d6d74', N: '#8799a0', 1: '#fff0b8', 2: '#ff9d3c', 3: '#b9481c', 4: '#5a2416'
};
const paintOn = d => paint => {   // paint(set): set(letter, x0, y0, x1, y1), pixels from the left top corner, nothing is mirrored
  const rows = d.rows.map(r => [...r]);
  paint((c, x0, y0, x1 = x0, y1 = y0) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (rows[y]?.[x] !== undefined) rows[y][x] = typeof c === 'function' ? c(x - x0, y - y0) ?? rows[y][x] : c; });
  return { ...d, rows: rows.map(r => r.join('')) };
};
const hazard = (u, v) => (u + v) % 6 < 3 ? 'Y' : 'y';
// A container seen from above, lying (long side along x) or standing
const crate = (set, x, y, w, h, light, dark) => { set((u, v) => u === 0 || v === 0 ? light : u === w - 1 || v === h - 1 ? 'D' : (w > h ? u : v) % 3 === 1 ? dark : light, x, y, x + w - 1, y + h - 1); };
const plants = (set, x, y, w, h) => set((u, v) => ['h', 'g', 'G', 'g', 'h', 'h', 'g'][(u * 5 + v * 3 + (u * v) % 4) % 7], x, y, x + w - 1, y + h - 1);

// Roofs drawn anew: [w, h, round, base(tools of shaped()), more(set)]
const ROOFS = {
  store: [32, 32, false, ({ piece }) => { piece(box(0, -13, 13, 13, 1), '#KJ'); piece(box(0, -11, 11, 11), 'D'); }, set => {
    crate(set, 5, 5, 13, 6, 'R', 'r'); crate(set, 19, 5, 8, 6, 'N', 'n');
    crate(set, 5, 12, 6, 9, 'T', 't'); crate(set, 12, 12, 15, 4, 'O', 'o'); crate(set, 12, 17, 9, 4, 'N', 'n'); crate(set, 22, 17, 5, 10, 'R', 'r');
    crate(set, 5, 22, 7, 5, 'O', 'o'); crate(set, 13, 22, 8, 5, 'T', 't');
    set('P', 15, 2, 16, 2); set('P', 15, 29, 16, 29); set('P', 2, 15, 2, 16); set('P', 29, 15, 29, 16);
  }],
  armory: [48, 48, false, ({ piece, fill }) => {
    piece(box(0, -21, 21, 21, 4), '#KKMJ', (u, v, d) => d > 3 && every(6)(u) ? 'L' : null);
    piece(box(0, -17, 18, 1, 1), '#D');
    for (const u of [1, 7, 13]) { piece(box(u, -13, u + 3, -1), 'sS'); fill('P', box(u, -13, u + 3, -12), box(u + 1, -15, u + 2, -14)); fill('n', box(u, -4, u + 3, -3)); }
    piece(box(12, 7, 18, 17, 1), '#KJ');
  }, set => {
    set(hazard, 7, 27, 40, 29);
    for (const [x, y] of [[8, 34], [13, 34], [8, 38]]) { set('O', x, y, x + 3, y + 2); set('o', x, y + 2, x + 3, y + 2); }
    for (let i = 0; i < 3; i++) { set('N', 33 + i * 3, 33, 34 + i * 3, 39); set('P', 33 + i * 3, 33, 34 + i * 3, 33); }
    set((u, v) => { const r = Math.hypot(u - 4.5, v - 4.5); return r > 5 ? undefined : r > 4 ? 'E' : r > 2.6 ? 'M' : r > 1.4 ? 'D' : 'P'; }, 19, 32, 28, 41);
    set('E', 23, 29, 24, 36);
  }],
  hangar: [80, 64, false, ({ piece, fill, dot }) => {
    piece(box(0, -29, 37, -10, 5), '#KKMJL', (u, v, d) => d > 3 && every(7)(u) ? 'M' : null);
    piece(box(22, -18, 37, 29, 4), '#KMJL', (u, v, d) => d > 2 && every(6)(v) ? 'M' : null);
    piece(box(0, -11, 21, 24), 'KD', (u, v) => v > -9 && (u === 14 || every(8, 2)(v) && u < 14) ? 'K' : null);
    piece(ring(0, 6, 10, 11.4), 'S'); fill('S', box(3, 1, 4, 11), box(0, 6, 3, 7));
    piece(box(0, -26, 14, -15, 2), 'KcbV', (u, v, d) => d && every(5, 2)(u) ? 'c' : null);
    for (const v of [-9, -1, 7, 15, 22]) fill('P', box(18, v, 19, v + 1));
    piece(box(26, -12, 33, 0, 1), '#D'); piece(box(26, 6, 33, 18, 1), '#KJ', (u, v, d) => d && every(3)(v) ? 'M' : null);
    dot('P', [29, 24], [30, 24], [31, 24]);
  }, set => {
    set(hazard, 19, 54, 60, 55);
    crate(set, 8, 21, 6, 4, 'O', 'o'); crate(set, 8, 26, 6, 5, 'T', 't'); crate(set, 66, 21, 6, 6, 'R', 'r'); set('V', 67, 29, 71, 30);
  }],
  lab: [48, 48, false, ({ piece, fill, dot }) => {
    piece(box(0, -21, 21, 21, 6), '#MMLJ', (u, v, d) => d > 3 && every(7, 3)(v) ? 'L' : null);
    piece(disc(0, -3, 13), 'EKc'); fill('b', ring(0, -3, 7.5, 9)); fill('P', ring(0, -3, 4.6, 5.4), disc(0, -3, 1.6));
    fill('V', beam(0, -3, 7, -10, 0.5), beam(0, -3, 7, 4, 0.5));
    piece(box(0, 12, 9, 18, 1), 'EK');
    dot('P', [20, -1], [20, 0]);
  }, set => {
    set('S', 15, 13, 17, 13); set('S', 14, 14, 15, 15); set('S', 13, 16, 13, 17);
    plants(set, 16, 37, 6, 4); set('P', 24, 37, 24, 40); set('V', 26, 37, 26, 40); set('2', 28, 37, 28, 40); set('G', 30, 37, 30, 40);
    for (const [x, y] of [[5, 10], [38, 10], [5, 33], [38, 33]]) { set('K', x, y, x + 4, y + 5); set('P', x + 1, y + 1, x + 3, y + 1); set('V', x + 1, y + 3, x + 2, y + 3); }
  }],
  factory: [80, 48, false, ({ piece, fill, dot }) => {
    piece(box(0, -21, 37, 21, 6), '#KKMJL', (u, v, d) => d > 3 && every(8, 4)(u) ? 'M' : null);
    piece(box(0, -14, 13, 14, 3), '#D4'); fill('3', box(0, -9, 8, 9)); fill('2', box(0, -7, 5, 7)); fill('1', box(0, -5, 2, 5)); fill('K', ...[-6, 0, 6].map(v => box(0, v, 12, v)));
    for (const v of [-10, 10]) { piece(disc(25, v, 6), 'EMK'); fill('3', disc(25, v, 2.4)); fill('2', disc(25, v, 1.2)); }
    piece(box(14, -2, 35, 3), 'ED'); 
    dot('P', [33, -8], [33, -7], [33, 8], [33, 9]);
  }, set => {
    for (const [x, c] of [[6, 'O'], [11, 'N'], [17, 'O'], [22, 'N'], [57, 'S'], [63, 'S'], [69, 'S']]) set(c, x, 23, x + 2, 25);
    set(hazard, 28, 7, 51, 8); set(hazard, 28, 40, 51, 41);
  }],
  reactor: [48, 48, true, ({ piece, fill, dot }) => {
    piece(box(0, 0, 21, 9, 2), '#KM', (u, v, d) => d > 1 && every(4, 1)(u) ? 'E' : null);
    piece(disc(0, 0, 18), '#KKMJ'); piece(ring(0, 0, 13, 15), 'ML');
    piece(disc(0, 0, 11), 'EDDK'); fill('M', ring(0, 0, 7, 7.6)); fill('E', disc(0, 0, 5.4)); fill('P', disc(0, 0, 4)); fill('S', disc(0, 0, 1.8));
    fill('P', beam(8, 8, 10, 10, 0.8), box(18, 0, 20, 1));
  }, () => {}],
  sensor: [32, 32, true, ({ piece, fill }) => { piece(box(0, 0, 13, 5, 1), '#KM'); piece(disc(0, 0, 11), 'EKMJ', (u, v, d) => d > 1 && v === 0 ? 'M' : null); fill('P', ring(0, 0, 8.6, 9)); fill('S', disc(12, 0, 1)); }, () => {}],
  // Four bays: a garden, a pool, a dining room and a court
  multi: [48, 48, false, ({ piece, fill, dot }) => {
    piece(box(0, -21, 21, 21, 4), '#KKMJ');
    for (const v of [-17, 4]) piece(box(4, v, 17, v + 13, 1), 'ED');
    piece(disc(0, 0, 5), '#KM'); fill('P', disc(0, 0, 2));
    dot('P', [20, 0], [0, -19], [0, 19]);
  }, set => {
    plants(set, 8, 8, 11, 11); set('w', 13, 8, 13, 18); set('w', 8, 13, 18, 13);
    set((u, v) => u === 0 || v === 0 || u === 11 || v === 11 ? 'S' : (u + v * 2) % 7 === 0 ? 'V' : 'b', 29, 8, 40, 19);
    set('4', 8, 29, 18, 39); for (const [x, y] of [[9, 30], [15, 30], [9, 36], [15, 36]]) { set('W', x, y, x + 2, y + 2); set('w', x, y + 2, x + 2, y + 2); }
    set((u, v) => u === 0 || v === 0 || u === 11 || v === 11 || v === 5 || v === 6 && u === 5 ? 'S' : Math.abs(Math.hypot(u - 5.5, v - 5) - 2.5) < 0.6 ? 's' : 'r', 29, 29, 40, 40);
  }],
  habitat: [48, 32, false, ({ piece, fill }) => {
    piece(box(0, -13, 21, 13, 4), '#MLJ', (u, v, d) => d > 2 && every(5)(v) ? 'L' : null); fill('K', box(0, -2, 18, 1));
    for (const u of [3, 9, 15]) for (const v of [-9, 5]) { fill('w', box(u, v, u + 3, v + 3)); fill('P', box(u, v, u + 2, v + 2)); }
  }, set => { plants(set, 6, 14, 14, 4); plants(set, 28, 14, 14, 4); }],
  dome: [32, 32, true, ({ piece }) => { piece(octagon(13, 1.7), '#KM'); piece(disc(0, 0, 10), 'Eh'); }, set => {
    set((u, v) => { const r = Math.hypot(u - 9.5, v - 9.5); return r > 9.4 ? undefined : u === 9 || u === 10 || v === 9 || v === 10 ? 'E' : ['h', 'g', 'G', 'g', 'h', 'h', 'g'][(u * 5 + v * 3 + (u * v) % 4) % 7]; }, 6, 6, 25, 25);
    set('S', 10, 9, 12, 9); set('S', 9, 10, 9, 11);
  }],
  tank: [32, 32, true, ({ piece, fill }) => { piece(disc(0, 0, 13), 'EMJL'); fill('c', ring(0, 0, 6, 9)); fill('b', ring(0, 0, 6.8, 8)); piece(disc(0, 0, 4), '#K'); fill('S', disc(0, 0, 1)); fill('P', box(11, 0, 11, 2)); }, () => {}],
  solar: [48, 32, false, ({ piece, fill }) => { piece(box(0, -14, 1, 13), 'E'); piece(box(3, -13, 21, 6), 'Eb', (u, v) => every(6, 3)(u) || every(5, -13)(v) ? 'c' : null); piece(box(0, 5, 7, 13, 2), '#KJ'); fill('P', box(0, 9, 2, 9)); }, set => { for (let i = 0; i < 6; i++) { set('V', 5 + i, 8 - i); set('V', 29 + i, 8 - i); set('V', 13 + i, 17 - i); set('V', 37 + i, 17 - i); } }],
  tube: [16, 16, false, ({ piece, fill }) => { piece(box(0, -7, 3, 7), '#MM'); fill('K', box(0, -6, 1, 6)); fill('W', box(0, -1, 0, 0)); }, () => {}],
  tee: [16, 16, true, ({ piece, fill }) => { piece(octagon(5, 1.6), '#MM'); fill('K', disc(0, 0, 2.4)); fill('W', box(0, 0, 0, 0)); }, () => {}],
  cross: [16, 16, true, ({ piece, fill }) => { piece(octagon(5, 1.6), '#MM'); fill('K', disc(0, 0, 2.4)); fill('W', box(0, 0, 0, 0)); }, () => {}],
  bend: [16, 16, true, ({ piece, fill }) => { piece(octagon(4, 1.6), '#MM'); fill('K', disc(0, 0, 1.6)); }, () => {}]
};
// Only something added to the drawing that is there
const home = (half, top) => set => {
  for (const s of [0, 1]) {
    const at = (c, u0, v0, u1, v1) => s ? set(c, 56 + u0, 56 + v0, 56 + u1, 56 + v1) : set(c, 55 - u1, 56 + v0, 55 - u0, 56 + v1);
    at(hazard, half + 1, top + 4, half + 2, 47);
    if (half > 31) continue;
    for (const v of [-3, 15]) { at('w', 39, v + 1, 45, v + 9); at('W', 39, v + 1, 45, v + 3); at('W', 39, v + 6, 45, v + 8); }
    at('S', 14, -51, 27, -51);
  }
  if (half > 31) return;
  for (const x of [28, 76]) { set('c', x, 9, x + 7, 14); set('b', x + 1, 10, x + 6, 13); set('V', x + 1, 10, x + 2, 11); }
};
const ADDED = { home: home(30, -26), 'home-middle': home(38, -32), 'home-large': home(47, -40) };
for (const id of ['tower-gatling', 'tower-cannon', 'tower-missile', 'tower-rail']) ADDED[id] = (set, d) => { const n = d.w; set((x, y) => { if (d.rows[y][x] === '.') return; const r = Math.max(Math.abs(x - n / 2 + 0.5), Math.abs(y - n / 2 + 0.5)); return r > n / 2 - 5 && r < n / 2 - 3 && 'KM'.includes(d.rows[y][x]) ? hazard(x, y) : undefined; }, 0, 0, n - 1, n - 1); };

function lights(d, [, light]) {   // corner marks
  const { w, h, rows } = d, solid = (x, y) => (rows[y]?.[x] ?? '.') !== '.';
  let l = w, t = h, r = 0, b = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (solid(x, y)) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  const inside = (x, y, n) => { for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.abs(i) + Math.abs(j) <= n && !solid(x + i, y + j)) return false; return true; }, arm = Math.max(5, Math.min(w, h) >> 2);
  const marked = w < 20 ? rows : rows.map((row, y) => [...row].map((c, x) => solid(x, y) && inside(x, y, 1) && !inside(x, y, 3) && Math.min(x - l, r - x) < arm + 2 && Math.min(y - t, b - y) < arm + 2 ? 'Q' : c).join(''));
  const tint = Object.fromEntries('KJLMEF'.split('').map(k => [k, blend(COLORS[k], light, k === 'K' ? 0.06 : 0.1)]));
  return { ...d, main: light, rows: marked, colors: { ...tint, P: light, Q: blend(COLORS.K, light, 0.7) } };
}
function dress(look, d) {
  const id = d.id.replace('block-', ''), set = id === 'link' ? ['graphite', '#3fdc78'] : id.startsWith('home-roof') ? ['green', '#3fdc78'] : id === 'sensor-dish' ? SETS.sensor : setOf(id);
  if (look === 'lights') return id.startsWith('home') || id === 'link' ? d : lights(d, set);
  if (look === 'hulls') return { ...d, colors: { ...d.colors, ...HULLS[set[0]] } };
  const own = ROOFS[id], glass = id.startsWith('home-roof') ? { G: d.colors.G } : {};
  let next = own ? { ...d, ...shaped(own[0], own[1], own[2], own[3]) } : d;
  if (own || ADDED[id]) next = paintOn(next)(s => (own ? own[4] : ADDED[id])(s, next));
  const body = { ...HULLS[set[0]], P: set[1], ...glass }, used = new Set(next.rows.join('') + 'P');   // P also where nothing glows, a plan finds the colour to paint by it
  return { ...next, main: set[1], colors: Object.fromEntries([...used].filter(c => c !== '.').map(c => [c, body[c] ?? THINGS[c]])) };
}
// --- The second round: the drawings of today, one nearly black body for all of them, nothing blinks and nothing is striped
const BLACK = ramp('#0e1215', '#161b20', '#1e242a', '#2b323a', '#4b5660', '#1a2025');
// Quiet light of rooms, less rich than in the first round
const QUIET = { armory: '#d08a4e', hangar: '#5b9fc4', garage: '#5b9fc4', lab: '#a9d3d8', store: '#c9a94f', factory: '#cf7440', reactor: '#9a7fd0', sensor: '#4fb5aa', 'sensor-dish': '#4fb5aa', solar: '#5c86c4', habitat: '#d0b27c', tank: '#5b9fc4', multi: '#3fdc78', dome: '#7dba5c' };
const quiet = id => QUIET[id] ?? '#3fdc78';
// One thing on the roof of a room that says what it is, drawn into its own shapes: paint(set)
const crates = set => {
  set('D', 4, 4, 27, 27);
  crate(set, 5, 5, 13, 6, 'R', 'r'); crate(set, 19, 5, 8, 6, 'N', 'n'); crate(set, 5, 12, 6, 9, 'T', 't'); crate(set, 12, 12, 15, 4, 'O', 'o');
  crate(set, 12, 17, 9, 4, 'N', 'n'); crate(set, 22, 17, 5, 10, 'R', 'r'); crate(set, 5, 22, 7, 5, 'O', 'o'); crate(set, 13, 22, 8, 5, 'T', 't');
};
const swap = (map, x0, y0, x1, y1) => (set, d) => set((u, v) => map[d.rows[y0 + v][x0 + u]], x0, y0, x1, y1);   // other letters in a part of the drawing
const both = (...all) => (set, d) => all.forEach(f => f(set, d));
const CARGO = {
  store: crates,
  armory: both(swap({ M: 'n', J: 'N', L: 'S', P: 'R' }, 6, 7, 41, 21)),                                            // rockets in their racks
  hangar: swap({ J: 'm', K: 'D' }, 26, 24, 53, 55),                                                        // the floor
  factory: (set, d) => { swap({ K: '4', J: '4', M: '3', L: '3', P: '2' }, 29, 13, 50, 34)(set, d); },              // the furnace
  lab: (set, d) => set((u, v) => { const r = Math.hypot(u - 11.5, v - 11.5); return r > 11 ? undefined : d.rows[10 + v][12 + u] === 'P' ? 'S' : { K: 'c', M: 'b', L: 'V', J: 'c' }[d.rows[10 + v][12 + u]]; }, 12, 10, 35, 33),   // the glass
  solar: swap({ K: 'c', M: 'b' }, 0, 0, 47, 21),
  dome: (set, d) => set((u, v) => Math.hypot(u - 9.5, v - 9.5) > 9 ? undefined : { J: 'h', L: 'g', K: 'h' }[d.rows[6 + v][6 + u]], 6, 6, 25, 25),
  reactor: (set, d) => set((u, v) => { const r = Math.hypot(u - 23.5, v - 23.5); return r > 12.4 || r < 8.6 ? undefined : 'q'; }, 0, 0, 47, 47)
};
Object.assign(THINGS, { q: '#3d335a', m: '#35414a', R: '#a85f42', r: '#7a402d', O: '#b58f3f', o: '#8a6926', T: '#43918b', t: '#246a69', N: '#75868d', n: '#4f5d64', S: '#b4c0c0', V: '#5f9cc7', b: '#295f93', c: '#182f4d', g: '#38803f', 2: '#e08a3c', 3: '#8f3d1c', 4: '#3c1a12' });
function second(look, d) {
  const id = d.id.replace('block-', ''), glass = id.startsWith('home-roof') ? { G: d.colors.G } : {};
  const light = look === 'black' || look === 'cargo' ? '#3fdc78' : quiet(id);
  // tinted: the frame stays black, only the plates inside take a hint of the room
  const own = SETS[id === 'sensor-dish' ? 'sensor' : id] ?? null, body = look === 'plates' && own ? { ...BLACK, L: HULLS[own[0]].J, M: HULLS[own[0]].L } : BLACK;
  let next = d;
  if (look === 'cargo' && CARGO[id]) next = paintOn(d)(set => CARGO[id](set, d));
  const all = { ...THINGS, ...body, P: light, ...glass }, used = new Set(next.rows.join('') + 'P');
  return { ...next, main: light, colors: Object.fromEntries([...used].filter(c => c !== '.').map(c => [c, all[c]])) };
}
const FIRST = ['lights', 'hulls', 'roofs'], SECOND = ['black', 'glow', 'plates', 'cargo'];
export const LOOK = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('look') ?? '';
export const dressed = list => FIRST.includes(LOOK) ? list.map(d => dress(LOOK, d)) : SECOND.includes(LOOK) ? list.map(d => second(LOOK, d)) : list;
// The same materials worn by the enemy, colour by colour: rusted, but still told apart
export const ENEMY = !['hulls', 'roofs', ...SECOND].includes(LOOK) ? {} : { ...Object.fromEntries(Object.entries(BLACK).map(([k, c]) => [c, blend(c, RED[k], 0.25)])), ...Object.fromEntries(Object.entries(HULLS).flatMap(([id, h]) => Object.entries(h).map(([k, c]) => [c, blend(c, RED[k], id === 'green' ? 0.85 : 0.62)]))), ...Object.fromEntries(Object.values(THINGS).map(c => [c, blend(c, '#5a2a24', 0.3)])) };
