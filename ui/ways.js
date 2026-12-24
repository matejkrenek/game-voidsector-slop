// Ways around the ship: what the lines on the left of the HUD say (the base, a merchant, what the sensor looks for, a fragment, cargo of a destroyed ship, the nearest sun) also as small signs with an arrow close to the ship, so that nobody has to look away from it.
// A sign fades out once its thing is in the picture. Signs that would lie over each other go to a wider circle.
// data.ship: null = there is no ship to be seen, or { x, y: its middle, r }, in parts of the picture (r of its height), scale: how much of the height one px of the world takes, see game/view.js
import { wareOf } from '../data/wares.js';
import { GAUGES, GREEN, SCAN, SHARD } from './look.js';
import { sign } from './signs.js';

const NEAREST = 32, FARTHEST = 100, ROOM = 15, RING = 17;   // the first circle: its smallest and largest radius and how far it is from the hull, how much wider the next one is
const APART = 16, STAYS = 5;   // how far signs are from each other, how much more they need to come back to a nearer circle
const EDGE = 8, FADE = 5, FAINT = 0.75, FAR = 2500;   // how deep in the picture a thing counts as seen, speed of fading (1/s), light of the farthest ones, the distance over which they get fainter (px)

const ORDER = ['trader', 'spill', 'home', 'sensor', 'trail', 'sun'];   // the most important first, those get the nearest circle

// What there is to point at
function waysOf({ goal, trader, sensor, trail, spill, sun }) {
  const list = [], add = (key, id, color, { angle, far }, rough = false) => list.push({ key, id, color, angle, far, rough });
  if (trader && !trader.near) add('trader', 'bauble', GREEN.warn, trader);
  if (spill) add('spill', 'cargo', GAUGES.fuel, spill);
  if (goal?.home) add('home', 'base', GREEN.main, goal.home);
  if (sensor?.found && !sensor.near) {
    const shard = sensor.material === 'shard', signal = shard || sensor.material === 'signal';
    add('sensor', shard ? 'shard' : signal ? 'scan' : sensor.material, shard ? SHARD : signal ? SCAN : wareOf(sensor.material)?.color ?? GAUGES.ink, sensor, signal);
  }
  if (trail) add('trail', 'scan', SCAN, trail);
  if (sun) add('sun', 'sun', sun.color, sun);
  return list;
}

export function drawWays(g, b, el, c) {
  const { ship } = c.data, shown = c.memory.shown ??= new Map(), step = c.live ? c.dt * FADE : 1;
  if (!ship) return shown.clear();
  const cx = b.x + ship.x * b.w, cy = b.y + ship.y * b.h, first = Math.min(FARTHEST, Math.max(NEAREST, ship.r * b.h + ROOM)), placed = [];
  const at = (angle, r) => [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  // The place of a signal is known only roughly, so it is never taken for seen
  const seen = w => { const [x, y] = at(w.angle, w.far * ship.scale * b.h); return !w.rough && x > b.x + EDGE && x < b.x + b.w - EDGE && y > b.y + EDGE && y < b.y + b.h - EDGE; };
  const now = new Map(waysOf(c.data).filter(w => !seen(w)).map(w => [w.key, w]));
  for (const [key, w] of now) shown.set(key, { lit: 0, ring: null, ...shown.get(key), ...w });
  for (const w of [...shown.values()].sort((a, d) => ORDER.indexOf(a.key) - ORDER.indexOf(d.key))) {
    w.lit = Math.max(0, Math.min(1, w.lit + (now.has(w.key) ? step : -step)));
    if (!w.lit) { shown.delete(w.key); continue; }
    const free = ring => { const [x, y] = at(w.angle, first + ring * RING), room = APART + (ring < w.to ? STAYS : 0); return placed.every(p => Math.hypot(p[0] - x, p[1] - y) >= room); };
    let to = 0;
    while (!free(to)) to++;
    w.to = to;
    placed.push(at(w.angle, first + to * RING));
    w.ring = w.ring === null ? to : w.ring + (to - w.ring) * Math.min(1, step * 2);
    draw(g, w, ...at(w.angle, first + w.ring * RING));
  }
}
function draw(g, { id, color, angle, far, lit }, x, y) {
  g.save();
  g.globalAlpha *= lit * (FAINT + (1 - FAINT) * Math.exp(-far / FAR));
  g.translate(x, y);
  g.fillStyle = GREEN.back + '90'; g.beginPath(); g.arc(0, 0, 6.5, 0, Math.PI * 2); g.fill();
  sign(g, id, -3.5, -3.5, 7, color);
  g.rotate(angle);
  g.beginPath(); g.moveTo(12.5, 0); g.lineTo(7.5, 3.4); g.lineTo(8.8, 0); g.lineTo(7.5, -3.4); g.closePath(); g.fillStyle = color; g.fill();
  g.restore();
}
