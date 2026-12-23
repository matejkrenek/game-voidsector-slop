// What damage does to the player's ship. Its health is stage.data.hp, whoever lowers it; the HUD shows it and the sounds of the UI are heard with it.
// At zero the ship explodes. What comes a while later is up to the game: back(), true = it flies again
const AWAY = 1.8;   // seconds before that

export function createPlayer(stage, pilot, { safe = () => false, back }) {
  const { data, particles } = stage, { body } = pilot;
  let left = 0;   // until it is back, 0 = it flies
  return {
    body,
    get dead() { return left > 0; },
    // Shots pass a ship that is rolling over or looping, and one in the base. safe() = it is there
    get evades() { return pilot.move === 'roll' || pilot.move === 'loop' || safe(); },
    hurt(damage, x, y) {
      if (left > 0) return;
      data.hp = Math.max(0, data.hp - damage);
      body.hurt = 1;
      particles.play('hit', x, y, { vx: body.vx, vy: body.vy });
      stage.camera.shake(Math.min(0.5, 0.12 + damage / 120));
    },
    // A new start of the game
    reset() { left = 0; },
    // Once in a step. Returns true in the one in which the ship came back
    update(dt) {
      if (left > 0) {
        left -= dt;
        if (left > 0) return false;
        left = back() ? 0 : Infinity;
        return !left;
      }
      if (data.max_hp > 0 && data.hp <= 0) {
        left = AWAY;
        stage.fx.play('explosion', body.x, body.y, { vx: body.vx, vy: body.vy, scale: Math.max(1, body.r / 14) });
        stage.camera.shake(0.8);
        pilot.enter(body.x, body.y);
      }
      return false;
    }
  };
}
