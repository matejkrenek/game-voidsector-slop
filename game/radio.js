// The radio of allies: now and then one of them says a line from data/chatter.js, typed on the screen with a mumbling voice. Nothing answers them.
// What is on the air is stage.data.radio = { name, text, shown (how many letters are there), on (is somebody speaking) } or null, drawn by ui/radio.js
import LINES from '../data/chatter.js';
import ORDERS from '../data/orders.js';

const SPEED = 34, SYLLABLE = 0.115;   // letters per second, seconds between sounds of the voice
const READ = 2.2, LETTER = 0.022;   // how long a finished line stays: at least, and more for every letter
const FIRST = [5, 9], PAUSE = [22, 45];   // seconds of silence before the first line and between others
const NEWS = 14;   // how long nobody speaks about their work after the last time (s)
const VOICES = ['radio-voice-a', 'radio-voice-b', 'radio-voice-c'];
const between = ([a, b]) => a + Math.random() * (b - a);

export function createRadio({ data, sfx }) {
  let deck = [], who = null, left = 0, next = between(FIRST), voice = 0, quiet = 0;   // quiet: until news can be told again
  data.radio = null;
  // Every line is heard before any is repeated
  function line() {
    if (!deck.length) { deck = [...LINES]; for (let i = deck.length; i > 1;) { const j = Math.floor(Math.random() * i--); [deck[i], deck[j]] = [deck[j], deck[i]]; } }
    return deck.pop();
  }
  const api = {
    // speaker: { name, pitch (1 = as recorded), dead }. Without text it is the next line
    say(speaker, text = line()) {
      who = speaker; voice = 0; left = READ + text.length * LETTER;
      data.radio = { name: speaker.name, text, shown: 0, on: true };
      sfx.play('radio-on', { vol: 0.6 });
    },
    // About an order or their work: a key of data/orders.js. An answer is heard at once, news only when the air is free and not too often
    tell(speaker, about, news) {
      const all = ORDERS[about];
      if (!all || news && (data.radio || quiet > 0)) return;
      quiet = NEWS;
      api.say(speaker, all[Math.floor(Math.random() * all.length)]);
    },
    // Shows the whole line at once. Returns false if it was already there
    finish() { const r = data.radio; if (!r?.on) return false; r.shown = r.text.length; r.on = false; return true; },
    stop() { if (data.radio) sfx.play('radio-off', { vol: 0.5 }); data.radio = who = null; next = between(PAUSE); },
    reset() { data.radio = who = null; quiet = 0; next = between(FIRST); sfx.prepare([...VOICES, 'radio-on', 'radio-off']); },
    // crew = who can speak. partner = the one the player talks to: he goes on with another line, others are silent
    update(dt, crew, partner) {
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
        if ((voice -= dt) <= 0 && r.on && /[a-z]/i.test(now)) { voice = SYLLABLE * (0.8 + Math.random() * 0.5); sfx.play(VOICES[now.toLowerCase().charCodeAt(0) % VOICES.length], { vol: 0.5, rate: who.pitch * (0.92 + Math.random() * 0.16) }); }
      } else if ((left -= dt) <= 0) { if (partner) api.say(partner); else api.stop(); }
    }
  };
  return api;
}
