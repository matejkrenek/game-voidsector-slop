// The Hive Queen. Her shell is closed and nothing gets through, until she opens it to let her swarm out: only for that while she can be hurt. Everything she does is announced: spit by glowing shoulders, the swarm by a ring that closes around her, a charge by a line on the ground.
// Under half of her health she is angry: the swarm is larger, the spit wider, and between swarms she charges. When a rock stops her, the shell bursts open at once.
import { shootFrom, placeOn } from '../../ships/craft.js';
import { weaponAt } from '../../ships/weapons.js';

const HALF = 0.5, KEEPS = 210, PUSH = 170, TURN = 1.3, WIDE = 34;   // when she gets angry, how far from the ship she stays (px), her acceleration (px/s²), turning (rad/s), her size against rocks
const ARRIVES = 2.6, SHUT = [4.6, 3.4], OPENS = 1.3, OPEN = 5, ANGER = 2, AIMS = 1.05, HOLDS = 0.35;   // seconds: arrives, stays closed before a swarm (calm, angry), the sign before it, stays open, gets angry, aims a charge and the last part of it in which the line does not move any more
const SPITS = 2.1, GLOWS = 0.65, FAN = 0.3;   // seconds between two spits, how long shoulders glow before it, how wide it is (rad)
const CHARGE = 430, RUNS = 1.9, BLOW = 22, KNOCK = 260;   // speed of a charge (px/s), how long at most (s), what it takes and how it throws the ship
const SWARMS = [[['mite', 3], ['tick', 1]], [['mite', 4], ['tick', 2]]], MOST = 8;   // who flies out, how many there can be at once
const NEST = -24, AMBER = '#ffb52e', RED = '#ff4d40', HOT = '#fff0c0';
const WORDS = { arrive: '', shut: 'KRUNÝŘ ZAVŘENÝ', sign: 'VYPOUŠTÍ ROJ', open: 'ZRANITELNÁ', anger: 'ZUŘÍ', aim: 'VÝPAD!', charge: 'VÝPAD!' };
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), clamp = v => Math.max(0, Math.min(1, v));

