// How characters sound when their lines are said aloud. Edited in the Story view, half Voices. What the fields mean: engine/speech/voices.js, rows: engine/speech/characters.js
// Ids are stored in edits and used by the game (`cast` of who speaks on the radio, game/radio.js), they must not change. Guardians are doubles of the crew from the opening, so each has the voice of its friend, only changed
const crew = { raven: { sex: 'woman', color: 23 }, vega: { sex: 'woman', color: 61 }, juno: { sex: 'woman', color: 88 }, mole: { sex: 'man', color: 34 }, log: { sex: 'man', color: 12 } };
const one = (id, name, says, more) => ({ id, name, sex: 'man', color: 50, pitch: 0, speed: 1, effect: 'radio', says, ...more });

export const characters = [
  one('log', 'Deník (hráč)', ['story-shards', 'ending-charge', 'ending-tunnel', 'ending-answer'], { ...crew.log, pitch: -0.5, speed: 0.92, effect: 'none' }),
  one('double', 'Dvojník hráče', ['ending-double'], { ...crew.log, pitch: -2, effect: 'double' }),
  one('raven', 'Havran', ['ending-friend'], crew.raven),
  one('vega', 'Vega', [], { ...crew.vega, speed: 1.05 }),
  one('juno', 'Juno', [], { ...crew.juno, pitch: 1 }),
  one('mole', 'Krtek', [], crew.mole),
  // Pilots have names by chance (game/allies.js), each has a voice by the name
  one('pilots', 'Spojenci (každý jiný)', ['ally'], { group: true, sex: 'any', color: 0, women: ['Straka', 'Vega', 'Juno', 'Halo', 'Echo', 'Devítka'] }),
  one('zib', 'Zib', ['zib'], { color: 71, pitch: 3.5, speed: 1.05, effect: 'machine' }),
  one('osso', 'Osso', ['osso'], { color: 8, pitch: -2.5 }),
  one('quill', 'Teta Quill', ['quill'], { sex: 'woman', color: 42, pitch: -1, speed: 0.9 }),
  one('tamm', 'Bratr Tamm', ['tamm'], { color: 95, speed: 0.85, effect: 'cave' }),
  one('quasar', 'Velkej Quasar', ['quasar'], { color: 27, pitch: -4, speed: 1.05 }),
  one('hive', 'Královna úlu', ['enemy-hive'], { ...crew.raven, pitch: -2, speed: 0.9, effect: 'double' }),
  one('foundry', 'Slévárna nula', ['enemy-foundry'], { ...crew.vega, pitch: -3.5, speed: 0.9, effect: 'machine' }),
  one('leviathan', 'Leviatan', ['enemy-leviathan'], { ...crew.juno, pitch: -5, speed: 0.85, effect: 'cave' }),
  one('cathedral', 'Katedrála', ['enemy-cathedral'], { ...crew.mole, pitch: -3, speed: 0.8, effect: 'cave' }),
  one('twin', 'Dvojče', ['enemy-twin'], { ...crew.log, pitch: -1.5, speed: 0.95, effect: 'double' })
];

// Lines of a film [[when, who, …]] begin at given seconds, so each has to be over before the next one. Seconds that the one with the index i has
export const roomFor = (lines, i) => Math.round(((lines[i + 1]?.[0] ?? lines[i][0] + 5.5) - lines[i][0] - 0.35) * 100) / 100;
// Who speaks in a film: 'log', 'double', or the number of a comrade
export const castOf = who => ['log', 'raven', 'vega', 'juno', 'mole'][who] ?? who;
