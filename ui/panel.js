// The panel of the dock and of a merchant: what can be done with the thing that was pointed at. Every kind of choice has a shape of its own, so that they are told apart before they are read, and what belongs together stands together under its name.
// Rows are from game/dock.js and game/trade.js, `as` is the shape and `group` the name over them:
//   tile = a picture with a name and a price or a word (`tag`), `about` = a line on it at the bottom, in the colour `tone`, `limit` = the same in red before anything else, `plus` = one more line, always seen, what it brings, good = a small one, six in a row, with a price or a word (`tag`) and an amount in its corner (`count`), its name is at the bottom of the panel, gauge = supplies of the ship and what filling them costs, or something that goes on with a word (`fitted`),
//   store and move = materials between the ship on the left and the base on the right, ask = a question, line (the usual one) = a sign and a name.
// icon: id of a sprite or a canvas, without it `colors` of lamps or a sign. The panel scrolls by itself to the row chosen by arrows, by the wheel and by dragging it or its bar. list.scroll = where it is, list.to = where it goes
// list.help = a line or two under the title, what the thing is for
import { canvasOf, drawText, measure, picture, spriteOf, wrap } from 'engine';
import { wareName, wareOf } from '../data/wares.js';
import { GAUGES, GREEN } from './look.js';
import { sign } from './signs.js';
import { cutSpots, spotsNow, ware } from './tip.js';
import { tr } from '../lang/index.js';

export const HEAD = 24, PAD = 10, FOOT = 32, LINE = 11;   // the title, free space at the sides, the strip with the name and price of what is chosen, one more line in it
const GAP = 2, SPACE = 7, CAPTION = 12, SIDE = 78;   // between tiles, between groups, name of a group, half of the panel that belongs to the ship and to the base
const LIT = '#17552b';   // behind what is chosen, dark enough for the picture on it
const TALL = { tile: 48, priced: 60, good: 42, gauge: 26, store: 34, move: 19, line: 18 };
export const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
export const centred = (g, text, mid, y, h, o) => write(g, text, mid - measure(text, o.font) / 2, y, 200, h, o);

