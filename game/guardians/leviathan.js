// The Leviathan. Its head cannot be hurt, only the glands on its flanks can: they open one after another from the head to the tail, glow, spit plasma to their side and close. The body is solid and stops shots, so the fight is about getting to the right side of it. It breaks rocks that it swims through.
// Its health is that of all glands. With the first ones gone it grows others on the opposite flanks, swims faster around the ship and shoots a beam out of its maw along an announced line, which only rocks stop.
import { angleTo, clamp, distance, offLine, shot, turnBy, turnTo, volley } from './common.js';
import { tr } from '../../lang/index.js';

const HEAD = 34, NECK = 56, LINKS = 11, LINK = 40, WIDTH = 19;   // sizes (px): of the head against rocks, from its middle to the body, links of the body, how long and wide (radius) they are
const GLANDS = [1, 2, 4, 5, 7, 8], GLAND = 11, FLANK = 22;   // links with a gland, its size, how far from the axis it sits (px)
const SPEED = [105, 150], TURN = [0.75, 1.05], ROUND = [230, 185], EDGE = 130;   // calm and angry: px/s, rad/s, how far from the ship it circles (px); from how far it turns away from cliffs (px)
const ARRIVES = 2.6, ANGER = 2.4;   // seconds
const SHUT = [2.4, 1.9], OPEN = 3.4, SPITS = 1.3, WAVE = 0.95, SIDES = 1.1, FAN = [[-0.24, 0, 0.24], [-0.5, -0.25, 0, 0.25, 0.5]];   // seconds: a gland stays closed (calm, angry), open, spits after it has opened, opens after the one in front of it; how far to its sides it spits and the fan of it (rad)
const BITES = 1.9, AHEAD = 1.1;   // seconds between shots of the cheeks, how far from its nose it can shoot (rad)
const BEAM = 6.5, AIMS = 1.25, HOLDS = 0.4, BURNS = 0.5, WIDE = 11, HURTS = 34;   // seconds: between beams, aims, the last part of it in which the line stands, burns; half of its width (px), damage
const RED = '#ff4d40', SLIME = '#c8ff4a', HOT = '#fff0c0';
const WORDS = { arrive: '', swim: 'ŽLÁZY ZAVŘENÉ', anger: 'ROSTOU NOVÉ ŽLÁZY', aim: 'PAPRSEK!', burn: 'PAPRSEK!' };

