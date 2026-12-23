// Christmas decorations: what the player owns and where it hangs, on the ship and on the base. They are bought from merchants (trade.js), put up in the dock (dock.js asks for places and rows) and only look good.
// What they are is in the Database, table Decorations. A place holds one of them, taking it off gives it back.
// The ship asks for its picture through body.decor (ships/craft.js), so they follow it through every maneuver, the base through draw(…) of game/base.js
import { canvasOf, makeSprite, noise, picture, rowOf, rowsOf, spriteOf } from 'engine';
import { lightsOf } from '../ships/idle.js';

const SHIP = [['nose', 'Nose'], ['top', 'Top'], ['wing', 'Wing tips'], ['around', 'Lights']];
const GATE = [44, 38], CROWN = [0, -41];   // beside the gate, and the place of the core, from its middle
const STEP = 5, WALL = 12;   // pixels between lights of the ship and of the base
const HANG = 7;   // how far under an edge snow can reach

// Pixels on the edge of a sprite, from its middle, at least `step` from each other
const edges = new WeakMap();
function edgeOf(s, step) {
  const old = edges.get(s);
  if (old) return old;
  const flat = picture({ ...s, turns: 0, outline: false }), { width: w, height: h } = flat, d = flat.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0, list = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!on(x, y) || on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1)) continue;
    if (list.every(p => Math.hypot(p[0] - x, p[1] - y) >= step)) list.push([x, y]);
  }
  const all = list.map(([x, y]) => [x - (w - 1) / 2, y - (h - 1) / 2]).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));   // one after another around it
  edges.set(s, all);
  return all;
}
// The front end of a ship on its axis
const noses = new WeakMap();
function noseOf(s) {
  if (!noses.has(s)) noses.set(s, Math.max(...edgeOf(s, STEP).map(p => p[0])));
  return noses.get(s);
}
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

// How one looks in a list (ui/panel.js): its picture, lamps or a sign
export const lookOf = r => r.make === 'sprite' ? { icon: r.sprite, sign: 'bauble' } : r.make === 'lights' ? { colors: [1, 2, 3, 4].map(i => r['color' + i]).filter(Boolean) } : { sign: 'snow' };

export function createDecor({ sfx }) {
  let owned = {}, worn = { ship: {}, base: {} }, trial = null, snowed = null;   // owned: { id: how many are not used }, worn: { place: id }, trial: { side, key, id } only being looked at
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
    // Where they can be put. from = middles in pixels from the middle of the core: ship { x, y, rot, sprite }, modules of the base
    places(side, { ship, modules }) {
      if (side === 'ship') {
        const s = spriteOf(ship.sprite), c = Math.cos(ship.rot), n = Math.sin(ship.rot), [u, v] = lightsOf(s).tip, spots = { nose: [noseOf(s) - 1, 0], top: [0, 0], wing: [u, v], around: [-noseOf(s) - 4, 0] };
        return SHIP.map(([key, name]) => { const [a, b] = spots[key]; return { key, name, x: ship.x + a * c - b * n, y: ship.y + a * n + b * c, w: 8, h: 8 }; });
      }
      return [
        ...modules.map((m, i) => ({ key: m.x + ',' + m.y, name: m.row.name, x: m.x + (i ? 0 : CROWN[0]), y: m.y + (i ? 0 : CROWN[1]), w: i ? m.w * 0.6 : 34, h: i ? m.h * 0.6 : 22 })),
        { key: 'gate', name: 'Gate', x: GATE[0], y: GATE[1], w: 18, h: 26 }, { key: 'walls', name: 'Walls', x: -50, y: 0, w: 18, h: 30 }, { key: 'roof', name: 'Roofs', x: 46, y: -20, w: 18, h: 26 }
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
      const hang = (r, u, v, flip) => { const [px, py] = place(u, v); if (r.glow) g.glow(px, py, r.glow, r.color1, { alpha: lit * (0.55 + 0.15 * Math.sin(time * 3)) }); if (spriteOf(r.sprite)) g.sprite(r.sprite, px, py, { rot: rot + Math.PI / 2, alpha, tint, flip }); };
      const top = at('ship', 'top'), wing = at('ship', 'wing'), nose = at('ship', 'nose');
      if (top) hang(top, 0, 0);
      if (wing) { const [u, v] = lightsOf(s).tip; for (const side of [1, -1]) hang(wing, u, (v - 1) * side, side < 0); }
      if (nose) hang(nose, noseOf(s) - (spriteOf(nose.sprite)?.h ?? 0) * 0.2, 0);
    },
    // On the base: its middle, its modules, its whole picture (id of the sprite and where the middle of that is), bay: the place of the ship in it, from its middle
    base(g, { x, y, modules, sprite, px, py, bay, time }) {
      const s = spriteOf(sprite), roof = at('base', 'roof'), walls = at('base', 'walls'), gate = at('base', 'gate');
      if (roof && s) { if (snowed !== s) { snowOn('decor-snow', s, bay); snowed = s; } g.sprite('decor-snow', px, py); }
      if (walls && s) edgeOf(s, WALL).forEach(([u, v], i) => bulb(g, px + u, py + v, bulbs(walls), i, time, 2, 1));
      const stand = (r, u, v, flip) => { if (r.glow) g.glow(x + u, y + v - 4, r.glow, r.color1, { alpha: 0.5 + 0.12 * Math.sin(time * 3 + u) }); if (spriteOf(r.sprite)) g.sprite(r.sprite, x + u, y + v, { flip }); };
      modules.forEach((m, i) => { const r = at('base', m.x + ',' + m.y); if (r) stand(r, m.x + (i ? 0 : CROWN[0]), m.y + (i ? 0 : CROWN[1])); });
      if (gate) for (const side of [1, -1]) stand(gate, GATE[0] * side, GATE[1], side < 0);
    },
    // Plain data for the saved game
    get state() { return { owned, worn }; },
    load(was) { owned = { ...was?.owned }; worn = { ship: { ...was?.worn?.ship }, base: { ...was?.worn?.base } }; trial = null; }
  };
}
