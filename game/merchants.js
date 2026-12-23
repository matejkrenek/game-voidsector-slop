// Merchants: now and then one of them (data/merchants.js) comes out of light speed somewhere around the player, says so on the radio, drifts along with lights on, waits for a player who comes near, and leaves again. Nobody shoots at them.
// The talk and the shop are in trade.js, talk.js opens them. The HUD reads data.trader: null | { angle, far, near: can be talked to }
import { effectOf, rowOf, spriteOf } from 'engine';
import MERCHANTS from '../data/merchants.js';
import { craftSprite, createCraft, drawCraft, flamesOf, steer } from '../ships/craft.js';
import { effectAt } from '../ships/weapons.js';
import { oneOf } from './lines.js';

const FIRST = [50, 90], PAUSE = [100, 220], STAYS = [150, 220];   // seconds before the first one, between them, how long one stays
const AWAY = [430, 720], BACK = 900, LOST = 2600;   // how far from the player they appear, from where they drift back, how far they are given up
const ROOM = 70, TALK = 170, WAIT = 330;   // free space around one, from how far they can be talked to and from how far they stop for the player
const FLY = { turn: 0.7, push: 26, drag: 0.6, brake: 1 }, PATIENCE = 12;   // a slow ship. PATIENCE: they do not leave so soon after a talk (s)
const LIGHTS = ['#ff4050', '#ffd65c', '#3fe07a', '#5ab8ff'];
const WINDS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
const between = ([a, b]) => a + Math.random() * (b - a), turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
// The way from one place to another as people say it, and how far as the HUD says it
export const wayTo = (from, to) => ({ where: WINDS[(Math.round(Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4)) + 8) % 8], far: String(Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 10)) });