// Words in at most two lines
export function twoLines(text, room) {
  if (measure(text, 'micro') <= room) return [text];
  const words = text.split(' '), all = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]), wide = l => Math.max(...l.map(t => measure(t, 'micro')));
  return all.sort((p, q) => wide(p) - wide(q))[0] ?? [text];
}
// The price in the middle of `room`, smaller when it would not fit
const wideOf = cost => cost.reduce((n, c) => n + 9 + measure(String(c.need), 'micro') + 5, -5);
export function prices(g, cost, mid, y, h, room = Infinity) {
  const all = wideOf(cost), k = Math.min(1, room / all);
  g.save(); g.translate(mid - all * k / 2, y + h / 2); g.scale(k, k);
  let x = 0;
  for (const c of cost) { ware(g, c.id, x, -3.5, c.need); write(g, c.need, x + 9, -h / 2, 60, h, { font: 'micro', color: c.have >= c.need ? GAUGES.ink : GAUGES.low }); x += 14 + measure(String(c.need), 'micro'); }
  g.restore();
}
// A sprite or a canvas in a square: small ones in whole multiples, large ones reduced smoothly. What turns in the game looks up, dark parts of ships are made lighter, so that they are seen in the panel
const made = new WeakMap(), DARK = 95;
function shown(icon, from) {
  if (typeof icon !== 'string') return icon;
  const img = picture({ ...from, turns: 0 }, from.icon ?? 0), up = from.turns > 0 && from.marks, c = up ? canvasOf(img.height, img.width) : canvasOf(img.width, img.height), g = c.getContext('2d');
  if (up) { g.translate(0, c.height); g.rotate(-Math.PI / 2); }
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), { data } = d;
  let n = 0, sum = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3]) { n++; sum += Math.max(data[i], data[i + 1], data[i + 2]); }
  const more = Math.min(1.9, DARK / Math.max(1, sum / Math.max(1, n)) + 0.4);
  if (n && sum / n < DARK) { for (let i = 0; i < data.length; i += 4) for (let k = 0; k < 3; k++) data[i + k] = Math.min(255, data[i + k] * more); g.putImageData(d, 0, 0); }
  return c;
}
function pictureOf(icon, size) {
  const from = typeof icon === 'string' ? spriteOf(icon) : icon;
  if (!from) return null;
  if (!made.has(from)) made.set(from, new Map());
  const sizes = made.get(from);
  if (!sizes.has(size)) {
    const img = shown(icon, from), fit = Math.min(size / img.width, size / img.height), k = fit >= 1 ? Math.min(3, Math.floor(fit)) : fit, sharp = fit >= 1 ? 1 : 3;   // reduced ones keep more pixels than the game has, the screen is larger
    const w = Math.max(1, Math.round(img.width * k * sharp)), h = Math.max(1, Math.round(img.height * k * sharp)), c = canvasOf(w, h), g = c.getContext('2d');
    g.imageSmoothingEnabled = fit < 1; g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, w, h);
    sizes.set(size, { c, w: w / sharp, h: h / sharp, soft: fit < 1 });
  }
  return sizes.get(size);
}
export function drawIcon(g, r, mid, cy, size, color) {
  const p = r.icon && pictureOf(r.icon, size);
  if (p) { g.imageSmoothingEnabled = p.soft; g.drawImage(p.c, Math.round(mid - p.w / 2), Math.round(cy - p.h / 2), p.w, p.h); return; }
  // Lamps on a sagging wire
  if (r.colors?.length) {
    const half = size * 0.45, at = u => [mid + u * half, cy + (1 - u * u) * size * 0.24 - size * 0.12];
    g.strokeStyle = GAUGES.dim; g.lineWidth = 0.75; g.beginPath();
    for (let i = -8; i <= 8; i++) g.lineTo(...at(i / 8));
    g.stroke();
    for (let i = 0; i < 5; i++) { const [x, y] = at(i / 2 - 1); g.fillStyle = r.colors[i % r.colors.length]; g.fillRect(x - 1.5, y, 3, 4); }
    return;
  }
  const s = size * 0.6;
  sign(g, r.sign, mid - s / 2, cy - s / 2, s, GAUGES[r.sign] && r.sign !== 'cannon' ? GAUGES[r.sign] : color);
}

