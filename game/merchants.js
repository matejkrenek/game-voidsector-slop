// Merchants: now and then one of them (data/merchants.js, every kind that is in season as often as the others and never the same twice in a row) comes out of light speed somewhere around the player, says so on the radio, drifts along with lights on, waits for a player who comes near, and leaves again. Nobody shoots at them.
// The talk and the shop are in trade.js, talk.js opens them. What one brings and wants for it is chosen by market.js when it comes. The HUD reads data.trader: null | { angle, far, near: can be talked to, wants: id of the main currency }
import { effectOf, spriteOf } from 'engine';
import MERCHANTS, { KINDS, inSeason } from '../data/merchants.js';
import { craftSprite, createCraft, drawCraft, flamesOf, steer } from '../ships/craft.js';
import { anyLook } from '../ships/light-looks.js';
import { effectAt } from '../ships/weapons.js';
import { sayingOf, tr } from '../lang/index.js';

const FIRST = [180, 300], PAUSE = [480, 900], STAYS = [150, 220];   // seconds before the first one, between them, how long one stays
const AWAY = [430, 720], BACK = 900, LOST = 2600;   // how far from the player they appear, from where they drift back, how far they are given up
const ROOM = 70, TALK = 170, WAIT = 330;   // free space around one, from how far they can be talked to and from how far they stop for the player
const FLY = { turn: 0.7, push: 26, drag: 0.6, brake: 1 }, PATIENCE = 12;   // a slow ship. PATIENCE: they do not leave so soon after a talk (s)
const WINDS = ['na východ', 'na jihovýchod', 'na jih', 'na jihozápad', 'na západ', 'na severozápad', 'na sever', 'na severovýchod'];
const between = ([a, b]) => a + Math.random() * (b - a), turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
// The way from one place to another as people say it, and how far as the HUD says it
export const wayTo = (from, to) => ({ where: tr(WINDS[(Math.round(Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4)) + 8) % 8]), far: String(Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 10)) });

// danger() = are enemies near the player, away() = the player cannot meet anybody now (docked…)
export function createMerchants(stage, player, field, radio, market, { danger, away }) {
  const { data, fx, particles, sfx, camera } = stage;
  let one = null, next = between(FIRST), last = '', left = 0, talking = false, look = null;   // left: how long this one still stays, look: of its light speed
  data.trader = null;
  const far = () => Math.hypot(one.x - player.x, one.y - player.y);
  function flash(id, vol) {
    if (!effectOf(id)) return;
    particles.play(id, one.x, one.y, { angle: one.rot, scale: 0.8 });
    if (effectOf(id).sound) sfx.play(effectOf(id).sound, { x: one.x, y: one.y, vol, rate: 0.8 });
  }
  const any = list => list[Math.floor(Math.random() * list.length)], kindOf = id => MERCHANTS.find(m => m.id === id)?.kind;
  function come(near, kind) {
    const known = MERCHANTS.filter(m => spriteOf(m.sprite)), wanted = kind ?? any(KINDS.filter(k => k.id !== kindOf(last) && inSeason(k)))?.id, some = known.filter(m => m.kind === wanted), m = any(some.length > 1 ? some.filter(m => m.id !== last) : some);
    if (!m) return;
    const { lights, arrives } = KINDS.find(k => k.id === m.kind);
    let x, y;
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, d = near ? 200 + i * 6 : between(AWAY);
      x = player.x + Math.cos(a) * d; y = player.y + Math.sin(a) * d;
      if (!field.crowded(x, y, ROOM) && !field.cosmos.hot(x, y)) break;
    }
    const s = craftSprite('merchant-now', spriteOf(m.sprite), {}), rot = Math.random() * Math.PI * 2;
    stage.gfx.prepare([s.id]);
    one = createCraft({ ...m, ...market.visit(m), trader: true, lights, x, y, px: x, py: y, rot, prot: rot, sprite: s.id, marks: s.marks, r: Math.max(s.w, s.h) * 0.4, half: s.w / 2, lit: 1, course: rot,
      idle: () => sayingOf(m.id + '-idle'), eye: { get x() { return one ? one.x - camera.w * 0.19 / camera.zoom : x; }, get y() { return one ? one.y + camera.h * 0.07 / camera.zoom : y; } } });
    last = m.id; left = between(STAYS);
    look = anyLook();
    flash(look?.arrive, 0.4);
    sfx.play(arrives, { vol: 0.8 });
    stage.music.prepare(['shop']);
    if (!data.radio) radio.say(one, sayingOf(m.id + '-hail', wayTo(player, one)), 0);
  }
  function go() { flash(look?.effect, 0.4); one = null; next = between(PAUSE); data.trader = null; }
  return {
    get one() { return one; },
    // Who can speak on the radio because the player is near
    get speakers() { return one && far() < WAIT * 1.3 ? [one] : []; },
    // The one who can be talked to, or null
    near: () => one && far() < TALK + one.r && !danger() ? one : null,
    // While the player talks to one, it stays
    talk(yes) { talking = yes; if (!yes) left = Math.max(left, PATIENCE); },
    // One of a kind comes at once and near, in the place of the one that is here. Not while the player talks to it. For the debug menu
    call(kind) { if (talking) return; if (data.radio) radio.stop(); come(true, kind); },
    // Plain data for the saved game, one who is here is not in it
    get state() { return { last, next: one ? 0 : Math.round(next), market: market.state }; },
    reset(was) { one = null; last = was?.last ?? ''; next = was?.next > 0 ? was.next : between(FIRST); market.load(was?.market); talking = false; data.trader = null; sfx.prepare([...KINDS.map(k => k.arrives), 'merchant-sale', 'decorate']); },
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
      data.trader = away() ? null : { angle: Math.atan2(one.y - player.y, one.x - player.x), far: d, seen: camera.sees(one.x, one.y, -10), near: !talking && d < TALK + one.r && !danger(), wants: one.wants };
    },
    draw(g, alpha, seen = 1) {
      if (!one || !camera.sees(one.x, one.y, 80)) return;
      g.layer('merchants', { z: -55 });
      drawCraft(g, one, alpha, stage.time, seen < 1 ? { alpha: seen } : undefined);
      // Two rows of lights along the hull, or around it
      const x = one.px + (one.x - one.px) * alpha, y = one.py + (one.y - one.py) * alpha, c = Math.cos(one.rot), n = Math.sin(one.rot);
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
        const a = (i + 0.5) / 9 * Math.PI, u = one.ring ? Math.cos(a) * one.half * 0.77 : one.half * (0.62 - i * 0.16), v = s * (one.ring ? Math.sin(a) * one.half * 0.77 : 4 + 2.5 * Math.abs(Math.sin(i * 1.57))), px = x + u * c - v * n, py = y + u * n + v * c, color = one.lights[(i + (s > 0 ? 2 : 0)) % 4], on = (Math.sin(stage.time * 2.4 - i * 1.3) > -0.2 ? 1 : 0.35) * seen;
        g.glow(px, py, 7, color, { alpha: 0.6 * on }); g.rect(px - 1, py - 1, 2, 2, color, { alpha: on });
      }
    }
  };
}
