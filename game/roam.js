// The mind of a pilot who roams, an ally told to do so, somebody not recruited yet or a small enemy (targets.js): every pilot looks around and chooses what to do by what is near and what they like. They mine ore into their own hold, attack enemies, bring the ore to the player and never go too far. Who is not recruited lives like that around the place where they were met (a.den) and takes the ore away for themselves.
// Enemies live around their place like strangers, but notice others only as far as they see (a.sight), look for whoever has hit them, and fight to the end (a.weak = 0). Those with a home (strongholds.js) take their ore there, one with a.errand does nothing else.
// a.job: { kind: 'fight' (foe) | 'mine' (o) | 'bring' | 'haul' (x, y: takes its own ore away) | 'back' | 'wander' (x, y) , until }
const LEASH = 1000, HOME = 420, SIGHT = 750, RANGE = 800;   // how far from the player they may be, how near they come back then, how far they see, how far from their place strangers go
const WEAK = 0.35, HURT = 4;   // with less health than this part they do not fight; how long a hit is remembered (s)
const CHASE = 1.6, ANGRY = 900;   // how many times farther a foe is seen by an enemy who already fights it, how far by one who has just been hit (px)
const STICK = 0.35, THINK = [0.7, 1.5], STUCK = 30, GIVEUP = 2.5;   // how much the work already begun is preferred, how often they think (s), how long one work can take (s), how long they stand before a rock they cannot reach (s)
const STAND = 28, STONE = 55, POWER = 0.6;   // how far they stop from an asteroid and from ore on a planet, how strong their beam is against the player's
const HAND = 230, THROW = 0.14;   // from how near they hand the ore over, seconds between pieces
const between = (a, b) => a + Math.random() * (b - a), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
// What a pilot likes
export const taste = () => ({ fierce: between(0.6, 1.3), greedy: between(0.6, 1.3) });
export const heldBy = a => Object.values(a.hold).reduce((sum, n) => sum + n, 0);

