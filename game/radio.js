// The radio of allies: now and then one of them says a line, typed on the screen. Nothing answers them.
// Everybody has a voice of their own that says the words aloud (engine/speech/), set in the Story view by the id `cast` of who speaks. A line is typed as fast as it is said. Until the voices are downloaded, or when the line would come too late, the voice only mumbles
// What they say is in data/dialogues/allies.js and can be changed in the Story view
// What is on the air is stage.data.radio = { name, text, shown (how many letters are there), on (is somebody speaking) } or null, drawn by ui/radio.js
// Without power it only crackles, with scraps of voices that nobody can understand
import { lineOf, openSpeech, voiceOf } from 'engine';
import { effectsVolume } from '../ui/data.js';
import { createSignOffs } from './sign-offs.js';

const SPEED = 34, SYLLABLE = 0.115;   // letters per second, seconds between sounds of the voice
const READ = 2.2, LETTER = 0.022;   // how long a finished line stays: at least, and more for every letter
const FIRST = [5, 9], PAUSE = [22, 45];   // seconds of silence before the first line and between others
const NEWS = 14;   // how long nobody speaks about their work after the last time (s)
const VOICES = ['radio-voice-a', 'radio-voice-b', 'radio-voice-c'];
const RASP = [0.35, 1.3], SCRAPS = [2, 7], LOST = 0.35;   // without power: seconds between scraps of voices, how many syllables they have, how much of them is lost
const SIGNS = 0.25, ANSWERS = 0.45, BREATH = 0.12;   // how often a message ends with a word such as "roger", how often an answer to an order does, seconds before it
const AHEAD = 2, HURRY = 3.5, FILM = 0.5;   // letters are typed a little before they are heard, how long a line waits for its voice in the game and in a film (s)
const MANLY = /(?:^|\s)(?:\p{L}+l (?:jsem|bych)|(?:jsem|bych)(?: \p{L}+)? \p{L}+l|rád|sám)(?![\p{L}])/u;   // a man says this about himself
const between = ([a, b]) => a + Math.random() * (b - a);

