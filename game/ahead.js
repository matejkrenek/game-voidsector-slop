// What the player's ship is about to crash into, for its crash guard (ships/guard.js): asteroids, walls of buildings and bosses. Small ships are left out, they get out of the way themselves
import { rayCircle } from 'engine';
import { touches } from './hits.js';
import { wayTo } from './walls.js';

const SLIM = 0.92;   // the ship is taken for a little smaller than it is, what it would only scrape is not worth stopping
const STEP = 5;   // px between places where a boss is looked for

// buildings() = [{ x, y, walls, r: size of the ship against them, open(x, y): there the ship docks, optional }], harm(kind, speed, m) = what part of the hull a crash takes, least() = the smallest part that matters
export function createAhead(ship, { field, targets, buildings, harm, least }) {
  const hurts = (kind, speed, m) => harm(kind, speed, m) >= least();
  function rock(reach, speed) {
    return field.around(ship.x, ship.y, reach + ship.r).some(o => {
      if (!o.sprite || !hurts('rock', speed, o.r * o.r)) return false;
      const vx = ship.vx - o.vx, vy = ship.vy - o.vy, k = reach / (Math.hypot(vx, vy) || 1);
      return field.stonesOf(o).some(t => rayCircle(ship.x, ship.y, vx * k, vy * k, ...field.placeOf(o, t), t.r * 0.9 + ship.r * 0.75 * SLIM) <= 1);
    });
  }
  function wall(reach, speed, ux, uy) {
    return hurts('base', speed, Infinity) && buildings().some(b => {
      const far = wayTo(ship.x - b.x, ship.y - b.y, ux * reach, uy * reach, b.walls, b.r * SLIM) * reach;
      if (far > reach) return false;
      for (let d = 0; b.open && d < far; d += STEP) if (b.open(ship.x + ux * d, ship.y + uy * d)) return false;
      return true;
    });
  }
  function boss(reach, speed, ux, uy) {
    return targets.pool.list.some(t => {
      if (t.dead || !t.boss || Math.hypot(t.x - ship.x, t.y - ship.y) > reach + t.reach + ship.r || !hurts('ship', speed, t.r * t.r)) return false;
      for (let d = 0; d <= reach; d += STEP) if (touches(t, ship.x + ux * d, ship.y + uy * d, ship.r * 0.7 * SLIM)) return true;
      return false;
    });
  }
  return (reach, speed) => {
    const v = Math.hypot(ship.vx, ship.vy);
    if (!v) return false;
    const ux = ship.vx / v, uy = ship.vy / v;
    return rock(reach, speed) || wall(reach, speed, ux, uy) || boss(reach, speed, ux, uy);
  };
}