// fly, attack, shoot = how an ally does it (allies.js), tell(a, what) = says something about it on the radio, deliver(a) = an enemy has brought ore to its building (a.home, strongholds.js)
export function createRoam(stage, leader, field, { fly, attack, shoot, tell, deliver }) {
  const center = a => a.ours ? leader : a.den, leash = a => a.ours ? LEASH : RANGE;
  const around = (a, least, most) => { const angle = between(0, Math.PI * 2), d = between(least, most), { x, y } = center(a); return { x: x + Math.cos(angle) * d, y: y + Math.sin(angle) * d, face: between(-Math.PI, Math.PI) }; };
  const worn = a => a.health < a.most * (a.weak ?? WEAK), sees = (a, mine, hit) => !a.sight ? SIGHT : hit ? ANGRY : a.sight * (mine ? CHASE : 1);
  const safe = (a, foes) => !worn(a) || !foes.some(e => far(e, a) < e.r + 260);
  const good = { fight: j => !j.foe.dead, mine: (j, a) => a.room > 0 && field.has(j.o), bring: (j, a) => heldBy(a) > 0 && field.room() > 0, haul: () => true, back: (j, a) => far(a, center(a)) > HOME, wander: () => true };
  function choose(a, foes, crew) {
    if (a.errand && a.home) return a.job?.kind === 'haul' && stage.time < a.job.until ? a.job : { kind: 'haul', x: a.home.x, y: a.home.y, face: a.rot };   // it only brings ore to the base
    const old = a.job && good[a.job.kind](a.job, a) && stage.time < a.job.until ? a.job : null, weak = worn(a), hit = stage.time < a.hit + HURT;
    if (far(a, center(a)) > leash(a) * (a.sight ? CHASE : 1) || old?.kind === 'back' || weak && hit) return old?.kind === 'back' ? old : { kind: 'back' };
    const busy = a.sight && foes.some(foe => far(foe, a) < sees(a, false, hit) + foe.r && far(foe, center(a)) <= leash(a));   // enemies do not fly away with their ore from a fight
    if (!a.ours && !busy && (old?.kind === 'haul' || a.room <= 0 && heldBy(a) > 0)) return old?.kind === 'haul' ? old : { kind: 'haul', ...a.home ? { x: a.home.x, y: a.home.y, face: a.rot } : around(a, RANGE * 0.6, RANGE * 0.9) };
    if (a.ours && field.room() > 0 && (a.room <= 0 || heldBy(a) > 0 && far(a, leader) < 180 && old?.kind !== 'mine')) return old?.kind === 'bring' ? old : { kind: 'bring' };
    let best = { kind: 'wander' }, most = 0.05;
    const offer = (job, value) => { if (value > most) { most = value; best = job; } };
    if (!weak && a.armed) for (const foe of foes) {
      const d = far(foe, a), help = crew.some(o => o !== a && o.job?.foe === foe), mine = old?.foe === foe, sight = sees(a, mine, hit);
      if (d > sight + foe.r || far(foe, center(a)) > leash(a)) continue;
      offer(mine ? old : { kind: 'fight', foe }, a.fierce - d / sight * 0.8 + (mine ? STICK : 0) + (hit ? 0.8 : 0) + (help ? 0.25 : foe.boss ? -0.5 : 0));
    }
    if (a.room > 0) {
      if (old?.kind === 'mine') offer(old, a.greedy - far(old.o, a) / SIGHT * 0.8 + STICK);
      const o = field.seek(a, SIGHT, o => !a.done.has(o) && far(o, center(a)) < leash(a) && !crew.some(c => c !== a && c.job?.o === o) && safe(a, foes));
      if (o) offer({ kind: 'mine', o }, a.greedy - far(o, a) / SIGHT * 0.8);
    }
    if (a.ours && heldBy(a) > 0 && field.room() > 0) offer(old?.kind === 'bring' ? old : { kind: 'bring' }, 0.3);   // nothing better to do
    if (best.kind !== 'wander') return best;
    if (old?.kind === 'wander') return old;
    return { kind: 'wander', ...around(a, 150, leash(a) * 0.6) };
  }
  const at = ({ x, y, vx, vy }) => ({ x, y, vx, vy });
  // Each returns how much the ship turns
  const work = {
    fight(a, { foe }, dt) { const turn = attack(a, foe, dt); shoot(a, foe, dt); return turn; },
    mine(a, job, dt) {
      const { o } = job, s = field.ore(o, a);
      if (!s) { a.done.add(o); job.until = 0; return fly(a, dt, { x: a.x, y: a.y, face: a.rot }); }
      // It stops on its own side of the rock, or on the side of the ore when the beam would not reach over it
      const [x, y] = field.placeOf(o, s), reach = field.reach;
      let fx = a.x - x, fy = a.y - y, cx = x, cy = y, d = STONE;
      if (!o.spots) {
        cx = o.x; cy = o.y; d = o.r + a.r + STAND; fx = a.x - cx; fy = a.y - cy;
        const l = Math.hypot(fx, fy) || 1;
        if (Math.hypot(cx + fx / l * d - x, cy + fy / l * d - y) - s.r > reach * 0.8) { fx = x - cx; fy = y - cy; }
      }
      const l = Math.hypot(fx, fy) || 1, at = Math.atan2(y - a.y, x - a.x), near = Math.hypot(x - a.x, y - a.y) - s.r < reach;
      const turn = fly(a, dt, { x: cx + fx / l * d, y: cy + fy / l * d, vx: o.vx, vy: o.vy, loose: 10, face: at, look: near, past: o });
      if (near && Math.abs(turnTo(a.rot, at)) < 0.35 && !a.moves.now) a.beam = field.burn(a.beam ?? { t: Math.random() * 9 }, a.moves.at(a.nose, 0), o, s, dt, POWER, a);
      job.idle = a.beam && a.beam.t !== job.seen || Math.hypot(a.vx, a.vy) > 25 ? 0 : (job.idle ?? 0) + dt;
      job.seen = a.beam?.t;
      if (job.idle > GIVEUP) { a.done.add(o); job.until = 0; }   // something is in the way
      return turn;
    },
    bring(a, job, dt) {
      const d = far(a, leader) || 1;
      hand(a, dt);
      return fly(a, dt, { x: leader.x + (a.x - leader.x) / d * 60, y: leader.y + (a.y - leader.y) / d * 60, vx: leader.vx, vy: leader.vy, loose: 14, face: Math.atan2(leader.y - a.y, leader.x - a.x) });
    },
    haul(a, job, dt) {
      if (Math.hypot(job.x - a.x, job.y - a.y) < 50) { if (a.home) deliver(a); else a.hold = {}; job.until = 0; }
      return fly(a, dt, { x: job.x, y: job.y, loose: 30, pace: 170, face: job.face });
    },
    back: (a, job, dt) => fly(a, dt, { ...at(center(a)), loose: HOME * 0.8, face: a.rot }),
    wander(a, job, dt) {
      if (job.rest === undefined && Math.hypot(job.x - a.x, job.y - a.y) < 40) job.rest = between(0.6, 2.5);
      if (job.rest !== undefined && (job.rest -= dt) < 0) job.until = 0;
      return fly(a, dt, { x: job.x, y: job.y, loose: 30, pace: 120, face: job.face });
    }
  };
  // Throws ore from the hold to the player's ship when it is near and has room for it
  function hand(a, dt) {
    if ((a.thrown -= dt) > 0 || far(a, leader) > HAND || field.room() <= 0) return;
    const id = Object.keys(a.hold).find(k => a.hold[k] > 0);
    if (!id) return;
    const n = Math.min(3, a.hold[id]);
    a.hold[id] -= n; a.thrown = THROW;
    field.toss(id, n, a, leader);
  }
  return {
    hand,
    update(a, dt, foes, crew) {
      if (!a.job || stage.time >= a.think || stage.time >= a.job.until || !good[a.job.kind](a.job, a)) {
        const job = choose(a, foes, crew);
        if (a.job && a.job.kind === 'mine' && stage.time >= a.job.until) a.done.add(a.job.o);   // it does not get anywhere
        if (job !== a.job) { job.until ??= stage.time + STUCK; if (job.kind !== a.job?.kind) tell(a, job.kind); a.job = job; }
        a.think = stage.time + between(...THINK);
      }
      return work[a.job.kind](a, a.job, dt);
    }
  };
}