// Where everything is, from the top of what scrolls: { boxes: [{ x, y, w, h }] of rows, captions: [{ text, x, y }], h, foot }
function layout(rows, w) {
  const room = w - PAD * 2, boxes = [], captions = [], small = (room - GAP * 4 - SPACE) / 6, foot = rows.some(r => r.as === 'good' || r.as === 'tile' && (r.cost.length || r.about || r.plus));
  let y = SPACE, i = 0, beside = 0, low = 0;   // beside: where the next group of small pictures can go on the same line, low: the bottom of that line
  while (i < rows.length) {
    const { as = 'line', group = '' } = rows[i];
    let n = 1;
    while (rows[i + n] && (rows[i + n].as ?? 'line') === as && (rows[i + n].group ?? '') === group) n++;
    const wide = Math.max(Math.min(n, 6) * (small + GAP) - GAP, group ? measure(group.toUpperCase(), 'micro') : 0), joins = as === 'good' && beside && beside + wide <= room + 0.5;
    if (!joins) { if (i) y = low + (as === 'move' ? 1 : SPACE); beside = 0; }
    const x = PAD + beside, top = y + (group ? CAPTION : 0);
    if (group) captions.push({ text: group.toUpperCase(), x, y });
    const cols = as === 'good' ? 6 : as === 'tile' ? Math.min(n, 4) : 1, side = as === 'good' ? small : (room - GAP * (cols - 1)) / cols, priced = rows.slice(i, i + n).some(r => r.cost.length || r.fitted || r.tag);
    let at = top;
    for (let k = 0; k < n; k++) {
      const h = as === 'ask' ? 6 + 11 * wrap(rows[i + k].name, 'tiny', room - 26).length : as === 'tile' && priced ? TALL.priced : TALL[as];
      boxes.push({ x: x + k % cols * (side + GAP), y: at, w: side, h });
      if ((k + 1) % cols === 0 || k === n - 1) at += h + GAP;
    }
    low = joins ? Math.max(low, at - GAP) : at - GAP;
    beside = as === 'good' && n < 6 ? beside + wide + SPACE : 0;
    i += n;
  }
  return { boxes, captions, h: low + SPACE, foot: foot ? FOOT + (rows.some(r => r.plus) ? LINE : 0) : 0 };
}
const HELP = 10;   // a line of help
const helpOf = (list, w) => list.help ? wrap(list.help, 'micro', w - PAD * 2) : [], headOf = (list, w) => { const n = helpOf(list, w).length; return HEAD + (n ? n * HELP + 5 : 0); };
// The same for a panel in its element. Its height is that of its rows, up to the element
function placed(list, b) {
  const all = layout(list.rows, b.w), head = headOf(list, b.w), seen = Math.min(all.h, b.h - head - all.foot);
  return { ...all, head, seen, top: b.y + head - Math.min(list.scroll ?? 0, all.h - seen) };
}
export function rowAt(list, b, [x, y]) {
  const all = placed(list, b);
  if (y < b.y + all.head || y >= b.y + all.head + all.seen) return -1;
  return all.boxes.findIndex(p => x >= b.x + p.x - GAP / 2 && x < b.x + p.x + p.w + GAP / 2 && y >= all.top + p.y - GAP / 2 && y < all.top + p.y + p.h + GAP / 2);
}
export const inPanel = (list, b, [, y]) => { const all = placed(list, b); return y >= b.y && y < b.y + all.head + all.seen + all.foot; };
// Scrolls by pixels, or at once to a place under a finger
export function roll(list, b, by) { list.to = Math.max(0, Math.min(placed(list, b).h - placed(list, b).seen, (list.to ?? list.scroll ?? 0) + by)); list.rolled = true; }
export function rollTo(list, b, to) { list.to = 0; roll(list, b, to); list.scroll = list.to; }
// Is this over the bar at the side? How many pixels of the list one pixel of it is
export function barAt(list, b, [x, y]) { const { h, seen, head } = placed(list, b); return h > seen + 1 && x > b.x + b.w - 9 && y >= b.y + head && y < b.y + head + seen ? h / seen : 0; }
// Where rows are in the picture, for the arrows
export const layoutOf = list => { if (!list.box) return []; const { boxes, top } = placed(list, list.box); return boxes.map(p => ({ ...p, x: list.box.x + p.x, y: top + p.y })); };
// Which way a material goes: the left half to the ship, the right one to the base
export const sideAt = (b, x) => x < b.x + b.w / 2 ? -1 : 1;
// Arrows: the nearest row that way, up and down also around the end
export function walk(list, dx, dy) {
  const boxes = layoutOf(list), now = boxes[list.at];
  if (!now) return;
  if (dx && list.rows[list.at].shift) return list.shift(dx);
  const mid = p => [p.x + p.w / 2, p.y + p.h / 2], [x, y] = mid(now);
  const all = boxes.map((p, i) => { const [u, v] = mid(p), over = dy ? Math.max(0, Math.abs(u - x) - p.w / 2) : Math.max(0, Math.abs(v - y) - p.h / 2); return { i, ahead: (u - x) * dx + (v - y) * dy, off: over * 3 + Math.abs(dy ? u - x : v - y) * 0.1 }; }).filter(p => p.i !== list.at);
  const next = all.filter(p => p.ahead > 2).sort((p, q) => p.ahead + p.off - q.ahead - q.off)[0] ?? (dy ? all.sort((p, q) => p.ahead + p.off - q.ahead - q.off)[0] : null);
  if (next) list.hover(next.i);
}

