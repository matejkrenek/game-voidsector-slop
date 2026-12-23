// How ships are destroyed: the ship breaks into pieces of its own picture. There are several ways (KINDS), one is drawn by chance, numbers are in the Database, table Explosions of ships (data/blasts.js).
// play() takes over the picture of the ship at once, so whoever calls it stops drawing the ship. A way may take a while before the main explosion; until then the hull still flies on
import { createPool, effectOf, rowOf, rowsOf } from 'engine';
import { createChance } from './chance.js';
import { shatter, shattered } from './shatter.js';

const LARGE = 24, PATIENT = 1.4;   // the radius from which a ship is a large one, how many times longer it takes such one to explode
const LIFE = [1.3, 2.8], FADE = 0.6, COOLS = 0.75;   // how long a piece is seen, how long it fades (s), how fast it cools
const GAP = 0.13;   // seconds between further explosions of a large ship
const HOT = '#ff8a3c', WHITE = '#fff4dc';
const { PI } = Math, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), between = (a, b) => a + Math.random() * (b - a), side = () => Math.random() < 0.5 ? -1 : 1;
export const blastRows = () => rowsOf('blasts').filter(r => KINDS[r.id]);
export const blastSounds = () => [...new Set(['blast', 'blast-pop', 'blast-snap', ...blastRows().map(r => r.effect)].map(id => effectOf(id)?.sound).concat('explosion-large', blastRows().map(r => r.begins)).filter(Boolean))];

// How many pieces a ship of the radius r is broken into
const countOf = (r, cut) => cut ? clamp(Math.round(r * 0.8), 8, 40) : clamp(Math.round(5 + r / 3), 7, 24);
// Breaks a ship ahead in every way it can blow up, a chore
export function* shatterAhead(gfx, sprite, r) { for (const cut of new Set(Object.values(KINDS).map(k => k.cut))) yield* shattered(gfx, sprite, countOf(r, cut), cut); }