export function createLeviathan(stage, boss, arena) {
  const { fx, sfx, camera, particles } = stage, { ship } = arena, each = boss.most / GLANDS.length / 2;
  let phase = 'arrive', t = 0, angry = false, bite = BITES, beam = BEAM * 0.5, long = 0, burnt = false, breath = 0;   // long: how far the beam gets (px), breath: runs the wave of glands
  boss.guarded = true;
  // The body, a chain behind the head
  const links = Array.from({ length: LINKS }, (_, i) => { const d = NECK + LINK * (i + 0.5), size = 1 - 0.5 * (i / (LINKS - 1)) ** 2; return arena.put({ x: boss.x - Math.cos(boss.rot) * d, y: boss.y - Math.sin(boss.rot) * d, rot: boss.rot, r: WIDTH * size, size, health: 1, solid: true, soft: true, shut: true, kind: 'link' }); });
  let glands = [];
  function grow() {
    glands = GLANDS.map((n, i) => {
      const o = arena.put({ x: links[n].x, y: links[n].y, r: GLAND, health: each, shut: true, kind: 'gland', link: links[n], side: (i % 2 ? 1 : -1) * (angry ? -1 : 1), nth: i, open: 0, spat: false, left: 0, hurt(damage, x, y) { arena.wound(damage, x, y); }, gone() {
        glands = glands.filter(q => q !== o);
        fx.play('explosion', o.x, o.y); fx.play('blast-pop', o.x, o.y, { scale: 1.4 }); sfx.play('contact-boss', { vol: 0.5, rate: 1.3 }); camera.shake(0.35);
        o.link.lit = 1;
        if (glands.length) return;
        if (angry) arena.wound(1e6); else { angry = true; go('anger'); sfx.play('contact-boss'); arena.say('fight'); camera.shake(0.6); }
      } });
      return o;
    });
    breath = 0;
  }
  grow();
  function go(to) { phase = to; t = 0; }
  function follow() {
    let at = { x: boss.x - Math.cos(boss.rot) * NECK, y: boss.y - Math.sin(boss.rot) * NECK }, gap = LINK / 2;
    for (const o of links) { const a = angleTo(o, at); o.rot = a; o.x = at.x - Math.cos(a) * gap; o.y = at.y - Math.sin(a) * gap; at = o; gap = LINK; }
    for (const o of glands) { const { link: l, side } = o, d = FLANK * l.size; o.x = l.x - Math.sin(l.rot) * d * side; o.y = l.y + Math.cos(l.rot) * d * side; }
  }
  const out = o => o.link.rot + o.side * Math.PI / 2;   // where a gland looks
  function breathe(dt) {
    breath += dt;
    const lasts = SHUT[+angry] + OPEN;
    for (const o of glands) {
      const at = breath - 1 - o.nth * WAVE, k = at < 0 ? -1 : at % lasts, on = k >= 0 && k < OPEN;
      if (on && o.shut) { o.spat = false; sfx.play('gate-open', { x: o.x, y: o.y, vol: 0.4, rate: 1.4 }); }
      o.shut = !on; o.left = on ? 1 - k / OPEN : 0; o.wait = on ? clamp(k / SPITS) : 0;
      o.open += ((on ? 1 : 0) - o.open) * Math.min(1, dt * 9);
      if (!on || o.spat || k < SPITS) continue;
      o.spat = true;
      const way = out(o), aim = way + clamp(turnTo(way, angleTo(o, ship)), -SIDES, SIDES);   // to the ship as far as it can turn
      for (const a of FAN[+angry]) shot(stage, arena, 'boss-spitter', o.x, o.y, aim + a, 0.7);
    }
  }
  // Around the ship, away from cliffs
  function swim(dt, k = 1) {
    const far = Math.hypot(boss.x, boss.y), near = arena.radius - far, d = distance(boss, ship);
    let to = angleTo(ship, boss) + Math.PI / 2 + clamp((d - ROUND[+angry]) / 150, -0.8, 1.2);
    to += Math.sin(stage.time * 0.8) * 0.25;
    if (near < EDGE) { const home = Math.atan2(-boss.y, -boss.x), w = clamp(1 - near / EDGE); to = Math.atan2(Math.sin(to) * (1 - w) + Math.sin(home) * w * 1.4, Math.cos(to) * (1 - w) + Math.cos(home) * w * 1.4); }
    turnBy(boss, to, TURN[+angry] * (near < EDGE ? 1.7 : 1) * dt);
    move(k);
  }
  function move(k) { boss.vx = Math.cos(boss.rot) * SPEED[+angry] * k; boss.vy = Math.sin(boss.rot) * SPEED[+angry] * k; }
  const mouth = () => [boss.x + Math.cos(boss.rot) * 62, boss.y + Math.sin(boss.rot) * 62];
  const steps = {
    arrive() { if (t > ARRIVES) go('swim'); },
    swim(dt) {
      swim(dt); breathe(dt);
      if ((bite -= dt) <= 0) { bite = BITES; if (offNose() < AHEAD) volley(stage, arena, boss, 'boss-battery', { damage: 0.6 }); }
      if (angry && (beam -= dt) <= 0 && distance(boss, ship) > 90) { go('aim'); sfx.play('rail-charge', { x: boss.x, y: boss.y, rate: 0.6 }); }
    },
    aim(dt) {
      breathe(dt); move(0.3);
      if (t < AIMS - HOLDS) turnBy(boss, angleTo(boss, ship), 2.4 * dt);
      const [x, y] = mouth(); [long] = arena.ray(x, y, boss.rot);
      if (t < AIMS) return;
      const rock = arena.ray(x, y, boss.rot)[1];
      if (rock) arena.wear(rock, 160, x + Math.cos(boss.rot) * long, y + Math.sin(boss.rot) * long);
      burnt = false; go('burn');
      sfx.play('shot-rail', { x: boss.x, y: boss.y, rate: 0.7 }); camera.shake(0.45);
    },
    burn(dt) {
      breathe(dt); move(0.15);
      const [x, y] = mouth();
      if (!burnt && offLine(ship, x, y, boss.rot, long) < WIDE + ship.r * 0.7) burnt = arena.strike(HURTS, x, y, 160);
      particles.play('hit', x + Math.cos(boss.rot) * long, y + Math.sin(boss.rot) * long);
      if (t > BURNS) { beam = BEAM; go('swim'); }
    },
    anger(dt) { swim(dt, 0.6); if (t > ANGER) { grow(); fx.play('shockwave', boss.x, boss.y); go('swim'); } }
  };
  const offNose = () => Math.abs(turnTo(boss.rot, angleTo(boss, ship)));
  const ready = () => glands.filter(o => !o.shut);
  return {
    get word() { return phase !== 'swim' ? tr(WORDS[phase]) : ready().length ? tr('ŽLÁZA OTEVŘENÁ') : tr(WORDS.swim); },
    get open() { return ready().length > 0; },
    get left() { return Math.max(0, ...ready().map(o => o.left)); },
    get warns() { return phase === 'aim' || phase === 'burn' || phase === 'anger'; },
    free: (x, y, r) => Math.hypot(x, y) > 150 + r,
    update(dt) {
      t += dt;
      if (arena.fierce) steps[phase](dt); else move(0.3);
      if (arena.keep(boss, HEAD, null, []) && phase === 'swim') turnBy(boss, Math.atan2(-boss.y, -boss.x), 2 * dt);
      follow();
      if (phase !== 'arrive') for (const q of [...arena.rocks]) if (distance(q, boss) < HEAD + q.r * 0.8 || links.some(o => distance(q, o) < o.r + q.r * 0.6)) arena.smash(q);
    },
    under(g) {
      g.layer('leviathan-shadow', { z: -110 });
      for (const o of links) g.sprite('arena-spine', o.x + 14, o.y + 22, { rot: o.rot + Math.PI / 2, scale: o.size, tint: '#000000', alpha: 0.34 });
      if (phase !== 'aim') return;
      const [x, y] = mouth(), c = Math.cos(boss.rot), s = Math.sin(boss.rot), hold = t > AIMS - HOLDS;
      g.layer('leviathan-line', { z: -108 });
      g.line(x, y, x + c * long, y + s * long, RED, { width: WIDE * 2, alpha: hold && Math.floor(stage.time * 16) % 2 ? 0.34 : 0.14 });
      for (const o of [-WIDE, WIDE]) g.line(x - s * o, y + c * o, x - s * o + c * long, y + c * o + s * long, RED, { width: 1.5, alpha: hold ? 0.9 : 0.5 });
    },
    draw(g) {
      const { time } = stage;
      g.layer('leviathan-body', { z: -102 });
      for (const o of [...links].reverse()) g.sprite('arena-spine', o.x, o.y, { rot: o.rot + Math.PI / 2, scale: o.size, flash: o.lit * 0.4 });
      g.layer('leviathan-glands', { z: -101 });
      for (const o of glands) { const a = out(o); g.sprite(o.shut ? 'arena-gland-shut' : 'arena-gland', o.x, o.y, { rot: a + Math.PI / 2, scale: 1 + 0.12 * o.open * Math.sin(time * 9 + o.nth), flash: o.lit * 0.7 }); }
      g.layer('leviathan-light', { z: -95 });
      for (const o of glands) {
        if (o.open < 0.05) continue;
        const a = out(o), x = o.x + Math.cos(a) * 5, y = o.y + Math.sin(a) * 5, w = o.spat ? 0.4 : o.wait;
        g.glow(x, y, (20 + 14 * w) * o.open, SLIME, { alpha: 0.75 * o.open }); g.glow(x, y, 9 * w * o.open, HOT, { alpha: w });
        const q = (time * 1.1 + o.nth * 0.3) % 1; g.ring(o.x, o.y, GLAND + 4 + 12 * q, SLIME, { width: 1.5, alpha: 0.8 * (1 - q) * o.open, add: 1 });
      }
      const [x, y] = mouth(), c = Math.cos(boss.rot), s = Math.sin(boss.rot);
      if (phase === 'aim') { const k = clamp(t / AIMS); g.glow(x, y, 10 + 34 * k, RED, { alpha: 0.9 * k }); g.glow(x, y, 14 * k, HOT, { alpha: k }); }
      if (phase === 'burn') {
        const k = 1 - clamp(t / BURNS), u = x + c * long, v = y + s * long;
        g.line(x, y, u, v, RED, { width: WIDE * 2.4 * k, alpha: 0.7, add: 1 }); g.line(x, y, u, v, HOT, { width: WIDE * 1.1 * k, alpha: 1, add: 1 });
        g.glow(x, y, 50 * k, RED, { alpha: 0.9 }); g.glow(u, v, 60 * k, RED, { alpha: 0.9 });
      }
    }
  };
}
