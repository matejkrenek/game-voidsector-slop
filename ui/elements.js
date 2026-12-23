// Kinds of UI elements in the look of a phosphor monitor. button, bar and panel replace those of the engine, the rest is new
import { PROPS, drawText, fill, measure, ratio, rowOf, skinOf } from 'engine';
import { GREEN } from './look.js';
import { drawLogo } from './logo.js';
import { drawCompass } from './compass.js';
import { drawRadar } from './radar.js';
import materials from '../data/materials.js';
import { SETTINGS, setSetting, settings, uiVolume } from './data.js';

const { TEXT, KEY, ACTION, FONT, ALIGN } = PROPS;
const ease = (m, on, dt) => m.lit = Math.max(0, Math.min(1, (m.lit ?? 0) + (on ? dt * 12 : -dt * 7)));
const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
const right = (g, text, x, y, w, h, o) => write(g, text, x + w - measure(text, o.font), y, w, h, o);
function frame(g, x, y, w, h, color, wide = 1) { g.strokeStyle = color; g.lineWidth = wide; g.strokeRect(x + wide / 2, y + wide / 2, w - wide, h - wide); }

// Small signs of the materials, drawn in a square of 10
const SIGNS = {
  iron: g => { g.moveTo(3, 1); g.lineTo(8, 1.5); g.lineTo(9.5, 6); g.lineTo(6, 9.3); g.lineTo(1.5, 8); g.lineTo(0.7, 4); g.closePath(); },
  crystal: g => { g.moveTo(5, 0.3); g.lineTo(8.5, 5); g.lineTo(5, 9.7); g.lineTo(1.5, 5); g.closePath(); g.moveTo(1.5, 5); g.lineTo(8.5, 5); },
  plasma: g => { g.arc(5, 5, 4.2, 0, 7); g.moveTo(6.6, 5); g.arc(5, 5, 1.6, 0, 7); },
  dark: g => { g.rect(1, 1, 8, 8); g.moveTo(1, 1); g.lineTo(9, 9); g.moveTo(9, 1); g.lineTo(1, 9); }
};

const STOCKS = { bullets: 'Guns', rockets: 'Rockets', cargo: 'Cargo' };

// Dark text on a lit button would drown in the glow, so it is drawn once more after it
const late = [];
// Slider: where the track is. The label is above it, the value on the right
const track = b => ({ x: b.x, w: b.w, y: b.y + b.h - 8, h: 7 });
function slide(el, b, host, [x]) {
  const t = track(b), v = Math.round(Math.max(0, Math.min(1, (x - t.x) / t.w)) * 20) / 20;
  if (v === settings[el.value]) return false;
  setSetting(el.value, v);
  host.sound?.volume(uiVolume());
  return true;
}

