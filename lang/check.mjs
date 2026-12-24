// Finds texts for the player that are not in every language and ends with an error if there are any: node lang/check.mjs. It runs with every publishing too and warns there (.github/workflows/pages.yml).
// It reads the code as text: every tr('…'), every text with Czech letters, texts of screens, and all that is in the lists of data/. What it cannot see is a text without Czech letters that waits in a list at the top of a file, so such a list has to be written down in LISTS
import { readFileSync, readdirSync } from 'node:fs';
import { dialogues } from '../data/dialogues/index.js';
import changelog from '../data/changelog.js';
import credits from '../data/credits.js';
import { QUESTIONS, RATED, TOPICS } from '../data/feedback.js';
import { lessons } from '../data/lessons.js';
import merchants from '../data/merchants.js';
import opening from '../data/opening.js';
import en from './en.js';
import talks from './en-talks.js';
import changes from './en-changes.js';

const root = new URL('../', import.meta.url), read = path => readFileSync(new URL(path, root), 'utf8');
const CZECH = /[ěščřžýáíéúůťďňóĚŠČŘŽÝÁÍÉÚŮŤĎŇÓ]/;
const SAMPLES = ['ui/data.js'];   // what editors show, never the player. Of this one only SETTINGS
const LISTS = ['ui/controls.js', 'ui/elements.js', 'ui/screens.js', 'game/archive.js', 'ui/data.js'];   // files with lists of texts inside of something else, tr() is called when they are shown
const found = new Map(), bare = [];   // text: where it is
const add = (text, where) => { const key = text.trim(); if (key && /\p{L}/u.test(key) && !/^\{\w+\}$/.test(key) && !found.has(key)) found.set(key, where); };

