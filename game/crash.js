// Crashes of the player's ship: into asteroids (field.js), walls of the base (base.js) and other ships (here). How much each one hurts is in the Database, table Crashes: by the speed, by the size of the thing and by what it is.
// A hard one puts the power out: no lights, engines, weapons or HUD, the ship drifts and spins and an alarm beeps until the player holds the key and starts the engines again. Whoever does not make it in time loses the ship.
// The UI reads data.powered (false = the HUD is dark, it flickers on the way) and data.outage: null | { done: 0 to 1, held, touch, left: seconds until it is too late, lost: 'dying' or 'dark' when the ship is lost, at, r: where the ship is in parts of the picture }
// A ship without health loses its power for good: the engines turn but never start (player.js says what comes then)
import { collide, rowOf } from 'engine';
import { touches } from './hits.js';

export const massOf = ship => 500 * (ship.heavy ?? 1);   // of the ship against asteroids and other ships, whose mass is their radius squared. A larger ship is heavier (ships/sizes.js)
const BUMP = 25, AGAIN = 0.3;   // the least speed that is heard, seconds before the next crash can hurt
const CHIP = 0.0045;   // how many seconds of the mining beam one px/s of a crash is worth to a stone
const RAM = 2;   // enemies are not ready for a crash, it hurts them this many times more
const SLOW = 0.3, LAST = 0.22;   // slow motion after a hard crash: the speed of the game, how long it is in its seconds
const FADES = 0.45, WAKES = 0.6;   // how long lights flicker before they go out and after they are back
const DEAD = 0.7;   // engines of a lost ship get this far at most
const RED = '#ff3b30';
const HANDS_OFF = { fingers: [], move: { x: 0, y: 0 }, aim: null, way: 'mouse', down: () => false, hit: () => false };
const flicker = (time, chance) => Math.abs(Math.sin(Math.floor(time * 22) * 78.233) * 43758.5453) % 1 < chance;