export function createHive(stage, boss, arena) {
  const { fx, sfx, camera, particles } = stage, { ship } = arena;
  let phase = 'arrive', t = 0, angry = false, spit = SPITS, side = 1, struck = false, charged = false, glow = 0;   // spit: seconds to the next one, charged: she has already run since the last swarm
  const face = (dt, fast = 1) => { const d = turnTo(boss.rot, Math.atan2(ship.y - boss.y, ship.x - boss.x)), most = TURN * fast * dt; boss.rot += Math.max(-most, Math.min(most, d)); return Math.abs(d); };
  const nest = () => [boss.x + Math.cos(boss.rot) * NEST, boss.y + Math.sin(boss.rot) * NEST];
  function go(to) {
    phase = to; t = 0;
    boss.guarded = to !== 'open';
    if (to === 'sign') sfx.play('rail-charge', { x: boss.x, y: boss.y, vol: 0.7, rate: 0.8 });
    if (to === 'aim') sfx.play('alarm-missile', { x: boss.x, y: boss.y, vol: 0.8, rate: 0.8 });
    if (to === 'charge') { struck = false; charged = true; sfx.play('boost-start', { x: boss.x, y: boss.y, rate: 0.6 }); }
    if (to === 'anger') {
      sfx.play('contact-boss'); arena.say('fight'); camera.shake(0.6);
      fx.play('shockwave', boss.x, boss.y);
      arena.strike(0, boss.x, boss.y, 230);
    }
  }
  function release() {
    const [x, y] = nest(), list = SWARMS[+angry].flatMap(([id, n]) => Array.from({ length: n }, () => id)).slice(0, Math.max(0, MOST - arena.swarm.length));
    list.forEach((id, i) => { const a = boss.rot + Math.PI + (i - (list.length - 1) / 2) * 0.5; arena.release(id, x + Math.cos(a) * 14, y + Math.sin(a) * 14, a, 190); });
    fx.play('blast-pop', x, y, { scale: 1.6 }); sfx.play('launch-pod', { x, y });
    camera.shake(0.25);
    charged = false;
    go('open');
  }
  // From both shoulders, a fan when she is angry
  function shoot() {
    const at = Math.atan2(ship.y - boss.y, ship.x - boss.x), fan = angry ? [-FAN, 0, FAN] : [0];
    for (const m of boss.marks) {
      const w = m.name === 'muzzle' && weaponAt(m);
      if (w?.id !== 'boss-spitter') continue;
      for (const a of fan) shootFrom({ ...boss, rot: at + a }, m, w, arena.fire, a ? particles.play : fx.play, { damage: w.damage * 0.6 }, placeOn(boss, m));
    }
  }
  // Around the ship at her distance
  function drift(dt, k = 1) {
    const dx = ship.x - boss.x, dy = ship.y - boss.y, d = Math.hypot(dx, dy) || 1, to = d > KEEPS + 30 ? 1 : d < KEEPS - 30 ? -0.8 : 0;
    boss.vx += (dx / d * to - dy / d * side * 0.6) * PUSH * k * dt; boss.vy += (dy / d * to + dx / d * side * 0.6) * PUSH * k * dt;
  }
  const steps = {
    arrive(dt) { face(dt); if (t > ARRIVES) go('shut'); },
    shut(dt) {
      const off = face(dt);
      drift(dt);
      if ((spit -= dt) <= 0) { spit = SPITS * (angry ? 0.85 : 1); shoot(); }
      if (t < SHUT[+angry] || spit < GLOWS) return;
      if (angry && !charged && off < 1.5) go('aim'); else go('sign');
    },
    sign(dt) { face(dt, 0.5); if (t > OPENS) release(); },
    open(dt) { face(dt, 0.35); drift(dt, 0.35); if (boss.health <= boss.most * HALF && !angry) { angry = true; go('anger'); } else if (t > OPEN) { spit = SPITS; go('shut'); } },
    anger(dt) { boss.rot += Math.sin(t * 40) * 0.02; if (t > ANGER) { spit = SPITS; go('shut'); } },
    aim(dt) { if (t < AIMS - HOLDS) face(dt, 2.6); if (t > AIMS) go('charge'); },
    charge(dt) {
      boss.vx = Math.cos(boss.rot) * CHARGE; boss.vy = Math.sin(boss.rot) * CHARGE;
      fx.stream('trail-torpedo', boss.x - Math.cos(boss.rot) * 50, boss.y - Math.sin(boss.rot) * 50, dt, { angle: boss.rot });
      if (!struck && Math.hypot(ship.x - boss.x, ship.y - boss.y) < WIDE + 12 + ship.r) struck = arena.strike(BLOW, boss.x - boss.vx * 0.1, boss.y - boss.vy * 0.1, KNOCK);
      if (t > RUNS) go('sign');
    }
  };
  return {
    get word() { return WORDS[phase]; },
    get open() { return phase === 'open'; },
    get left() { return phase === 'open' ? clamp(1 - t / OPEN) : 0; },
    get warns() { return ['sign', 'aim', 'charge', 'anger'].includes(phase); },
    update(dt) {
      t += dt;
      glow += ((phase === 'open' ? 1 : phase === 'sign' ? 0.5 * t / OPENS : 0) - glow) * Math.min(1, dt * 8);
      if (arena.fierce || phase === 'charge') steps[phase](dt);
      if (Math.floor(stage.time / 7) % 2 !== (side > 0 ? 0 : 1)) side = -side;
      const was = phase === 'charge', hit = arena.keep(boss, WIDE);
      if (!hit || !was) return;
      boss.vx *= -0.25; boss.vy *= -0.25;
      camera.shake(0.5);
      if (hit === 'edge') { fx.play('crash-light', boss.x, boss.y, { scale: 1.6 }); sfx.play('crash', { x: boss.x, y: boss.y, vol: 0.6 }); return go('sign'); }
      arena.smash(hit); fx.play('crash', boss.x, boss.y, { scale: 1.6 });
      release();
    },
    draw(g) {
      const [x, y] = nest(), { time } = stage, c = Math.cos(boss.rot), s = Math.sin(boss.rot);
      if (phase === 'aim' || phase === 'charge') {   // where she will run
        const k = clamp(t / AIMS), hold = t > AIMS - HOLDS || phase === 'charge', long = 900;
        g.layer('hive-line', { z: -108 });
        for (const o of [-1, 1]) g.line(boss.x - s * o * WIDE, boss.y + c * o * WIDE, boss.x - s * o * WIDE + c * long, boss.y + c * o * WIDE + s * long, RED, { width: 1.5, alpha: hold ? 0.9 : 0.5 });
        g.line(boss.x, boss.y, boss.x + c * long, boss.y + s * long, RED, { width: WIDE * 2, alpha: (hold && Math.floor(time * 16) % 2 ? 0.34 : 0.12) * (phase === 'aim' ? 0.4 + 0.6 * k : 0.7) });
      }
      g.layer('hive-light', { z: -95 });
      if (glow > 0.02) {
        const beat = 0.75 + 0.25 * Math.sin(time * 11);
        g.glow(x, y, 70 * glow, AMBER, { alpha: 0.75 * glow * beat }); g.glow(x, y, 26 * glow, HOT, { alpha: 0.9 * glow * beat });
        for (let i = 0; i < 6; i++) { const a = boss.rot + i * 1.047 + time * 0.7, d = 30 + 22 * glow; g.line(x + Math.cos(a) * 12, y + Math.sin(a) * 12, x + Math.cos(a) * d, y + Math.sin(a) * d, AMBER, { width: 1.5, alpha: 0.5 * glow * beat, add: 1 }); }
      }
      if (phase === 'sign') { const k = clamp(t / OPENS); for (const o of [0, 0.35]) { const q = (k * 1.6 + o) % 1; g.ring(boss.x, boss.y, 120 - 88 * q, AMBER, { width: 2, alpha: 0.25 + 0.7 * q, add: 1 }); } }
      if (phase === 'open') { const q = time * 0.9 % 1; g.ring(x, y, 26 + 40 * q, HOT, { width: 1.5, alpha: 0.7 * (1 - q), add: 1 }); }
      if (phase === 'shut' && spit < GLOWS) for (const m of boss.marks) if (m.name === 'muzzle' && weaponAt(m)?.id === 'boss-spitter') { const [u, v] = placeOn(boss, m), k = 1 - spit / GLOWS; g.glow(u, v, 8 + 18 * k, '#ff6fd8', { alpha: 0.4 + 0.6 * k }); g.glow(u, v, 5 * k, '#ffffff', { alpha: k }); }
    }
  };
}
