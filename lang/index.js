// Languages of the game. English is the first one. Texts are written in Czech where they are used, `tr('Zpět')`, and that text is also the key under which the other languages have theirs (en.js, en-talks.js), so a text without a translation is still shown, in Czech.
// A new language = a file like en.js and a line in LANGUAGES. `node lang/check.mjs` says what has no translation yet, and nothing is published until it has (.github/workflows/pages.yml)
// Everything is asked for when it is drawn or said, never when a file is loaded, so that the language can be switched at any moment. A list at the top of a file keeps Czech texts and whoever shows them calls tr()
import { lineOf } from 'engine';
import en from './en.js';
import talks from './en-talks.js';

// name = as the player reads it in the settings. texts = null: the texts as they are written. names = { 'table/id': name } of rows of tables, for those that are not named well in the editors (data/names.js). point = the decimal one. tables: rows are named in this language in the tables themselves
const LANGUAGES = {
  en: { name: 'English', texts: { ...talks, ...en.texts }, names: en.names, point: '.', tables: true },
  cs: { name: 'Čeština', texts: null, names: {}, point: ',' }
};
const KEY = 'voidsector-language', FIRST = 'en';
const listeners = new Set();
// Texts by their small letters as well: 'ZPĚT' is found under 'Zpět' and written in capitals again
const small = new Map(Object.entries(LANGUAGES).map(([id, l]) => [id, new Map(Object.entries(l.texts ?? {}).map(([k, v]) => [k.toLowerCase(), v]))]));
let now = FIRST;
try { const kept = localStorage.getItem(KEY); if (Object.hasOwn(LANGUAGES, kept)) now = kept; } catch {}
const tell = () => { document.documentElement.lang = now; };
tell();

function find(text) {
  const { texts } = LANGUAGES[now], key = text.trim();
  if (!texts || !key) return text;
  let found = Object.hasOwn(texts, key) ? texts[key] : undefined;
  if (found === undefined) {
    found = small.get(now).get(key.toLowerCase());
    if (found === undefined) return text;
    if (key === key.toUpperCase()) found = found.toUpperCase();
    else if (key === key.toLowerCase()) found = found.toLowerCase();
  }
  return key.length === text.length ? found : text.replace(key, () => found);   // spaces around it stay
}
// The text in the language of the player. {0}, {1}… in it are the other arguments
export function tr(text, ...fill) {
  const found = find(String(text ?? ''));
  return fill.length ? found.replace(/\{(\d)\}/g, (all, i) => fill[i] ?? all) : found;
}
// A line of a dialogue like lineOf() of the engine, words = { where: 'text' } for {where} in it. At the start of a sentence they get a capital letter
export const sayingOf = (id, words = {}) => tr(lineOf(id)).replace(/(^|[.!?] )?\{(\w+)\}/g, (all, start, k) => !(k in words) ? all : start === undefined ? words[k] : start + words[k][0].toUpperCase() + words[k].slice(1));
// The own name of a row of a table in this language, undefined = it has none
export const ownName = (table, id) => LANGUAGES[now].names[table + '/' + id];
export const decimal = n => String(n).replace('.', LANGUAGES[now].point);

export const language = {
  get id() { return now; },
  get name() { return LANGUAGES[now].name; },
  get tables() { return !!LANGUAGES[now].tables; },
  // The next one, after the last one the first again
  next() { const all = Object.keys(LANGUAGES); language.set(all[(all.indexOf(now) + 1) % all.length]); },
  set(id) {
    if (id === now || !Object.hasOwn(LANGUAGES, id)) return;
    now = id;
    try { localStorage.setItem(KEY, id); } catch {}
    tell();
    for (const fn of listeners) fn(id);
  },
  // work() in every language, one after another: [what it returned]
  each(work) { const was = now; try { return Object.keys(LANGUAGES).map(id => { now = id; return work(id); }); } finally { now = was; } },
  watch(fn) { listeners.add(fn); return () => listeners.delete(fn); }
};
