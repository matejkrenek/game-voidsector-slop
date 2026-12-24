// What the player is asked about the game: parts of the form Feedback (game/feedback.js) and the short questions in the HUD (game/asking.js)
import { measure, wrap } from 'engine';
import { LONGEST, RATED, TOPICS } from '../data/feedback.js';
import { GAUGES, GREEN } from './look.js';
import { write } from './panel.js';
import { tr } from '../lang/index.js';

const BEST = 5, BOX = 18, GAP = 4;   // the highest rating, a square of it, space between two
const row = b => b.x + b.w - BEST * (BOX + GAP) + GAP;   // where the squares begin
const frame = (g, x, y, w, h, color) => { g.strokeStyle = color; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); };
const settable = d => !d.feedback.busy && !d.feedback.sent;

// One thing to rate from 1 to 5, the same number again takes the rating back
export const rating = {
  name: 'Rating', size: [230, 18], make: { value: 'fun' }, props: [{ k: 'value', label: 'Rates', type: 'select', options: Object.entries(RATED) }],
  at(el, b, host, [x]) { const n = Math.floor((x - row(b) + GAP / 2) / (BOX + GAP)) + 1; return n >= 1 && n <= BEST ? { key: el.id + n, n } : null; },
  press(el, b, { data }, { n }) { const { rates } = data.feedback; if (!settable(data)) return; if (rates[el.value] === n) delete rates[el.value]; else rates[el.value] = n; },
  step(el, { data }, dx) {
    if (!dx) return false;
    const { rates } = data.feedback, was = rates[el.value] ?? 0;
    if (was + dx > BEST || was + dx < 0) return false;
    if (settable(data)) { if (was + dx) rates[el.value] = was + dx; else delete rates[el.value]; }
    return true;
  },
  draw(g, b, el, c) {
    const n = c.data.feedback.rates[el.value] ?? 0, p = c.pointer, over = p && p[1] >= b.y && p[1] < b.y + b.h ? rating.at(el, b, null, p)?.n ?? 0 : 0;
    write(g, tr(RATED[el.value]), b.x, b.y, b.w, b.h, { font: 'tiny', color: c.state ? GREEN.main : GREEN.ink });
    for (let i = 1; i <= BEST; i++) {
      const x = row(b) + (i - 1) * (BOX + GAP), y = b.y + (b.h - BOX) / 2, on = i <= n;
      g.fillStyle = on ? GREEN.main : GREEN.fill; g.fillRect(x, y, BOX, BOX);
      frame(g, x, y, BOX, BOX, i === over || on ? GREEN.main : c.state ? GREEN.dim : GREEN.line);
      write(g, i, x + (BOX - measure(String(i), 'tiny')) / 2, y, BOX, BOX, { font: 'tiny', color: on ? GREEN.back : GREEN.dim });
    }
  }
};
// What the message is, one of a few side by side, and under them its question
const ROW = 18, ids = Object.keys(TOPICS);
export const topic = {
  name: 'What the message is', size: [270, 34], make: {}, props: [],
  at(el, b, host, [x, y]) { const i = Math.floor((x - b.x) / b.w * ids.length); return y < b.y + ROW && ids[i] ? { key: ids[i], id: ids[i] } : null; },
  press(el, b, { data }, { id }) { if (settable(data)) data.feedback.topic = id; },
  step(el, { data }, dx) { const to = dx && ids[ids.indexOf(data.feedback.topic) + dx]; if (!to) return false; if (settable(data)) data.feedback.topic = to; return true; },
  draw(g, b, el, c) {
    const now = c.data.feedback.topic, w = b.w / ids.length;
    ids.forEach((id, i) => {
      const x = b.x + i * w, on = id === now, text = tr(TOPICS[id][0]), over = c.pointer && topic.at(el, b, null, c.pointer)?.id === id && c.pointer[1] >= b.y;
      g.fillStyle = on ? GREEN.main : GREEN.fill; g.fillRect(x, b.y, w, ROW);
      frame(g, x, b.y, w, ROW, over || on || c.state ? GREEN.main : GREEN.line);
      write(g, text, x + (w - measure(text, 'tiny')) / 2, b.y, w, ROW, { font: 'tiny', color: on ? GREEN.back : GREEN.ink });
    });
    write(g, tr(TOPICS[now][1]), b.x, b.y + ROW + 4, b.w, 12, { font: 'tiny', color: GREEN.dim });
  }
};
// The frame of a text field, the field itself lies over it
export const field = {
  name: 'Text field', size: [270, 100], make: { value: 'text', action: 'do:write' }, props: [{ k: 'value', label: 'For', type: 'select', options: Object.keys(LONGEST).map(k => [k, k]) }],
  at: () => null, step: () => false,
  draw(g, b, el, c) {
    g.fillStyle = GREEN.back + 'c0'; g.fillRect(b.x, b.y, b.w, b.h);
    frame(g, b.x, b.y, b.w, b.h, c.state ? GREEN.main : GREEN.line);
    if (c.live) c.data.feedback.boxes[el.value] = { x: b.x, y: b.y, w: b.w, h: b.h };
  }
};
// What is wrong, or that it is being sent
export const note = {
  name: 'Note of the form', size: [270, 24], make: {}, props: [],
  draw(g, b, el, c) {
    const { note, bad } = c.data.feedback;
    if (note) wrap(note, 'tiny', b.w).forEach((line, i) => write(g, line, b.x, b.y + i * 12, b.w, 12, { font: 'tiny', color: bad ? GREEN.warn : GREEN.ink }));
  }
};

