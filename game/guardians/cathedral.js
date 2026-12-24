// The Cathedral. It stands in the middle under a dome of light, which four sources around the arena feed: nothing gets through until all of them are gone. Then it stays open for a while, until the sources rise again somewhere else.
// Beams of its light go round and round, first as thin lines, and only rocks stop them. They slowly eat the rocks. Under half of its health the sources go around it, there are three beams and every time they turn the other way.
import { TAU, angleTo, clamp, distance, offLine, turnBy, volley } from './common.js';
import { tr } from '../../lang/index.js';

const HALF = 0.5, TURN = 0.4, ORBIT = 340, SOURCES = 4, ROUND = 0.13, DOME = 92;   // when it gets angry, turning (rad/s), how far from it the sources stand (px), how many, how fast they go around when it is angry (rad/s), size of the dome (px)
const ARRIVES = 2.6, OPEN = 7.5, SIGN = 1.6, ANGER = 2.2;   // seconds: arrives, stays open, the sources rise, gets angry
const HEALTH = 260, SIZE = 17, ROOM = 34;   // of a source: health, its size, room without rocks around the ring on which they stand (px)
const BEAMS = [2, 3], SPIN = [0.34, 0.4], RESTS = 2.4, LINES = 1.5, BURNS = [7, 8.5];   // calm and angry: how many, rad/s; seconds without them, of thin lines, how long they burn (calm, angry)
const WIDE = 8, HURTS = 13, EVERY = 0.4, EATS = 70;   // half of the width of a beam (px), damage, seconds between two blows, what it takes from a rock in a second
const SPITS = 3, FAN = [[-0.2, 0.2], [-0.4, 0, 0.4]];   // seconds between two volleys, their fan (rad)
const LIGHT = '#b48cff', HOT = '#f4ecff';
const WORDS = { arrive: '', shut: 'ŠTÍT, ZDROJE', open: 'ŠTÍT PADL', sign: 'ZDROJE SE VRACÍ', anger: 'ZDROJE SE HÝBOU' };

