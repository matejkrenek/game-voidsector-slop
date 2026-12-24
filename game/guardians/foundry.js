// Foundry Zero. It stands in the middle and builds without an end: towers and drone works on places around it, one after another, a beam shows where. As long as anything finished stands, its furnace is shut. With the last one gone the furnace overheats and opens until the next building is finished, so what is being built is worth shooting too.
// It helps itself after a while with a blast and two buildings at once. Under half of its health it has more places, two beams and builds faster.
import { TAU, angleTo, clamp, distance, shot, turnBy, volley } from './common.js';
import { tr } from '../../lang/index.js';

const HALF = 0.5, TURN = 0.35, AWAY = [185, 225], PLACES = [5, 8], BESIDE = 44;   // when it gets angry, turning (rad/s), how far around it the places are, how many (calm, angry), room without rocks around them (px)
const ARRIVES = 2.6, BUILDS = [8.5, 6.5], REST = [2, 1.5], BEAMS = [1, 2], BEGINS = 3;   // seconds: arrives, builds one, waits before the next one, how many at once, how many stand when the fight begins
const OPEN = 8, SIGN = 1.4, HELP = 2, ANGER = 2;   // seconds: open at most, the sign before it helps itself, what it then has at once, gets angry
const HEALTH = 80, FRAME = 0.4, SOLID = 17;   // of a building, of its frame (part), its size (px)
const SHOTS = 1.7, WARNS = 0.5, SEES = 430, AIM = 2.4;   // of a tower: seconds between shots, how long it glows before one, how far it sees (px), turning (rad/s)
const DRONES = 6.5, KINDS = ['mite', 'mite', 'needle'], MOST = 5;   // of the works: seconds between two, who flies out, how many there can be
const HAMMER = 4.2, SWINGS = 0.9;   // seconds between shells of its own, the sign before one
const BLAST = 190, HURTS = 14, KNOCK = 280;   // the blast: its reach (px), damage, push
const HEAT = '#ff8a3c', HOT = '#fff0c0', RED = '#ff4d40';
const WORDS = { arrive: '', shut: 'PEC ZAVŘENÁ', open: 'PEC OTEVŘENÁ', sign: 'PŘETLAK!', anger: 'ZRYCHLUJE' };

