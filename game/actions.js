// What the player can do right here, in the middle of the HUD over the bottom of the picture: mine, scan a fragment, trade or talk, visit a planet and fly lower over it. One row, each with its key.
// The HUD reads data.actions: [{ key, text, fade: 0 to 1, run: what a click or a touch does, not given when the key is held }], drawn by ui/actions.js
// Something new that is done by a key at a place gets a line in `now` here. A key that a lesson is teaching (lessons.js) is left out, so that nothing is said twice
import { tr } from '../lang/index.js';
const WAIT = 0.2, IN = 0.15;   // seconds before one is shown, so that nothing flashes by in a crowd of asteroids, and in which it comes

// free() = the ship is in the hands of the player, danger() = are enemies near, visit() and depth() = what the keys N and X do
export function createActions(stage, { free, danger, field, talk, visiting, visit, depth }) {
  const { data, input } = stage, seen = new Map();   // seen: for how long each has been possible (s)
  data.actions = [];
  function now() {
    const { near } = talk, { scan } = data, pad = input.way === 'pad', touch = input.way === 'touch', hands = free() && (!visiting.on || visiting.ground), list = [];
    // On a touch screen the ship mines and scans fragments by itself
    if (hands && !touch && field.offers && !danger()) list.push({ id: 'mine', key: pad ? 'LB' : 'R', text: field.salvages ? tr('ROZEBRAT') : tr('TĚŽIT') });
    if (hands && !touch && scan && !scan.idle && scan.able && !scan.inside && !scan.lost && !scan.part) list.push({ id: 'scan', key: pad ? 'BACK' : 'T', text: tr('SKENOVAT') });
    // Recruited pilots fly beside the ship all the time, so they are not offered
    if (hands && !visiting.on && near && !near.ours) list.push({ id: 'talk', key: pad ? 'BACK' : 'F', text: near.trader ? tr('OBCHODOVAT') : tr('PROMLUVIT'), run: () => talk.ask() });
    if (data.visit) list.push({ id: 'visit', key: 'N', text: data.visit, run: visit });
    if (data.depth) list.push({ id: 'depth', key: 'X', text: data.depth, run: depth });
    return list;
  }
  return {
    // Once in a step, on every screen of the game, after the lessons
    update(dt, screen) {
      const list = screen === 'hud' ? now() : [], taught = data.lesson?.keys.map(([key]) => key) ?? [];
      for (const id of seen.keys()) if (!list.some(a => a.id === id)) seen.delete(id);
      for (const { id } of list) seen.set(id, (seen.get(id) ?? 0) + dt);
      data.actions = list.filter(a => seen.get(a.id) > WAIT && !taught.includes(a.key)).map(a => ({ ...a, fade: Math.min(1, (seen.get(a.id) - WAIT) / IN) }));
    }
  };
}