// targets, allies = see view.js. safe() = nothing can happen to the ship now
export function createCrash(stage, pilot, player, { targets, allies, safe }) {
  const { camera, data, fx, input, loop, particles, sfx } = stage, ship = pilot.body;
  let calm = 0, bump = 0, slow = 0, flash = 0, out = null, waking = 0, held = false;   // out: { t, done: 0 to 1, fresh: the key was let go since the crash, beep, crank, shine: the light of the alarm, lost: the power never comes back }, held: the key that started the engines is still down, it does not shoot yet
  const play = (id, o) => { if (id) sfx.play(id, { x: ship.x, y: ship.y, ...o }); };
  function lights(on) { data.powered = on; ship.dim = on ? 0 : 0.6; }
  function outage() {
    if (out) return;
    out = { t: 0, done: 0, fresh: false, beep: 0.9, crank: 0, shine: 0, lost: false };
    ship.adrift = true; waking = 0;
    play(rowOf('impacts', 'power').down);
  }
  function lose() { outage(); out.lost = true; out.done = Math.min(out.done, DEAD); }
  function wake() {
    out = null; held = true; ship.adrift = false; waking = WAKES; ship.lit = 1;
    play(rowOf('impacts', 'power').up);
    fx.play('power-up', ship.x, ship.y, { vx: ship.vx, vy: ship.vy });
  }
  function reset() {
    if (slow > 0) loop.speed = 1;
    out = null; calm = bump = slow = flash = waking = 0;
    ship.adrift = false; ship.spin = 0;
    data.outage = null; held = false;
    lights(true);
  }
  // Health that a crash takes, without its limit
  const damageOf = (row, speed, m) => row.damage * Math.max(0, speed - row.safe) / 100 * (m === Infinity ? 1 : m / (m + massOf(ship)));
  // The ship hit something at x, y. speed = how fast, m = the mass of the thing, nx, ny = the way it was thrown. Returns true when it was a real crash
  function hit(kind, speed, m, x, y, nx, ny) {
    if (speed < BUMP || player.dead || safe()) return false;
    const row = rowOf('impacts', kind), damage = Math.min(data.max_hp * row.most, damageOf(row, speed, m));
    if (damage < 1 || stage.time < calm) {
      if (stage.time > bump) { bump = stage.time + 0.25; play('collision', { x, y, vol: Math.min(0.6, speed / 350) }); camera.shake(Math.min(0.3, speed / 700)); fx.play('scrape', x, y, { angle: Math.atan2(ny, nx), vx: ship.vx, vy: ship.vy }); }
      return false;
    }
    calm = stage.time + AGAIN;
    const loss = damage / data.max_hp, k = Math.min(1, loss / row.out);
    // Off its course: the nose is thrown the way the blow came from
    pilot.knock((Math.sign(Math.cos(ship.rot) * ny - Math.sin(ship.rot) * nx) || 1) * (1.5 + 7 * k) * (0.7 + Math.random() * 0.6));
    player.hurt(damage, x, y);
    particles.say('-' + Math.round(damage), x, y - 8, { color: '#ffb52e', font: 'small', rise: 22, life: 1.1 });
    fx.play(k > 0.5 ? 'crash' : 'crash-light', x, y, { angle: Math.atan2(ny, nx), vx: ship.vx * 0.5, vy: ship.vy * 0.5, scale: 0.7 + 0.6 * k });
    camera.shake(0.25 + 0.75 * k); camera.zoom *= 1 + 0.16 * k;
    flash = 0.4 * k; ship.hurt = 1;
    loop.freeze(0.03 + 0.09 * k);
    if (k >= 1) slow = LAST;
    if (data.hp <= 0) return true;
    if (k >= 1) outage(); else if (k > 0.5) play('alarm-hit');
    return true;
  }
  // Another ship: { x, y, vx, vy, r }. ram = how many times more it hurts than the ship, health = one crash takes a part of it at most, throwIt(vx, vy) = its new speed, harm(damage, x, y)
  function against(o, ram, health, throwIt, harm) {
    const at = touches(o, ship.x, ship.y, ship.r * 0.7);
    if (!at) return;
    const [x, y, nx, ny] = at, m = o.r * o.r, own = -(ship.vx * nx + ship.vy * ny);   // own = who only stands there is not hurt by others
    // Out of each other, one pixel at a time, then the blow as of two circles that touch there
    const a = { x: nx, y: ny, r: 0.6, vx: ship.vx, vy: ship.vy, m: massOf(ship) }, b = { x: 0, y: 0, r: 0.6, vx: o.vx, vy: o.vy, m };
    for (let i = 0; i < 14 && touches(o, ship.x, ship.y, ship.r * 0.7); i++) { ship.x += nx; ship.y += ny; }
    const speed = Math.min(collide(a, b, 0.35), own);
    if (speed <= 0) return;
    push(a.vx, a.vy); throwIt(b.vx, b.vy);
    const row = rowOf('impacts', 'ship');
    if (hit('ship', speed, m, x, y, nx, ny)) harm(Math.min(health * row.most, row.damage * (speed - row.safe) / 100 * ram * massOf(ship) / (m + massOf(ship))), x, y);
  }
  // A new speed of the ship after a blow
  function push(vx, vy) { ship.bx += vx - ship.vx; ship.by += vy - ship.vy; ship.vx = vx; ship.vy = vy; }
  reset();
  return {
    hit, push, reset, lose,
    // What part of the hull a crash would take
    harm: (kind, speed, m) => damageOf(rowOf('impacts', kind), speed, m) / data.max_hp,
    // Is the power out?
    get out() { return !!out; },
    // Controls of the ship by now, null = the usual ones
    get input() { return out ? HANDS_OFF : held ? Object.create(input, { aim: { value: null }, down: { value: action => action !== 'fire' && input.down(action) } }) : null; },
    // How dark it is around: 0 to 1
    get dark() { return out ? Math.min(1, out.t / FADES) : 0; },
    // Light over the whole picture, for g.fade
    get fade() { return flash > 0.01 ? ['#ffd8c8', flash] : null; },
    chip: speed => speed * CHIP,
    prepare() { const p = rowOf('impacts', 'power'); sfx.prepare(['collision', 'crash', 'crash-light', 'alarm-hit', p.alarm, p.crank, p.down, p.up].filter(Boolean)); },
    // For the debug menu
    outage() { if (!player.dead && !safe()) { pilot.knock(4); outage(); } },
    // After the ship and everything else has moved
    update(dt) {
      if (player.dead ? !out?.lost : safe()) { if (out || waking || slow) reset(); return; }
      if (out?.lost && player.phase !== 'dying') {   // nothing of the ship is left to listen to
        if (slow > 0) { slow = 0; loop.speed = 1; }
        lights(false);
        data.outage = player.phase === 'dark' ? { lost: 'dark', done: player.done } : null;
        return;
      }
      if (!player.dead && pilot.move !== 'loop' && pilot.move !== 'roll' && pilot.move !== 'light') {
        for (const t of targets.pool) if (!t.dead && !t.evades) against(t, RAM, Infinity, (vx, vy) => { if (t.moves) { t.bx += vx - t.vx; t.by += vy - t.vy; } t.vx = vx; t.vy = vy; }, (n, x, y) => targets.hurt(t, n, x, y));
        for (const { body, dead, evades, hurt } of allies.foes) if (!dead && !evades) against(body, 1, body.most, (vx, vy) => { body.bx += vx - body.vx; body.by += vy - body.vy; body.vx = vx; body.vy = vy; }, hurt);
      }
      flash = Math.max(0, flash - dt * 2.5);
      if (slow > 0) { slow -= dt; loop.speed = slow > 0 ? 1 - (1 - SLOW) * Math.min(1, slow / 0.08) : 1; }
      if (waking > 0) { waking = Math.max(0, waking - dt); lights(!waking || flicker(stage.time, 1.1 - waking / WAKES)); }
      data.outage = null;
      const touch = input.way === 'touch', down = input.down('fire') || touch && input.fingers.length > 0, row = rowOf('impacts', 'power');
      held &&= down;
      if (!out) return;
      out.t += dt;
      if (!down) out.fresh = true;
      const cranks = down && out.fresh && out.t > FADES;
      out.done = Math.max(0, out.done + (cranks ? dt / row.time * (out.lost ? 1 - out.done / DEAD : 1) : -dt * 0.8));
      if (cranks && (out.crank -= dt) <= 0) { out.crank = 0.42; play(row.crank, { rate: 0.8 + 0.45 * out.done }); camera.shake(0.12); fx.play('cough', ...pilot.tailAt(), { angle: ship.rot, vx: ship.vx, vy: ship.vy }); }
      out.shine = Math.max(0, out.shine - dt * 2.2);
      if (!cranks) out.crank = 0;
      const end = out.lost ? player.done : 0, late = out.lost ? 0 : Math.min(1, out.t / row.limit);   // the alarm hurries as time runs out, the alarm of a lost ship runs down too, before the end it is silent
      if ((out.beep -= dt) <= 0 && end < 0.85) { out.beep = row.every * (1 + end) * (1 - 0.6 * late * late); out.shine = 1; play(row.alarm, { rate: 1 - 0.5 * end }); if (end) { camera.shake(0.15); fx.play('scrape', ship.x, ship.y, { angle: Math.random() * 7, vx: ship.vx, vy: ship.vy }); } }
      // Torn wires
      fx.stream('damaged', ship.x, ship.y, dt, { vx: ship.vx, vy: ship.vy });
      lights(out.t < FADES ? flicker(stage.time, 0.5) : cranks && flicker(stage.time, 0.35 * out.done));
      if (out.t >= FADES) data.outage = { done: Math.min(1, out.done), held: cranks, touch, left: out.lost ? 0 : Math.max(0, row.limit - out.t), lost: out.lost && 'dying' };
      if (out.done >= 1) { data.outage = null; wake(); } else if (!out.lost && out.t >= row.limit) data.hp = 0;
    },
    // Under the ship: the only light left is that of the alarm
    draw(g, alpha) {
      if (data.outage) { const at = camera.toScreen(ship.px + (ship.x - ship.px) * alpha, ship.py + (ship.y - ship.py) * alpha); data.outage.at = [at.x / camera.w, at.y / camera.h]; data.outage.r = ship.r * camera.zoom / camera.h; }
      if (!out || out.t < FADES || player.dead && player.phase !== 'dying') return;
      g.layer('alarm', { z: -20 });
      g.glow(ship.x, ship.y, ship.r * 3.4, RED, { alpha: 0.15 + 0.7 * out.shine });
    }
  };
}
