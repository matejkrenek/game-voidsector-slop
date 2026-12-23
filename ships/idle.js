// What a ship does while it does nothing: it hovers a little, its engines smoulder, its lights breathe, lamps at the tips of its wings blink, now and then a side thruster corrects it or the pilot rocks the wings.
// Only its picture moves. The ship itself stays where it is, so that it is hit, mined with and docked the same as before. Used by drawCraft (craft.js) for everybody: the player, allies, enemies and the menu
// The game can set on a ship: parked (held by the base, nothing moves), cold (no fuel, its engines are out), dim over 0 (without power, neither engines nor lights), adrift (out of control, it does not hover)
import { makeSprite, picture, spriteOf } from 'engine';

const SLOW = 14, FAST = 45, TURNING = 0.02;   // it stands under the first speed and flies over the second (px/s); turning by more than this in a step (rad) is flying too
const WAIT = 0.35, CALM = 1.1, WAKE = 0.15;   // how long it stands before it calms down, how long that takes, how quickly it is over (s)
const FLOAT = 1.5, SWAY = 0.15, ROCK = 0.55, LARGE = 30;   // how far it floats (px), how much it leans, how much it rocks (rad). Ships larger than this (their radius) are too heavy to lean
const ROCKS = [9, 20], ROCKING = 1.5, PUFFS = [3, 7], PUFFING = 0.45;   // from one to another and how long they take (s)
const BLINK = 2.6, FLASH = 0.09;   // the lamps flash twice in every one of these times (s)
const STEAM = '#cfe8dc';
const clamp = v => Math.max(0, Math.min(1, v)), between = (a, b) => a + Math.random() * (b - a);

// What shines on a sprite: its colour, a sprite with those pixels alone, or null, and the tip of its right wing from its middle
const looks = new WeakMap();
export function lightsOf(s) {
  const old = looks.get(s);
  if (old) return old;
  const flat = picture({ ...s, turns: 0, outline: false }), { width: w, height: h } = flat, img = flat.getContext('2d').getImageData(0, 0, w, h), d = img.data, sum = [0, 0, 0];
  let n = 0, tip = [0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, c = [d[i], d[i + 1], d[i + 2]], most = Math.max(...c);
    if (!d[i + 3]) continue;
    if (y > tip[1] + (h - 1) / 2) tip = [x - (w - 1) / 2, y - (h - 1) / 2];
    if (most > 140 && most - Math.min(...c) > 80) { n++; c.forEach((v, k) => { sum[k] += v; }); } else d[i + 3] = 0;
  }
  const look = { tip, color: n ? '#' + sum.map(v => Math.round(v / n).toString(16).padStart(2, '0')).join('') : '#3fdc78', id: n ? s.id + '-lights' : null };
  if (n) {
    const only = document.createElement('canvas');
    only.width = w; only.height = h;
    only.getContext('2d').putImageData(img, 0, 0);
    makeSprite({ id: look.id, name: look.id, hidden: true, w, h, turns: s.turns, draw: g => g.drawImage(only, 0, 0) });
  }
  looks.set(s, look);
  return look;
}

const states = new WeakMap();
// How the ship rests now, null = it does not. k = 0 to 1 how calm it is, x, y from its place, lean to be added to its roll, ember = size of the flames, power of its lights
export function restOf(ship, time, roll = 0, pitch = 0) {
  let s = states.get(ship);
  if (!s) states.set(ship, s = { k: 0, last: time, wait: WAIT, phase: Math.random() * 100, rock: between(...ROCKS), puff: between(...PUFFS), side: 1 });
  const dt = Math.max(0, Math.min(0.1, time - s.last)), speed = Math.hypot(ship.vx, ship.vy), turn = Math.abs(Math.atan2(Math.sin(ship.rot - ship.prot), Math.cos(ship.rot - ship.prot)));
  s.last = time;
  if (ship.parked) { s.k = 0; return null; }
  const calm = ship.fired || ship.beam || ship.adrift || turn > TURNING || Math.abs(roll) > 0.3 || pitch ? 0 : clamp((FAST - speed) / (FAST - SLOW));
  ship.fired = false;   // shootFrom() says so
  s.wait = calm ? s.wait - dt : WAIT;
  s.k = calm > s.k ? s.wait > 0 ? s.k : Math.min(calm, s.k + dt / CALM) : Math.max(calm, s.k - dt / WAKE);
  if (s.k <= 0) return null;
  const { k } = s, power = ship.dim > 0 ? 0 : 1, t = time + s.phase, heavy = ship.r > LARGE, pace = heavy ? 0.6 : 1, wide = ship.r > 0 && heavy ? 0 : 1;
  if (k > 0.9 && power) {
    s.rock -= dt; s.puff -= dt;
    if (s.puff < -PUFFING) { s.puff = between(...PUFFS); s.side = -s.side; }
    if (s.rock < -ROCKING) s.rock = between(...ROCKS);
  }
  const puff = s.puff < 0 ? clamp(-s.puff / PUFFING) : 0, u = s.rock < 0 ? clamp(-s.rock / ROCKING) : 0, push = Math.sin(puff * Math.PI) * -s.side;   // it moves away from the puff
  return {
    k, power, puff, side: s.side, t,
    x: k * (Math.sin(t * 0.83 * pace) * FLOAT - Math.sin(ship.rot) * push), y: k * (Math.cos(t * 1.27 * pace) * FLOAT + Math.cos(ship.rot) * push),
    lean: k * wide * (Math.sin(t * 1.1) * SWAY + Math.sin(u * Math.PI * 4) * Math.sin(u * Math.PI) * ROCK),
    ember: ship.cold ? 0 : k * power * (0.36 + 0.07 * Math.sin(t * 2.1) + 0.05 * Math.sin(t * 23))
  };
}
// Lights over a ship drawn at x, y. alpha = of the ship
export function drawLights(g, ship, rest, x, y, rot, roll, alpha = 1) {
  const s = spriteOf(ship.sprite);
  if (!s) return;
  const { tip: [u, v], color, id } = lightsOf(s), c = Math.cos(rot), n = Math.sin(rot), { k, power, puff, side, t } = rest, on = k * power * alpha;
  if (id && Math.abs(roll) < 0.25) g.sprite(id, x, y, { rot, alpha: on * (0.25 + 0.25 * Math.sin(t * 1.9)), flash: 0.15, add: 1 });
  const at = (a, b) => [x + a * c - b * n, y + a * n + b * c], flash = t % BLINK, lamp = flash < FLASH || flash > FLASH * 2.5 && flash < FLASH * 3.5;
  if (lamp) for (const w of [-1, 1]) { const [px, py] = at(u, v * Math.cos(roll) * w); g.glow(px, py, 7, color, { alpha: 0.9 * on }); g.rect(px - 0.5, py - 0.5, 1, 1, '#ffffff', { alpha: on }); }
  if (puff) for (let i = 0; i < 4; i++) { const [px, py] = at(u + (i % 2 - 0.5) * 2 * puff, side * (v + 1 + puff * (3 + i * 2.2))); g.rect(px - 0.5, py - 0.5, 1, 1, STEAM, { alpha: 0.7 * on * (1 - puff) }); }
}
