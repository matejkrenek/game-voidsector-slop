// How far players get, so that it can be seen where they stop. Sent only by players who have allowed it: the screen Consent asks once before the main menu, the switch in the settings changes it at any time.
// Every event has: a random number made for this browser (forgotten when the player turns it off), minutes played, the current goal, the zone, the language and the page the game runs on. No name, no text of the player, nothing about the computer. Where it goes is in data/telemetry.js.
// Events: game_started, game_continued, goal_reached { goal, number } (goals of game/steps.js), ship_lost, game_left
// Answers of the player (game/feedback.js, game/asking.js) go the same way, but by the player's own hand, so also without that permission: feedback_sent { ratings from 1 to 5, topic, text, mail } and questions_answered { fun, clear, bug, after }, both with the version, the browser and the size of its window. Without the permission each has a random number of its own, so that nobody can be followed by them
// The developer mode sends nothing, so that testing is not counted, and neither does the app, which has no internet (desktop/ of the engine)
import { desktop, dev } from 'engine';
import { TELEMETRY } from '../data/telemetry.js';
import { language } from '../lang/index.js';
import { VERSION } from '../ui/changes.js';
import { onSetting, setSetting, settings } from '../ui/data.js';

const KEY = 'voidsector-player';
const WAIT = 12000;   // ms before sent answers count as lost

export const telemetry = {
  // Can it be used here at all
  get able() { return telemetry.reachable && !dev.on; },
  // Can answers be written here. In the developer mode yes, to try it, but they are not sent
  get reachable() { return !!TELEMETRY.key && !desktop; },
  get on() { return telemetry.able && settings.telemetry > 0; },
  // The player has not answered yet
  get asks() { return telemetry.able && !settings.asked; },
  answer(yes) { setSetting('telemetry', yes ? 1 : 0); setSetting('asked', 1); }
};

let made = null;   // the number when the browser cannot remember it
function player() {
  try {
    const kept = localStorage.getItem(KEY);
    if (kept) return kept;
    made ??= crypto.randomUUID();
    localStorage.setItem(KEY, made);
  } catch { made ??= crypto.randomUUID(); }
  return made;
}
function forget() { made = null; try { localStorage.removeItem(KEY); } catch {} }

// about() = { minutes, goal, zone } of the game now
export function createTelemetry(about) {
  let playing = false;
  onSetting.add(key => { if (key === 'telemetry' && !settings.telemetry) forget(); });
  // The game never waits for it and does not mind when it fails
  function post(event, id, more, options) {
    const properties = { ...about(), language: language.id, page: location.hostname, ...more, $process_person_profile: false, $geoip_disable: true };
    return fetch(TELEMETRY.address, { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ api_key: TELEMETRY.key, event, distinct_id: id, timestamp: new Date().toISOString(), properties }), ...options });
  }
  function send(event, more) {
    if (!telemetry.on) return;
    try { post(event, player(), more).catch(() => {}); } catch {}
  }
  return {
    begin(saved) { playing = true; send(saved ? 'game_continued' : 'game_started'); },
    reached(goal, number) { send('goal_reached', { goal, number }); },
    lost() { send('ship_lost'); },
    // What the player has answered: 'sent', 'off' = nothing is sent from here, 'lost' = it did not get there
    async answers(event, given) {
      if (!telemetry.able) return 'off';
      try { return (await post(event, telemetry.on ? player() : crypto.randomUUID(), { ...given, version: VERSION, browser: navigator.userAgent, window: `${innerWidth} x ${innerHeight}` }, { signal: AbortSignal.timeout(WAIT) })).ok ? 'sent' : 'lost'; } catch { return 'lost'; }
    },
    // To the menu, or the page is closed
    leave() { if (playing) send('game_left'); playing = false; }
  };
}
