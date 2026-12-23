// While something is being put down and built near the ship, the camera looks between it and the ship
export function createGlance({ camera }, pilot) {
  const ship = pilot.body, look = { x: 0, y: 0, k: 0, at: null };
  return {
    get on() { return !!look.at; },
    // Somebody else has the camera now
    drop() { look.at = null; },
    // at = { x, y } or null
    update(dt, at) {
      if (!at && !look.at) return;
      if (at && !look.at) { look.k = 0; camera.follow(look, { smooth: 7, now: false }); }
      if (at) look.at = at;
      look.k += ((at ? 0.55 : 0) - look.k) * (1 - Math.exp(-dt * 4));
      look.x = ship.x + (look.at.x - ship.x) * look.k; look.y = ship.y + (look.at.y - ship.y) * look.k;
      if (!at && look.k < 0.02) { look.at = null; pilot.watch(false); }
    }
  };
}