// --- Drawing, one function for a shape. lit = the chosen one, side = where in it the pointer is
const inkOf = (r, lit) => lit ? '#ffffff' : r.can ? GREEN.ink : GAUGES.dim;
const shapes = {
  tile(g, r, { x, y, w, h }, lit) {
    const mid = x + w / 2, names = twoLines(r.name.toUpperCase(), w - 4), tall = h === TALL.priced;
    g.save(); if (!r.can) g.globalAlpha *= 0.45;
    drawIcon(g, r, mid, y + 17, 26, inkOf(r, lit));
    g.restore();
    names.forEach((t, k) => centred(g, t, mid, y + (names.length > 1 ? 31 : tall ? 34 : 33) + k * 8, 9, { font: 'micro', color: inkOf(r, lit) }));
    if (r.fitted) centred(g, r.fitted === true ? tr('NASAZENO') : r.fitted, mid, y + 48, 10, { font: 'micro', color: GREEN.main });
    else if (r.tag) centred(g, r.tag, mid, y + 48, 10, { font: 'micro', color: GAUGES.dim });
    else if (r.cost.length) prices(g, r.cost, mid, y + 48, 10, w - 6);
  },
  good(g, r, { x, y, w }, lit) {
    const mid = x + w / 2, long = !r.fitted && r.cost.length > 2;   // a long price has two lines and a smaller picture over them
    g.save(); if (!r.can) g.globalAlpha *= 0.4;
    drawIcon(g, r, mid, y + (long ? 12 : 16), long ? 20 : 26, inkOf(r, lit));
    g.restore();
    if (r.fitted) centred(g, r.fitted === true ? tr('VISÍ') : r.fitted, mid, y + 31, 10, { font: 'micro', color: GREEN.main });
    else if (long) { prices(g, r.cost.slice(0, 2), mid, y + 22, 10, w - 4); prices(g, r.cost.slice(2), mid, y + 31, 10, w - 4); }
    else if (r.tag) centred(g, r.tag, mid, y + 31, 10, { font: 'micro', color: r.ready ? GREEN.main : lit ? GREEN.ink : GAUGES.dim });
    else if (r.cost.length) prices(g, r.cost, mid, y + 31, 10, w - 4);
    if (r.count) { const text = 'x' + r.count, wide = measure(text, 'micro'); if (r.cost.length || r.tag) write(g, text, x + w - wide - 2, y, 30, 10, { font: 'micro', color: GREEN.main }); else if (!r.fitted) centred(g, text, mid, y + 31, 10, { font: 'micro', color: inkOf(r, lit) }); }
  },
  gauge(g, r, { x, y, w, h }, lit) {
    const color = r.color ?? GAUGES[r.sign] ?? GREEN.main, from = x + 26, end = x + w - 66, wide = end - from, full = Math.min(1, r.full);
    sign(g, r.sign, x + 7, y + h / 2 - 6, 12, color);
    write(g, r.name.toUpperCase(), from, y + 3, 100, 11, { font: 'tiny', color: lit ? '#ffffff' : GREEN.ink });
    write(g, r.text, end - measure(r.text, 'micro'), y + 3, 60, 11, { font: 'micro', color: lit ? GREEN.ink : GAUGES.dim });
    g.fillStyle = GAUGES.track; g.fillRect(from, y + 17, wide, 4);
    // Lighter: how full it would be
    if (lit && r.after > full) { g.save(); g.globalAlpha *= 0.4; g.fillStyle = color; g.fillRect(from, y + 17, wide * Math.min(1, r.after), 4); g.restore(); }
    g.fillStyle = color; g.fillRect(from, y + 17, wide * full, 4);
    if (r.cost.length) prices(g, r.cost, x + w - 31, y, h, 56); else centred(g, r.fitted ?? tr('PLNO'), x + w - 31, y, h, { font: 'micro', color: GREEN.dim });
  },
  // The ship and the base with what they hold, between them the button that unloads everything
  store(g, r, { x, y, w, h }, lit) {
    const wide = w - SIDE * 2, end = (side, { icon, now, most }) => {
      const mid = side < 0 ? x + 15 : x + w - 15, bar = side < 0 ? x + 32 : x + w - 72, text = now + '/' + most;
      drawIcon(g, { icon, sign: side < 0 ? 'wing' : 'base' }, mid, y + h / 2, 28, GREEN.ink);
      write(g, text, side < 0 ? bar : bar + 40 - measure(text, 'micro'), y + 7, 60, 10, { font: 'micro', color: now >= most ? GREEN.warn : GAUGES.ink });
      g.fillStyle = GAUGES.track; g.fillRect(bar, y + 20, 40, 3);
      g.fillStyle = now >= most ? GREEN.warn : GREEN.dim; g.fillRect(bar, y + 20, 40 * Math.min(1, now / Math.max(1, most)), 3);
    };
    end(-1, r.from); end(1, r.to);
    g.fillStyle = lit ? LIT : GREEN.fill; g.fillRect(x + SIDE, y + 6, wide, h - 12);
    const text = r.name.toUpperCase(), mid = x + w / 2 - 6, ink = inkOf(r, lit), t = measure(text, 'micro');
    write(g, text, mid - t / 2, y, 90, h, { font: 'micro', color: ink });
    arrow(g, mid + t / 2 + 8, y + h / 2, 1, ink); arrow(g, mid + t / 2 + 12, y + h / 2, 1, ink);
  },
  move(g, r, { x, y, w, h }, lit, side) {
    const mid = x + w / 2, cy = y + h / 2, amount = (n, at, on) => centred(g, n, at, y, h, { font: 'tiny', color: on ? '#ffffff' : n ? GAUGES.ink : GAUGES.dim });
    amount(r.ship, x + 52, side < 0); amount(r.base, x + w - 52, side > 0);
    const name = r.name.toUpperCase(), wide = measure(name, 'micro') + 18;
    drawIcon(g, r, mid - wide / 2 + 6, cy, 15, GAUGES.ink);
    write(g, name, mid - wide / 2 + 18, y, 80, h, { font: 'micro', color: lit ? '#ffffff' : wareOf(r.sign)?.color ?? GREEN.ink });
    arrow(g, x + SIDE - 2, cy, -1, !r.base ? GAUGES.track : side < 0 ? GREEN.main : GREEN.dim); arrow(g, x + w - SIDE + 2, cy, 1, !r.ship ? GAUGES.track : side > 0 ? GREEN.main : GREEN.dim);
  },
  ask(g, r, { x, y, w }, lit) {
    sign(g, 'ask', x + 7, y + 4, 8, lit ? GREEN.main : GREEN.dim);
    wrap(r.name, 'tiny', w - 26).forEach((t, i) => write(g, t, x + 22, y + 3 + i * 11, w, 11, { font: 'tiny', color: lit ? '#ffffff' : GREEN.ink }));
  },
  line(g, r, { x, y, w, h }, lit) {
    const ink = inkOf(r, lit), end = x + w - 6, text = r.fitted === true ? tr('NASAZENO') : r.fitted;
    drawIcon(g, r, x + 11, y + h / 2, r.icon ? 15 : 14, ink);
    write(g, r.name.toUpperCase() + (r.count ? ' x' + r.count : ''), x + 22, y, w, h, { font: 'tiny', color: ink });
    if (text) write(g, text, end - measure(text, 'micro'), y, 60, h, { font: 'micro', color: GREEN.dim });
  }
};
function arrow(g, x, y, way, color) { g.beginPath(); g.moveTo(x - way * 2, y - 3.5); g.lineTo(x + way * 2, y); g.lineTo(x - way * 2, y + 3.5); g.strokeStyle = color; g.lineWidth = 1.5; g.stroke(); }
const FLAT = new Set(['line', 'ask', 'store']);   // no field behind them until they are chosen

