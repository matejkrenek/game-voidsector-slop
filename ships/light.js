// Light speed, an ability of the player's ship: the drive charges while the ship still flies as usual, then it shoots forward so fast that stars turn into lines, and at the end it stops almost at once. Numbers are in the Database, table Abilities.
// The same key stops it, so do the brakes, an empty tank and the end of its time; while it charges, the key or a blow calls it off. In flight it only bends its course a little and passes everything (pilot.move is 'light')
import { effectOf, random, rowOf } from 'engine';

const CATCH = 0.22, STOP = 0.35, EXIT = 1.25;   // seconds it takes to get to the full speed and out of it, the speed it comes out with against the top one of the ship
const SOON = 0.4;   // this long before the start others are told, so that they can leave with it
const STEER = 0.22, AHEAD = 62, FAR = 0.8, CLOSE = 1.22;   // how much it obeys the keys, how far in front of the ship the camera looks, its zoom in flight and at the end of charging
const STARS = 90, COLORS = ['#ffffff', '#dcecff', '#8ae0ff', '#5a9cff', '#7a6cff'], ION = '#8ae0ff', FLASH = '#dff0ff';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), known = id => id && effectOf(id) ? id : null;
export const lightRow = () => rowOf('abilities', 'light');
export const lightEffects = () => [lightRow().effect, lightRow().arrive].filter(known);
export const lightSounds = () => [lightRow().charging, lightRow().humming].filter(Boolean);

