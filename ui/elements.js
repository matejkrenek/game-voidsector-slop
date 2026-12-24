// Kinds of UI elements in the look of a phosphor monitor. button, bar and panel replace those of the engine, the rest is new
import { ELEMENTS as PLAIN, PROPS, drawText, fill, fullscreen, measure, ratio, rowsOf, skinOf } from 'engine';
import { GAUGES, GREEN } from './look.js';
import { drawLogo } from './logo.js';
import { drawStudio } from './studio.js';
import { drawCompass } from './compass.js';
import { drawChart } from './chart.js';
import { drawRadar } from './radar.js';
import { drawAlly, drawBars, drawRadio } from './radio.js';
import { drawGoal, drawNeeds, drawSensor, drawStep, drawTow, drawTrader, drawSpill, drawTrail } from './goal.js';
import { GROUPS, ROW, drawControls, drawTally } from './controls.js';
import { drawBurning, drawHeat, drawSunName, drawSunWay } from './sun.js';
import { drawRoll } from './roll.js';
import { changes } from './changes.js';
import { asking, field, note, rating, topic } from './form.js';
import { drawDrive } from './drive.js';
import { drawGate, drawZone, drawZoneName } from './zone.js';
import { drawBoot, drawOutage } from './outage.js';
import { drawBoss } from './boss.js';
import { drawWays } from './ways.js';
import { drawNotice, drawScan } from './scan.js';
import { actionAt, drawActions } from './actions.js';
import { drawLesson } from './lesson.js';
import { drawEntry } from './archive.js';
import { drawPins, drawResearch, pinAt, pressPin } from './pins.js';
import { drawBuilder, tileAt } from './builder.js';
import { drawDock, drawGain, drawYard, listOf, markAt } from './dock.js';
import { barAt, inPanel, roll, rollTo, rowAt, sideAt, walk } from './panel.js';
import { drawTree } from './tree.js';
import { SOLID, sign } from './signs.js';
import { drawTip, ware } from './tip.js';
import { SETTINGS, setSetting, settings, uiVolume } from './data.js';
import { language, tr } from '../lang/index.js';

const { TEXT, KEY, ACTION, FONT, ALIGN } = PROPS;
const ease = (m, on, dt) => m.lit = Math.max(0, Math.min(1, (m.lit ?? 0) + (on ? dt * 12 : -dt * 7)));
const write = (g, text, x, y, w, h, o) => drawText(g, String(text), x, y, w + 40, h, { edge: 'none', ...o });
const right = (g, text, x, y, w, h, o) => write(g, text, x + w - measure(text, o.font), y, w, h, o);
function frame(g, x, y, w, h, color, wide = 1) { g.strokeStyle = color; g.lineWidth = wide; g.strokeRect(x + wide / 2, y + wide / 2, w - wide, h - wide); }

const blink = c => !c.live || Math.floor(c.time * 4) % 2 > 0;

const ABILITIES = ['nitro', 'light', 'guard', 'pulse', 'scan', 'cannon', 'rockets'], AMMO = [['bullets', 'cannon'], ['rockets', 'rockets']];   // ammo and the ability that uses it
// Switches of the settings: is it on, null = it cannot be used here, a text = what is chosen
const SWITCHES = {
  fullscreen: ['Celá obrazovka', () => fullscreen.able ? fullscreen.on : null],
  fps: ['Ukazovat FPS', () => settings.fps > 0],
  mouse: ['Řízení myší', () => settings.mouse > 0],
  hints: ['Nápověda pro začátek', () => settings.hints > 0],
  telemetry: ['Posílat postup hrou', () => settings.telemetry > 0],
  language: ['Jazyk', () => language.name]
};

