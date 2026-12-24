// How characters sound when their lines are said aloud. Edited in the Story view, half Voices. What the fields mean: engine/speech/voices.js, rows: engine/speech/characters.js
// Ids are stored in edits and used by the game (castOf below), they must not change. Only films are said aloud, everybody in the game itself mumbles (game/radio.js), so only who speaks in films is here
const crew = { raven: { sex: 'woman', color: 23 }, vega: { sex: 'woman', color: 61 }, juno: { sex: 'woman', color: 88 }, mole: { sex: 'man', color: 34 }, log: { sex: 'man', color: 12 } };
const one = (id, name, says, more) => ({ id, name, sex: 'man', color: 50, pitch: 0, speed: 1, effect: 'radio', says, ...more });

export const characters = [
  one('log', 'Deník (hráč)', ['ending-charge', 'ending-tunnel', 'ending-answer'], { ...crew.log, pitch: -0.5, speed: 0.92, effect: 'none' }),
  one('double', 'Dvojník hráče', ['ending-double'], { ...crew.log, pitch: -2, effect: 'double' }),
  one('raven', 'Havran', ['ending-friend'], crew.raven),
  one('vega', 'Vega', [], { ...crew.vega, speed: 1.05 }),
  one('juno', 'Juno', [], { ...crew.juno, pitch: 1 }),
  one('mole', 'Krtek', [], crew.mole)
];

// Lines of a film [[when, who, …]] begin at given seconds, so each has to be over before the next one. Seconds that the one with the index i has
export const roomFor = (lines, i) => Math.round(((lines[i + 1]?.[0] ?? lines[i][0] + 5.5) - lines[i][0] - 0.35) * 100) / 100;
// Who speaks in a film: 'log', 'double', or the number of a comrade
export const castOf = who => ['log', 'raven', 'vega', 'juno', 'mole'][who] ?? who;