export function createFoundry(stage, boss, arena) {
  const { fx, sfx, camera, particles } = stage, { ship } = arena;
  let phase = 'arrive', t = 0, angry = false, glow = 0, rest = 0, hammer = HAMMER, count = 0;   // rest: seconds to the next building, count: how many were begun
  // Places, every other one farther
  const spots = Array.from({ length: PLACES[1] }, (_, i) => { const a = i / PLACES[1] * TAU + 0.4, d = AWAY[i % 2]; return { x: Math.cos(a) * d, y: Math.sin(a) * d, a, thing: null, order: i * 3 % PLACES[1] }; }).sort((a, b) => a.order - b.order);
  const used = () => spots.slice(0, PLACES[+angry]), whole = () => spots.filter(s => s.thing?.done), rising = () => spots.filter(s => s.thing && !s.thing.done);
  function go(to) { phase = to; t = 0; boss.guarded = to !== 'open' && to !== 'sign'; }
  // done = it stands at once
  function build(spot, done = false) {
    const kind = count++ % 3 === 2 ? 'nest' : 'tower';
    spot.thing = arena.put({ x: spot.x, y: spot.y, r: SOLID, rot: angleTo(spot, ship), solid: true, kind, made: done ? 1 : 0, done, wait: 1 + Math.random(), most: HEALTH, health: HEALTH * (done ? 1 : FRAME), gone() {
      spot.thing = null;
      fx.play('explosion', spot.x, spot.y, { scale: 1.3 });
      if (distance(spot, ship) < 300) camera.shake(0.2);
    } });
    if (done) { fx.play('blast-pop', spot.x, spot.y); sfx.play('pit-drop', { x: spot.x, y: spot.y }); }
  }
  const free = () => used().filter(s => !s.thing && distance(s, ship) > SOLID + ship.r + 12);
  function raise(dt) {
    const sites = rising();
    for (const s of sites) {
      const o = s.thing, was = o.made;
      o.made = Math.min(1, o.made + dt / BUILDS[+angry]);
      o.health += (o.made - was) * HEALTH * (1 - FRAME);
      if (Math.random() < dt * 7) particles.play('base-weld', s.x + (Math.random() - 0.5) * 24, s.y + (Math.random() - 0.5) * 24, { tint: HEAT });
      if (o.made < 1) continue;
      o.done = true;
      fx.play('blast-dust', s.x, s.y, { scale: 0.7 }); sfx.play('part-install', { x: s.x, y: s.y, rate: 0.7 });
    }
    if ((rest -= dt) > 0 || sites.length >= BEAMS[+angry]) return;
    const next = free()[0];
    if (!next) return;
    build(next); rest = REST[+angry];
    sfx.play('base-weld', { x: next.x, y: next.y });
  }
  function work(dt) {
    for (const s of whole()) {
      const o = s.thing;
      o.wait -= dt;
      if (o.kind === 'nest') {
        if (o.wait > 0 || arena.swarm.length >= MOST) continue;
        o.wait = DRONES;
        arena.release(KINDS[Math.floor(Math.random() * KINDS.length)], s.x, s.y, s.a, 150); fx.play('blast-pop', s.x, s.y, { scale: 0.7 });
      } else {
        if (distance(s, ship) > SEES) { o.wait = Math.max(o.wait, WARNS); continue; }
        if (o.wait > 0.12) turnBy(o, angleTo(s, ship), AIM * dt);   // then it holds, so that it can be dodged
        if (o.wait > 0) continue;
        o.wait = SHOTS;
        shot(stage, arena, 'boss-turret', s.x + Math.cos(o.rot) * 18, s.y + Math.sin(o.rot) * 18, o.rot, 0.55);
      }
    }
  }
  // It overheats: everything around is thrown away
  function blast(n) {
    fx.play('shockwave', boss.x, boss.y, { scale: 1.6 }); fx.play('blast-core', boss.x, boss.y); camera.shake(0.6);
    if (distance(boss, ship) < BLAST + ship.r) arena.strike(HURTS, boss.x, boss.y, KNOCK);
    for (const s of free().slice(0, n)) build(s, true);
  }
  const steps = {
    arrive() { if (t > ARRIVES) { for (const s of free().slice(0, BEGINS)) build(s, true); go('shut'); } },
    shut() { if (!whole().length) { go('open'); sfx.play('weapon-overheat', { x: boss.x, y: boss.y }); camera.shake(0.3); fx.play('blast-pop', boss.x, boss.y, { scale: 2 }); } },
    open() { if (tired()) return; if (whole().length) { go('shut'); sfx.play('gate-close', { x: boss.x, y: boss.y }); } else if (t > OPEN) { go('sign'); sfx.play('rail-charge', { x: boss.x, y: boss.y, rate: 0.7 }); } },
    sign() { if (tired()) return; if (t > SIGN) { blast(HELP); go('shut'); } },
    anger() { if (t > ANGER) { blast(HELP); go('shut'); } }
  };
  function tired() { if (angry || boss.health > boss.most * HALF) return false; angry = true; go('anger'); sfx.play('contact-boss'); arena.say('fight'); return true; }
  const reach = () => t / (phase === 'sign' ? SIGN : ANGER);
  return {
    get word() { return phase === 'shut' ? tr('{0}, STOJÍ {1}', tr(WORDS.shut), whole().length) : tr(WORDS[phase]); },
    get open() { return !boss.guarded; },
    get left() { if (phase !== 'open') return 0; const next = Math.max(0, ...rising().map(s => s.thing.made)); return Math.min(clamp(1 - t / OPEN), 1 - next); },
    get warns() { return phase === 'sign' || phase === 'anger'; },
    free: (x, y, r) => Math.hypot(x, y) > 120 + r && spots.every(s => Math.hypot(s.x - x, s.y - y) > BESIDE + r),
    update(dt) {
      t += dt;
      boss.vx = boss.vy = 0; boss.x -= boss.x * Math.min(1, dt * 2); boss.y -= boss.y * Math.min(1, dt * 2);   // a crash moves it only for a while
      glow += ((boss.guarded ? 0 : 1) - glow) * Math.min(1, dt * 6);
      if (phase !== 'arrive' || arena.fierce) steps[phase]();
      if (!arena.fierce || phase === 'arrive') return;
      if (phase !== 'anger') raise(dt);
      work(dt);
      const off = turnBy(boss, angleTo(boss, ship), TURN * dt);
      if (phase !== 'shut') { hammer = HAMMER / 2; return; }
      if (hammer > SWINGS || off < 0.25) hammer -= dt;
      if (hammer <= 0) { hammer = HAMMER; volley(stage, arena, boss, 'boss-hammer', { at: boss.rot, damage: 0.45 }); camera.shake(0.2); }
    },
    under(g) {
      const { time } = stage;
      g.layer('foundry-ground', { z: -112 });
      for (const s of used()) {
        const n = 9, c = Math.cos(s.a), k = Math.sin(s.a), d = Math.hypot(s.x, s.y);
        for (let i = 0; i < n; i++) { const q = 46 + (d - 70) * ((i + (s.thing && !s.thing.done ? time * 1.6 : 0)) % n) / n; g.rect(c * q - 4, k * q - 2, 8, 4, s.thing && !s.thing.done ? HEAT : '#1c1212', { alpha: s.thing && !s.thing.done ? 0.55 : 0.6, rot: s.a }); }   // belts, they run to what is being built
        g.sprite('arena-pad', s.x, s.y, { rot: s.a + Math.PI / 2 });
      }
    },
    draw(g) {
      const { time } = stage, c = Math.cos(boss.rot), s = Math.sin(boss.rot);
      g.layer('foundry-things', { z: -101 });
      for (const { x, y, a, thing: o } of spots) {
        if (!o) continue;
        const flash = o.lit * 0.6;
        if (!o.done) { g.sprite('arena-frame', x, y, { rot: a + Math.PI / 2, alpha: 0.55 + 0.45 * o.made, flash }); g.ring(x, y, 22, HEAT, { width: 2, alpha: 0.85, from: -Math.PI / 2, sweep: o.made * TAU }); continue; }
        g.sprite('arena-' + o.kind, x, y, { rot: a + Math.PI / 2, flash });
        if (o.kind === 'nest') { if (o.wait < 1.2) g.glow(x, y, 26 * (1 - o.wait / 1.2) + 4, HEAT, { alpha: 0.7 }); continue; }
        g.sprite('arena-gun', x + Math.cos(o.rot) * 3, y + Math.sin(o.rot) * 3, { rot: o.rot + Math.PI / 2, flash });
        if (o.wait < WARNS) { const k = 1 - o.wait / WARNS; g.glow(x + Math.cos(o.rot) * 16, y + Math.sin(o.rot) * 16, 5 + 12 * k, RED, { alpha: 0.4 + 0.6 * k }); }
      }
      g.layer('foundry-light', { z: -95 });
      for (const { x, y, thing: o } of spots) {   // beams that build
        if (!o || o.done || phase === 'anger') continue;
        const heat = 0.7 + 0.3 * Math.sin(time * 40 + x), u = x + Math.sin(time * 5 + y) * 9, v = y + Math.cos(time * 7 + x) * 9;
        g.line(boss.x, boss.y, u, v, HEAT, { width: 3, alpha: 0.35 * heat, add: 1 }); g.line(boss.x, boss.y, u, v, HOT, { width: 1, alpha: 0.7 * heat, add: 1 });
        g.glow(u, v, 14, HEAT, { alpha: 0.8 * heat });
      }
      if (glow > 0.02) {   // the open furnace
        const beat = 0.75 + 0.25 * Math.sin(time * 9);
        for (const u of [6, -4, -14, -22]) g.rect(boss.x + c * u - 15, boss.y + s * u - 2.5, 30, 5, HOT, { rot: boss.rot + Math.PI / 2, alpha: glow * beat, add: 1 });
        g.glow(boss.x - c * 8, boss.y - s * 8, 80 * glow, HEAT, { alpha: 0.7 * glow * beat }); g.glow(boss.x - c * 8, boss.y - s * 8, 34 * glow, HOT, { alpha: 0.7 * glow * beat });
      }
      if (phase === 'shut' && hammer < SWINGS) { const k = 1 - hammer / SWINGS; g.glow(boss.x + c * 58, boss.y + s * 58, 8 + 24 * k, RED, { alpha: 0.4 + 0.6 * k }); for (const o of [-6, 6]) g.line(boss.x + c * 60 - s * o, boss.y + s * 60 + c * o, boss.x + c * 520 - s * o, boss.y + s * 520 + c * o, RED, { width: 1, alpha: 0.45 * k }); }
      if (phase === 'sign' || phase === 'anger') {
        const k = clamp(reach());
        g.ring(boss.x, boss.y, BLAST, RED, { width: 2, alpha: 0.35 + 0.5 * k }); g.disc(boss.x, boss.y, BLAST * k, RED, { alpha: 0.16 }); g.ring(boss.x, boss.y, BLAST * k, HEAT, { width: 2, alpha: 0.8, add: 1 });
      }
    }
  };
}
