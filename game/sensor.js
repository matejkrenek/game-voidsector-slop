// The sensor of the player's base: the player chooses a material in the dock and it looks for it in its reach around the base, also where nobody has been yet. The HUD then shows the way to the nearest place with it from the ship, and the place itself pulses.
// What is looked for is kept in the block of the plan (`seeks`), so it is saved with the base. The reach is in the table Building blocks, a higher level sees farther (levels.js).
// Instead of a material it can look for signals of blueprints (finds.js), which it hears farther (`hears`), but not exactly: only the direction and a rough distance are shown and nothing pulses there.
// The next shard for the jump drive (shards.js) it hears from anywhere, as roughly as signals.
// The HUD reads data.sensor: null | { material: or SIGNAL or SHARD, found: is there any, angle, far, near: a signal is so near that it cannot be told where from }
import { rowOf } from 'engine';

const EVERY = 0.5, COUNTED = 1.5;   // seconds between two looks around, how long a count is believed
const SAME = 60, STICK = 0.7;   // a place that has moved by less is the same one (px), another has to be so many times nearer to be shown instead
const PULSE = 1.6;   // seconds
export const SIGNAL = 'signal', SHARD = 'shard';   // looked for instead of a material
const WINDS = 16, ABOUT = 200, CLOSE = 260;   // of a signal: how many directions are told apart, distance is rounded to this (px), from how near it says only that it is close
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createSensor(stage, base, field, finds, ship, shards) {
  const { data } = stage, counts = new Map();
  let target = null, seeks = '', wait = 0;
  const module = () => base.modules.find(m => m.row.role === 'sensor');
  const rough = id => id === SIGNAL || id === SHARD;
  const places = (m, id) => { if (id === SHARD) return shards.next ? [shards.next] : []; if (id !== SIGNAL) return field.find(id, base.at.x, base.at.y, m.row.reach); const reach = m.row.reach * (m.row.hears ?? 1); return finds.signals(ship).filter(s => far(s, base.at) < reach); };
  function look() {
    const m = module(), id = m?.block.seeks && (rough(m.block.seeks) || rowOf('materials', m.block.seeks)) ? m.block.seeks : '';
    if (id !== seeks) { seeks = id; target = null; }
    if (!id) return;
    const all = places(m, id).sort((a, b) => far(a, ship) - far(b, ship)), old = target && all.find(p => far(p, target) < SAME);
    target = old && far(all[0], ship) > far(old, ship) * STICK ? old : all[0] ?? null;
  }
  return {
    reset() { target = null; seeks = ''; wait = 0; counts.clear(); data.sensor = null; },
    // Chosen again it is switched off
    seek(block, id) { block.seeks = block.seeks === id ? '' : id; wait = 0; },
    // How many places with a material a sensor sees
    count(m, id) {
      const key = m.row.reach + id, was = counts.get(key);
      if (was && stage.time - was.at < COUNTED && stage.time >= was.at) return was.n;
      const { length: n } = places(m, id);
      counts.set(key, { n, at: stage.time });
      return n;
    },
    update(dt) {
      if ((wait -= dt) <= 0) { wait = EVERY; look(); }
      const about = rough(seeks), angle = target && Math.atan2(target.y - ship.y, target.x - ship.x), away = target && far(target, ship), step = Math.PI * 2 / WINDS;
      data.sensor = seeks ? { material: seeks, found: !!target, ...(target && { angle: about ? Math.round(angle / step) * step : angle, far: about ? Math.max(ABOUT, Math.round(away / ABOUT) * ABOUT) : away, near: about && away < CLOSE }) } : null;
    },
    draw(g) {
      if (!target || rough(seeks) || !g.camera.sees(target.x, target.y, target.r + 30)) return;
      const t = stage.time / PULSE % 1, { color } = rowOf('materials', seeks);
      g.layer('sensor-mark', { z: -350 });
      g.glow(target.x, target.y, target.r * 1.8, color, { alpha: 0.22 + 0.12 * Math.sin(stage.time * 4) });
      g.ring(target.x, target.y, target.r * 0.8 + t * 30, color, { width: 1.2, alpha: 0.7 * (1 - t), add: 1 });
    }
  };
}