function ammoLine(g, k, end, y, c) {
  const h = 11, n = Math.floor(c.data[k] ?? 0), spare = Math.floor(c.data['spare_' + k] ?? 0), busy = c.data['reload_' + k] ?? 0, empty = !n && !busy, rest = '/' + spare, x = end - measure(rest, 'micro'), at = end - 52;   // signs stay under each other whatever the numbers are
  write(g, rest, x, y, 60, h, { font: 'micro', color: GAUGES.dim });
  write(g, n, x - measure(String(n), 'tiny'), y, 60, h, { font: 'tiny', color: empty ? GAUGES.low : GAUGES.ink });
  if (!empty || blink(c)) sign(g, k, at, y + (h - 8) / 2, 8, empty ? GAUGES.low : GAUGES[k]);
  if (empty && spare) write(g, '[C]', at - 16, y, 60, h, { font: 'micro', color: GAUGES.low });
  if (busy) { g.fillStyle = GAUGES.track; g.fillRect(at, y + h - 1, 52, 1); g.fillStyle = GAUGES[k]; g.fillRect(at, y + h - 1, 52 * busy, 1); }
}
function abilitySign(g, id, x, y, r, { on, wait = 0, off, uses }, m, dt) {
  const color = off ? GAUGES.low : GAUGES[id], size = r * 1.1;
  m.on = on ? 1 : Math.max(0, (m.on ?? 0) - dt * 6);
  const ring = (color, part) => { g.beginPath(); g.arc(x, y, r, -Math.PI / 2, Math.PI * (2 * part - 0.5)); g.strokeStyle = color; g.lineWidth = 1.5; g.stroke(); };
  g.save();
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#030a0599'; g.fill();
  if (m.on) { g.save(); g.globalAlpha *= m.on * 0.85; g.fillStyle = color; g.fill(); g.restore(); }
  ring(GAUGES.track, 1);
  if (!off) ring(color, 1 - wait);
  if (!m.on && (wait || off)) g.globalAlpha *= 0.45;
  sign(g, id, x - size / 2, y - size / 2, size, m.on > 0.5 ? '#030a05' : color);
  // Dots under it: how many times in a row it can be used
  if (uses?.[1] > 1) for (let i = 0; i < uses[1]; i++) { g.beginPath(); g.arc(x + (i - (uses[1] - 1) / 2) * 5, y + r + 4, 1.5, 0, 7); g.fillStyle = i < uses[0] ? color : GAUGES.track; g.fill(); }
  g.restore();
}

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

