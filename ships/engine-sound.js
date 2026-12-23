// The sound of engines in flight: tracks that play together and are mixed every step by how the ship flies, so that it never sounds the same for long.
// Exhaust is the sound of the effect at the engine (Sprites view, tab Effects), the others are shared (folder Movement of the Sounds view)
import { effectOf } from 'engine';

// How much of each track an engine has, pitch of all of them. An effect without a row sounds like `trail`
const KINDS = {
  'trail': { pitch: 1, rumble: 1, turbine: 1, crackle: 1 },
  'trail-big': { pitch: 0.8, rumble: 1.35, turbine: 0.6, crackle: 1.3 },
  'trail-ion': { pitch: 1.3, rumble: 0.4, turbine: 1.3, crackle: 0 }
};
const TRACKS = ['engine-rumble', 'engine-turbine', 'engine-crackle', 'engine-rush'], ONCE = ['engine-start', 'engine-off', 'engine-pop', 'thruster'];
const near = (from, to, dt, time) => from + (to - from) * (1 - Math.exp(-dt / time)), clamp = v => Math.max(0, Math.min(1, v)), between = (a, b) => a + Math.random() * (b - a);

// To be computed ahead
export const engineSounds = [...ONCE, ...TRACKS, ...Object.keys(KINDS).map(id => effectOf(id)?.sound)];

export function createEngineSound(ship) {
  let spool = 0, load = 0, rush = 0, burning = false, side = 0, puff = 0, pop = 1, after = 0, t = Math.random() * 100;
  return {
    reset() { spool = load = rush = side = puff = after = 0; burning = false; },
    // engines: ids of their effects, push and turn: what the pilot wants, top: the speed the ship reaches by itself
    update(dt, { engines, push, turn, speed, top }, { fx, sfx }) {
      if (!engines.length) return;
      t += dt;
      const { x, y, thrust, boost } = ship, all = engines.map(id => KINDS[id] ?? KINDS.trail), most = k => Math.max(...all.map(e => e[k])), pitch = all.reduce((sum, e) => sum + e.pitch, 0) / all.length;
      const v = Math.min(1.5, speed / top), drift = (Math.sin(t * 1.3) + Math.sin(t * 3.1 + 2) * 0.7 + Math.sin(t * 7.7 + 4) * 0.4) / 2.1, once = (id, vol, rate = 1) => sfx.play(id, { x, y, vol, rate });
      // The turbine runs up and down slowly. Load: hard work while the ship gains speed, less once it flies fast
      spool = near(spool, Math.max(push, boost), dt, push > spool ? 0.55 : 0.9);
      load = near(load, Math.max(thrust * clamp(1.1 - v * 0.85), boost), dt, 0.18);
      rush = near(rush, clamp(v - 0.25) * (0.35 + 0.65 * Math.abs(turn)), dt, 0.15);

      // The engine is heard to catch and to go out, a short tap on the key only catches
      if (push > 0.05 && !burning && thrust < 0.05) { burning = true; once('engine-start', 0.7, pitch); }
      if (burning && !(push > 0.05)) { burning = false; if (thrust > 0.8) { once('engine-off', 0.7, pitch); if (most('crackle') && spool > 0.7) { after = 1 + Math.floor(Math.random() * 3); pop = between(0.12, 0.3); } } }
      // Pops: now and then under power, a few after the engine goes out
      if ((pop -= dt) <= 0) {
        if (most('crackle') && (after > 0 || thrust > 0.9)) once('engine-pop', (after > 0 ? 0.5 : 0.28) * between(0.6, 1), pitch * between(0.8, 1.25));
        after = Math.max(0, after - 1);
        pop = after ? between(0.07, 0.22) : between(0.7, 3.2);
      }
      // Side thrusters puff when a turn begins, then irregularly while it lasts
      const to = Math.abs(turn) > 0.4 ? Math.sign(turn) : 0;
      if (to && (to !== side || (puff -= dt) <= 0)) { once('thruster', to !== side ? 0.4 : between(0.12, 0.24), between(0.85, 1.15)); puff = between(0.22, 0.6); }
      side = to;

      const track = (id, vol, rate, lp) => fx.hold('engine ' + id, id, { x, y, vol: Math.max(0, vol), rate: rate * pitch, lp: Math.min(16000, lp), anywhere: true });
      if (thrust > 0.02) {
        for (const id of new Set(engines)) {
          const e = effectOf(id);
          if (e?.sound) fx.hold('engine ' + id, e.sound, { x, y, anywhere: true, vol: (e.vol ?? 1) * thrust * (0.55 + 0.45 * load + 0.12 * drift), rate: 0.84 + 0.08 * thrust + 0.12 * v + 0.15 * boost + 0.025 * drift - 0.05 * Math.abs(turn), lp: Math.min(16000, 650 * 2 ** (2.2 * load + 0.9 * v + 0.5 * drift + boost)) });
        }
        track('engine-rumble', most('rumble') * thrust * (0.12 + 0.42 * load + 0.06 * drift), 0.85 + 0.25 * v + 0.03 * drift, 220 + 500 * load);
        if (most('crackle')) track('engine-crackle', most('crackle') * thrust * (0.1 + 0.4 * load + 0.25 * clamp(Math.sin(t * 0.9) + Math.sin(t * 2.3 + 1) - 0.6)), 0.9 + 0.2 * load, 2500 + 5000 * load);
      }
      if (spool > 0.02) track('engine-turbine', most('turbine') * spool * (0.16 + 0.12 * v + 0.05 * drift), 0.55 + 0.35 * spool + 0.3 * v + 0.25 * boost - 0.06 * Math.abs(turn) + 0.012 * drift, 900 + 2600 * spool);
      if (rush > 0.01) track('engine-rush', rush * 0.6, 0.8 + 0.4 * v, 1200 + 3500 * rush);
    }
  };
}
