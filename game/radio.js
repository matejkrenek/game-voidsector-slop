// The radio of allies: now and then one of them says a line from data/chatter.js, typed on the screen with a mumbling voice. Nothing answers them.
// What is on the air is stage.data.radio = { name, text, shown (how many letters are there), on (is somebody speaking) } or null, drawn by ui/radio.js
// Without power it only crackles, with scraps of voices that nobody can understand
import LINES from '../data/chatter.js';
import ORDERS from '../data/orders.js';
import { effectsVolume } from '../ui/data.js';
import { createSignOffs } from './sign-offs.js';

const SPEED = 34, SYLLABLE = 0.115;   // letters per second, seconds between sounds of the voice
const READ = 2.2, LETTER = 0.022;   // how long a finished line stays: at least, and more for every letter
const FIRST = [5, 9], PAUSE = [22, 45];   // seconds of silence before the first line and between others
const NEWS = 14;   // how long nobody speaks about their work after the last time (s)
const VOICES = ['radio-voice-a', 'radio-voice-b', 'radio-voice-c'];
const RASP = [0.35, 1.3], SCRAPS = [2, 7], LOST = 0.35;   // without power: seconds between scraps of voices, how many syllables they have, how much of them is lost
const SIGNS = 0.25, ANSWERS = 0.45, BREATH = 0.12;   // how often a message ends with a word such as "roger", how often an answer to an order does, seconds before it
const between = ([a, b]) => a + Math.random() * (b - a);

export function createRadio({ data, fx, sfx }) {
  let deck = [], who = null, left = 0, next = between(FIRST), voice = 0, quiet = 0, scrap = null, sign = 0;   // sign: seconds until the word at the end, 0 = none. quiet: until news can be told again, scrap = { t: until its next sound, left: syllables, pitch } while there is no power
  const words = createSignOffs(effectsVolume);
  data.radio = null;
  // Every line is heard before any is repeated
  function line() {
    if (!deck.length) { deck = [...LINES]; for (let i = deck.length; i > 1;) { const j = Math.floor(Math.random() * i--); [deck[i], deck[j]] = [deck[j], deck[i]]; } }
    return deck.pop();
  }
  function crackle(dt) {
    if (!scrap) { words.stop(); data.radio = who = null; scrap = { t: 0.5, left: 0, pitch: 1 }; }
    fx.hold('radio', 'radio-static', { vol: 0.5, anywhere: true });
    if ((scrap.t -= dt) > 0) return;
    if (scrap.left <= 0) {   // somebody tries to get through
      Object.assign(scrap, { t: 0.16, left: Math.round(between(SCRAPS)), pitch: between([0.6, 1.05]) });
      sfx.play('radio-rasp', { vol: between([0.45, 0.8]), rate: between([0.75, 1.2]) });
      return;
    }
    if (Math.random() > LOST) sfx.play(VOICES[Math.floor(Math.random() * VOICES.length)], { vol: between([0.45, 0.8]), rate: scrap.pitch * between([0.85, 1.1]) });
    else if (Math.random() < 0.5) sfx.play('radio-rasp', { vol: 0.35, rate: between([1.1, 1.5]) });
    scrap.t = --scrap.left ? SYLLABLE * between([0.8, 1.5]) : between(RASP);
  }
  const api = {
    // Is a voice heard now? Music makes room for it (view.js)
    get speaking() { return !!data.radio?.on || sign > 0 || words.speaking || scrap?.left > 0; },
    // speaker: { name, voice (its pitch, 1 = as recorded; `pitch` of a ship is how it is tilted), dead, idle(): a line of their own }. Without text it is the next line. Nobody is heard without power. signs = how often it ends with a word such as "roger", 0 to 1
    say(speaker, text = speaker.idle?.() ?? line(), signs = speaker.trader ? 0 : SIGNS) {
      if (scrap) return;
      words.stop();
      who = speaker; voice = 0; sign = Math.random() < signs ? BREATH : 0; left = READ + text.length * LETTER;
      data.radio = { name: speaker.name, text, shown: 0, on: true };
      sfx.play('radio-on', { vol: 0.6 });
    },
    // About an order or their work: a key of data/orders.js. An answer is heard at once, news only when the air is free and not too often
    tell(speaker, about, news) {
      const all = ORDERS[about];
      if (!all || news && (data.radio || quiet > 0)) return;
      quiet = NEWS;
      api.say(speaker, all[Math.floor(Math.random() * all.length)], ANSWERS);
    },
    // Shows the whole line at once. Returns false if it was already there
    finish() { const r = data.radio; if (!r?.on) return false; r.shown = r.text.length; r.on = false; sign = 0; return true; },
    stop() { words.stop(); sign = 0; if (data.radio) sfx.play('radio-off', { vol: 0.5 }); data.radio = who = null; next = between(PAUSE); },
    reset() { words.load(); words.stop(); sign = 0; data.radio = who = scrap = null; quiet = 0; next = between(FIRST); sfx.prepare([...VOICES, 'radio-on', 'radio-off', 'radio-static', 'radio-rasp']); },
    // crew = who can speak. partner = the one the player talks to: he goes on with another line, others are silent. broken = there is no power
    update(dt, crew, partner, broken) {
      if (broken) return crackle(dt);
      scrap = null;
      const r = data.radio;
      quiet -= dt;
      if (!r) {
        if (partner) api.say(partner);
        else if (!crew.length) next = Math.min(next, FIRST[1]);
        else if ((next -= dt) <= 0) api.say(crew[Math.floor(Math.random() * crew.length)]);
        return;
      }
      if (who.dead || partner && who !== partner) return api.stop();
      if (r.on) {
        r.shown = Math.min(r.text.length, r.shown + SPEED * dt);
        r.on = r.shown < r.text.length;
        const now = r.text[Math.floor(r.shown)];
        if ((voice -= dt) <= 0 && r.on && /[a-z]/i.test(now)) { voice = SYLLABLE * (0.8 + Math.random() * 0.5); sfx.play(VOICES[now.toLowerCase().charCodeAt(0) % VOICES.length], { vol: 0.75, rate: who.voice * (0.92 + Math.random() * 0.16) }); }
      } else if (sign > 0) { if ((sign -= dt) <= 0) { sign = 0; words.play(0.9 + 0.2 * (who.voice - 0.8)); } }
      else if ((left -= dt) <= 0) { if (partner) api.say(partner); else api.stop(); }
    }
  };
  return api;
}