export const elements = {
  panel: {
    name: 'Panel', size: [160, 100], make: { title: '' }, props: [{ k: 'title', label: 'Title', type: 'text' }],
    draw(g, b, el, c) {
      const s = skinOf(c.skin);
      g.fillStyle = s.dark + 'd8'; g.fillRect(b.x, b.y, b.w, b.h);
      frame(g, b.x, b.y, b.w, b.h, s.trim[1]);
      if (el.title) { const w = measure(el.title, 'small') + 10; g.fillStyle = s.trim[1]; g.fillRect(b.x, b.y, w, 15); write(g, el.title, b.x + 5, b.y, w, 15, { font: 'small', color: s.ink }); }
    }
  },
  button: {
    name: 'Button', size: [180, 28], make: { text: 'BUTTON', font: 'big', look: 'list', align: 0, key: '', action: '' },
    props: [TEXT, { k: 'look', label: 'Look', type: 'select', options: [['list', 'Menu line'], ['solid', 'Framed'], ['hint', 'Key hint'], ['none', 'Key only, not drawn']] }, { ...FONT, when: el => el.look !== 'hint' }, { ...ALIGN, when: el => el.look !== 'hint' }, KEY, ACTION],
    // The selected button turns inside out, the light fills it from the left
    draw(g, b, el, c) {
      if (el.look === 'none') return;
      const s = skinOf(c.skin), k = ease(c.memory, !!c.state, c.dt), down = c.state === 'down', text = fill(el.text, c.data, c.nameOf);
      if (el.look === 'hint') {
        const w = el.key ? measure(el.key.toUpperCase(), 'small') + 8 : 0, y = b.y + (b.h - 15) / 2, color = k > 0.5 ? s.accent : s.dim;
        if (w) { if (k > 0.5) { g.fillStyle = s.accent; g.fillRect(b.x, y, w, 15); } else frame(g, b.x, y, w, 15, s.dim); write(g, el.key.toUpperCase(), b.x + 4, y, w, 15, { font: 'small', color: k > 0.5 ? s.on : s.ink }); }
        write(g, text, b.x + (w && w + 6), y, b.w, 15, { font: 'small', color });
        return;
      }
      const list = el.look === 'list', pad = 10, x = b.x + pad + (b.w - pad * 2 - measure(text, el.font)) * (el.align ?? 0), full = b.w * (1 - (1 - k) ** 3);
      if (!list) { g.fillStyle = s.panel; g.fillRect(b.x, b.y, b.w, b.h); frame(g, b.x, b.y, b.w, b.h, s.dim); }
      else if (k < 1) { g.fillStyle = s.trim[1]; g.fillRect(b.x, b.y, 2, b.h); }
      write(g, text, x, b.y, b.w, b.h, { font: el.font, color: s.ink });
      if (!full) return;
      g.save();
      g.beginPath(); g.rect(b.x, b.y, full, b.h); g.clip();
      g.fillStyle = down ? s.ink : s.accent; g.fillRect(b.x, b.y, b.w, b.h);
      const label = q => write(q, text, x, b.y, b.w, b.h, { font: el.font, color: s.on });
      label(g);
      g.restore();
      if (late.length > 20) late.length = 0;
      late.push(q => { q.beginPath(); q.rect(b.x, b.y, full, b.h); q.clip(); label(q); });
    }
  },
  slider: {
    name: 'Slider', size: [200, 24], make: { value: 'master' }, props: [{ k: 'value', label: 'Changes', type: 'select', options: Object.entries(SETTINGS).map(([k, [name]]) => [k, name]) }],
    at: (el, b, host, point) => ({ key: el.id, point }),
    press(el, b, host, to) { slide(el, b, host, to.point); },
    drag(el, b, host, p) { if (slide(el, b, host, p)) host.sound?.play('tick'); },
    step(el, host, dx) {
      if (!dx) return false;
      const v = Math.max(0, Math.min(1, Math.round((settings[el.value] + dx * 0.05) * 20) / 20));
      setSetting(el.value, v);
      host.sound?.volume(uiVolume());
      return true;
    },
    draw(g, b, el, c) {
      const s = skinOf(c.skin), t = track(b), v = settings[el.value], lit = ease(c.memory, !!c.state, c.dt) > 0.4, n = 20, one = t.w / n;
      write(g, SETTINGS[el.value][0].toUpperCase(), b.x, b.y, b.w, 14, { font: 'tiny', color: lit ? s.accent : s.ink });
      right(g, Math.round(v * 100) + '%', b.x, b.y, b.w, 14, { font: 'tiny', color: lit ? s.accent : s.ink });
      for (let i = 0; i < n; i++) { g.fillStyle = i < Math.round(v * n) ? lit ? s.accent : s.dim : s.trim[0]; g.fillRect(t.x + i * one, t.y, one - 2, t.h); }
    }
  },
  toggle: {
    name: 'Fullscreen switch', size: [200, 16], make: { action: 'do:fullscreen' }, props: [ACTION], step: () => false,
    draw(g, b, el, c) {
      const s = skinOf(c.skin), can = document.fullscreenEnabled, on = !!document.fullscreenElement, lit = ease(c.memory, !!c.state, c.dt) > 0.4, color = !can ? s.dim : lit ? s.accent : s.ink;
      write(g, 'FULLSCREEN', b.x, b.y, b.w, b.h, { font: 'tiny', color });
      right(g, !can ? 'NOT AVAILABLE' : on ? '[ON]' : '[OFF]', b.x, b.y, b.w, b.h, { font: 'tiny', color });
    }
  },
  bar: {
    name: 'Gauge', size: [170, 36], make: { value: 'hp', label: 'HULL', parts: 20 },
    props: [{ k: 'value', label: 'Shows', type: 'select', options: [['hp', 'Hull'], ['fuel', 'Fuel'], ['xp', 'Experience']] }, { k: 'label', label: 'Label', type: 'text' }, { k: 'parts', label: 'Segments', type: 'num', min: 0, max: 40 }],
    // Segments, 0 of them = a thin line. Under 28 high everything is smaller. Low hull or fuel turns amber and blinks
    draw(g, b, el, c) {
      const m = c.memory, s = skinOf(c.skin), v = ratio(c.data, el.value), low = v < (el.value === 'hp' ? 0.3 : el.value === 'fuel' ? c.data.warn_fuel ?? 0.25 : 0), label = low && el.value === 'fuel' ? v > 0 ? 'LOW FUEL' : 'NO FUEL' : el.label, main = low ? GREEN.warn : s.accent;
      if (m.last > v + 0.001) m.hit = 1;
      m.last = v; m.hit = Math.max(0, (m.hit ?? 0) - c.dt * 3);
      m.ghost = m.hit > 0 ? m.ghost ?? v : v;
      const small = b.h < 28, font = small ? 'tiny' : 'text', gap = small ? 1 : 2, up = small ? 13 : 20, h = el.parts ? small ? 6 : 12 : 3, y = b.y + b.h - h, shown = !low || Math.floor(c.time * 4) % 2 || !c.live;
      if (label) { write(g, fill(label, c.data, c.nameOf), b.x, y - up, b.w, up - 2, { font, color: low ? main : s.ink }); if (el.parts) right(g, Math.ceil(v * 100) + '%', b.x, y - up, b.w, up - 2, { font, color: low ? main : s.ink }); }
      if (!el.parts) { g.fillStyle = s.trim[0]; g.fillRect(b.x, y, b.w, h); g.fillStyle = main; g.fillRect(b.x, y, b.w * v, h); return; }
      const n = el.parts, one = (b.w + gap) / n, full = Math.ceil(v * n - 0.02), old = Math.ceil(m.ghost * n - 0.02);
      for (let i = 0; i < n; i++) { g.fillStyle = i < full && shown ? main : i < old && i >= full ? s.ink : s.trim[0]; g.fillRect(b.x + i * one, y, one - gap, h); }
    }
  },
  material: {
    name: 'Material', size: [112, 15], make: { value: 'iron' }, props: [{ k: 'value', label: 'Shows', type: 'select', options: materials.rows.map(r => [r.id, r.name]) }],
    draw(g, b, el, c) {
      const m = c.memory, s = skinOf(c.skin), material = rowOf('materials', el.value), n = Math.round(c.data[el.value] ?? 0), y = b.y + (b.h - 8) / 2;
      if (n > m.last) m.up = 1;
      m.last = n; m.up = Math.max(0, (m.up ?? 0) - c.dt * 2.5);
      g.save(); g.translate(b.x, y); g.scale(0.8, 0.8); g.beginPath(); SIGNS[el.value](g); g.strokeStyle = material.color; g.lineWidth = 1.5; g.stroke(); g.restore();
      write(g, material.name.toUpperCase(), b.x + 14, b.y, b.w, b.h, { font: 'tiny', color: s.dim });
      right(g, n, b.x, b.y, b.w, b.h, { font: 'small', color: m.up ? '#ffffff' : s.ink });
    }
  },
  // What is loaded / in reserve, or how full the cargo space is. A ship without rockets shows none of them
  stock: {
    name: 'Ammo or cargo', size: [112, 15], make: { value: 'bullets' }, props: [{ k: 'value', label: 'Shows', type: 'select', options: Object.entries(STOCKS) }],
    draw(g, b, el, c) {
      const s = skinOf(c.skin), k = el.value, n = Math.floor(c.data[k] ?? 0), most = c.data['max_' + k] ?? 0, spare = Math.floor(c.data['spare_' + k] ?? 0), busy = c.data['reload_' + k] ?? 0, cargo = k === 'cargo';
      if (!most && !cargo) return;
      const warn = cargo ? n >= most : !n && !busy, label = busy ? 'RELOADING' : cargo || n ? STOCKS[k].toUpperCase() : spare ? 'RELOAD [C]' : 'NO AMMO', color = warn ? GREEN.warn : null;
      write(g, label, b.x, b.y, b.w, b.h, { font: 'tiny', color: color ?? s.dim });
      right(g, n + '/' + (cargo ? most : spare), b.x, b.y, b.w, b.h, { font: 'small', color: color ?? s.ink });
      if (busy) { g.fillStyle = s.trim[0]; g.fillRect(b.x, b.y + b.h - 1, b.w, 1); g.fillStyle = s.accent; g.fillRect(b.x, b.y + b.h - 1, b.w * busy, 1); }
    }
  },
  radar: {
    name: 'Radar', size: [104, 104], make: { power: 1 },
    props: [{ k: 'power', label: 'Brightness', type: 'range', min: 0, max: 1 }],
    draw: drawRadar
  },
  compass: { name: 'Compass', size: [80, 80], make: {}, props: [], draw: drawCompass },
  logo: { name: 'Logo', size: [230, 104], make: {}, props: [], draw(g, b, el, c) { drawLogo(g, b, skinOf(c.skin).accent, c.live ? c.time : 3); } },
  crt: {
    name: 'CRT screen', size: [60, 40], full: true, make: {}, props: [],
    draw(g, b) { glow(g, settings.glow); for (const again of late.splice(0)) { g.save(); again(g); g.restore(); } lines(g, b, settings.scanlines); }
  }
};

