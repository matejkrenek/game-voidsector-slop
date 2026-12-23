// The films of an execution, each cut to its own song, which all have the same plan of bars (execution.js plays them). A film says where everybody is and what the camera sees, chance chooses the side, the tilt, the order and the shots, so that none is twice the same.
// { id, name, song (situation of the music), stage(f): { victim(c): [x, y, rot], place(i, c): [x, y, rot, or none = facing the victim], cuts: [[until, shot]], late(i): how long after the first shot the ship i begins } }
//   f = { n (ships, 0 is the player), far (how near they may come), gap (between two of them), home: [x, y] of the victim, turn: its rotation, side: the angle from which the player comes, rnd(a, b), any(list) }
//   All times are those of the original cut, whatever the table Cutscenes says: execution.js runs them faster or slower.
//   c = seconds of the game: those of the film, but it runs slowly in slow motion. A shot: (k: 0 to 1 how much of it is over, c, see) => [x, y, zoom], see = the helpers in cameras()
export const BAR = 240 / 72;   // seconds of one bar of the music
export const T = { line: 3, words: 4, row: 9.6, aim: 13.1, fire: 15.1, all: 15.6, close: 15.95, end: BAR * 5, last: 19, fade: 21.8, out: 23.3 };   // when what happens, in seconds of the film
const BANG = T.fire + (T.end - T.fire) * 0.4;   // the explosion in seconds of the game
const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, part = (t, a, b) => ease((t - a) / (b - a)), turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// Gives one after another in a random order, all of them before any comes again
export function dealer(list) {
  let deck = [], shown = null;
  return () => { if (!deck.length) { deck = [...list].sort(() => Math.random() - 0.5); if (deck.at(-1) === shown) deck.unshift(deck.pop()); } return shown = deck.pop(); };
}
const middle = i => Math.ceil(i / 2) * (i % 2 ? 1 : -1);   // 0, 1, -1, 2, -2…
const polar = ([x, y], a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
const across = (f, a, along, side) => [f.home[0] + Math.cos(a) * along - Math.sin(a) * side, f.home[1] + Math.sin(a) * along + Math.cos(a) * side];
// Slowly turns to where they are while it speaks
const facing = (f, a) => c => [...f.home, f.turn + turnTo(f.turn, a) * part(c, T.words + 0.5, T.row)];

// Rows on an arc around the victim: [{ a, r }]
function arc(f, wide) {
  const all = [];
  for (let row = 0; all.length < f.n; row++) { const r = f.far + row * f.gap, step = f.gap / r, one = Math.floor(wide / step) * 2 + 1; for (let i = 0; i < one && all.length < f.n; i++) all.push({ r, a: middle(i) * step }); }
  return all;
}

// What a camera can do. close = how much closer than usual it is (table Cutscenes). now(c) = { victim: [x, y, rot], ships: [[x, y]] }
export function cameras({ f, view, now, ahead, close }) {
  // Everything in the list in the free picture between the film bars
  function fit(list, room = 34, most = 2.2) {
    const xs = list.map(p => p[0]), ys = list.map(p => p[1]), l = Math.min(...xs) - room, r = Math.max(...xs) + room, t = Math.min(...ys) - room, b = Math.max(...ys) + room;
    return [(l + r) / 2, (t + b) / 2, clamp(Math.min(view.w / (r - l), view.h * 0.64 / (b - t)), 0.6, most)];
  }
  const all = c => { const { victim, ships } = now(c); return [victim, ...ships]; }, near = ([x, y, z], k) => [x, y, z * k];
  // The victim, off the middle towards where it looks
  const face = (from, to, off = 22) => (k, c) => { const { victim: [x, y] } = now(c), a = ahead(c); return [x + Math.cos(a) * off * (1 - k * 0.35), y + Math.sin(a) * off * (1 - k * 0.35), mix(from, to, k) * close]; };
  const ship = (i, from, to) => (k, c) => { const { victim, ships } = now(c), [x, y] = ships[i % ships.length], a = Math.atan2(victim[1] - y, victim[0] - x); return [x + Math.cos(a) * 14, y + Math.sin(a) * 14, mix(from, to, k) * close]; };
  const see = {
    fit, face, ship,
    wide: (from = 1, to = 1.1) => (k, c) => near(fit(all(c)), mix(from, to, k)),
    pair: (i, zoom = 2.6) => (k, c) => { const { victim, ships } = now(c); return near(fit([victim, ships[i % ships.length]], 26, zoom), mix(1, 1.1, k)); },
    // Along the ships in the given order
    pan: (order, zoom = 2.8) => (k, c) => { const { ships } = now(c), at = ease(k) * (order.length - 1), i = Math.min(order.length - 2, Math.floor(at)); if (order.length < 2) return ship(order[0], 2.6, 3.2)(k, c); const [ax, ay] = ships[order[i]], [bx, by] = ships[order[i + 1]]; return [mix(ax, bx, at - i), mix(ay, by, at - i), zoom * close]; },
    // Several cuts in the time of one
    cut: list => (k, c) => { const i = Math.min(list.length - 1, Math.floor(k * list.length)); return list[i](k * list.length - i, c); }
  };
  const some = () => Array.from({ length: Math.min(3, f.n) }, (_, i) => i).map(i => i === 0 ? 0 : 1 + Math.floor(f.rnd(0, f.n - 1)));
  // The words and the end are filmed in several ways in all films
  see.words = () => f.any([
    face(3, 3.8), face(3.9, 3.2, 14), see.cut([face(2.8, 3.2), ship(some().at(-1), 3, 3.2), face(3.6, 3.9, 12)]),
    ...(f.n > 1 ? [see.cut([see.pair(some().at(-1)), face(3.4, 3.9)])] : [])
  ]);
  see.crew = () => f.n > 2 ? see.cut(some().map(i => ship(i, 2.8, 3.2))) : ship(0, 2.6, 3.3);
  see.hit = face(2.7, 2.7, 24);
  see.after = () => { const to = f.rnd(1.3, 1.8), side = f.rnd(-26, 26); return f.any([
    (k, c) => { const { victim: [x, y] } = now(c), a = ahead(c), e = 1 - (1 - k) ** 2; return [x + Math.cos(a) * mix(24, 38, e), y + Math.sin(a) * mix(24, 38, e), mix(2.7 * close, to, e)]; },
    (k, c) => { const { victim: [x, y] } = now(c), a = ahead(c); return [x + Math.cos(a) * 24 * (1 - k), y + Math.sin(a) * 24 * (1 - k) + side * k, mix(2.7 * close, 2.1, ease(k))]; },
    // Last, somebody who looks on
    see.cut([face(2.7, 2.2, 24), (k, c) => { const { victim } = now(c), i = Math.min(f.n - 1, 1), s = now(c).ships[i]; return near(fit([victim, s], 44, 2.3), mix(1.1, 0.95, k)); }])
  ]); };
  return see;
}

export const FILMS = [
  // They stand in a line in front of the victim
  { id: 'wall', name: 'Firing line', song: 'betrayal', stage(f) {
    const a = f.side + f.rnd(-0.3, 0.3), spots = arc(f, 1.35), order = spots.map((_, i) => i).filter(i => spots[i].r < f.far + 1).sort((p, q) => spots[p].a - spots[q].a);
    if (f.rnd(0, 1) < 0.5) order.reverse();
    return { victim: facing(f, a), place: i => polar(f.home, a + spots[i].a, spots[i].r), late: () => f.rnd(0, 0.35),
      cuts: see => [[T.row, see.words()], [T.aim, f.any([see.pan(order), see.pan(order), see.crew()])], [T.close, f.any([see.wide(1, 1.12), see.pair(0, 2)])]] };
  } },
  // They circle around it, then stop and turn their guns inwards
  { id: 'ring', name: 'The circle', song: 'requiem', stage(f) {
    const way = f.any([1, -1]), inner = Math.max(f.far - 12, Math.min(f.n, 12) * f.gap / TAU), start = f.side + f.rnd(-0.5, 0.5), speed = f.rnd(0.24, 0.36) * way, stop = T.aim + 0.5;
    const spun = c => { const left = Math.max(0, stop - c), slow = 1.6; return left > slow ? -speed * (left - slow / 2) : -speed * left * left / slow / 2; };   // slows down at the end
    const at = (i, c) => { const row = Math.floor(i / 12), n = Math.min(12, f.n - row * 12); return polar(f.home, start + (i % 12) / n * TAU + spun(c) * (row % 2 ? -1 : 1), inner + row * f.gap); };
    return { victim: c => [...f.home, f.turn + turnTo(f.turn, start) * part(c, 3, 6) + spun(Math.max(c, 6)) - spun(6)], place: at, late: () => f.rnd(0, 0.3),
      cuts: see => [[T.row, see.words()], [T.aim, f.any([see.wide(0.95, 1.15), see.crew()])], [T.close, see.wide(1.1, 1.25)]] };
  } },
  // It is let go. It nearly believes it
  { id: 'escape', name: 'Let go', song: 'mercy', stage(f) {
    const a = f.side + f.rnd(-0.3, 0.3), top = f.rnd(120, 150), go = 10.2, back = a + Math.PI, weave = f.rnd(8, 15), rhythm = f.rnd(1.8, 2.4);
    const free = s => s <= 0 ? 0 : top * (s - (1 - Math.exp(-1.2 * s)) / 1.2), fast = s => top * (1 - Math.exp(-1.2 * s)), whole = BANG - go;
    const gone = c => c < BANG ? free(c - go) : free(whole) + fast(whole) * (1 - Math.exp(-1.2 * (c - BANG))) / 1.2;   // after the shots everything slows down
    const lead = c => 75 * part(c, 10.4, 12.7) * (1 - part(c, 12.7, 14.9));   // they wait a moment before they follow
    const rows = i => { const row = Math.floor(i / 7), j = middle(i % 7); return [f.far + Math.abs(j) * 15 + row * f.gap, j * f.gap]; };
    const look = facing(f, a), way = f.any([1, -1]);
    return {
      victim(c) { const w = weave * Math.sin((c - go) * rhythm) * part(c, 11, 12.5), [x, y] = across(f, a, -gone(c), w); return [x, y, look(c)[2] + way * Math.PI * part(c, 9.7, 11) + Math.cos((c - go) * rhythm) * 0.25 * part(c, 11, 12.5)]; },
      place(i, c) { const [along, side] = rows(i); return [...across(f, a, along + lead(c) - gone(c), side), ...(c > 10.4 ? [back] : [])]; }, late: () => f.rnd(0, 0.35),
      cuts: see => [[T.row, see.words()], [11.7, f.any([see.wide(1.1, 1), see.face(2.4, 1.7, 0)])], [T.aim, f.any([see.crew(), see.ship(0, 2.4, 2.8)])], [T.close, f.any([see.wide(1, 1.15), see.pair(0, 2.2)])]]
    };
  } },
  // It has to fly between two rows of them to the player at the end
  { id: 'corridor', name: 'Between the rows', song: 'march', stage(f) {
    const a = (Math.cos(f.side) < 0 ? Math.PI : 0) + f.rnd(-0.16, 0.16), crew = f.n - 1, long = Math.min(5, Math.ceil(crew / 2)), step = f.gap + 6, half = f.gap * 0.5 + 26, trip = Math.max(60, long * step), end = trip + f.far * 0.95, one = f.any([1, -1]);
    const gone = c => trip * part(c, 9.7, 15);
    return {
      victim(c) { const [x, y] = across(f, a, gone(c), 0), turned = facing(f, a)(c)[2]; return [x, y, turned + Math.sin(c * 1.3) * 0.06 * part(c, 10, 11)]; },
      place(i) { if (!i) return across(f, a, end, 0); const j = i - 1, pair = Math.floor(j / 2) % 5, row = Math.floor(j / 10); return across(f, a, 26 + pair * step, (j % 2 ? 1 : -1) * one * (half + row * f.gap)); },
      late: i => 0.05 + (long - 1 - Math.floor((i - 1) / 2) % 5) * 0.07,   // from those next to it backwards
      cuts: see => [[T.row, see.words()], [T.aim, f.any([see.face(2.3, 2.7, 18), see.cut([see.wide(1, 1.08), see.face(2.6, 2.9, 14)])])], [T.close, f.any([see.pair(0, 2.2), see.wide(1.05, 1.2)])]]
    };
  } },
  // They fly over it one after another, then all come back shooting
  { id: 'dive', name: 'The dive', song: 'descent', stage(f) {
    const a = f.side + f.rnd(-0.25, 0.25), from = f.far + 48, order = Array.from({ length: f.n }, (_, i) => i).sort(() => f.rnd(-1, 1)), begins = i => 9.7 + (f.n > 1 ? order.indexOf(i) / (f.n - 1) * 1.9 : 0.6), long = 1.35;
    const side = i => { const j = middle(i % 7); return [j * f.gap, Math.floor(i / 7) * f.gap + Math.abs(j) * 9]; }, speed = 122, turnBack = 14.95;
    const flown = c => { const s = Math.max(0, c - turnBack), slow = 2; return s < slow ? speed * Math.min(s, slow) : speed * (slow + (1 - Math.exp(-1.5 * (s - slow))) / 1.5); };
    return {
      victim: c => [...f.home, f.turn + turnTo(f.turn, a) * part(c, T.words + 0.5, T.row) + Math.PI * f.way * part(c, 11.4, 13.4)],
      place(i, c) {
        const [wide, deep] = side(i), k = part(c, begins(i), begins(i) + long), over = Math.sin(Math.PI * k), r = from + deep;   // closer together over the victim
        if (c > turnBack) return [...across(f, a, -r + flown(c), wide), a];
        const [x, y] = across(f, a, mix(r, -r, k), wide * (1 - 0.5 * over) + (wide ? 0 : 20 * over));
        return k > 0 && k < 0.97 ? [x, y, a + Math.PI] : [x, y];
      },
      late: () => f.rnd(-0.2, 0.2), passes: i => begins(i) + long * 0.42,
      cuts: see => [[T.row, see.words()], [T.aim, f.any([see.face(1.9, 2.2, 0), see.wide(1.2, 1.3)])], [T.close, see.wide(1, 1.15)]]
    };
  } }
];
