// How far players get, so that it can be seen where they stop. Sent only by players who have allowed it: the screen Consent asks once before the main menu, the switch in the settings changes it at any time.
// Every event has: a random number made for this browser (forgotten when the player turns it off), minutes played, the current goal, the zone, the language and the page the game runs on. No name, no text of the player, nothing about the computer. Where it goes is in data/telemetry.js.
// Events: game_started, game_continued, goal_reached { goal, number } (goals of game/steps.js), ship_lost, game_left
// The developer mode sends nothing, so that testing is not counted, and neither does the app, which has no internet (desktop/ of the engine)
import { desktop, dev } from 'engine';
import { TELEMETRY } from '../data/telemetry.js';
import { language } from '../lang/index.js';
import { onSetting, setSetting, settings } from '../ui/data.js';

const KEY = 'voidsector-player';

export const telemetry = {
  // Can it be used here at all
  get able() { return !!TELEMETRY.key && !desktop && !dev.on; },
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
  function send(event, more) {
    if (!telemetry.on) return;
    const properties = { ...about(), language: language.id, page: location.hostname, ...more, $process_person_profile: false, $geoip_disable: true };
    try { fetch(TELEMETRY.address, { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ api_key: TELEMETRY.key, event, distinct_id: player(), timestamp: new Date().toISOString(), properties }) }).catch(() => {}); } catch {}
  }
  return {
    begin(saved) { playing = true; send(saved ? 'game_continued' : 'game_started'); },
    reached(goal, number) { send('goal_reached', { goal, number }); },
    lost() { send('ship_lost'); },
    // To the menu, or the page is closed
    leave() { if (playing) send('game_left'); playing = false; }
  };
}