// danger() = are enemies near the player, away() = the player cannot meet anybody now (docked…)
export function createMerchants(stage, player, field, radio, { danger, away }) {
  const { data, fx, particles, sfx, camera } = stage;
  let one = null, next = between(FIRST), last = '', left = 0, talking = false;   // left: how long this one still stays
  data.trader = null;
  const far = () => Math.hypot(one.x - player.x, one.y - player.y);
  function flash(id, vol) {
    if (!effectOf(id)) return;
    particles.play(id, one.x, one.y, { angle: one.rot, scale: 0.8 });
    if (effectOf(id).sound) sfx.play(effectOf(id).sound, { x: one.x, y: one.y, vol, rate: 0.8 });
  }
  function come(near) {
    const free = MERCHANTS.filter(m => m.id !== last && spriteOf(m.sprite)), m = free[Math.floor(Math.random() * free.length)];
    if (!m) return;
    let x, y;
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, d = near ? 200 + i * 6 : between(AWAY);
      x = player.x + Math.cos(a) * d; y = player.y + Math.sin(a) * d;
      if (!field.crowded(x, y, ROOM)) break;
    }
    const s = craftSprite('merchant-now', spriteOf(m.sprite), {}), rot = Math.random() * Math.PI * 2;
    stage.gfx.prepare([s.id]);
    one = createCraft({ ...m, trader: true, x, y, px: x, py: y, rot, prot: rot, sprite: s.id, marks: s.marks, r: Math.max(s.w, s.h) * 0.4, half: s.w / 2, lit: 1, course: rot,
      idle: () => oneOf(m.id + '-idle'), eye: { get x() { return one ? one.x - camera.w * 0.19 / camera.zoom : x; }, get y() { return one ? one.y + camera.h * 0.07 / camera.zoom : y; } } });
    last = m.id; left = between(STAYS);
    const { arrive } = rowOf('abilities', 'light');
    flash(arrive, 0.4);
    sfx.play('merchant-bells', { vol: 0.8 });
    stage.music.prepare(['shop']);
    if (!data.radio) radio.say(one, oneOf(m.id + '-hail', wayTo(player, one)), 0);
  }
  function go() { flash(rowOf('abilities', 'light').effect, 0.4); one = null; next = between(PAUSE); data.trader = null; }
  return {
    get one() { return one; },
    // Who can speak on the radio because the player is near
    get speakers() { return one && far() < WAIT * 1.3 ? [one] : []; },
    // The one who can be talked to, or null
    near: () => one && far() < TALK + one.r && !danger() ? one : null,
    // While the player talks to one, it stays
    talk(yes) { talking = yes; if (!yes) left = Math.max(left, PATIENCE); },
    // One comes at once and near. For the debug menu
    call() { come(true); },
    reset() { one = null; next = between(FIRST); talking = false; data.trader = null; sfx.prepare(['merchant-bells', 'merchant-sale', 'decorate']); },
    update(dt) {
      if (!one) { if (!away() && !danger() && (next -= dt) <= 0) come(); return; }
      const d = far(), meets = talking || d < WAIT;
      Object.assign(one, { px: one.x, py: one.y, prot: one.rot, lit: Math.max(0, one.lit - dt * 1.5) });
      if (!talking && (d > LOST || (left -= dt) <= 0 && d > TALK * 1.4 || left < -60)) return go();
      if (d > BACK && Math.abs(turnTo(Math.atan2(player.y - one.y, player.x - one.x), one.course)) > 1) one.course = Math.atan2(player.y - one.y, player.x - one.x) + Math.random() - 0.5;
      const turn = turnTo(one.rot, meets ? Math.atan2(player.y - one.y, player.x - one.x) : one.course);
      steer(one, FLY, dt, { turn: Math.max(-1, Math.min(1, turn * 1.2)) * (Math.abs(turn) < 0.05 ? 0 : 1), push: meets || Math.abs(turn) > 0.6 ? 0 : 1, brake: meets });
      field.keepOut(one.x, one.y, one.r + 14);   // a merchant has a shield against stones
      // Out of the way of the player, both are ships
      const deep = one.r * 0.75 + player.r - d;
      if (deep > 0 && !away()) { one.vx += (one.x - player.x) / (d || 1) * deep * 6 * dt; one.vy += (one.y - player.y) / (d || 1) * deep * 6 * dt; }
      if (one.thrust > 0.05 && camera.sees(one.x, one.y, 90)) { const c = Math.cos(one.rot), n = Math.sin(one.rot); for (const m of flamesOf(one)) fx.stream(effectAt(m), one.x + m.x * c - m.y * n, one.y + m.x * n + m.y * c, dt * one.thrust, { angle: one.rot, vx: one.vx, vy: one.vy, quiet: true }); }
      data.trader = away() ? null : { angle: Math.atan2(one.y - player.y, one.x - player.x), far: d, seen: camera.sees(one.x, one.y, -10), near: !talking && d < TALK + one.r && !danger() };
    },
    draw(g, alpha, seen = 1) {
      if (!one || !camera.sees(one.x, one.y, 80)) return;
      g.layer('merchants', { z: -55 });
      drawCraft(g, one, alpha, stage.time, seen < 1 ? { alpha: seen } : undefined);
      // Two rows of lights along the hull
      const x = one.px + (one.x - one.px) * alpha, y = one.py + (one.y - one.py) * alpha, c = Math.cos(one.rot), n = Math.sin(one.rot);
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
        const u = one.half * (0.62 - i * 0.16), v = s * (4 + 2.5 * Math.abs(Math.sin(i * 1.57))), px = x + u * c - v * n, py = y + u * n + v * c, color = LIGHTS[(i + (s > 0 ? 2 : 0)) % 4], on = (Math.sin(stage.time * 2.4 - i * 1.3) > -0.2 ? 1 : 0.35) * seen;
        g.glow(px, py, 7, color, { alpha: 0.6 * on }); g.rect(px - 1, py - 1, 2, 2, color, { alpha: on });
      }
    }
  };
}