export function createRadio({ data, fx, sfx }) {
  let who = null, left = 0, next = between(FIRST), voice = 0, quiet = 0, scrap = null, sign = 0;   // sign: seconds until the word at the end, 0 = none. quiet: until news can be told again, scrap = { t: until its next sound, left: syllables, pitch } while there is no power
  const words = createSignOffs(effectsVolume), speech = openSpeech();
  let talk = null, plan = null;   // talk: the line as it is said aloud, null = mumbled. plan = { who, text } chosen ahead, so that it can be made
  const voiceFor = s => voiceOf(s.cast ?? 'pilots', s.name);
  function lineFor(s) {
    if (s.idle) return s.idle();
    const woman = !s.cast && voiceFor(s).sex === 'woman';
    let text = lineOf('ally-chatter');
    for (let i = 0; i < 12 && woman && MANLY.test(text); i++) text = lineOf('ally-chatter');
    return text;
  }
  function choose(s) { if (plan?.who === s) return; plan = { who: s, text: lineFor(s) }; api.prepare(s, plan.text); }
  function nextOf(s) { const text = plan?.who === s ? plan.text : lineFor(s); plan = null; return text; }
  function hush() { talk?.stop(); talk = null; }
  data.radio = null;
  function crackle(dt) {
    if (!scrap) { words.stop(); hush(); data.radio = who = null; scrap = { t: 0.5, left: 0, pitch: 1 }; }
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
    get speaking() { return !!data.radio?.on || sign > 0 || words.speaking || !!talk || scrap?.left > 0; },
    // speaker: { name, voice (its pitch, 1 = as recorded; `pitch` of a ship is how it is tilted), dead, idle(): a line of their own }. Without text it is the next line. Nobody is heard without power. signs = how often it ends with a word such as "roger", 0 to 1, only when it is mumbled. An empty text is not said. cast = whose voice it is (data/characters.js), else that of a pilot. fit = it is in a film and has so many seconds
    say(speaker, text = nextOf(speaker), signs = speaker.trader ? 0 : SIGNS, fit = 0) {
      if (scrap || !text) return;
      words.stop(); hush();
      talk = speech?.say(text, voiceFor(speaker), { fit, wait: fit ? FILM : speech.state === 'ready' ? HURRY : FILM }) ?? null;
      if (talk?.state === 'late') talk = null;
      who = speaker; voice = 0; sign = Math.random() < signs ? BREATH : 0; left = READ + text.length * LETTER;
      data.radio = { name: speaker.name, text, shown: 0, on: true };
      sfx.play('radio-on', { vol: 0.6 });
    },
    // Has the voice make a line that is going to be said, the same as say() will get
    prepare(speaker, text, fit = 0) { if (text) speech?.prepare(text, voiceFor(speaker), { fit }); },
    // Somebody may be talked to soon
    expect: choose,
    // About an order or their work: free, form, fight, mine or bring. An answer is heard at once, news only when the air is free and not too often
    tell(speaker, about, news) {
      if (news && (data.radio || quiet > 0)) return;
      quiet = NEWS;
      api.say(speaker, lineOf('ally-' + about), ANSWERS);
    },
    // Shows the whole line at once. Returns false if it was already there
    finish() { const r = data.radio; if (!r?.on) return false; hush(); r.shown = r.text.length; r.on = false; sign = 0; return true; },
    stop() { words.stop(); hush(); sign = 0; if (data.radio) sfx.play('radio-off', { vol: 0.5 }); data.radio = who = null; next = between(PAUSE); },
    reset() { words.load(); words.stop(); hush(); plan = null; sign = 0; data.radio = who = scrap = null; quiet = 0; next = between(FIRST); sfx.prepare([...VOICES, 'radio-on', 'radio-off', 'radio-static', 'radio-rasp']); },
    // crew = who can speak. partner = the one the player talks to: he goes on with another line, others are silent. broken = there is no power
    update(dt, crew, partner, broken) {
      if (broken) return crackle(dt);
      scrap = null;
      const r = data.radio;
      quiet -= dt;
      if (plan?.who.dead) plan = null;
      if (!r) {
        hush();
        if (partner) api.say(partner);
        else if (!crew.length) { next = Math.min(next, FIRST[1]); plan = null; }
        else {
          if (!crew.includes(plan?.who)) choose(crew[Math.floor(Math.random() * crew.length)]);
          if ((next -= dt) <= 0) api.say(plan.who);
        }
        return;
      }
      if (who.dead || partner && who !== partner) return api.stop();
      if (talk?.state === 'late') talk = null;
      if (talk) {
        const { state, shown } = talk;
        r.on = state !== 'over';
        r.shown = r.on ? Math.max(r.shown, Math.min(r.text.length, state === 'on' ? shown * r.text.length + AHEAD : 0)) : r.text.length;
        if (r.on) return;
        talk = null; sign = 0;   // no "roger" of a stranger after it
        if (partner) choose(partner);
      }
      if (r.on) {
        r.shown = Math.min(r.text.length, r.shown + SPEED * dt);
        r.on = r.shown < r.text.length;
        const now = r.text[Math.floor(r.shown)];
        if ((voice -= dt) <= 0 && r.on && /\p{L}/u.test(now)) { voice = SYLLABLE * (0.8 + Math.random() * 0.5); sfx.play(VOICES[now.toLowerCase().charCodeAt(0) % VOICES.length], { vol: 0.75, rate: who.voice * (0.92 + Math.random() * 0.16) }); }
      } else if (sign > 0) { if ((sign -= dt) <= 0) { sign = 0; words.play(0.9 + 0.2 * (who.voice - 0.8)); } }
      else if ((left -= dt) <= 0) { if (partner) api.say(partner); else api.stop(); }
    }
  };
  return api;
}