// Each: cut = how the picture is broken ('pieces'), begin(w, api), step(w, dt, k: 0 to 1 until the end, api), end(w, api), draw(g, w, x, y, k), after = how long it goes on after its main explosion (s), instant = it can also explode at once, without what comes before
const KINDS = {
  burst: { instant: true, end(w, { boom, scatter }) { boom(w); scatter(w); } },
  // Small explosions run along the hull from the engines and tear it apart
  chain: {
    begin(w) { w.pieces.sort((a, b) => a.x - b.x + between(-6, 6)); w.pops = Math.min(w.pieces.length - 2, Math.round(3 + w.r / 7)); w.done = 0; },
    step(w, dt, k, { pop, at, release }) {
      while (w.done < w.pops && k > (w.done + 0.3) / w.pops) {
        const p = w.pieces.shift(), [x, y] = at(w, p.x, p.y), d = Math.hypot(x - w.x, y - w.y) || 1;
        w.done++;
        pop(w, x, y, between(0.8, 1.3));
        release(w, p, 0.8);
        w.spin += between(-1.4, 1.4); w.vx -= (x - w.x) / d * 14; w.vy -= (y - w.y) / d * 14;
        w.heat = 1;
      }
    },
    end(w, { boom, scatter }) { boom(w, 1.15); scatter(w, 1.1); }
  },
  // The core shines through the hull, everything is drawn in and then thrown away. Little is left
  core: {
    instant: true,
    step(w, dt, k, { shake }) { w.heat = Math.max(w.heat, k * k); w.spin += dt * 2 * Math.sign(w.spin || 1); w.shrink = 1 - 0.45 * clamp((k - 0.86) / 0.14) ** 2; shake(w, dt * 1.2 * k); },
    end(w, { boom, scatter, crumble }) { boom(w, 1.1); const rest = w.pieces.splice(4); for (const p of rest) crumble(w, p, [60, 190], [WHITE, '#ffd08a', HOT, w.accent]); scatter(w, 1.2); },
    draw(g, w, x, y, k) {
      const { r } = w, end = clamp((k - 0.86) / 0.14), out = k * (1 - end);
      g.glow(x, y, r * (0.8 + 1.9 * out), HOT, { alpha: 0.75 * k });
      g.glow(x, y, r * (0.3 + 0.7 * k) * (1 - 0.7 * end), '#ffffff', { alpha: k });
      for (let i = 0; i < 7; i++) {   // light leaks out through cracks
        const a = w.turn + i * 2.4 + w.t * (i % 2 ? 0.7 : -0.5), open = clamp(k * 1.6 - i * 0.1), long = r * (0.7 + 2.1 * open) * (1 - end), wide = Math.max(1, w.r / 14);
        if (open > 0) { g.line(x, y, x + Math.cos(a) * long, y + Math.sin(a) * long, HOT, { width: wide * 3, alpha: 0.35 * open, add: 1 }); g.line(x, y, x + Math.cos(a) * long * 0.8, y + Math.sin(a) * long * 0.8, WHITE, { width: wide, alpha: 0.9 * open, add: 1 }); }
      }
      for (const n of [0, 0.5]) { const q = (k * 2.2 + n) % 1; g.ring(x, y, r * (3 - 2.6 * q), WHITE, { alpha: 0.6 * q * k, add: 1 }); }
    }
  },
  // The hull cracks and its parts drift away from each other, each explodes by itself
  split: {
    after: 1.5,
    end(w, { snap, part }) {
      const n = w.large && w.pieces.length > 8 ? 3 : 2, cracks = n === 3 ? [-w.w * between(0.12, 0.2), w.w * between(0.12, 0.2)] : [w.w * between(-0.12, 0.1)], groups = Array.from({ length: n }, () => []);
      for (const p of w.pieces) groups[cracks.filter(c => p.x > c).length].push(p);
      for (const c of cracks) snap(w, c);
      const way = side();
      groups.forEach((pieces, i) => { if (pieces.length) part(w, pieces, { along: i - (n - 1) / 2, way, edge: cracks[Math.min(i, n - 2)], time: 0.75 + 0.7 * ((i + (way > 0 ? 1 : 0)) % n) / (n - 1) }); });
    }
  },
  half: {   // one of those parts
    step(w, dt, k, { burn }) { burn(w, w.edge, dt, 1); },
    end(w, { boom, scatter }) { boom(w, 0.75); scatter(w, 0.9); }
  },
  // An engine is gone: it whirls away in a curve and burns
  tumble: {
    begin(w) { const v = 55 + Math.hypot(w.vx, w.vy) * 0.7, a = w.speed > 20 ? Math.atan2(w.vy, w.vx) : w.rot; w.way = side(); w.whirl = w.way * between(8, 12) * Math.min(1, 18 / w.r) ** 0.6; w.vx = Math.cos(a) * v; w.vy = Math.sin(a) * v; w.next = 0; },
    step(w, dt, k, { pop, burn, at }) {
      const a = w.way * 1.5 * dt, c = Math.cos(a), s = Math.sin(a);
      [w.vx, w.vy] = [w.vx * c - w.vy * s, w.vx * s + w.vy * c];
      w.spin += (w.whirl - w.spin) * Math.min(1, dt * 5);
      burn(w, -w.w * 0.4, dt, 1.6);
      if (k >= w.next) { w.next += 0.45; pop(w, ...at(w, -w.w * 0.35, between(-0.25, 0.25) * w.h), 0.7); w.heat = 0.7; }
    },
    end(w, { boom, scatter }) { boom(w); scatter(w); }
  },
  // It comes apart from the tail to the nose, pixel by pixel
  dust: {
    cut: 'slices',
    begin(w) { w.all = w.pieces.length; },
    step(w, dt, k, { crumble }) { while (w.pieces.length && 1 - w.pieces.length / w.all < k) crumble(w, w.pieces.shift(), [6, 34], ['#ffffff', w.accent, w.accent], 26); },
    end(w, { boom, crumble, at }) { for (const p of w.pieces.splice(0)) crumble(w, p, [6, 34], ['#ffffff', w.accent, w.accent], 26); [w.x, w.y] = at(w, w.w * 0.42, 0); boom(w, 0.8); },
    draw(g, w, x, y, k) { const u = (k - 0.5) * w.w, v = w.h * 0.42, c = Math.cos(w.rot), s = Math.sin(w.rot); g.line(x + u * c - v * s, y + u * s + v * c, x + u * c + v * s, y + u * s - v * c, '#ffffff', { alpha: 0.35, add: 1 }); g.glow(x + u * c, y + u * s, w.r * 0.9, w.accent, { alpha: 0.6 }); }
  }
};

