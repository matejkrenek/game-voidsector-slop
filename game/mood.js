// What music fits what happens in the game. The strongest wins: light speed (its song starts with the charging and is cut to it, the arrival has one of its own), a boss who sees the player, enemies who are after the player or a recruited ally nearby, a mining session, a long flight through empty space, else the usual music of the HUD.
// Everything has to last for a while before the music believes it, and holds for a while after it is over, so that nothing jumps there and back. Power outages, films and screens with music of their own are not decided here (game/view.js)
import { SITUATIONS } from 'engine';

const NEAR = 600, FAR = 900;   // from how near an attacker begins the fight, from how far it is still one (px)
const CALM = 6, WIDE = 1.3;   // seconds after the last attacker before the fight is over, how many times farther than it sees a boss still counts
const DIG = 4, REST = 20;   // seconds of the beam that make a mining session, how long it lasts without the beam: flying to the next asteroid belongs to it
const ALONE = 40, MOVES = 40, COMPANY = 500;   // seconds of flight with nothing around before deep space, the least speed that counts as flight (px/s), how near the base or somebody ends it (px)
const QUIET = 25;   // seconds of quiet after an execution
const RISE = 1.4, LEAP = 0.35, LAND = 1.5;   // seconds: where in its song light speed starts (sound/music/jumps.py), how long before the start its music takes over a fight, how long the arrival is heard before the usual music comes back under it
// How slowly one music goes into another (s): into a fight at once, everything else gently
const FADES = { fight: 1.5, mining: 6, deep: 10, mourning: 10 }, CALMS = 8, GRIEF = 10, POWER = 4, HOME = 3.5, OFF = 1.5;   // HOME: after light speed, OFF: its charging was called off
const JUMP = ['light', 'arrival'], ALWAYS = ['fight', 'blackout', ...JUMP];   // these cannot wait to be loaded

// usual = the situation of the HUD, body = the player's ship, threats(wide) = who attacks now: [{ x, y, r, boss, enemy }], bosses from `wide` times farther than they see, company(px) = is the base or somebody to talk to so near, light = light speed of the ship (ships/light.js)
export function createMood(stage, { usual, body, threats, company, light }) {
  let now = usual, boss = null, fight = 0, dig = 0, mining = 0, alone = 0, mourning = 0, jump = null, landing = 0, charging = false;   // jump: the music of light speed that fits now
  const known = id => SITUATIONS.some(s => s.id === id), fights = id => id === 'fight' || id.startsWith('boss');
  // A fight goes on while the drive charges and is left behind with the start. A new one near the place of the arrival is stronger than its music
  function travel(dt) {
    const { phase, left } = light;
    if (phase === 'charge' && !charging) stage.music.prepare(JUMP);
    charging = phase === 'charge';
    landing = phase === 'stop' ? LAND : phase ? 0 : Math.max(0, landing - dt);
    if (phase === 'fly' || phase === 'stop') { fight = 0; boss = null; }
    jump = phase === 'fly' || charging && (now === 'light' || left <= (fight > 0 ? LEAP : RISE)) ? 'light' : landing > 0 ? 'arrival' : null;
  }
  function choose() {
    if (jump === 'light' && !mourning) return jump;
    if (fight > 0) return boss ?? 'fight';
    if (mourning > 0) return 'mourning';
    if (jump) return jump;
    return mining > 0 ? 'mining' : alone >= ALONE ? 'deep' : usual;
  }
  return {
    get now() { return now; },
    // Seconds for linger() of the music on the way from one situation to another
    fade: (from, to) => JUMP.includes(to) ? 0 : fights(to) ? FADES.fight : from === 'arrival' ? HOME : from === 'light' ? OFF : from === 'mourning' ? GRIEF : from === 'blackout' ? POWER : FADES[to] ?? CALMS,
    // Where the music of light speed has to begin, so that its start comes with that of the ship
    get cue() { return RISE - Math.min(RISE, light.left); },
    // Loads what cannot wait
    ready() { stage.music.prepare(ALWAYS); },
    // A pilot was executed: whatever was going on is forgotten
    mourn() { mourning = QUIET; fight = dig = mining = alone = landing = 0; boss = jump = null; now = choose(); },
    reset() { fight = dig = mining = alone = mourning = landing = 0; boss = jump = null; charging = false; now = usual; },
    update(dt) {
      const on = fight > 0, close = light.flying ? [] : threats(on ? WIDE : 1).filter(t => t.boss || Math.hypot(t.x - body.x, t.y - body.y) < (on ? FAR : NEAR) + t.r), big = close.find(t => t.boss);
      if (big) boss = known('boss-' + big.enemy) ? 'boss-' + big.enemy : 'boss';
      if (close.length) fight = CALM; else if ((fight = Math.max(0, fight - dt)) === 0) boss = null;
      if (!big && close.length) boss = null;   // the boss is gone, small ones fight on
      mourning = Math.max(0, mourning - dt);
      const quiet = fight > 0 || mourning > 0;
      if (body.beam && !quiet) { if (!dig) stage.music.prepare(['mining']); dig = Math.min(DIG, dig + dt); if (dig === DIG) mining = REST; } else { dig = Math.max(0, dig - dt / 4); mining = Math.max(0, mining - dt); }
      if (quiet || mining > 0 || body.beam || company(COMPANY)) alone = 0;
      else if (alone >= ALONE || Math.hypot(body.vx, body.vy) > MOVES) { if (alone < ALONE / 2 && alone + dt >= ALONE / 2) stage.music.prepare(['deep']); alone += dt; }
      travel(dt);
      const next = choose();
      if (next === now) return;
      now = next;
      stage.music.prepare(ALWAYS);
    }
  };
}
