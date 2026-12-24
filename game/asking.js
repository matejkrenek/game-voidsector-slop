// Three short questions while playing (data/feedback.js), now and then after a goal has been reached and only once it is calm. Each is answered by one key, a click or a touch, the game does not stop. Nobody has to answer: they go away by themselves, and who sends them away twice in a row is never asked again.
// The HUD reads data.asking: null | { text, options: [text], at, of: which question it is, thanks, fade: 0 to 1, answer(i), close() }, drawn by ui/form.js
// It is remembered in the browser, not in the saved game, so that a new game does not ask from the start
import { QUESTIONS } from '../data/feedback.js';
import { tr } from '../lang/index.js';

const KEY = 'voidsector-asking';
const FIRST = 15 * 60, AGAIN = 45 * 60;   // seconds of play before the first questions, and between them
const CHANCE = 0.6;   // that a goal reached after that time brings them
const CALM = 4, LATE = 240, STAYS = 25, THANKS = 4, KEEP = 20;   // seconds: of calm before they come, after which they are too late for the goal, for which one waits for an answer, for which the thanks stay, between savings of the time
const IN = 0.3, REFUSED = 2;   // seconds in which it comes, how many times in a row it may be sent away

// able() = can answers be sent from here, calm() = nothing else wants the player's attention, send(event, answers) from game/telemetry.js
export function createAsking({ data, sfx }, { able, calm, send }) {
  let kept = { played: 0, next: FIRST, no: 0 }, saved = 0, due = null, quiet = 0, now = null;   // kept: seconds of play, when it may ask again, refused in a row. due: { goal, left }, a goal that will bring the questions. now: { goal, at, answers, t, thanks }
  try { const was = JSON.parse(localStorage.getItem(KEY)); if (['played', 'next', 'no'].every(k => Number.isFinite(was?.[k]))) kept = was; } catch {}
  const keep = () => { saved = 0; try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch {} };
  // Whatever has been answered is sent, nothing at all counts as sent away
  function finish() {
    if (!now || now.thanks) return;
    const some = Object.keys(now.answers).length > 0;
    kept.next = kept.played + AGAIN; kept.no = some ? 0 : kept.no + 1;
    keep();
    if (some) send('questions_answered', { ...now.answers, after: now.goal });
  }
  function close() { finish(); now = data.asking = null; }
  function answer(i) {
    const q = QUESTIONS[now?.at], option = q?.options[i];
    if (!option || now.thanks) return;
    now.answers[q.id] = option[0]; now.t = IN;
    sfx.play('tick', { vol: 0.7 });
    if (now.at + 1 < QUESTIONS.length) now.at++; else { finish(); now.thanks = true; }
    show();
  }
  function show() {
    const q = QUESTIONS[now.at], long = now.thanks ? THANKS : STAYS;
    data.asking = { text: now.thanks ? tr('DÍKY!') : tr(q.text), options: now.thanks ? [] : q.options.map(([, text]) => tr(text)), at: now.at, of: QUESTIONS.length, thanks: !!now.thanks, fade: Math.max(0, Math.min(1, now.t / IN, (long - now.t) / IN)), answer, close };
  }
  const begin = goal => { now = { goal, at: 0, answers: {}, t: 0 }; due = null; show(); };
  data.asking = null;
  return {
    // A goal of steps.js has been reached
    reached(goal) {
      if (now || due || goal === 'finished' || !able() || kept.no >= REFUSED || kept.played < kept.next || Math.random() > CHANCE) return;
      due = { goal, left: LATE }; quiet = 0;
    },
    // For the debug menu
    ask() { if (!now) begin('debug'); },
    // Another game, the menu, or the page is closed
    end() { if (now) close(); due = null; keep(); },
    // Once in a step of the game, on every screen of it
    update(dt, screen) {
      kept.played += dt;
      if ((saved += dt) > KEEP) keep();
      const fits = screen === 'hud' && calm();
      if (now) {
        // In danger or on another screen it waits out of sight
        if (!fits) { data.asking = null; return; }
        now.t += dt;
        if (now.t > (now.thanks ? THANKS : STAYS)) return close();
        return show();
      }
      if (!due) return;
      if ((due.left -= dt) < 0) { due = null; return; }
      quiet = fits ? quiet + dt : 0;
      if (quiet > CALM) begin(due.goal);
    }
  };
}