const drawPlain = PLAIN.text.draw;   // the engine puts the kinds below over its own
export const elements = {
  // Texts of screens are Czech and shown in the language of the player
  text: { ...PLAIN.text, draw: (g, b, el, c) => drawPlain(g, b, { ...el, text: tr(el.text) }, c) },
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
    props: [TEXT, { k: 'look', label: 'Look', type: 'select', options: [['list', 'Menu line'], ['plain', 'Menu line without the edge'], ['solid', 'Framed'], ['hint', 'Key hint'], ['none', 'Key only, not drawn']] }, { ...FONT, when: el => el.look !== 'hint' }, { ...ALIGN, when: el => el.look !== 'hint' }, KEY, ACTION],
    // The selected button turns inside out, the light fills it from the left
    draw(g, b, el, c) {
      if (el.look === 'none') return;
      const s = skinOf(c.skin), k = ease(c.memory, !!c.state, c.dt), down = c.state === 'down', text = fill(tr(el.text), c.data, c.nameOf);
      if (el.look === 'hint') {
        const w = el.key ? measure(el.key.toUpperCase(), 'small') + 8 : 0, y = b.y + (b.h - 15) / 2, color = k > 0.5 ? s.accent : s.dim;
        if (w) { if (k > 0.5) { g.fillStyle = s.accent; g.fillRect(b.x, y, w, 15); } else frame(g, b.x, y, w, 15, s.dim); write(g, el.key.toUpperCase(), b.x + 4, y, w, 15, { font: 'small', color: k > 0.5 ? s.on : s.ink }); }
        write(g, text, b.x + (w && w + 6), y, b.w, 15, { font: 'small', color });
        return;
      }
      const list = el.look === 'list', plain = el.look === 'plain', pad = 10, x = b.x + pad + (b.w - pad * 2 - measure(text, el.font)) * (el.align ?? 0), full = b.w * (1 - (1 - k) ** 3);
      if (!list && !plain) { g.fillStyle = s.panel; g.fillRect(b.x, b.y, b.w, b.h); frame(g, b.x, b.y, b.w, b.h, s.dim); }
      else if (list && k < 1) { g.fillStyle = s.trim[1]; g.fillRect(b.x, b.y, 2, b.h); }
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
      write(g, tr(SETTINGS[el.value][0]).toUpperCase(), b.x, b.y, b.w, 14, { font: 'tiny', color: lit ? s.accent : s.ink });
      right(g, Math.round(v * 100) + '%', b.x, b.y, b.w, 14, { font: 'tiny', color: lit ? s.accent : s.ink });
      for (let i = 0; i < n; i++) { g.fillStyle = i < Math.round(v * n) ? lit ? s.accent : s.dim : s.trim[0]; g.fillRect(t.x + i * one, t.y, one - 2, t.h); }
    }
  },
  toggle: {
    name: 'Switch', size: [200, 16], make: { value: 'fullscreen', action: 'do:fullscreen' }, props: [{ k: 'value', label: 'Shows', type: 'select', options: Object.entries(SWITCHES).map(([k, [name]]) => [k, name]) }, ACTION], step: () => false,
    draw(g, b, el, c) {
      const s = skinOf(c.skin), [name, state] = SWITCHES[el.value ?? 'fullscreen'], on = state(), lit = ease(c.memory, !!c.state, c.dt) > 0.4, color = on === null ? s.dim : lit ? s.accent : s.ink;
      write(g, tr(name).toUpperCase(), b.x, b.y, b.w, b.h, { font: 'tiny', color });
      right(g, typeof on === 'string' ? `[${on.toUpperCase()}]` : on === null ? tr('NEDOSTUPNÉ') : on ? tr('[ZAP]') : tr('[VYP]'), b.x, b.y, b.w, b.h, { font: 'tiny', color });
    }
  },
  // Seen only when it is on in the settings, always in the editor. Faint, so that it does not draw the eye
  fps: {
    name: 'Frames per second', size: [60, 12], make: {}, props: [],
    draw(g, b, el, c) {
      if (c.live && !settings.fps) return;
      const text = (c.data.fps ?? 0) + ' FPS';
      g.save(); g.globalAlpha *= 0.4;
      right(g, text, b.x, b.y, b.w, b.h, { font: 'micro', color: GAUGES.dim });
      g.restore();
    }
  },
  bar: {
    name: 'Gauge', size: [104, 9], make: { value: 'hp', parts: 0 },
    props: [{ k: 'value', label: 'Shows', type: 'select', options: [['hp', 'Hull'], ['fuel', 'Fuel'], ['xp', 'Experience']] }, { k: 'parts', label: 'Segments', type: 'num', min: 0, max: 40 }],
    // A sign, a thin line and a small number, experience is only the line. Low hull or fuel blinks, fuel turns red too
    draw(g, b, el, c) {
      const m = c.memory, s = skinOf(c.skin), v = ratio(c.data, el.value), low = v < (el.value === 'hp' ? 0.3 : el.value === 'fuel' ? c.data.warn_fuel ?? 0.25 : 0), main = low ? GAUGES.low : GAUGES[el.value] ?? s.accent;
      if (m.last > v + 0.001) m.hit = 1;
      m.last = v; m.hit = Math.max(0, (m.hit ?? 0) - c.dt * 3);
      m.ghost = m.hit > 0 ? m.ghost ?? v : v;
      const marked = !!SOLID[el.value], shown = !low || blink(c), x = b.x + (marked ? 13 : 0), w = b.w - (marked ? 36 : 0), h = 3, y = marked ? b.y + (b.h - h) / 2 : b.y + b.h - h;
      if (marked) {
        if (shown) sign(g, el.value, b.x, b.y + (b.h - 8) / 2, 8, main);
        right(g, Math.ceil(v * 100), b.x, b.y, b.w, b.h, { font: 'micro', color: low ? main : GAUGES.ink });
      }
      g.fillStyle = GAUGES.track; g.fillRect(x, y, w, h);
      if (m.ghost > v) { g.fillStyle = GAUGES.ink; g.fillRect(x, y, w * m.ghost, h); }
      if (shown) { g.fillStyle = main; g.fillRect(x, y, w * v, h); }
      if (el.parts) { g.fillStyle = s.dark; for (let i = 1; i < el.parts; i++) g.fillRect(x + w * i / el.parts - 0.5, y, 1, h); }
    }
  },
  // Everything in the hold, or in the storage of the base, in one line that ends on the right: materials that are there, then how full it is
  hold: {
    name: 'Materials and cargo', size: [200, 11], make: { of: '' }, props: [{ k: 'of', label: 'Shows', type: 'select', options: [['', 'The ship'], ['base', 'The storage of the base']] }],
    draw(g, b, el, c) {
      const base = el.of === 'base', all = base ? c.data.store ?? {} : c.data, m = c.memory, n = Math.floor((base ? c.data.stored : c.data.cargo) ?? 0), most = (base ? c.data.max_store : c.data.max_cargo) ?? 0;
      let x = b.x + b.w, y = b.y + (b.h - 7) / 2, under = 0;
      const put = (id, text, color, ink) => {
        x -= measure(text, 'micro'); write(g, text, x, b.y + under, b.w, b.h, { font: 'micro', color: ink });
        x -= 9; ware(g, id, x, y, text, { color });
        x -= 7;
      };
      put(base ? 'base' : 'cargo', n + '/' + most, n >= most ? GREEN.warn : GAUGES.dim, n >= most ? GREEN.warn : GAUGES.dim);
      const list = table => {
        for (const { id, color } of [...rowsOf(table)].reverse()) {
          const have = Math.round(all[id] ?? 0), was = m[id] ??= { last: have, up: 0 };
          if (have > was.last) was.up = 1;
          was.last = have; was.up = Math.max(0, was.up - c.dt * 2.5);
          if (have) put(id, String(have), was.up ? '#ffffff' : color, was.up ? '#ffffff' : GAUGES.ink);
        }
      };
      list('materials');
      // What the factory has made is on a line of its own under the ore
      x = b.x + b.w; y += 11; under = 11;
      list('goods');
    }
  },
  // What is loaded / in reserve, a line for each kind of weapon the ship has, from the bottom up. Empty: red, with the key that reloads
  ammo: {
    name: 'Ammo', size: [70, 24], make: {}, props: [],
    draw(g, b, el, c) {
      let y = b.y + b.h - 11;
      for (const [k, weapon] of AMMO) {
        if (!c.data['max_' + k] || c.data.abilities?.[weapon] === null) continue;
        ammoLine(g, k, b.x + b.w, y, c);
        y -= 13;
      }
    }
  },
  // Round signs of what the ship can do, only of what it has, the last one on the right: full of light while it is used, a ring closes around it until it can be used again, red when it cannot
  abilities: {
    name: 'Abilities', size: [156, 18], make: {}, props: [],
    draw(g, b, el, c) {
      let x = b.x + b.w - b.h / 2;
      for (const id of [...ABILITIES].reverse()) {
        const state = c.data.abilities?.[id];
        if (!state) continue;
        abilitySign(g, id, x, b.y + b.h / 2, b.h / 2 - 1, state, c.memory[id] ??= {}, c.dt);
        x -= b.h + 5;
      }
    }
  },
  radar: {
    name: 'Radar', size: [104, 104], make: { power: 1 },
    props: [{ k: 'power', label: 'Brightness', type: 'range', min: 0, max: 1 }],
    draw: drawRadar
  },
  compass: { name: 'Compass', size: [80, 80], make: {}, props: [], draw: drawCompass },
  chart: { name: 'Map of a planet', size: [84, 84], make: {}, props: [], draw: drawChart },
  research: { name: 'Running research', size: [200, 16], make: {}, props: [], draw: drawResearch },
  pins: {
    name: 'Pinned recipes', size: [200, 95], make: {}, props: [],
    at: (el, b, host, p) => pinAt(host.data, b, p),
    press(el, b, host, { pin }) { pressPin(pin); },
    draw: drawPins
  },
  goal: { name: 'Way to the base', size: [60, 12], make: {}, props: [], draw: drawGoal },
  drive: { name: 'Stages of the jump drive', size: [140, 11], make: {}, props: [], draw: drawDrive },
  roll: { name: 'Rolling credits', size: [420, 330], make: {}, props: [], draw: drawRoll },
  changes, rating, topic, field, note, asking,
  step: { name: 'Current goal', size: [240, 24], make: {}, props: [], draw: drawStep },
  trader: { name: 'Merchant nearby', size: [120, 12], make: {}, props: [], draw: drawTrader },
  sensor: { name: 'What the sensor has found', size: [120, 12], make: {}, props: [], draw: drawSensor },
  spill: { name: 'Way to lost cargo', size: [90, 12], make: {}, props: [], draw: drawSpill },
  trail: { name: 'Way to a fragment', size: [160, 12], make: {}, props: [], draw: drawTrail },
  sun: { name: 'The nearest sun', size: [120, 12], make: {}, props: [], draw: drawSunWay },
  sunname: { name: 'Name of a sun', size: [300, 30], make: {}, props: [], draw: drawSunName },
  heat: { name: 'Heat of the hull', size: [104, 9], make: {}, props: [], draw: drawHeat },
  burning: { name: 'The hull burns', size: [160, 16], make: {}, props: [], draw: drawBurning },
  zone: { name: 'Zone of space', size: [104, 9], make: {}, props: [], draw: drawZone },
  zonename: { name: 'Name of a zone', size: [300, 30], make: {}, props: [], draw: drawZoneName },
  boss: { name: 'Health of a guardian', size: [200, 32], make: {}, props: [], draw: drawBoss },
  gate: { name: 'What a zone needs', size: [300, 14], make: {}, props: [], draw: drawGate },
  needs: { name: 'What outlines need', size: [60, 40], full: true, make: {}, props: [], draw: drawNeeds },
  ways: { name: 'Ways around the ship', size: [60, 40], full: true, make: {}, props: [], draw: drawWays },
  scan: { name: 'Scanning', size: [60, 40], full: true, make: {}, props: [], draw: drawScan },
  notice: { name: 'Notice of a blueprint', size: [240, 30], make: {}, props: [], draw: drawNotice },
  lesson: { name: 'Lesson for a new player', size: [360, 33], make: {}, props: [], draw: drawLesson },
  actions: {
    name: 'What can be done here', size: [440, 15], make: {}, props: [],
    at: (el, b, host, p) => actionAt(host.data.actions, b, p),
    press(el, b, host, { a }) { a.run(); },
    draw: drawActions
  },
  tow: { name: 'Out of fuel', size: [200, 28], make: { action: 'do:home' }, props: [ACTION], draw: drawTow },
  boot: { name: 'Waking ship', size: [60, 40], full: true, make: {}, props: [], draw: drawBoot },
  outage: { name: 'Power outage', size: [60, 40], full: true, make: {}, props: [], draw: drawOutage },
  // The build mode: the row of things and the world over it. Pressed anywhere else it puts the thing there, or drags the picture
  builder: {
    name: 'What can be built', size: [60, 40], full: true, make: {}, props: [],
    at(el, b, host, p) { const i = tileAt(host.data.build ?? { items: [] }, b, p); return i >= 0 ? { key: 'tile' + i, i } : { key: 'world', u: (p[0] - b.x) / b.w, v: (p[1] - b.y) / b.h }; },
    press(el, b, host, { i, u, v }) { const { build } = host.data; if (i >= 0) build.choose?.(i); else build.press?.(u, v); },
    drag(el, b, host, p) { host.data.build.drag?.((p[0] - b.x) / b.w, (p[1] - b.y) / b.h); },
    draw: drawBuilder
  },
  // In the dock: modules and mounts to point at, and the list of the chosen one
  yard: {
    name: 'What can be pointed at in the dock', size: [60, 40], full: true, make: { action: 'do:dock' }, props: [ACTION],
    at(el, b, host, p) { const { dock } = host.data, mark = dock && markAt(dock, b, p); return mark ? { key: mark.key } : dock?.panel ? { key: '' } : null; },   // aside closes the list
    press(el, b, host, { key }) { host.data.dock.pick?.(key); },
    step(el, host, dx, dy) { const { dock } = host.data; if (dock?.panel) walk(dock, dx, dy); else dock?.move?.(dx, dy); return true; },
    draw: drawYard
  },
  dock: {
    name: 'Panel in the dock', size: [264, 230], make: { action: 'do:dock', of: '' }, props: [{ k: 'of', label: 'Shows', type: 'select', options: [['', 'The dock'], ['trade', 'A merchant'], ['archive', 'The archive']] }, ACTION],
    at(el, b, host, p) { const list = listOf(el, host.data), i = list ? rowAt(list, b, p) : -1; return i >= 0 ? { key: 'row' + i, i, side: sideAt(b, p[0]) } : list && inPanel(list, b, p) ? { key: 'none', i: -1 } : null; },   // between the rows nothing happens, aside of it the list closes
    // Something is done once the pointer is released where it was pressed, until then the list can be dragged
    press(el, b, host, to) { const list = listOf(el, host.data); list.held = { to, from: null, scroll: list.scroll ?? 0, moved: false }; },
    drag(el, b, host, p) {
      const list = listOf(el, host.data), held = list?.held;
      if (!held) return;
      if (!held.from) { held.from = p; held.bar = barAt(list, b, p); }
      const by = p[1] - held.from[1];
      if (Math.abs(by) > 4 || held.bar) held.moved = true;
      if (held.moved) rollTo(list, b, held.scroll + (held.bar ? by * held.bar : -by));
    },
    wheel(el, b, host, by) { const list = listOf(el, host.data); if (list) roll(list, b, by * 0.45); },
    release(el, b, host, p) {
      const list = listOf(el, host.data), held = list?.held;
      if (!held) return;
      list.held = null;
      const { i, side } = held.to, row = list.rows[i];
      if (!row || !p || held.moved || rowAt(list, b, p) !== i) return;
      // A finger first chooses what is paid or has its name only at the bottom, so that it can be read, and does it with another touch
      if (i !== list.at) { list.hover?.(i); if (row.cost.length || row.as === 'good') return; }
      if ((row.shift ? list.shift?.(side) : list.use?.()) === false) host.sound?.play('deny');
    },
    step(el, host, dx, dy) { const list = listOf(el, host.data); if (list) walk(list, dx, dy); return true; },
    draw: drawDock
  },
  entry: { name: 'An entry of the archive', size: [340, 300], make: {}, props: [], draw: drawEntry },
  tree: { name: 'Tree of a recipe', size: [330, 280], make: {}, props: [], draw: drawTree },
  gain: { name: 'What it adds', size: [60, 40], full: true, make: {}, props: [], draw: drawGain },
  controls: { name: 'Controls', size: [230, ROW * 8], make: { of: 'flight' }, props: [{ k: 'of', label: 'Shows', type: 'select', options: GROUPS.map(k => [k, k[0].toUpperCase() + k.slice(1)]) }], draw: drawControls },
  tally: { name: 'Statistics of the game', size: [190, ROW * 6], make: {}, props: [], draw: drawTally },
  message: { name: 'Radio message', size: [300, 48], make: { font: 'small', back: 1 }, props: [FONT, { k: 'back', label: 'Dark behind it', type: 'num', min: 0, max: 1 }], draw: drawRadio },
  ally: { name: 'About an ally', size: [60, 40], full: true, make: {}, props: [], draw: drawAlly },
  bars: { name: 'Film bars', size: [60, 40], full: true, make: { top: 30, bottom: 84 }, props: [{ k: 'top', label: 'Top', type: 'num', min: 0, max: 180 }, { k: 'bottom', label: 'Bottom', type: 'num', min: 0, max: 180 }], draw: drawBars },
  studio: { name: 'Logo of the studio', size: [640, 360], full: true, make: {}, props: [], draw(g, b, el, c) { drawStudio(g, b, c.live ? c.data.studio?.t ?? null : 4.4, c.time); } },
  logo: { name: 'Logo', size: [230, 104], make: {}, props: [], draw(g, b, el, c) { drawLogo(g, b, skinOf(c.skin).accent, c.live ? c.time : 3); } },
  crt: {
    name: 'CRT screen', size: [60, 40], full: true, make: {}, props: [],
    draw(g, b, el, c) { drawTip(g, b, c); glow(g, settings.glow); for (const again of late.splice(0)) { g.save(); again(g); g.restore(); } lines(g, b, settings.scanlines); }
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
