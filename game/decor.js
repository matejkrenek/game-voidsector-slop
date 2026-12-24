// Decorations: what the player owns and where it hangs, on the ship and on the base. They are bought from merchants (trade.js), put up in the dock (dock.js asks for places and rows) and only look good.
// What they are is in the Database, table Decorations. A place holds one of them, taking it off gives it back.
// The ship asks for its picture through body.decor (ships/craft.js), so they follow it through every maneuver, the base through draw(…) of game/base.js
import { canvasOf, makeSprite, noise, picture, rowOf, rowsOf, spriteOf } from 'engine';
import { nameOf } from '../data/names.js';
import { lightsOf } from '../ships/idle.js';
import { tr } from '../lang/index.js';

const SHIP = [['nose', 'Nos'], ['top', 'Hřbet'], ['wing', 'Konce křídel'], ['chain', 'Řetěz'], ['around', 'Světla']];
const STEP = 5, WALL = 12;   // pixels between lights of the ship and of the base
const HANG = 7;   // how far under an edge snow can reach

const LINK = 1.9, NECK = 0.58, SAG = 0.36;   // of a chain on the ship: pixels between links, how far behind the nose it goes over the edges and how deep it hangs, in halves of the ship
const RINGS = 5;   // pixels between links around the base

// Pixels on the edge of a sprite, from its middle, at least `step` from each other
const edges = new WeakMap();
function edgeOf(s, step) {
  if (!edges.has(s)) edges.set(s, new Map());
  const known = edges.get(s), old = known.get(step);
  if (old) return old;
  const flat = picture({ ...s, turns: 0, outline: false }), { width: w, height: h } = flat, d = flat.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0, list = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!on(x, y) || on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1)) continue;
    if (list.every(p => Math.hypot(p[0] - x, p[1] - y) >= step)) list.push([x, y]);
  }
  const all = list.map(([x, y]) => [x - (w - 1) / 2, y - (h - 1) / 2]).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));   // one after another around it
  known.set(step, all);
  return all;
}
// The front and the back end of a ship on its axis, what sticks out beside it (claws, wings) does not count
const ends = new WeakMap();
function endsOf(s) {
  if (!ends.has(s)) { const all = edgeOf(s, 1), mid = all.filter(p => Math.abs(p[1]) <= 1), us = (mid.length ? mid : all).map(p => p[0]); ends.set(s, [Math.max(...us), Math.min(...us)]); }
  return ends.get(s);
}
const noseOf = s => endsOf(s)[0];
// A chain across the hull like on a neck, it hangs towards the engines: { links: [[u, v, direction]], low: its lowest point }
const chains = new WeakMap();
function chainOf(s) {
  const old = chains.get(s);
  if (old) return old;
  const [nose, tail] = endsOf(s), size = (nose - tail) / 2, u0 = nose - size * NECK, half = Math.max(3, Math.min(...edgeOf(s, 1).filter(p => Math.abs(p[0] - u0) < 1 && Math.abs(p[1]) >= 2).map(p => Math.abs(p[1])), 14)), sag = size * SAG + Math.min(6, half * 0.4), at = k => [u0 - sag * (1 - k * k), half * k], links = [];
  for (let k = -1, last = null; k <= 1; k += 0.01) { const p = at(k); if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= LINK) { links.push([...p, Math.atan2(half, 2 * sag * k)]); last = p; } }
  const all = { links, low: u0 - sag };
  chains.set(s, all);
  return all;
}
const dark = (color, k) => k >= 1 ? color : '#' + [1, 3, 5].map(i => Math.round(parseInt(color.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// Snow on whatever has a free edge above it, and in patches elsewhere
function snowOn(id, s, [bx, by, bw, bh]) {
  const flat = picture({ ...s, turns: 0, outline: false }), { width: w, height: h } = flat, d = flat.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => y >= 0 && d[(y * w + x) * 4 + 3] > 0, c = canvasOf(w, h), g = c.getContext('2d'), wavy = noise('snow');
  for (let x = 0; x < w; x++) for (let y = 0, deep = 0; y < h; y++) {
    deep = on(x, y) ? deep + 1 : 0;
    const v = wavy(x / 9, y / 9), low = 2 + v * HANG;
    if (deep && (deep <= low || v > 0.76)) { g.fillStyle = deep > low - 1 && deep > 1 && v <= 0.76 ? '#7f98a8' : deep === 1 ? '#dce8ee' : '#b4c8d4'; g.fillRect(x, y, 1, 1); }
  }
  g.clearRect(w / 2 + bx, h / 2 + by, bw, bh);   // the ship stands there
  makeSprite({ id, name: 'Snow', hidden: true, w, h, draw: q => q.drawImage(c, 0, 0) });
}

// Paint: the roofs keep their shapes and shades and get its colours in patches, with dots here and there. What shines stays as it is
function paintOn(id, s, [bx, by, bw, bh], colors) {
  const flat = picture({ ...s, turns: 0, outline: false }), { width: w, height: h } = flat, img = flat.getContext('2d').getImageData(0, 0, w, h), d = img.data, c = canvasOf(w, h), wavy = noise('paint'), rgb = colors.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), dots = rgb.length > 3 ? rgb.pop() : null;
  for (let i = 0; i < d.length; i += 4) {
    const x = i / 4 % w, y = Math.floor(i / 4 / w), light = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
    if (!d[i + 3] || light > 105) { d[i + 3] = 0; continue; }
    const v = wavy(x / 22, y / 22), to = rgb[v < 0.42 ? 0 : v < 0.55 ? 1 : 2] ?? rgb[0], k = 0.12 + Math.min(1, light / 80) * 0.62, dot = dots && light > 30 && (x * 7349 + y * 9151 + x * y * 13) % 97 === 0;
    for (let j = 0; j < 3; j++) d[i + j] = dot ? dots[j] * 0.85 : to[j] * k;
  }
  c.getContext('2d').putImageData(img, 0, 0);
  c.getContext('2d').clearRect(w / 2 + bx, h / 2 + by, bw, bh);   // the ship stands there
  makeSprite({ id, name: 'Paint', hidden: true, w, h, draw: q => q.drawImage(c, 0, 0) });
}
// How one looks in a list (ui/panel.js): its picture, lamps or a sign
export const lookOf = r => r.make !== 'lights' && r.sprite ? { icon: r.sprite, sign: 'bauble' } : r.make === 'lights' ? { colors: [1, 2, 3, 4].map(i => r['color' + i]).filter(Boolean) } : { sign: 'snow' };

export function createDecor({ sfx }) {
  let owned = {}, worn = { ship: {}, base: {} }, trial = null, roofed = null;   // roofed: what the picture of the roof was made for. owned: { id: how many are not used }, worn: { place: id }, trial: { side, key, id } only being looked at
  const row = id => rowOf('decorations', id), kindOf = (side, key) => side === 'ship' ? key : key === 'gate' || key === 'walls' || key === 'roof' ? key : 'module';
  const at = (side, key) => row(trial?.side === side && trial.key === key ? trial.id : worn[side][key]);
  const bulbs = r => [1, 2, 3, 4].map(i => r['color' + i]).filter(Boolean);
  function put(side, key, id) {
    const old = worn[side][key];
    if (old) owned[old] = (owned[old] ?? 0) + 1;
    delete worn[side][key];
    if (id) { owned[id]--; worn[side][key] = id; }
    trial = null;
    sfx.play('decorate');
  }
  // One light: a bright dot in its halo, lit one after another in groups
  function bulb(g, x, y, colors, i, time, size, alpha) {
    const on = 0.45 + 0.55 * (Math.sin(time * 2.6 - i * 1.9) > -0.2), color = colors[i % colors.length];
    g.glow(x, y, size * 4, color, { alpha: 0.55 * on * alpha });
    g.rect(x - size / 2, y - size / 2, size, size, color, { alpha: (0.4 + 0.6 * on) * alpha });
  }
  return {
    owned: id => owned[id] ?? 0,
    // Do they belong to the ship or to the base?
    sideOf: r => SHIP.some(([k]) => k === r.place) ? 'ship' : 'base',
    add(id, n = 1) { owned[id] = (owned[id] ?? 0) + n; },
    // What hung on a module that is gone can be hung again, without a key on the whole base
    free(key) { for (const k of key ? [key] : Object.keys(worn.base)) { const id = worn.base[k]; if (id) owned[id] = (owned[id] ?? 0) + 1; delete worn.base[k]; } },
    // --- For the dock
    // Where they can be put. from = middles in pixels from the middle of the core: ship { x, y, rot, sprite }, modules of the base, spots = beside the gate and on the core (game/base.js)
    places(side, { ship, modules, spots: { gate, crown } }) {
      if (side === 'ship') {
        const s = spriteOf(ship.sprite), c = Math.cos(ship.rot), n = Math.sin(ship.rot), [u, v] = lightsOf(s).tip, spots = { nose: [noseOf(s) - 1, 0], top: [0, 0], wing: [u, v], chain: [chainOf(s).low, 0], around: [endsOf(s)[1] - 4, 0] };
        return SHIP.map(([key, name]) => { const [a, b] = spots[key]; return { key, name: tr(name), x: ship.x + a * c - b * n, y: ship.y + a * n + b * c, w: 8, h: 8 }; });
      }
      return [
        ...modules.map((m, i) => ({ key: m.x + ',' + m.y, name: nameOf('blocks', m.row), x: m.x + (i ? 0 : crown[0]), y: m.y + (i ? 0 : crown[1]), w: i ? m.w * 0.6 : 34, h: i ? m.h * 0.6 : 22 })),
        { key: 'gate', name: tr('Brána'), x: gate[0], y: gate[1], w: 18, h: 26 }, { key: 'walls', name: tr('Zdi'), x: -50, y: 0, w: 18, h: 30 }, { key: 'roof', name: tr('Střechy'), x: 46, y: -20, w: 18, h: 26 }
      ];
    },
    has: (side, key) => !!row(worn[side][key]),
    // What can hang there: { row, count, fitted, use() }, and what takes off what hangs there
    choices(side, key) {
      const kind = kindOf(side, key), now = worn[side][key], list = rowsOf('decorations').filter(r => r.place === kind && (owned[r.id] > 0 || r.id === now));
      return list.map(r => ({ row: r, count: owned[r.id] ?? 0, fitted: r.id === now, use: () => put(side, key, r.id === now ? null : r.id) }));
    },
    // Shows one before it is chosen, null = nothing
    look(side, key, id) { trial = id ? { side, key, id } : null; },
    // --- Pictures
    // On a ship as it is drawn: { sprite, x, y, rot, roll, pitch, time, alpha, dim }
    ship(g, { sprite, x, y, rot, roll = 0, pitch = 0, time, alpha = 1, dim = 0 }) {
      const s = spriteOf(sprite);
      if (!s) return;
      const c = Math.cos(rot), n = Math.sin(rot), cv = Math.cos(roll), cu = Math.cos(pitch), place = (u, v) => [x + u * cu * c - v * cv * n, y + u * cu * n + v * cv * c];
      const upright = cv > 0.2 && cu > 0.2, lit = alpha * (1 - Math.min(1, dim * 1.4)), tint = dim ? '#' + Math.round(255 * (1 - dim)).toString(16).padStart(2, '0').repeat(3) : undefined;
      const around = at('ship', 'around');
      if (around && lit > 0) edgeOf(s, STEP).forEach(([u, v], i) => bulb(g, ...place(u, v), bulbs(around), i, time, 1.5, lit));
      if (!upright) return;   // seen from below
      const hang = (r, u, v, flip) => { const [px, py] = place(u, v); if (r.glow) g.glow(px, py, r.glow, r.color1, { alpha: lit * (0.55 + 0.15 * Math.sin(time * 3)) }); if (spriteOf(r.sprite)) g.sprite(r.sprite, px, py, { rot: rot + Math.PI / 2 + time * (r.spin ?? 0) * Math.PI * 2, alpha, tint, flip }); };
      const chain = at('ship', 'chain');
      if (chain) {
        const { links, low } = chainOf(s), k = 1 - dim;
        links.forEach(([a, b, way], i) => { const shine = Math.sin(time * 2.2 - i * 0.45) > 0.95 && !dim; g.rect(...place(a, b).map((p, j) => p - (j ? 0.7 : 1.1)), 2.2, 1.4, shine ? '#ffffff' : dark(chain['color' + (i % 2 + 1)] ?? chain.color1, k), { alpha, rot: rot + way }); });
        const p = spriteOf(chain.sprite);
        if (p) { const [px, py] = place(low - p.h / 2 + 0.5, 0); g.sprite(chain.sprite, px, py, { rot: rot + Math.PI / 2 + Math.sin(time * 1.7) * 0.08, alpha, tint }); }
      }
      const top = at('ship', 'top'), wing = at('ship', 'wing'), nose = at('ship', 'nose');
      if (top) hang(top, 0, 0);
      if (wing) { const [u, v] = lightsOf(s).tip; for (const side of [1, -1]) hang(wing, u, (v - 1) * side, side < 0); }
      if (nose) hang(nose, noseOf(s) - (spriteOf(nose.sprite)?.h ?? 0) * 0.2, 0);
    },
    // On the base: its middle, its modules, its whole picture (id of the sprite and where the middle of that is), bay: the place of the ship in it, from its middle
    base(g, { x, y, modules, sprite, px, py, bay, spots, time }) {
      const s = spriteOf(sprite), roof = at('base', 'roof'), walls = at('base', 'walls'), gate = at('base', 'gate');
      if (roof && s) {
        const colors = roof.make === 'cover' ? bulbs(roof) : null, key = roof.id + colors;
        if (roofed?.s !== s || roofed.key !== key) { colors ? paintOn('decor-roof', s, bay, colors) : snowOn('decor-roof', s, bay); roofed = { s, key }; }
        g.sprite('decor-roof', px, py);
      }
      if (walls?.make === 'chain' && s) edgeOf(s, RINGS).forEach(([u, v], i) => {
        const color = Math.sin(time * 1.6 - i * 0.3) > 0.96 ? '#ffffff' : walls['color' + (i % 2 + 1)] ?? walls.color1, size = i % 2 ? 3 : 5;
        g.rect(px + u - size / 2, py + v - size / 2, size, size, color);
        if (size > 3) g.rect(px + u - 1, py + v - 1, 2, 2, '#3a2408');
      });
      else if (walls && s) edgeOf(s, WALL).forEach(([u, v], i) => bulb(g, px + u, py + v, bulbs(walls), i, time, 2, 1));
      const stand = (r, u, v, flip) => { if (r.glow) g.glow(x + u, y + v - 4, r.glow, r.color1, { alpha: 0.5 + 0.12 * Math.sin(time * 3 + u) }); if (spriteOf(r.sprite)) g.sprite(r.sprite, x + u, y + v, { flip, rot: time * (r.spin ?? 0) * Math.PI * 2 }); };
      modules.forEach((m, i) => { const r = at('base', m.x + ',' + m.y); if (r) stand(r, m.x + (i ? 0 : spots.crown[0]), m.y + (i ? 0 : spots.crown[1])); });
      if (gate) for (const side of [1, -1]) stand(gate, spots.gate[0] * side, spots.gate[1], side < 0);
    },
    // Plain data for the saved game
    get state() { return { owned, worn }; },
    load(was) { owned = { ...was?.owned }; worn = { ship: { ...was?.worn?.ship }, base: { ...was?.worn?.base } }; trial = null; }
  };
}
