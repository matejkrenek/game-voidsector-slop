// Suns around the player (where they are is in cosmos.js, how they look in space/sun.js): their light, lines of their orbits, and their heat. The ship warms up near one, the closer the faster, and cools down away from it. Over LIMIT its hull burns, the hotter the faster. Nobody else is hurt by it.
// Light speed does not get through a sun: its pull ends the flight in front of it.
// The HUD reads data.sun: null | { name, color: of its corona, angle, far: to the surface (px), said: 0 to 1, how much of its name is seen after the arrival }, and data.heat: null | { value: 0 to 1, limit, degrees, burns }
import { nameOf } from '../data/names.js';
import { drawSun } from '../space/sun.js';

const LIMIT = 0.5, WARMS = 0.42, COOLS = 0.3, INSIDE = 1.7;   // from what heat the hull burns (1 = that on the surface), how fast the ship takes the heat of the place and loses it (1/s), the heat in the middle of a sun
const HURTS = 0.13, EVERY = 0.6;   // part of the health lost in a second at the heat of the surface, seconds between two losses
const PULL = 1500, MEETS = 900, AGAIN = 60, SAID = 6;   // how far in front of the heat light speed ends, from how far in front of it the ship has arrived to the sun, seconds before its name is said again, for how long
const DEGREES = 1500, WARN = 0.8;   // of the hull at the heat of a surface with 5800 °C, the alarm starts at this part of the limit
const DOT = 26, STRETCH = 60;   // distance of dots on the line of an orbit, and of longer ones, in dots
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const sunName = s => s.name || nameOf('suns', s.row);
export const sunSounds = ['sun-roar', 'sun-choir', 'sun-rise', 'heat-sizzle', 'heat-alarm', 'heat-creak', 'heat-burn', 'heat-cools'];