// --- The short questions, at the edge of the HUD. A line for every answer with its key, the last one sends them away
const LINE = 17, HEAD = 34, KEY = 15, PAD = 8;
const lines = a => a.thanks ? [] : [...a.options, tr('TEĎ NE')];
function layout(a, b) { const h = a.thanks ? HEAD : HEAD + lines(a).length * LINE + 4; return { y: b.y + (b.h - h) / 2, h }; }
export const asking = {
  name: 'Short questions', size: [172, 106], make: {}, props: [],
  at(el, b, { data }, [, y]) {
    const a = data.asking;
    if (!a) return null;
    const box = layout(a, b), i = Math.floor((y - box.y - HEAD) / LINE);
    return y < box.y || y >= box.y + box.h ? null : a.thanks || i < 0 || i >= lines(a).length ? { key: 'asking' } : { key: 'asking' + i, i };   // beside the lines the ship does not shoot
  },
  press(el, b, { data }, { i }) { if (i !== undefined) choose(data, i); },
  draw(g, b, el, c) {
    const a = c.data.asking;
    if (!a) return;
    const { y, h } = layout(a, b), p = c.pointer, over = p && p[0] >= b.x && p[0] < b.x + b.w ? asking.at(el, b, { data: c.data }, p)?.i : undefined;
    g.save();
    g.globalAlpha *= c.live ? a.fade : 1;
    g.fillStyle = GREEN.back + 'd0'; g.fillRect(b.x, y, b.w, h);
    frame(g, b.x, y, b.w, h, GREEN.line);
    const small = a.thanks ? tr('VÍC NAPÍŠEŠ V HLAVNÍM MENU') : tr('PRO VÝVOJÁŘE, {0}/{1}', a.at + 1, a.of);
    write(g, a.text, b.x + PAD, y + 4, b.w, 14, { font: 'small', color: GREEN.main });
    write(g, small, b.x + PAD, y + 18, b.w, 11, { font: 'micro', color: GAUGES.dim });
    lines(a).forEach((text, i) => {
      const at = y + HEAD + i * LINE, x = b.x + PAD, lit = i === over, last = i === a.options.length;
      if (lit) { g.fillStyle = GREEN.main; g.fillRect(x, at, KEY, KEY); } else frame(g, x, at, KEY, KEY, last ? GREEN.line : GREEN.main);
      write(g, i + 1, x + (KEY - measure(String(i + 1), 'small')) / 2, at, KEY, KEY, { font: 'small', color: lit ? GREEN.back : GREEN.ink });
      write(g, text, x + KEY + 6, at, b.w, KEY, { font: 'small', color: lit ? GREEN.main : last ? GREEN.dim : GREEN.ink });
    });
    g.restore();
  }
};
// The answer i of what is asked now, the one after the last sends the questions away
export function choose(data, i) { const a = data.asking; if (!a || a.thanks) return false; if (i < a.options.length) a.answer(i); else a.close(); }
