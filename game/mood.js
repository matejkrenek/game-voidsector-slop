// What music fits what happens in the game. The strongest wins: a boss who sees the player, enemies who are after the player or a recruited ally nearby, a mining session, a long flight through empty space, else the usual music of the HUD.
// Everything has to last for a while before the music believes it, and holds for a while after it is over, so that nothing jumps there and back. Power outages, films and screens with music of their own are not decided here (game/view.js)
import { SITUATIONS } from 'engine';

const NEAR = 600, FAR = 900;   // from how near an attacker begins the fight, from how far it is still one (px)
const CALM = 6, WIDE = 1.3;   // seconds after the last attacker before the fight is over, how many times farther than it sees a boss still counts
const DIG = 4, REST = 20;   // seconds of the beam that make a mining session, how long it lasts without the beam: flying to the next asteroid belongs to it
const ALONE = 40, MOVES = 40, COMPANY = 500;   // seconds of flight with nothing around before deep space, the least speed that counts as flight (px/s), how near the base or somebody ends it (px)
const QUIET = 25;   // seconds of quiet after an execution
// How slowly one music goes into another (s): into a fight at once, everything else gently
const FADES = { fight: 1.5, mining: 6, deep: 10, mourning: 10 }, CALMS = 8, GRIEF = 10, POWER = 4;
const ALWAYS = ['fight', 'blackout'];   // these cannot wait to be loaded

// usual = the situation of the HUD, body = the player's ship, threats(wide) = who attacks now: [{ x, y, r, boss, enemy }], bosses from `wide` times farther than they see, company(px) = is the base or somebody to talk to so near
export function createMood(stage, { usual, body, threats, company }) {
  let now = usual, boss = null, fight = 0, dig = 0, mining = 0, alone = 0, mourning = 0;
  const known = id => SITUATIONS.some(s => s.id === id), fights = id => id === 'fight' || id.startsWith('boss');
  function choose() {
    if (fight > 0) return boss ?? 'fight';
    if (mourning > 0) return 'mourning';
    return mining > 0 ? 'mining' : alone >= ALONE ? 'deep' : usual;
  }
  return {
    get now() { return now; },
    // Seconds for linger() of the music on the way from one situation to another
    fade: (from, to) => fights(to) ? FADES.fight : from === 'mourning' ? GRIEF : from === 'blackout' ? POWER : FADES[to] ?? CALMS,
    // A pilot was executed: whatever was going on is forgotten
    mourn() { mourning = QUIET; fight = dig = mining = alone = 0; boss = null; now = choose(); },
    reset() { fight = dig = mining = alone = mourning = 0; boss = null; now = usual; },
    update(dt) {
      const on = fight > 0, close = threats(on ? WIDE : 1).filter(t => t.boss || Math.hypot(t.x - body.x, t.y - body.y) < (on ? FAR : NEAR) + t.r), big = close.find(t => t.boss);
      if (big) boss = known('boss-' + big.enemy) ? 'boss-' + big.enemy : 'boss';
      if (close.length) fight = CALM; else if ((fight = Math.max(0, fight - dt)) === 0) boss = null;
      if (!big && close.length) boss = null;   // the boss is gone, small ones fight on
      mourning = Math.max(0, mourning - dt);
      const quiet = fight > 0 || mourning > 0;
      if (body.beam && !quiet) { if (!dig) stage.music.prepare(['mining']); dig = Math.min(DIG, dig + dt); if (dig === DIG) mining = REST; } else { dig = Math.max(0, dig - dt / 4); mining = Math.max(0, mining - dt); }
      if (quiet || mining > 0 || body.beam || company(COMPANY)) alone = 0;
      else if (alone >= ALONE || Math.hypot(body.vx, body.vy) > MOVES) { if (alone < ALONE / 2 && alone + dt >= ALONE / 2) stage.music.prepare(['deep']); alone += dt; }
      const next = choose();
      if (next === now) return;
      now = next;
      stage.music.prepare(ALWAYS);
    }
  };
}
