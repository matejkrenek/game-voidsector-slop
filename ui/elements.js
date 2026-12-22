// The game's own kinds of UI elements, the format is in engine/ui/elements.js. Data are described in ui/data.js
import { INK, brackets, disc, drawPanel, drawText, keep, measure, mix, plot, skinOf, step, wrap } from 'engine';
import { MODULES, FUSED, maxOf, nameOf } from '../game/modules.js';
import { MODULE_COLORS } from '../art/sprites.js';
import { KINDS } from '../game/sector.js';
import { SHIPS } from '../game/ships.js';
import { GRID, MATERIALS, PARTS, canPay, canPlace, canRemove, partAt, priceOf } from '../game/station.js';

const image = (g, img, x, y, k = 1) => { if (img) g.drawImage(img, Math.round(x - img.width * k / 2), Math.round(y - img.height * k / 2), img.width * k, img.height * k); };
const label = (g, text, x, y, w, more) => drawText(g, text, x, y, w, 14, { font: 'small', edge: 'none', ...more });
const inside = (p, x, y, w, h) => p && p[0] >= x && p[1] >= y && p[0] < x + w && p[1] < y + h;
const KIND = { gun: 'Gun', auto: 'Weapon', hull: 'System' };
// Materials in a row: icon and number. Returns the width
function materials(g, c, bag, x, y, { need = null, all = false } = {}) {
  let at = x;
  for (const [k, m] of Object.entries(MATERIALS)) {
    const n = bag?.[k] ?? 0;
    if (!n && !all) continue;
    image(g, c.render('pick-' + k, 12), at + 6, y + 7);
    drawText(g, String(n), at + 14, y, 60, 14, { font: 'digits', edge: 'outline', color: need && (need[k] ?? 0) < n ? '#ff6b6b' : mix(m.color, '#ffffff', 0.4) });
    at += 21 + measure(String(n), 'digits');
  }
  return at - x;
}
const pips = (g, x, y, now, max, color, s) => { for (let i = 0; i < max; i++) { g.fillStyle = INK; g.fillRect(x + i * 7, y, 6, 5); g.fillStyle = i < now ? color : s.trim[0]; g.fillRect(x + i * 7 + 1, y + 1, 4, 3); } };