export function drawPanel(g, b, list, c) {
  const m = c.memory, p = c.pointer?.join();
  list.box = b;   // for the arrows
  // The pointer chooses only when it moves, so that arrows work under it
  const name = () => list.title + '/' + list.at;
  if (p !== m.p || list.rolled) { m.p = p; const i = p && !list.held ? rowAt(list, b, c.pointer) : -1; if (i >= 0 && i !== list.at) { list.hover?.(i); m.chosen = name(); } }
  const all = placed(list, b), { boxes, captions, seen, foot, head } = all, now = boxes[list.at], most = all.h - seen;
  // What was chosen in another way than by the pointer is always whole
  const to = list.to ?? list.scroll ?? 0, chosen = m.chosen !== name();
  m.chosen = name();
  const want = list.to = Math.max(0, Math.min(most, now && chosen ? Math.max(Math.min(to, now.y - CAPTION - SPACE), now.y + now.h + SPACE - seen) : to));
  list.scroll = c.live ? want + ((list.scroll ?? 0) - want) * Math.exp(-c.dt * 14) : want;
  if (Math.abs(list.scroll - want) < 0.5) list.rolled = false;
  const top = b.y + head - Math.min(list.scroll, most);
  g.fillStyle = GREEN.back + 'e6'; g.fillRect(b.x, b.y, b.w, head + seen + foot);
  g.fillStyle = GREEN.fill; g.fillRect(b.x, b.y, b.w, HEAD);
  if (list.icon) drawIcon(g, list, b.x + PAD + 9, b.y + HEAD / 2, 18, GREEN.ink);
  write(g, list.title.toUpperCase(), b.x + PAD + (list.icon ? 25 : 0), b.y, b.w, HEAD, { font: 'small', color: GREEN.main });
  helpOf(list, b.w).forEach((t, i) => write(g, t, b.x + PAD, b.y + HEAD + 3 + i * HELP, b.w, HELP, { font: 'micro', color: GAUGES.ink }));
  const spots = spotsNow();
  g.save();
  g.beginPath(); g.rect(b.x, b.y + head, b.w, seen); g.clip();
  for (const { text, x, y } of captions) write(g, text, b.x + x, top + y - 1, 120, CAPTION - 2, { font: 'micro', color: GREEN.dim });
  list.rows.forEach((r, i) => {
    const box = { ...boxes[i], x: b.x + boxes[i].x, y: top + boxes[i].y }, lit = i === list.at, as = r.as ?? 'line';
    if (box.y > b.y + head + seen || box.y + box.h < b.y + head) return;
    if (as !== 'store' && (lit || !FLAT.has(as))) { g.fillStyle = lit ? LIT : GREEN.fill + 'b0'; g.fillRect(box.x, box.y, box.w, box.h); }
    if ((as === 'tile' || as === 'good') && c.data.pins?.some(p => p.name === (r.pin ?? r.name))) sign(g, 'pin', box.x + box.w - 10, box.y + 3, 7, GREEN.main);
    shapes[as](g, r, box, lit, lit && c.pointer && rowAt(list, b, c.pointer) === i ? sideAt(b, c.pointer[0]) : 0);
  });
  g.restore();
  cutSpots(g, spots, b.y + head, b.y + head + seen);
  // More above or below
  g.fillStyle = GREEN.main;
  if (most > 1) { const k = seen / all.h; g.fillRect(b.x + b.w - 4, b.y + head + Math.min(list.scroll, most) * k, 3, seen * k); }
  if (foot && list.rows[list.at]) drawFoot(g, list.rows[list.at], b.x, b.y + head + seen, b.w, foot);
}
// The name and the whole price of what is chosen, and what comes with it
function drawFoot(g, r, x, y, w, h) {
  const short = r.cost.find(c => c.have < c.need), all = r.back ?? r.cost, wide = all.length ? wideOf(all) : 0;
  const note = r.limit ? [r.limit, GAUGES.low] : short ? [tr('Chybí ') + wareName(short.id).toLowerCase(), GAUGES.low] : r.why ? [r.why, GAUGES.low] : r.about ? [r.about, r.tone ?? GREEN.dim] : r.note ? [tr('Nahradí: ') + r.note, GREEN.warn] : r.count ? [tr('Máš ') + r.count, GREEN.dim] : r.fitted ? [r.hang ? tr('Sundat') : tr('Nasazeno'), GREEN.dim] : null;
  const lines = [note, r.plus && [r.plus, GREEN.main]].filter(Boolean), high = lines.length > 1 ? FOOT : h, top = lines.length === 1 ? (h - FOOT) / 2 : 0;
  g.fillStyle = GREEN.fill; g.fillRect(x, y, w, h);
  write(g, r.name.toUpperCase(), x + PAD, y + (lines.length ? top + 4 : 0), w, lines.length ? 13 : h, { font: 'small', color: '#ffffff' });
  lines.forEach(([text, color], i) => write(g, text, x + PAD, y + top + 17 + i * LINE, w - PAD * 2, 11, { font: 'micro', color }));
  if (wide) prices(g, all, x + w - PAD - wide * 0.6, y, high, wide * 1.2);
}