// safe() = nothing can happen to the ship now
export function createSuns(stage, pilot, field, player, { safe }) {
  const { camera, data, fx, sfx } = stage, ship = pilot.body;
  let sun = null, heat = 0, tick = 0, beep = 0, creak = 0, beat = 0, said = 0, last = { key: '', at: -AGAIN }, hot = false;
  const away = s => Math.hypot(s.x - ship.x, s.y - ship.y), toSun = () => Math.atan2(sun.y - ship.y, sun.x - ship.x);
  const nearest = ({ x, y }) => field.cosmos.suns(x, y).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null;
  // The heat at a distance from the middle of a sun
  function heatAt(s, d) { const out = (d - s.r) / Math.max(1, s.heat - s.r); return out >= 1 ? 0 : out >= 0 ? (1 - out) ** 1.5 : 1 + (INSIDE - 1) * (1 - d / s.r); }
  function reset() { heat = tick = beep = creak = beat = said = 0; sun = null; hot = false; last = { key: '', at: -AGAIN }; data.sun = data.heat = null; }
  // The first time near a sun: its name and a sound of its own
  function arrive(d) {
    if (d > sun.heat + MEETS) return;
    if (last.key !== sun.key || stage.time - last.at > AGAIN) { said = SAID; sfx.play('sun-rise', { vol: 0.9 }); stage.camera.shake(0.25); }
    last = { key: sun.key, at: stage.time };
  }
  function burn(dt, d) {
    const place = safe() || pilot.light.blind ? 0 : heatAt(sun, d) * Math.min(1.6, 0.6 + 0.4 * sun.row.burns), was = heat;
    heat += (place - heat) * (1 - Math.exp(-dt * (place > heat ? WARMS * Math.max(0.5, sun.row.burns) : COOLS * (safe() ? 4 : 1))));
    if (heat < 0.004 && place < heat) heat = 0;
    if (heat > LIMIT) hot = true; else if (hot && heat < LIMIT * 0.8 && heat < was) { hot = false; sfx.play('heat-cools', { x: ship.x, y: ship.y }); fx.play('heat-steam', ship.x, ship.y, { vx: ship.vx, vy: ship.vy, scale: Math.max(1, ship.r / 16) }); }
    beat = Math.max(0, beat - dt * 2.6);
    if (heat > LIMIT * 0.35 && !player.dead) fx.hold('heat', 'heat-sizzle', { vol: 0.75 * clamp((heat - LIMIT * 0.35) / LIMIT), rate: 0.85 + 0.3 * clamp(heat), anywhere: true });
    if (player.dead || safe()) return;
    if (heat > LIMIT * WARN && (beep -= dt) <= 0) { const k = clamp((heat - LIMIT * WARN) / (1 - LIMIT * WARN)); beep = 1.15 - 0.75 * k; beat = 1; sfx.play('heat-alarm', { vol: 0.5 + 0.3 * k, rate: 1 + 0.22 * k }); }
    if (heat > LIMIT * 0.7 && (creak -= dt) <= 0) { creak = 0.8 + Math.random() * 2.4 / (0.4 + heat); sfx.play('heat-creak', { x: ship.x, y: ship.y, vol: 0.35 + 0.4 * clamp(heat), rate: 0.75 + Math.random() * 0.5 }); camera.shake(0.08); }
    // Sparks and smoke are blown away from the sun
    const out = toSun() + Math.PI, k = clamp((heat - LIMIT * 0.5) / LIMIT), size = Math.max(0.8, ship.r / 18);
    if (k > 0 && pilot.move !== 'light') fx.stream('heat-embers', ship.x, ship.y, dt * (0.3 + k), { angle: out, vx: ship.vx, vy: ship.vy, scale: size });
    if (heat <= LIMIT) { tick = 0; return; }
    fx.stream('heat-smoke', ship.x, ship.y, dt * (0.4 + k), { angle: out, vx: ship.vx, vy: ship.vy, scale: size });
    if ((tick += dt) < EVERY) return;
    tick -= EVERY;
    const a = Math.random() * 7;
    player.hurt(data.max_hp * HURTS * EVERY * sun.row.burns * ((heat - LIMIT) / (1 - LIMIT)) ** 1.2 + 0.5, ship.x + Math.cos(a) * ship.r * 0.5, ship.y + Math.sin(a) * ship.r * 0.5);
    sfx.play('heat-burn', { x: ship.x, y: ship.y, vol: 0.5 + 0.4 * k });
  }
  return {
    reset() { reset(); sfx.prepare(sunSounds); },
    // The ship is over a planet, no sun reaches it there
    leave() { heat = 0; hot = false; data.sun = data.heat = null; },
    // Is the ship in the heat of a sun?
    get near() { return !!sun && away(sun) < sun.heat; },
    // Where to stand to see the sun of a row of the table: in front of its heat
    visit(id) { const s = field.cosmos.sun(id); if (!s) return null; const a = Math.atan2(-s.y, -s.x), d = s.heat + 160; return { x: s.x + Math.cos(a) * d, y: s.y + Math.sin(a) * d, rot: a + Math.PI }; },
    // After the ship has moved
    update(dt) {
      sun = nearest(ship);
      said = Math.max(0, said - dt);
      if (!sun) { heat = Math.max(0, heat - dt * COOLS); data.sun = null; data.heat = heat ? { value: heat, limit: LIMIT, degrees: Math.round(20 + heat * DEGREES), burns: false } : null; return; }
      const d = away(sun);
      if (pilot.light.phase === 'fly' && d < sun.heat + PULL) {   // does it fly into its heat?
        const v = Math.hypot(ship.vx, ship.vy) || 1, u = sun.x - ship.x, w = sun.y - ship.y;
        if (u * ship.vx + w * ship.vy > 0 && Math.abs(u * ship.vy - w * ship.vx) / v < sun.heat) pilot.light.ask();
      }
      if (!pilot.light.blind) arrive(d);
      burn(dt, d);
      // The sun is heard long before it burns
      const close = clamp(1 - (d - sun.r) / (sun.heat - sun.r + 2200));
      if (close > 0 && !player.dead) {
        fx.hold('sun', 'sun-roar', { vol: 0.95 * close ** 1.8, rate: 0.8 + 0.25 * close + 0.1 * (1200 / sun.r - 1) * 0.5, anywhere: true });
        fx.hold('sun choir', 'sun-choir', { vol: 0.5 * smooth(close * 1.4) * (1 - 0.5 * clamp(heat)), rate: clamp((1200 / sun.r) ** 0.25, 0.75, 1.35), anywhere: true });
      }
      data.sun = { name: sunName(sun), color: sun.row.corona, angle: toSun(), far: Math.max(0, d - sun.r), said: Math.min(smooth((SAID - said) / 1.2), smooth(said / 1.4)) };
      data.heat = heat > 0.03 ? { value: heat, limit: LIMIT, degrees: Math.round((20 + heat * DEGREES * (sun.row.top / 5800) ** 0.3) / 5) * 5, burns: heat > LIMIT } : null;
    },
    // Far behind everything that lies in space
    draw(g, { quiet = false } = {}) {
      const { eye } = field, shown = eye ? nearest(eye) : sun;
      if (!shown) return;
      const { time } = stage, view = Math.hypot(camera.w, camera.h) / camera.zoom / 2, d = Math.hypot(shown.x - camera.x, shown.y - camera.y), a = Math.atan2(camera.y - shown.y, camera.x - shown.x);
      // Its light comes from the side where it is, long before it is seen
      const k = clamp(1 - (d - shown.heat) / (shown.shines - shown.heat));
      g.layer('sun-light', { screen: true, z: -780 });
      if (k > 0) { const u = -Math.cos(a), v = -Math.sin(a), reach = Math.min(camera.w / 2 / Math.max(0.01, Math.abs(u)), camera.h / 2 / Math.max(0.01, Math.abs(v))), r = camera.h * (0.5 + 0.7 * k); g.glow(camera.w / 2 + u * (reach + r * 0.25), camera.h / 2 + v * (reach + r * 0.25), r, shown.row.corona, { alpha: 0.12 + 0.4 * k ** 3 }); }
      g.layer('suns', { z: -650 });
      if (d < shown.heat + view) drawSun(g, shown, time);
      if (quiet || pilot.light.blind) return;
      g.layer('orbits', { z: -640 });
      for (const o of shown.orbits) {
        if (Math.abs(d - o.r) > view) continue;
        const n = Math.round(o.r * Math.PI * 2 / DOT / STRETCH) * STRETCH, step = Math.PI * 2 / n, wide = view / o.r * 1.6;
        for (let i = Math.floor((a - wide) / step); i <= (a + wide) / step; i++) {
          const b = i * step, x = shown.x + Math.cos(b) * o.r, y = shown.y + Math.sin(b) * o.r;
          if (!camera.sees(x, y, 6)) continue;
          if (i % STRETCH) g.rect(x - 1, y - 1, 2, 2, shown.row.corona, { alpha: 0.3 }); else g.line(x - Math.cos(b) * 5, y - Math.sin(b) * 5, x + Math.cos(b) * 5, y + Math.sin(b) * 5, shown.row.corona, { width: 2, alpha: 0.45 });
        }
      }
    },
    // Over the ship: its glowing hull and the heat over the picture. gone = there is no ship to be seen
    drawHeat(g, alpha, gone) {
      if (heat < 0.05 || !sun) return;
      const { time } = stage, k = clamp(heat / LIMIT - 0.4), a = toSun(), x = ship.px + (ship.x - ship.px) * alpha, y = ship.py + (ship.y - ship.py) * alpha;
      if (!gone && k > 0 && (!pilot.move || pilot.move === 'dash')) {
        g.layer('ship-heat', { z: 120 });
        const live = 0.85 + 0.15 * Math.sin(time * 13);
        g.sprite(ship.sprite, x, y, { rot: ship.prot + (ship.rot - ship.prot) * alpha, alpha: Math.min(0.75, 0.55 * k) * live * (away(sun) < sun.r ? 0.35 : 1), flash: 1, flashColor: heat > LIMIT * 1.5 ? '#ffb060' : '#ff5a20', add: 1 });
        g.glow(x + Math.cos(a) * ship.r * 0.6, y + Math.sin(a) * ship.r * 0.6, ship.r * (1.1 + 0.7 * k), '#ff7a30', { alpha: 0.4 * k * live });
      }
      g.layer('heat', { screen: true, z: 850 });
      g.shade('heat-haze', camera.w / 2, camera.h / 2, camera.w, camera.h, { heat: clamp(heat * 1.15), beat, time, way: [Math.cos(a), Math.sin(a)], color: sun.row.corona });
    }
  };
}