// tell(what): 'soon' it is about to start, 'end' it is over or was called off after 'soon'. watch() = gives the camera back
export function createLight(ship, stage, { tell = () => {}, watch }) {
  const { camera, fx } = stage, rnd = random('light'), eye = { x: 0, y: 0, px: 0, py: 0 };
  const stars = Array.from({ length: STARS }, () => { const deep = rnd() ** 1.6; return { u: rnd(), v: rnd(), deep, color: COLORS[Math.floor(rnd() * (1 - deep * 0.55) * COLORS.length)] }; });
  let phase = null, t = 0, ready = 0, told = false, from = 0, off = { x: 0, y: 0 }, way = 0, lines = 0, flash = 0;   // phase: null, 'charge', 'fly', 'stop'. lines: how much of the star lines is seen, way: how far they have moved
  const flying = () => phase === 'fly' || phase === 'stop';
  function go(to) { phase = to; t = 0; }
  function over() { if (told) { told = false; tell('end'); } }
  function start(row) {
    go('fly');
    from = Math.max(0, ship.bx * Math.cos(ship.rot) + ship.by * Math.sin(ship.rot));
    off = { x: camera.x - ship.x, y: camera.y - ship.y };
    flash = 0.75;
    if (known(row.effect)) fx.play(row.effect, ship.x, ship.y, { angle: ship.rot });
    camera.shake(row.kick); camera.zoomTo(FAR);
  }
  function end(row) {
    phase = null; ready = stage.time + row.every;
    camera.zoomTo(1); watch();
    over();
  }
  const api = {
    get phase() { return phase; },
    get flying() { return flying(); },
    // So fast that nothing around can be seen
    get blind() { return phase === 'fly'; },
    // Seconds of charging that are left before the start, 0 when nothing charges
    get left() { return phase === 'charge' ? Math.max(0, lightRow().charge - t) : 0; },
    // Light over the whole picture, for g.fade
    get fade() { return flash > 0.01 ? [FLASH, flash] : null; },
    // For the HUD: the ring closes while it charges and opens again as its time runs out
    get state() { const row = lightRow(); return { on: flying(), wait: phase === 'charge' ? 1 - t / row.charge : phase === 'fly' ? clamp(t / row.time) : phase ? 1 : clamp((ready - stage.time) / row.every) }; },
    // The key
    ask() {
      if (phase === 'charge') api.cancel(); else if (phase === 'fly') { if (t > CATCH) go('stop'); } else if (!phase && stage.time >= ready) go('charge');
    },
    cancel() { if (phase !== 'charge') return; phase = null; camera.zoomTo(1); over(); },
    // A new start, the camera belongs to somebody else
    reset() { phase = null; ready = lines = flash = 0; told = false; },
    // Before the ship moves. top = its usual speed. In flight it sets the speed of the ship and returns how much it turns, else null
    step(dt, { turn, brake, fuel, top }) {
      const row = lightRow();
      flash = Math.max(0, flash - dt * 2.6);
      lines += ((phase === 'fly' ? 1 : phase === 'charge' ? 0.22 * clamp(t / row.charge) ** 2 : 0) - lines) * (1 - Math.exp(-dt * (phase === 'fly' ? 14 : 9)));
      way += dt * (30 + 2100 * lines);
      if (!phase) return null;
      t += dt;
      if (phase === 'charge') {
        const k = clamp(t / row.charge);
        if (!fuel) { api.cancel(); return null; }
        if (row.charging) fx.hold('light', row.charging, { x: ship.x, y: ship.y, vol: 0.9, anywhere: true });
        camera.zoomTo(1 + (CLOSE - 1) * k); camera.shake(dt * (1.6 + 0.5 * k));
        if (!told && row.charge - t < SOON) { told = true; tell('soon'); }
        if (k >= 1) start(row);
        return null;
      }
      if (phase === 'fly' && (t >= row.time || !fuel || brake && t > CATCH)) go('stop');
      const u = clamp(t / (phase === 'fly' ? CATCH : STOP)), slow = top * EXIT, v = phase === 'fly' ? from + (row.speed - from) * u ** 3 : slow + (row.speed - slow) * (1 - u) ** 3;
      turn *= STEER;
      ship.bx = Math.cos(ship.rot) * v; ship.by = Math.sin(ship.rot) * v;
      if (row.humming && phase === 'fly') fx.hold('light', row.humming, { x: ship.x, y: ship.y, vol: 0.9, rate: 0.9 + 0.1 * u, anywhere: true });
      camera.shake(dt * 1.25);
      return turn;
    },
    // After the ship has moved
    after(dt) {
      if (!flying()) return;
      const row = lightRow(), k = 1 - Math.exp(-dt * 7);
      ship.boost = 1.3;
      eye.px = ship.px + off.x; eye.py = ship.py + off.y;
      off.x += (Math.cos(ship.rot) * AHEAD - off.x) * k; off.y += (Math.sin(ship.rot) * AHEAD - off.y) * k;
      eye.x = ship.x + off.x; eye.y = ship.y + off.y;
      camera.follow(eye, { smooth: 0, now: false });
      if (phase !== 'stop' || t < STOP) return;
      flash = 0.45;
      if (known(row.arrive)) fx.play(row.arrive, ship.x, ship.y, { angle: ship.rot, vx: ship.bx * 0.4, vy: ship.by * 0.4 });
      camera.shake(row.kick * 0.8); camera.zoom *= 1.12;
      end(row);
    },
    // Under the ship. x, y, rot = where it is drawn now
    draw(g, x, y, rot) {
      const c = Math.cos(rot), s = Math.sin(rot), { w, h } = g.camera, { time } = stage;
      if (lines > 0.01) {   // the nearer a star, the faster, longer and brighter
        const size = Math.hypot(w, h) * 1.1, long = 330;
        g.layer('light-lines', { screen: true, z: -650 });
        for (const { u, v, deep, color } of stars) {
          const len = 1 + lines * (40 + long * deep), along = size / 2 + len / 2 - (u * size + way * (0.35 + deep)) % (size + len), side = (v - 0.5) * size, a = along - len / 2, b = along + len / 2;
          g.line(w / 2 + a * c - side * s, h / 2 + a * s + side * c, w / 2 + b * c - side * s, h / 2 + b * s + side * c, color, { width: deep > 0.7 ? 2 : 1, alpha: Math.min(1, lines * 2.5) * (0.2 + 0.7 * deep), add: 1 });
        }
      }
      const at = (u, v) => [x + u * c - v * s, y + u * s + v * c], r = ship.r;
      if (phase === 'charge') {   // light is drawn in from ahead and around
        const k = clamp(t / lightRow().charge);
        g.layer('light', { z: -30 });
        g.glow(x, y, r * (1 + 1.8 * k), ION, { alpha: 0.65 * k });
        for (let i = 0; i < 16; i++) {
          const q = (time * (1.1 + 1.6 * k) + i * 0.618) % 1, a = i * 2.4, far = r * (0.5 + 3.2 * (1 - q) ** 1.5), tail = far + (5 + 13 * k) * (1 - q);
          g.line(x + Math.cos(a) * far, y + Math.sin(a) * far, x + Math.cos(a) * tail, y + Math.sin(a) * tail, i % 3 ? ION : '#ffffff', { alpha: k * Math.min(1, q * 4), add: 1 });
        }
        g.ring(x, y, r * (2.6 - 1.7 * k), ION, { alpha: 0.7 * k * k, add: 1 });
      } else if (flying()) {   // a beam behind the ship and a bow wave in front of it
        const k = phase === 'fly' ? clamp(t / CATCH) : 1 - clamp(t / STOP), back = -r * 0.8, shake = Math.sin(time * 71) * 0.5;
        g.layer('light', { z: -30 });
        for (const [wide, long, color, alpha] of [[r * 1.1, 0.5, '#5a6cff', 0.16], [5, 0.8, '#3c9cff', 0.4], [3, 1, ION, 0.7], [1, 1.2, '#ffffff', 1]]) g.line(...at(back, 0), ...at(back - 420 * long * k, 0), color, { width: wide, alpha: alpha * k, add: 1 });
        g.glow(...at(back, 0), r * 1.6, ION, { alpha: 0.7 * k });
        g.glow(...at(r * 0.6, 0), r * 2.2, '#5a9cff', { alpha: 0.4 * k });
        for (const side of [-1, 1]) for (const [n, alpha] of [[0, 0.8], [1, 0.4], [2, 0.2]]) g.line(...at(r * (1.45 - n * 0.35) + shake, side * r * n * 0.12), ...at(-r * (1.2 + n * 1.4), side * r * (1.1 + n * 0.45)), n ? ION : '#ffffff', { alpha: alpha * k, add: 1 });
        // The ship stretched forward for a moment
        if (phase === 'fly' && t < CATCH * 1.4) for (let i = 1; i <= 6; i++) g.sprite(ship.sprite, ...at(i * r * 1.3 * k, 0), { rot, alpha: 0.4 * (1 - i / 7), flash: 0.8, flashColor: ION, add: 1 });
      }
    }
  };
  return api;
}