export function createCathedral(stage, boss, arena) {
  const { fx, sfx, camera, particles } = stage, { ship } = arena;
  let phase = 'arrive', t = 0, angry = false, sources = [], turned = 0, dome = 1, spit = SPITS, way = 1, light = 'rest', clock = 0, angle = 0, blow = 0, rays = [];   // dome: 1 to 0 how much of it there is, light: what beams do for `clock` seconds, rays: [angle, how far it gets]
  function go(to) { phase = to; t = 0; boss.guarded = to !== 'open'; }
  function shine(to) { light = to; clock = 0; }
  // The sources stand in a cross, every time turned by an eighth
  function raise() {
    turned += TAU / SOURCES / 2;
    sources = Array.from({ length: SOURCES }, (_, i) => {
      const a = turned + i / SOURCES * TAU, o = arena.put({ x: Math.cos(a) * ORBIT, y: Math.sin(a) * ORBIT, a, r: SIZE, health: HEALTH, solid: false, shut: true, up: 0, kind: 'source', gone() {
        sources = sources.filter(q => q !== o);
        fx.play('explosion', o.x, o.y, { scale: 1.4 }); fx.play('blast-pop', o.x, o.y, { scale: 1.6 }); sfx.play('shield-down', { x: o.x, y: o.y });
        if (sources.length) return;
        go('open'); shine('rest'); camera.shake(0.5);
        fx.play('shockwave', boss.x, boss.y, { scale: 1.3 }); sfx.play('shield-down', { x: boss.x, y: boss.y, rate: 0.6 });
      } });
      return o;
    });
  }
  function stand(dt) {
    for (const o of sources) {
      if (o.up < 1) { o.up = Math.min(1, o.up + dt / SIGN); if (o.up === 1) { o.shut = false; o.solid = true; fx.play('blast-dust', o.x, o.y, { scale: 0.7 }); } }
      if (angry && phase === 'shut') o.a += ROUND * way * dt;
      o.x = Math.cos(o.a) * ORBIT; o.y = Math.sin(o.a) * ORBIT;
    }
  }
  function beams(dt) {
    clock += dt;
    if (light === 'rest') { rays = []; if (phase === 'shut' && clock > RESTS) { if (angry) way = -way; angle = angleTo(boss, ship) - way * TAU / BEAMS[+angry] / 2; shine('lines'); sfx.play('rail-charge', { x: boss.x, y: boss.y, rate: 0.5 }); } return; }
    if (light === 'burn') angle += SPIN[+angry] * way * dt;
    rays = Array.from({ length: BEAMS[+angry] }, (_, i) => { const a = angle + i / BEAMS[+angry] * TAU, [long, rock] = arena.ray(boss.x, boss.y, a); return [a, long, rock]; });
    if (light === 'lines') { if (clock > LINES) { shine('burn'); sfx.play('beam-start', { x: boss.x, y: boss.y, rate: 0.6 }); camera.shake(0.3); } return; }
    blow -= dt;
    for (const [a, long, rock] of rays) {
      const x = boss.x + Math.cos(a) * long, y = boss.y + Math.sin(a) * long;
      if (Math.random() < dt * 20) particles.play('hit', x, y);
      if (rock) { rock.eaten = (rock.eaten ?? 0) + EATS * dt; if (rock.eaten > 25) { arena.wear(rock, rock.eaten, x, y); rock.eaten = 0; } }
      if (blow <= 0 && offLine(ship, boss.x, boss.y, a, long) < WIDE + ship.r * 0.6 && arena.strike(HURTS, ship.x - Math.cos(a + way * Math.PI / 2), ship.y - Math.sin(a + way * Math.PI / 2), 50)) blow = EVERY;
    }
    if (clock > BURNS[+angry]) { shine('rest'); sfx.play('beam-end', { x: boss.x, y: boss.y, rate: 0.6 }); }
  }
  const steps = {
    arrive() { if (t > ARRIVES) { raise(); go('sign'); } },
    sign() { if (t > SIGN) { go('shut'); sfx.play('shield-up', { x: boss.x, y: boss.y }); } },
    shut() {},
    open() {
      if (!angry && boss.health <= boss.most * HALF) { angry = true; go('anger'); sfx.play('contact-boss'); arena.say('fight'); camera.shake(0.6); fx.play('shockwave', boss.x, boss.y, { scale: 1.6 }); arena.strike(0, boss.x, boss.y, 230); } else if (t > OPEN) { raise(); go('sign'); }
    },
    anger() { if (t > ANGER) { raise(); go('sign'); } }
  };
  return {
    get word() { return phase === 'shut' ? `${tr(WORDS.shut)} ${sources.length}` : tr(WORDS[phase]); },
    get open() { return phase === 'open'; },
    get left() { return phase === 'open' ? clamp(1 - t / OPEN) : 0; },
    get warns() { return light === 'lines' || phase === 'anger'; },
    free: (x, y, r) => Math.abs(Math.hypot(x, y) - ORBIT) > r + ROOM && Math.hypot(x, y) > DOME + r + 30,
    update(dt) {
      t += dt;
      boss.vx = boss.vy = 0; boss.x -= boss.x * Math.min(1, dt * 2); boss.y -= boss.y * Math.min(1, dt * 2);   // a crash moves it only for a while
      dome += ((phase === 'open' || phase === 'anger' ? 0 : phase === 'shut' ? 0.35 + 0.65 * sources.length / SOURCES : 1) - dome) * Math.min(1, dt * 6);
      if (phase !== 'arrive' || arena.fierce) steps[phase]();
      stand(dt);
      if (!arena.fierce) { shine('rest'); rays = []; return; }
      if (phase === 'arrive') return;
      turnBy(boss, angleTo(boss, ship), TURN * dt);
      beams(dt);
      if (phase !== 'anger' && (spit -= dt) <= 0) { spit = SPITS; volley(stage, arena, boss, 'boss-spitter', { fan: FAN[+angry], damage: 0.5 }); }
    },
    under(g) {
      g.layer('cathedral-ground', { z: -112 });
      g.ring(0, 0, ORBIT, LIGHT, { width: 1.5, alpha: 0.22 });
      for (const o of sources) g.sprite('arena-source', o.x + 10, o.y + 16, { tint: '#000000', alpha: 0.34 * o.up });
      if (light !== 'lines') return;
      const k = clamp(clock / LINES), on = k > 0.7 && Math.floor(stage.time * 16) % 2;
      for (const [a, long] of rays) g.line(boss.x, boss.y, boss.x + Math.cos(a) * long, boss.y + Math.sin(a) * long, LIGHT, { width: 1.5 + WIDE * 2 * k, alpha: on ? 0.4 : 0.18 });
    },
    draw(g) {
      const { time } = stage, beat = 0.8 + 0.2 * Math.sin(time * 6);
      g.layer('cathedral-sources', { z: -101 });
      for (const o of sources) g.sprite('arena-source', o.x, o.y, { alpha: o.up, scale: 0.6 + 0.4 * o.up, flash: o.lit * 0.6 });
      g.layer('cathedral-light', { z: -95 });
      for (const o of sources) {   // what they feed the dome with
        const d = distance(o, boss), c = (boss.x - o.x) / d, s = (boss.y - o.y) / d, long = (d - DOME) * o.up;
        g.line(o.x, o.y, o.x + c * long, o.y + s * long, LIGHT, { width: 1.5, alpha: 0.35 * beat, add: 1 });
        for (let i = 0; i < 6; i++) { const q = (time * 0.6 + i / 6) % 1; g.glow(o.x + c * long * q, o.y + s * long * q, 7, LIGHT, { alpha: 0.7 * o.up }); }
        g.glow(o.x, o.y, 30 * o.up, LIGHT, { alpha: 0.7 * beat }); g.glow(o.x, o.y, 9 * o.up, HOT, { alpha: beat });
      }
      if (dome > 0.03) {
        g.glow(boss.x, boss.y, DOME * 1.25, LIGHT, { alpha: 0.3 * dome });
        for (const [i, r] of [DOME, DOME - 5].entries()) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + time * (i ? -0.25 : 0.25), b = a + TAU / 8; g.line(boss.x + Math.cos(a) * r, boss.y + Math.sin(a) * r, boss.x + Math.cos(b) * r, boss.y + Math.sin(b) * r, i ? HOT : LIGHT, { width: i ? 1 : 2.5, alpha: (i ? 0.35 : 0.75) * dome * beat, add: 1 }); }
      }
      if (light === 'burn') {
        const on = clamp(clock * 6) * clamp((BURNS[+angry] - clock) * 6), heat = 0.85 + 0.15 * Math.sin(time * 50);
        for (const [a, long] of rays) {
          const u = boss.x + Math.cos(a) * long, v = boss.y + Math.sin(a) * long;
          g.line(boss.x, boss.y, u, v, LIGHT, { width: WIDE * 2 * on * heat, alpha: 0.6, add: 1 }); g.line(boss.x, boss.y, u, v, HOT, { width: WIDE * 0.8 * on * heat, alpha: 0.95, add: 1 });
          g.glow(u, v, 30 * on, LIGHT, { alpha: 0.9 * heat });
        }
      }
      if (light !== 'rest') g.glow(boss.x, boss.y, 40, HOT, { alpha: 0.7 * (light === 'burn' ? 1 : clamp(clock / LINES)) });
      if (phase === 'open') { const q = time * 0.9 % 1; g.ring(boss.x, boss.y, 40 + 50 * q, HOT, { width: 1.5, alpha: 0.6 * (1 - q), add: 1 }); }
    }
  };
}
