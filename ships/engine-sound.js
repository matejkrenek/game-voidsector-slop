// The sound of engines in flight: tracks that play together and are mixed every step by how the ship flies, so that it never sounds the same for long.
// Exhaust is the sound of the effect at the engine (Sprites view, tab Effects), the others are shared (folder Movement of the Sounds view)
import { effectOf } from 'engine';

// How much of each track an engine has, pitch of all of them. An effect without a row sounds like `trail`
const KINDS = {
  'trail': { pitch: 1, rumble: 1, turbine: 1 },
  'trail-big': { pitch: 0.8, rumble: 1.35, turbine: 0.6 },
  'trail-ion': { pitch: 1.3, rumble: 0.4, turbine: 1.3 }
};
const TRACKS = ['engine-rumble', 'engine-turbine'], ONCE = ['engine-start', 'engine-off', 'thruster'];
const near = (from, to, dt, time) => from + (to - from) * (1 - Math.exp(-dt / time)), clamp = v => Math.max(0, Math.min(1, v));

// To be computed ahead
export const engineSounds = [...ONCE, ...TRACKS, ...Object.keys(KINDS).map(id => effectOf(id)?.sound)];

export function createEngineSound(ship) {
  let spool = 0, load = 0, burning = false, side = 0, t = Math.random() * 100;
  return {
    reset() { spool = load = side = 0; burning = false; },
    // engines: ids of their effects, push and turn: what the pilot wants, top: the speed the ship reaches by itself
    update(dt, { engines, push, turn, speed, top }, { fx, sfx }) {
      if (!engines.length) return;
      t += dt;
      const { x, y, thrust, boost } = ship, all = engines.map(id => KINDS[id] ?? KINDS.trail), most = k => Math.max(...all.map(e => e[k])), pitch = all.reduce((sum, e) => sum + e.pitch, 0) / all.length * (ship.voice ?? 1);
      const v = Math.min(1.5, speed / top), drift = (Math.sin(t * 1.3) + Math.sin(t * 3.1 + 2) * 0.7 + Math.sin(t * 7.7 + 4) * 0.4) / 2.1, once = (id, vol, rate = 1) => sfx.play(id, { x, y, vol, rate });
      // The turbine runs up and down slowly. Load: hard work while the ship gains speed, less once it flies fast
      spool = near(spool, Math.max(push, boost), dt, push > spool ? 0.55 : 0.9);
      load = near(load, Math.max(thrust * clamp(1.1 - v * 0.85), boost), dt, 0.18);

      // The engine is heard to catch and to go out, a short tap on the key only catches
      if (push > 0.05 && !burning && thrust < 0.05) { burning = true; once('engine-start', 0.7, pitch); }
      if (burning && !(push > 0.05)) { burning = false; if (thrust > 0.8) once('engine-off', 0.7, pitch); }
      // Side thrusters puff when a turn begins
      const to = Math.abs(turn) > 0.4 ? Math.sign(turn) : 0;
      if (to && to !== side) once('thruster', 0.35);
      side = to;

      const track = (id, vol, rate, lp) => fx.hold('engine ' + id, id, { x, y, vol: Math.max(0, vol), rate: rate * pitch, lp: Math.min(16000, lp), anywhere: true });
      if (thrust > 0.02) {
        for (const id of new Set(engines)) {
          const e = effectOf(id);
          if (e?.sound) fx.hold('engine ' + id, e.sound, { x, y, anywhere: true, vol: (e.vol ?? 1) * thrust * (0.55 + 0.45 * load + 0.12 * drift), rate: (0.84 + 0.08 * thrust + 0.12 * v + 0.15 * boost + 0.025 * drift - 0.05 * Math.abs(turn)) * (ship.voice ?? 1), lp: Math.min(16000, 360 * 2 ** (1.3 * load + 0.6 * v + 0.35 * drift + 0.6 * boost)) });
        }
        track('engine-rumble', most('rumble') * thrust * (0.12 + 0.42 * load + 0.06 * drift), 0.85 + 0.25 * v + 0.03 * drift, 180 + 200 * load);
      }
      if (spool > 0.02) track('engine-turbine', most('turbine') * spool * (0.16 + 0.12 * v + 0.05 * drift), 0.55 + 0.35 * spool + 0.3 * v + 0.25 * boost - 0.06 * Math.abs(turn) + 0.012 * drift, 600 + 900 * spool);
    }
  };
}