// stage: only { particles } is needed, then it is silent. The pools have to be tracked by the stage
export function createBlasts({ particles, fx, sfx, camera, loop }) {
  const hulls = createPool(), bits = createPool(), chance = createChance();
  let dots = [], later = [];
  const show = (id, x, y, o) => { if (effectOf(id)) (fx ?? particles).play(id, x, y, o); }, sees = w => camera?.sees(w.x, w.y, w.r);
  const at = (w, x, y) => { const c = Math.cos(w.rot), s = Math.sin(w.rot), k = w.shrink; return [w.x + (x * c - y * s) * k, w.y + (x * s + y * c) * k]; };
  const shake = (w, power) => { if (w.kick && sees(w)) camera.shake(power * w.kick); };
  // A piece leaves the hull and takes over how it moved there
  function release(w, p, fast = 1) {
    const [x, y] = at(w, p.x, p.y), dx = x - w.x, dy = y - w.y, l = Math.hypot(dx, dy) || 1, small = clamp(60 / p.size, 0.45, 1.3), v = between(24, 78) * fast * w.row.speed * w.calm * small ** 0.5, a = Math.atan2(dy, dx) + between(-0.4, 0.4);
    bits.add({ sprite: p.sprite, x, y, rot: w.rot, vx: w.vx * 0.7 - dy * w.spin * 0.6 + Math.cos(a) * v, vy: w.vy * 0.7 + dx * w.spin * 0.6 + Math.sin(a) * v, spin: between(-5, 5) * small * w.calm + w.spin * 0.5, r: Math.max(8, Math.sqrt(p.size)), age: 0, life: w.stays ? Infinity : between(...LIFE) * (w.large ? 1.3 : 1), heat: 1, burns: Math.random() < 0.45 ? between(0.4, 1.1) : 0, tint: w.tint });
  }
  // Or falls to pixels: speed = [from, to], colours one after another and then its own, ahead = a push to the tail
  function crumble(w, p, [slow, fast], colors, back = 0) {
    const c = Math.cos(w.rot), s = Math.sin(w.rot);
    for (const [x, y, own] of p.dots) {
      const [px, py] = at(w, x, y), a = Math.atan2(py - w.y, px - w.x) + between(-0.7, 0.7), v = between(slow, fast) * w.calm, b = back * between(0.2, 1.4) * w.calm;
      dots.push({ x: px, y: py, vx: w.vx * 0.6 + Math.cos(a) * v - c * b, vy: w.vy * 0.6 + Math.sin(a) * v - s * b, age: 0, life: between(0.5, 1.7), size: p.dot, colors, own });
    }
  }
  const scaleOf = w => clamp(w.r / 14, 0.8, 3.2);
  const tools = {
    at, release, crumble, shake,
    scatter(w, fast) { for (const p of w.pieces) release(w, p, fast); w.pieces = []; },
    // The main explosion. A large ship explodes at more places, one after another
    boom(w, k = 1) {
      show(w.row.effect, w.x, w.y, { angle: w.rot, vx: w.vx, vy: w.vy, scale: scaleOf(w) * k });
      if (w.large) { sfx?.play('explosion-large', { x: w.x, y: w.y, vol: k < 1 ? 0.6 : 1 }); for (let i = 1; i < w.r / 11; i++) { const [x, y] = at(w, between(-0.4, 0.4) * w.w, between(-0.35, 0.35) * w.h); later.push({ x, y, vx: w.vx, vy: w.vy, in: i * GAP + between(0, 0.08), scale: scaleOf(w) * between(0.35, 0.6) }); } }
      shake(w, w.row.kick * k);
      if (w.freeze) loop?.freeze(0.07);
    },
    pop(w, x, y, k = 1) { show('blast-pop', x, y, { vx: w.vx, vy: w.vy, scale: clamp(scaleOf(w) ** 0.6 * k, 0.6, 2.4) }); shake(w, 0.22); },
    snap(w, x) { show('blast-snap', ...at(w, x, 0), { angle: w.rot + PI / 2, vx: w.vx, vy: w.vy, scale: scaleOf(w) ** 0.8 }); shake(w, w.row.kick); },
    // Fire on the hull at a distance from its middle along it
    burn(w, x, dt, level) { if (!camera || sees(w)) particles.stream('blast-fire', ...at(w, x, between(-0.2, 0.2) * w.h), dt * level, { vx: w.vx, vy: w.vy, scale: scaleOf(w) ** 0.6 }); },
    part(w, pieces, { along, way, edge, time }) {
      const c = Math.cos(w.rot), s = Math.sin(w.rot), mx = pieces.reduce((n, p) => n + p.x * p.size, 0) / pieces.reduce((n, p) => n + p.size, 0), [x, y] = at(w, mx, 0), ahead = along * 60 * w.calm, aside = way * along * 18 * w.calm;
      add({ ...w, id: undefined, kind: 'half', freeze: false, x, y, vx: w.vx + c * ahead - s * aside, vy: w.vy + s * ahead + c * aside, spin: way * (along || 0.3) * between(1.6, 2.6) * w.calm, t: 0, time: time * (w.large ? PATIENT : 1), w: w.w / 2, r: w.r * 0.75, edge: edge - mx, heat: 1, whole: false, pieces: pieces.map(p => ({ ...p, x: p.x - mx, dots: [] })) });
    }
  };
  function add(o) { const w = hulls.add(o); KINDS[w.kind].begin?.(w, tools); if (!w.time) finish(w); return w; }
  function finish(w) { hulls.remove(w); KINDS[w.kind].end(w, tools); }
  return {
    pools: [hulls, bits],
    // ship = { sprite, x, y, rot, r, vx, vy }, o: { kind: id of a way instead of chance, now: it explodes in this very moment, kick: how much the camera shakes 0 to 1, freeze: time stops for a blink, calm: 0 to 1 pieces fly slower, stays: they do not disappear, tint: of the hull }.
    // Returns how many seconds it takes until the last explosion begins
    play(ship, { kind, now = false, kick = 0.3, freeze = false, calm = 1, stays = false, tint } = {}) {
      const large = ship.r > LARGE, row = kind && KINDS[kind] ? rowOf('blasts', kind) : chance(blastRows().filter(r => !now || KINDS[r.id].instant), r => large ? r.large : r.small);
      if (!row) { show('explosion', ship.x, ship.y, { vx: ship.vx, vy: ship.vy, scale: scaleOf(ship) }); return 0; }
      const { cut } = KINDS[row.id], { pieces, accent, w, h } = shatter(ship.sprite, countOf(ship.r, cut), cut), { x, y, rot, r, vx = 0, vy = 0 } = ship, time = now ? 0 : row.lead * (large ? PATIENT : 1);
      if (row.begins && !now) sfx?.play(row.begins, { x, y });
      add({ kind: row.id, row, x, y, rot, r, vx, vy, w, h, accent, large, time, kick, freeze, calm, stays, tint, sprite: ship.sprite, speed: Math.hypot(vx, vy), pieces: [...pieces], whole: !cut, spin: clamp(ship.spin ?? 0, -4, 4), turn: Math.random() * 6, t: 0, heat: 0.6, shrink: 1 });
      return time + (KINDS[row.id].after ?? 0) * (large ? PATIENT : 1);
    },
    clear() { hulls.clear(); bits.clear(); dots = []; later = []; },
    // drift = how fast everything moves to the right together
    update(dt, drift = 0) {
      const slow = Math.exp(-0.7 * dt), thin = Math.exp(-1.1 * dt);
      for (const w of hulls) {
        if (w.dead) continue;
        w.t += dt; w.x += (w.vx + drift) * dt; w.y += w.vy * dt; w.rot += w.spin * dt; w.vx *= slow; w.vy *= slow; w.heat = Math.max(0, w.heat - dt * 2.5);
        KINDS[w.kind].step?.(w, dt, clamp(w.t / w.time), tools);
        if (w.t >= w.time) finish(w);
      }
      for (const b of bits) {
        b.age += dt; b.x += (b.vx + drift) * dt; b.y += b.vy * dt; b.rot += b.spin * dt; b.vx *= slow; b.vy *= slow; b.heat = Math.max(0, b.heat - dt * COOLS);
        if (b.age < b.burns && (!camera || camera.sees(b.x, b.y, 20))) particles.stream('blast-fire', b.x, b.y, dt * (1 - b.age / b.burns), { vx: b.vx, vy: b.vy, scale: 0.8 });
        if (b.age > b.life) bits.remove(b);
      }
      for (const d of dots) { d.age += dt; d.x += (d.vx + drift) * dt; d.y += d.vy * dt; d.vx *= thin; d.vy *= thin; }
      if (dots.length) dots = dots.filter(d => d.age < d.life);
      for (const l of later) if ((l.in -= dt) <= 0) show('blast-pop', l.x + drift * dt, l.y, { vx: l.vx, vy: l.vy, scale: l.scale });
      if (later.length) later = later.filter(l => l.in > 0);
    },
    draw(g, alpha) {
      if (!hulls.size && !bits.size && !dots.length) return;
      g.layer('blasts', { z: -45 });
      for (const b of bits) {
        const o = { sprite: b.sprite, flash: b.heat * 0.7, flashColor: HOT, tint: b.tint, alpha: clamp((b.life - b.age) / FADE) };
        g.object(b, alpha, o);
      }
      for (const w of hulls) {
        const x = w.px + (w.x - w.px) * alpha, y = w.py + (w.y - w.py) * alpha, rot = w.prot + (w.rot - w.prot) * alpha, c = Math.cos(rot), s = Math.sin(rot), o = { rot, flash: w.heat * 0.75, flashColor: w.kind === 'core' ? WHITE : HOT, tint: w.tint, scale: w.shrink };
        if (w.whole && !w.done && w.shrink === 1) g.sprite(w.sprite, x, y, o);
        else for (const p of w.pieces) g.sprite(p.sprite, x + (p.x * c - p.y * s) * w.shrink, y + (p.x * s + p.y * c) * w.shrink, o);
      }
      g.layer('blast-light', { z: -44 });
      for (const b of bits) if (b.heat > 0.05) g.glow(b.x, b.y, b.r * 1.5, '#ff7a3c', { alpha: b.heat * 0.5 });
      for (const d of dots) {
        const u = d.age / d.life, i = Math.floor(u * 1.7 * (d.colors.length + 1)), own = i >= d.colors.length, back = (1 - alpha) / 60;
        g.rect(d.x - d.vx * back - d.size / 2, d.y - d.vy * back - d.size / 2, d.size, d.size, own ? d.own : d.colors[i], { alpha: clamp((1 - u) * 2.5), add: own ? 0 : 0.6 });
      }
      for (const w of hulls) KINDS[w.kind].draw?.(g, w, w.px + (w.x - w.px) * alpha, w.py + (w.y - w.py) * alpha, clamp(w.t / w.time));
    }
  };
}