export default {
  // A module to take or to buy
  module: {
    name: 'Module card', size: [140, 164], make: { from: 'cards', n: 0, action: '', key: '' },
    props: [{ k: 'from', label: 'Shows', type: 'select', options: [['cards', 'Offer on a new level'], ['goods', 'Goods in the dock']] }, { k: 'n', label: 'Which one', type: 'num', min: 0, max: 2 }],
    step: () => false,
    draw(g, b, el, c) {
      const good = el.from === 'goods' ? c.data.goods?.list?.[el.n] : null, id = good?.id ?? (el.from === 'cards' ? c.data.cards?.[el.n] : null), s = skinOf(c.skin), m = c.memory;
      if (!id) return;
      m.lit = Math.max(0, Math.min(1, (m.lit ?? 0) + (c.state && !good?.sold ? c.dt * 9 : -c.dt * 6)));
      const def = MODULES[id], own = c.data.own?.[id] ?? 0, next = own + 1, fused = next >= FUSED && def.fused, color = MODULE_COLORS[id], lit = m.lit > 0.3, x = b.x, y = Math.round(b.y - m.lit * 5) + (c.state === 'down' ? 2 : 0), poor = good && (c.data.bank?.iron ?? 0) < good.cost;
      drawPanel(g, c.skin, x, y, b.w, b.h, 'panel', fused ? '#3a2a10' : '');
      const art = 58;
      g.drawImage(keep(['module-back', b.w, color, lit, fused].join('|'), () => plot(b.w - 12, art, (i, j) => {
        const v = Math.max(0, 1 - Math.hypot((i - (b.w - 12) / 2) / 62, (j - art / 2) / 36)), k = step(v * (lit ? 1.15 : 0.8), i, j, 4);
        return !k && (i % 12 === 0 || j % 12 === 0) ? mix(s.dark, s.trim[0], 0.5) : mix(s.dark, color, [0, 0.14, 0.3, 0.48, 0.7][k]);
      })), x + 6, y + 6);
      image(g, c.render('mod-' + id, 11), x + b.w / 2, y + 6 + art / 2 + (lit ? Math.round(Math.sin(c.time * 6)) : 0), 3);
      const name = nameOf(id, next), rows = wrap(name, 'big', b.w - 14).length;
      drawText(g, name, x + 8, y + art + 8, b.w - 15, rows * 19, { font: 'big', align: 0.5, color: lit ? s.accent : fused ? '#ffd76a' : s.ink });
      let at = y + art + 9 + rows * 19;
      if (fused) drawText(g, 'FUSION', x, at, b.w, 13, { font: 'small', align: 0.5, color: '#ffd76a' });
      else { drawText(g, own ? KIND[def.kind] : KIND[def.kind] + ', new', x + 9, at, 90, 13, { font: 'small', color: own ? s.dim : mix(color, '#ffffff', 0.3) }); pips(g, x + b.w - 10 - maxOf(id) * 7, at + 5, next, maxOf(id), color, s); }
      at += 15;
      const text = fused ? def.fused[1] : def.text;
      drawText(g, text, x + 9, at, b.w - 17, wrap(text, 'text', b.w - 17).length * 14, { color: s.ink });
      if (!fused && def.fuse && b.h > 150) label(g, `Fuses: ${MODULES[def.fuse].name}`, x + 9, y + b.h - 20 - (good ? 16 : 0), b.w - 16, { color: (c.data.own?.[def.fuse] ?? 0) >= 3 ? '#ffd76a' : s.dim });
      if (good) { const t = good.sold ? 'Installed' : String(good.cost), w = measure(t, 'digits'); if (!good.sold) image(g, c.render('pick-iron', 8), x + b.w / 2 - w / 2 - 3, y + b.h - 14); drawText(g, t, x + 6, y + b.h - 21, b.w - 12, 14, { font: 'digits', align: 0.5, edge: 'outline', color: good.sold ? s.dim : poor ? '#ff6b6b' : '#ffd76a' }); }
      if (lit) brackets(g, x, y, b.w, b.h, 2, fused ? '#ffd76a' : s.accent, 10);
      if (el.key && !good) { drawPanel(g, c.skin, x + b.w / 2 - 9, y + b.h - 6, 18, 15, lit ? 'hover' : 'button'); drawText(g, el.key, x + b.w / 2 - 9, y + b.h - 7, 19, 13, { font: 'small', align: 0.5, edge: 'none', color: lit ? s.on : s.ink }); }
      if (good?.sold) { g.fillStyle = INK + '90'; g.fillRect(x + 6, y + 6, b.w - 12, b.h - 28); }
    }
  },
  materials: {
    name: 'Materials', size: [150, 14], make: { from: 'bank', align: 0 }, props: [{ k: 'from', label: 'Shows', type: 'select', options: [['bank', 'Stored'], ['hold', 'In the hold'], ['gain', 'Gained in the run']] }, { k: 'align', label: 'Align', type: 'select', options: [[0, 'Left'], [0.5, 'Centre'], [1, 'Right']] }],
    draw(g, b, el, c) {
      const bag = c.data[el.from], shown = Object.keys(MATERIALS).filter(k => el.from !== 'hold' || bag?.[k]), wide = shown.reduce((n, k) => n + 21 + measure(String(bag?.[k] ?? 0), 'digits'), 0) - 7;
      materials(g, c, bag, Math.round(b.x + (b.w - wide) * el.align), b.y, { all: el.from !== 'hold' });
    }
  },
  modules: {
    name: 'Installed modules', size: [180, 32], make: { cols: 10 }, props: [{ k: 'cols', label: 'Columns', type: 'num', min: 1, max: 20 }],
    draw(g, b, el, c) {
      const s = skinOf(c.skin);
      Object.entries(c.data.own ?? {}).filter(([, n]) => n).forEach(([id, n], i) => {
        const x = b.x + i % el.cols * 17, y = b.y + Math.floor(i / el.cols) * 20, gold = n >= FUSED;
        g.fillStyle = gold ? '#ffd76a' : INK; g.fillRect(x, y, 15, 15); g.fillStyle = s.dark; g.fillRect(x + 1, y + 1, 13, 13);
        image(g, c.render('mod-' + id, 11), x + 7.5, y + 7.5);
        for (let j = 0; j < Math.min(n, 5); j++) { g.fillStyle = gold ? '#ffd76a' : MODULE_COLORS[id]; g.fillRect(x + j * 3, y + 16, 2, 2); }
      });
    }
  },
  radar: {
    name: 'Radar', size: [84, 84], make: {}, props: [],
    draw(g, b, el, c) {
      const r = b.w >> 1, x = Math.round(b.x + r), y = Math.round(b.y + r), d = c.data.radar, s = skinOf(c.skin);
      g.globalAlpha *= 0.86;
      disc(g, x, y, r, r, INK); disc(g, x, y, r - 1, r - 1, s.trim[1]); disc(g, x, y, r - 2, r - 2, INK); disc(g, x, y, r - 3, r - 3, s.dark);
      g.drawImage(keep('radar|' + r + c.skin, () => plot(r * 2, r * 2, (i, j) => { const e = Math.hypot(i - r, j - r); return e < r - 4 && (Math.abs(e - r * 0.5) < 0.5 || i === r || j === r) ? s.trim[0] : ''; })), x - r, y - r);
      const a = c.time * 2.2;
      g.fillStyle = s.accent + '30';
      for (let i = 0; i < 9; i++) for (let k = 4; k < r - 4; k += 2) g.fillRect(Math.round(x + Math.cos(a - i * 0.05) * k), Math.round(y + Math.sin(a - i * 0.05) * k), 1, 1);
      if (!d) return;
      const dot = (u, v, color, size, edge) => { let px = (u - d.x) / d.range * r, py = (v - d.y) / d.range * r; const l = Math.hypot(px, py), out = l > r - 6; if (out) { if (!edge) return; px *= (r - 6) / l; py *= (r - 6) / l; } g.fillStyle = color; g.fillRect(Math.round(x + px - size / 2), Math.round(y + py - size / 2), size, size); };
      for (const [u, v, color, size = 1, edge] of d.dots) dot(u, v, color, size, edge);
      g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 2, 2);
    }
  },
  starmap: {
    name: 'Star map', size: [560, 210], make: {}, props: [],
    at(el, b, host, p) { const n = nodes(host.data, b).find(n => host.data.reach?.includes(n.id) && Math.hypot(p[0] - n.px, p[1] - n.py) < 19); return n ? { key: n.id, n } : null; },
    press(el, b, host, to) { host.data.act?.('travel', to.n.id); },
    step(el, host, dx, dy) { const d = host.data, list = d.map?.flat().filter(n => d.reach?.includes(n.id)) ?? []; if (!list.length) return false; const i = list.findIndex(n => n.id === d.aimed), next = list[(i + (dx + dy > 0 ? 1 : -1) + list.length) % list.length]; d.aimed = next.id; return true; },
    draw(g, b, el, c) {
      const s = skinOf(c.skin), d = c.data, list = nodes(d, b), of = id => list.find(n => n.id === id), here = d.path?.at(-1);
      let info = null;
      for (const n of list) for (const id of n.next) {
        const m = of(id), gone = d.path?.includes(n.id) && d.path.includes(id), open = n.id === here && d.reach?.includes(id), k = Math.round(Math.hypot(m.px - n.px, m.py - n.py) / 6);
        g.fillStyle = gone ? s.accent : open ? '#ffffff' : s.trim[0];
        for (let i = 3; i < k - 2; i++) if (!open || (i + Math.floor(c.time * 9)) % 3) g.fillRect(Math.round(n.px + (m.px - n.px) * i / k), Math.round(n.py + (m.py - n.py) * i / k), gone || open ? 2 : 1, gone || open ? 2 : 1);
      }
      for (const n of list) {
        const open = d.reach?.includes(n.id), gone = d.path?.includes(n.id), over = open && (c.pointer ? Math.hypot(c.pointer[0] - n.px, c.pointer[1] - n.py) < 19 : d.aimed === n.id), kind = KINDS[n.kind], r = (n.boss ? 15 : 11) + (over ? 2 : 0), [, mid, high] = kind.sky;
        if (open) { const w = r + 4 + Math.round(Math.sin(c.time * 5)); disc(g, n.px, n.py, w, w, over ? s.accent : s.trim[1]); disc(g, n.px, n.py, w - 1, w - 1, s.dark); }
        disc(g, n.px, n.py, r, r, INK); disc(g, n.px, n.py, r - 1, r - 1, open || gone ? high : mix(high, s.dark, 0.6)); disc(g, n.px + 2, n.py + 2, r - 3, r - 3, open || gone ? mid : mix(mid, s.dark, 0.6));
        if (gone) label(g, n.id === here ? 'You' : 'x', n.px - 20, n.py - 7, 41, { align: 0.5, color: '#ffffff', edge: 'outline' });
        else label(g, { belt: 'Ore', nest: 'Nest', storm: 'Ion', graves: 'Wreck', boss: '!!' }[n.kind], n.px - 20, n.py - 7, 41, { align: 0.5, color: open ? '#ffffff' : s.dim, edge: 'outline' });
        if (over) info = n;
      }
      info ??= list.find(n => n.id === d.aimed && d.reach?.includes(n.id));
      drawText(g, info ? KINDS[info.kind].name : 'Choose where to jump', b.x, b.y + b.h - 34, b.w, 19, { font: 'big', align: 0.5, color: info ? s.accent : s.ink });
      drawText(g, info ? KINDS[info.kind].text : 'Every jump leads closer to home', b.x, b.y + b.h - 15, b.w, 14, { align: 0.5, color: s.dim });
    }
  },
  // The station: a grid on the left, parts to build on the right
  builder: {
    name: 'Station builder', size: [548, 226], make: {}, props: [],
    at(el, b, host, p) {
      const d = host.data, u = Math.floor((p[0] - b.x) / CELL), v = Math.floor((p[1] - b.y - TOP) / CELL);
      if (u >= 0 && v >= 0 && u < GRID.w && v < GRID.h) return { key: u + '/' + v, x: u, y: v };
      const i = shelf(b).findIndex(q => inside(p, ...q));
      return i >= 0 ? { key: 'part' + i, id: Object.keys(PARTS)[i] } : null;
    },
    press(el, b, host, to) { if (to.id) host.data.act?.('part', to.id); else host.data.act?.('build', to); },
    draw(g, b, el, c) {
      const d = c.data, s = skinOf(c.skin), list = d.parts ?? [], p = c.pointer, hover = p && this.at(el, b, { data: d }, p), price = d.part && priceOf(list, d.part), rich = price && canPay(d.bank ?? {}, price);
      g.fillStyle = INK; g.fillRect(b.x - 2, b.y + TOP - 2, GRID.w * CELL + 3, GRID.h * CELL + 3);
      for (let y = 0; y < GRID.h; y++) for (let x = 0; x < GRID.w; x++) {
        const px = b.x + x * CELL, py = b.y + TOP + y * CELL, part = partAt(list, x, y), can = d.part && canPlace(list, d.part, x, y), over = hover && hover.x === x && hover.y === y;
        g.fillStyle = over ? mix(s.dark, s.accent, 0.3) : can ? mix(s.dark, s.accent, 0.12) : s.dark; g.fillRect(px, py, CELL - 1, CELL - 1);
        if (part) {
          const img = c.render('part-' + part.id, 15);
          if (img) g.drawImage(img, 0, 0, 15, 15, px + 0, py + 0, CELL - 1, CELL - 1);
          if (part.id !== 'core' && part.id !== 'reactor' && list.some(q => q.id === 'reactor' && Math.abs(q.x - x) + Math.abs(q.y - y) === 1)) { g.fillStyle = '#fff07a'; g.fillRect(px + CELL - 5, py + 2, 2, 2); }
        } else if (can) { g.fillStyle = rich ? s.accent : s.trim[1]; g.fillRect(px + (CELL >> 1) - 3, py + (CELL >> 1) - 1, 6, 1); g.fillRect(px + (CELL >> 1) - 1, py + (CELL >> 1) - 3, 1, 6); if (over) { const img = c.render('part-' + d.part, 15); g.globalAlpha = 0.6; if (img) g.drawImage(img, 0, 0, 15, 15, px, py, CELL - 1, CELL - 1); g.globalAlpha = 1; } }
        if (over && part && part.id !== 'core') brackets(g, px, py, CELL - 1, CELL - 1, 1, canRemove(list, part) ? '#ff6b6b' : s.dim, 6);
      }
      const at = hover && hover.x !== undefined && partAt(list, hover.x, hover.y);
      drawText(g, at ? at.id === 'core' ? 'Core' : PARTS[at.id].name : 'Free places next to the station glow', b.x, b.y, 290, 14, { color: at ? s.accent : s.dim });
      if (at && at.id !== 'core') drawText(g, canRemove(list, at) ? PARTS[at.id].text + '. Click to take it back' : PARTS[at.id].text + '. Holds the others', b.x, b.y + 14, 300, 14, { font: 'small', color: s.ink });
      shelf(b).forEach(([x, y, w, h], i) => {
        const id = Object.keys(PARTS)[i], cost = priceOf(list, id), on = d.part === id, over = hover?.id === id;
        drawPanel(g, c.skin, x, y, w, h, on ? 'picked' : 'well');
        image(g, c.render('part-' + id, 15), x + 13, y + h / 2);
        drawText(g, PARTS[id].name, x + 24, y + 1, w - 24, h - 2, { color: on || over ? s.accent : s.ink });
        let left = x + w - 6;
        for (const k of Object.keys(cost).reverse()) { const n = String(cost[k]); left -= measure(n, 'digits') + 11; image(g, c.render('pick-' + k, 8), left + 3, y + h / 2); drawText(g, n, left + 8, y + 1, 40, h - 2, { font: 'digits', edge: 'none', color: (d.bank?.[k] ?? 0) >= cost[k] ? MATERIALS[k].color : '#ff6b6b' }); }
      });
    }
  },
  ship: {
    name: 'Ship', size: [130, 130], make: {}, props: [],
    draw(g, b, el, c) {
      const id = c.data.ship ?? 'viper', s = skinOf(c.skin), img = c.render('ship-' + id, 45), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      disc(g, cx, cy, b.w / 2, b.h / 2, s.trim[0]); disc(g, cx, cy, b.w / 2 - 1, b.h / 2 - 1, s.dark);
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + c.time * 0.2; g.fillStyle = i % 6 ? s.trim[0] : s.accent; g.fillRect(Math.round(cx + Math.cos(a) * (b.w / 2 - 6)), Math.round(cy + Math.sin(a) * (b.h / 2 - 6)), 2, 2); }
      image(g, img, cx, cy + Math.round(Math.sin(c.time * 2) * 2), 2);
      if (!c.data.ship_owned) drawText(g, 'Locked', b.x, b.y + b.h - 22, b.w, 14, { align: 0.5, edge: 'outline', color: '#ff6b6b' });
    }
  },
  shipstats: {
    name: 'Ship numbers', size: [170, 90], make: {}, props: [],
    draw(g, b, el, c) {
      const k = SHIPS[c.data.ship] ?? SHIPS.viper, s = skinOf(c.skin), dps = k.gun.dmg * k.gun.rate * k.gun.count;
      [['Hull', k.hull / 170], ['Speed', k.speed / 205], ['Firepower', dps / 95], ['Mining', k.mining / 78], ['Hold', k.hold / 140]].forEach(([n, v], i) => {
        const y = b.y + i * 15; drawText(g, n, b.x, y, 60, 14, { color: s.dim });
        for (let j = 0; j < 10; j++) { g.fillStyle = INK; g.fillRect(b.x + 72 + j * 9, y + 4, 8, 7); g.fillStyle = j < Math.round(v * 10) ? s.accent : s.trim[0]; g.fillRect(b.x + 73 + j * 9, y + 5, 6, 5); }
      });
      if (!c.data.ship_owned) { const wide = materials(g, c, k.cost, b.x, b.y + 79, { need: c.data.bank }); const h = k.hangars; if (h > (c.data.hangars ?? 0)) drawText(g, `Needs ${h} hangar${h > 1 ? 's' : ''}`, b.x + wide + 4, b.y + 79, 120, 14, { color: '#ff6b6b' }); }
    }
  }
};
const CELL = 34, TOP = 34;
const shelf = b => Object.keys(PARTS).map((_, i) => [b.x + 322, b.y + i * 24, b.w - 322, 23]);
const nodes = (d, b) => (d.map ?? []).flat().map(n => ({ ...n, px: Math.round(b.x + 16 + n.x * (b.w - 32)), py: Math.round(b.y + n.y * (b.h - 44)) }));
