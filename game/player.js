// What damage does to the player's ship. Its health is stage.data.hp, whoever lowers it; the HUD shows it and the sounds of the UI are heard with it.
// At zero the ship is lost, and that takes its time, so that nobody dies as a shortcut home (table Crashes, row "Ship lost"). The phases:
//   dying   the power goes out as after a hard crash, but the engines never start again (crash.js)
//   gone    it explodes in one of several ways (ships/blast.js) and the picture goes black. back(): true = there is a base to wake up in, false = the game is over
//   dark    nothing but a heart
//   wake    eyes open in the dock, awake() = it flies again
import { rowOf } from 'engine';
import { shade } from '../ships/pilot.js';

const GONE = 2.2, BLACK = [0.7, 1.9];   // seconds from the last explosion to the dark, when in them the picture goes black
const BLINKS = [[0.3, 0.09], [0.56, 0.07]];   // eyes close again while waking up: when and for how long, in parts of it
const clamp = k => Math.max(0, Math.min(1, k)), smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };

// blasts = see ships/blast.js, lose() = its power goes out for good, burst() = it explodes, its cargo flies out
export function createPlayer(stage, pilot, blasts, { safe = () => false, lose, burst = () => {}, back, awake }) {
  const { data, particles } = stage, { body } = pilot;
  let phase = null, t = 0, burns = 0;   // null = it flies, burns: how long the ship takes to explode
  const long = () => phase === 'gone' ? burns + GONE : phase === 'over' ? Infinity : Math.max(0.1, rowOf('impacts', 'death')[phase]);
  function next(to) { phase = to; t = 0; }
  function explode() {
    burns = blasts.play(body, { kick: 1, freeze: true, tint: body.dim ? shade(body.dim) : undefined });
    burst();
    pilot.enter(body.x, body.y);
    next('gone');
  }
  return {
    body,
    get dead() { return !!phase; },
    get phase() { return phase; },
    // How far the phase is: 0 to 1
    get done() { return phase ? clamp(t / long()) : 0; },
    // Is there nothing left to draw?
    get gone() { return phase === 'gone' || phase === 'dark' || phase === 'over'; },
    // Black over the picture: 0 to 1
    get dark() {
      if (phase === 'gone') return smooth((t - burns - BLACK[0]) / (BLACK[1] - BLACK[0]));
      if (phase === 'wake') return Math.max(1 - smooth(t / long()), ...BLINKS.map(([at, len]) => 1 - smooth(Math.abs(t / long() - at) / len)));
      return phase === 'dark' ? 1 : phase === 'over' ? 1 - smooth(t / 1.5) : 0;
    },
    // Shots pass a ship that is rolling over, looping or at light speed, and one in the base. safe() = it is there
    get evades() { return pilot.move === 'light' || pilot.move === 'roll' || pilot.move === 'loop' || safe(); },
    // Nobody looks for it in the base
    get hidden() { return safe(); },
    hurt(damage, x, y) {
      if (phase) return;
      data.hp = Math.max(0, data.hp - damage);
      body.hurt = 1;
      particles.play('hit', x, y, { vx: body.vx, vy: body.vy });
      stage.camera.shake(Math.min(0.5, 0.12 + damage / 120));
    },
    // The player blows the ship up: at once, without drifting in the dark
    blow() { if (phase) return; data.hp = 0; lose(); explode(); },
    // A new start of the game
    reset() { phase = null; },
    // Once in a step. Returns true in the one in which the ship came back
    update(dt) {
      if (!phase) {
        if (data.max_hp > 0 && data.hp <= 0) { next('dying'); lose(); }
        return false;
      }
      if ((t += dt) < long()) return false;
      if (phase === 'dying') explode();
      else if (phase === 'gone') next(back() ? 'dark' : 'over');
      else if (phase === 'dark') { next('wake'); stage.sfx.play(rowOf('impacts', 'power').up, { vol: 0.5, rate: 0.7 }); }
      else { phase = null; awake(); return true; }
      return false;
    }
  };
}
