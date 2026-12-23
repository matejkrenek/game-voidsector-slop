// Lines that are made ahead, because a film cannot wait and a new player does not have the model yet: node engine/tools/speak.mjs . makes sound/voice/spoken.js and spoken.bin from them. Run it again after changing a line here or a voice in data/characters.js, what does not match any more is made in the game
import opening from '../../data/opening.js';
import ending from '../../data/ending.js';
import story from '../../data/dialogues/story.js';
import enemies from '../../data/dialogues/enemies.js';
import { castOf, characters, roomFor } from '../../data/characters.js';

const all = new Map(), walk = n => { all.set(n.id, n); (n.kids ?? []).forEach(walk); };
[story, enemies].forEach(walk);
const said = (cast, text, fit) => ({ text, fit, voice: characters.find(c => c.id === cast) });
export const lang = 'cs';
export default [
  ...opening.map(([, who, text], i) => said(castOf(who), text, roomFor(opening, i))),
  ...ending.flatMap(([, who, id], i) => all.get(id).lines.map(text => said(castOf(who), text, roomFor(ending, i)))),
  ...all.get('story-shards').kids.flatMap(n => n.lines.map(text => said('log', text))),
  ...['hive', 'foundry', 'leviathan', 'cathedral', 'twin'].flatMap(id => all.get('enemy-' + id).kids.flatMap(n => n.lines.map(text => said(id, text))))
];