// Light spilling from everything drawn so far: the picture made small twice, both added up in the larger one and laid over at once, because a pass over the whole screen is what takes time
const spare = [4, 14].map(by => ({ by, c: document.createElement('canvas') }));
function glow(g, power) {
  if (!power) return;
  const from = g.canvas, [near, wide] = spare;
  for (const { by, c } of spare) {
    const w = Math.ceil(from.width / by), h = Math.ceil(from.height / by), q = c.getContext('2d');
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    q.globalCompositeOperation = 'copy';
    q.globalAlpha = by === near.by ? 0.6 : 1;
    q.drawImage(by === near.by ? from : near.c, 0, 0, w, h);
  }
  const q = near.c.getContext('2d');
  q.globalCompositeOperation = 'lighter';
  q.globalAlpha = 1;
  q.imageSmoothingQuality = 'medium';
  q.drawImage(wide.c, 0, 0, near.c.width, near.c.height);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'lighter';
  g.imageSmoothingQuality = 'low';
  g.globalAlpha = power * 0.42;
  g.drawImage(near.c, 0, 0, from.width, from.height);
  g.restore();
}
// Dark lines and corners, drawn once for a size
let sheet = null, sheetKey = '';
function lines(g, b, power) {
  const k = g.getTransform().a, w = g.canvas.width, h = g.canvas.height, key = [w, h, power].join();
  if (key !== sheetKey) {
    sheetKey = key;
    sheet = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const q = sheet.getContext('2d'), gap = Math.max(3, Math.round(k * 1.2)), dark = q.createRadialGradient(0, 0, 0.95, 0, 0, 1.42);
    q.fillStyle = `rgba(0,8,2,${power * 0.5})`;
    for (let y = 0; y < h; y += gap) q.fillRect(0, y, w, Math.max(1, Math.round(gap / 3)));
    dark.addColorStop(0, 'rgba(0,4,1,0)'); dark.addColorStop(1, 'rgba(0,4,1,.35)');
    q.setTransform(w / 2, 0, 0, h / 2, w / 2, h / 2);
    q.fillStyle = dark; q.fillRect(-1, -1, 2, 2);
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sheet, 0, 0); g.restore();
}