// --- The code. Its strings with what is before them, without comments
const files = dir => readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap(f => f.isDirectory() ? files(dir + f.name + '/') : f.name.endsWith('.js') ? [dir + f.name] : []);
const STRINGS = /\/\*[^]*?\*\/|(^|[^:'"`\\])\/\/[^\n]*|'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"|`((?:\\.|[^`\\])*)`/g;
const plain = text => text.replace(/\\n/g, '\n').replace(/\\(.)/g, '$1');
function scan(path, src) {
  for (const m of src.matchAll(STRINGS)) {
    const text = m[2] ?? m[3] ?? m[4], before = src.slice(Math.max(0, m.index - 12), m.index), where = `${path}:${src.slice(0, m.index).split('\n').length}`;
    if (text === undefined) continue;
    const called = /\btr\($/.test(before);
    if (!called && !CZECH.test(text)) continue;
    if (/<\w/.test(text)) for (const [, part] of text.matchAll(/>([^<>]+)</g)) add(plain(part), where);
    else if (m[4] !== undefined && text.includes('${')) { const own = text.replace(/\btr\('(?:\\.|[^'\\])*'/g, call => { scan(path, call); return ''; }); if (CZECH.test(own)) bare.push(`${where}  \`${text}\``); }
    else {
      add(plain(text), where);
      // Inside of a function it has to be in tr(). A line without a space in front is a list at the top
      if (!called && !LISTS.includes(path) && /^\s/.test(src.slice(src.lastIndexOf('\n', m.index) + 1))) bare.push(`${where}  '${text}'`);
    }
  }
}
for (const path of ['game/', 'ui/', 'ships/', 'studio/'].flatMap(files)) if (!SAMPLES.includes(path) && path !== 'studio/letters.js') scan(path, read(path));
for (const [, text] of read('ui/screens.js').matchAll(/\btext: '([^']+)'/g)) add(text, 'ui/screens.js');
for (const [, text] of (read('ui/data.js').match(/const SETTINGS = .*/)?.[0] ?? '').matchAll(/\['([^']+)'/g)) add(text, 'ui/data.js');
for (const [, list] of read('game/allies.js').matchAll(/^const NAMES = \[(.*)\]/gm)) for (const [, name] of list.matchAll(/'([^']+)'/g)) add(name, 'game/allies.js');

// --- Names. Those of tables are English already, but they need Czech ones
// Some files with tables need the engine, which runs only in a browser. Those are read as text
const rowsOf = id => import(`../data/${id}.js`).then(m => m.default.rows, () => [...read(`data/${id}.js`).matchAll(/\{ id: '([^']+)', name: '([^']+)'/g)].map(([, id, name]) => ({ id, name })));
const HIDDEN = { weapons: /^(tower|enemy|boss)-/, blocks: /^(core|fortress|ring|nexus|corridor|truss|rig|drill|habitat|dome|tank|dock|solar|dish|wall|bastion|turret|cannon|missiles|shield)$/, robots: /^hands$/ };   // rows whose names the player never reads: what only the enemy has
const names = read('data/names.js'), NAMES = new Function(`return ${names.match(/^const NAMES = (\{[^]*?^\})/m)[1]}`)(), nameless = [];
for (const [id, list] of Object.entries(NAMES)) {
  const table = id === 'merchants' || id === 'music' ? null : await rowsOf(id);
  if (table && id !== 'upgrades') { for (const r of table) if (r.name && !(r.id in list) && !HIDDEN[id]?.test(r.id)) nameless.push(`${id}/${r.id} (${r.name})`); }
  if (!table || id === 'upgrades') for (const [k, name] of Object.entries(list)) if (!(`${id}/${k}` in en.names)) add(name, 'data/names.js, ' + id);
}
scan('data/names.js', names.slice(names.indexOf('\nconst KINDS')).split('\n').map(l => /^const (MOUNTS|LOOKS|GROUNDS|RICHES)\b/.test(l) ? '' : l.replace(/^ +/, '')).join('\n'));

// --- What is said
const walk = (kid, path) => { const at = path + '/' + kid.id; for (const line of kid.lines ?? []) add(line, at); if (kid.ask) add(kid.ask, at); for (const k of [...kid.kids ?? [], ...kid.asks ?? []]) walk(k, at); };
for (const tree of dialogues) walk(tree, 'data/dialogues');
for (const { name } of merchants) add(name, 'data/merchants.js');
for (const [, , text] of opening) add(text, 'data/opening.js');
for (const v of changelog) for (const text of v.changes) add(text, 'data/changelog.js, ' + v.version);
for (const text of credits.flat()) add(text, 'data/credits.js');
for (const text of [...Object.values(RATED), ...Object.values(TOPICS).flat(), ...QUESTIONS.flatMap(q => [q.text, ...q.options.map(o => o[1])])]) add(text, 'data/feedback.js');
for (const l of lessons) for (const text of [l.text, l.more, l.touch?.text, ...[...l.keys ?? [], ...l.steer ?? []].flat()]) if (text) add(text, 'data/lessons.js, ' + l.id);

// --- Is it all there
const KEYS = /^([A-Z]|ESC|SHIFT|RT|LT|LB|RB|START|BACK|W A S D|[A-Z]  [A-Z]|SHIFT \+ .*|SHARE TECH MONO.*|R\d|Zib|Osso)$/;   // the same in every language
const texts = { ...changes, ...talks, ...en.texts }, known = new Map(Object.entries(texts).map(([k, v]) => [k.toLowerCase(), v]));
const holes = t => [...t.matchAll(/\{\w+\}|\[[A-Z]\]/g)].map(m => m[0]).sort().join(), missing = [], broken = [];
for (const [text, where] of found) { const other = known.get(text.toLowerCase()); if (other === undefined) { if (!KEYS.test(text)) missing.push(`${where}  '${text}'`); } else if (holes(other) !== holes(text)) broken.push(`'${text}' → '${other}'`); }
const report = (title, list) => { if (list.length) console.log(`\n${title}\n  ${list.join('\n  ')}`); };
report('Without English, write it in lang/en.js, lang/en-talks.js or lang/en-changes.js:', missing);
report('Shown in Czech in every language, put it in tr():', bare);
report('{…} or [KEY] is not the same in both languages:', broken);
report('Rows without a Czech name, write it in data/names.js:', nameless);
const bad = missing.length + bare.length + broken.length + nameless.length;
console.log(bad ? `\n${bad} to fix` : `\nAll ${found.size} texts are in every language`);
process.exit(bad ? 1 : 0);
