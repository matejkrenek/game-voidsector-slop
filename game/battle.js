// A fight that goes on by itself, a scene and not the game: ships of the player with the builds from the Ships view against small enemies. Who falls is replaced by another who flies in.
// They fly and shoot by the Database. How much a ship endures is only for this scene
import { createPool, rowsOf, spriteOf } from 'engine';
import { flightOf, hullOf, openBuilds } from '../ships/build.js';
import { createBlasts } from '../ships/blast.js';
import { craftAhead, craftSprite, createCraft, drawCraft, flamesOf, moveShot, placeOn, shootFrom, steer } from '../ships/craft.js';
import { effectAt, isRocket, weaponAt } from '../ships/weapons.js';

const OURS = ['arrow', 'dart', 'claw', 'arrow', 'dart', 'claw', 'medium'], SIZE = [3, 4];   // hulls of the player, the common ones more times; how many fly on each side
const CALM = 0.5, REACH = 210, DAMAGE = 3;   // part of the full thrust, how far they shoot, damage per second of all guns together, however many and whatever they are
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from)), between = (a, b) => a + Math.random() * (b - a), pick = list => list[Math.floor(Math.random() * list.length)];

// area(): { x, y, w, h } where they fight, view(): the same for what is seen
export function createBattle({ stage, particles, area, view }) {
  const ships = createPool(), shots = createPool(), blasts = createBlasts({ particles }), builds = openBuilds(), made = new Map(), waiting = [];
  let loaded = false;
  // Everybody flies in again
  function reset() { ships.clear(); shots.clear(); blasts.clear(); waiting.length = 0; for (const side of [0, 1]) for (let i = 0; i < SIZE[side]; i++) waiting.push({ side, in: i * 0.7 }); }
  reset();
  // Whoever of the side can fly: [sprite of the hull, how often it shoots]
  const crew = side => (side ? rowsOf('enemies').filter(e => e.kind === 'small').map(e => [hullOf(e.hull), e.firing]) : OURS.map(id => [hullOf(id), 1.4])).filter(([hull]) => hull);
  function enter(side) {
    const one = pick(crew(side));
    if (!one) return;
    const [hull, firing] = one;
    if (!made.has(hull.id)) { made.set(hull.id, craftSprite('battle-' + hull.id, hull, builds.get(hull).parts)); craftAhead(stage, made.get(hull.id), false); }
    // From outside of the picture, never from the side where the menu is
    const s = made.get(hull.id), v = view(), a = area(), r = Math.max(s.w, s.h) * 0.4, edge = Math.random(), out = r + 26;
    const x = edge < 0.5 ? v.x + v.w / 2 + out : a.x + between(-0.3, 0.5) * a.w, y = edge < 0.5 ? a.y + between(-0.5, 0.5) * a.h : v.y + (edge < 0.75 ? -1 : 1) * (v.h / 2 + out), rot = Math.atan2(a.y - y, a.x - x);
    ships.add(createCraft({ x, y, rot, vx: Math.cos(rot) * 60, vy: Math.sin(rot) * 60, sprite: s.id, marks: s.marks, guns: s.marks.filter(m => m.name === 'muzzle').length, side, r, firing, fly: flightOf(hull.id)[1], health: (3 + r * 0.25) * (side ? 1 : 2.4), away: 0, out: 0, trigger: between(-1, 0), sway: Math.random() * 6 }));
  }
  function fly(ship, dt, time) {
    const a = area(), foe = ships.list.reduce((best, o) => { const d = o.dead || o.side === ship.side ? Infinity : Math.hypot(o.x - ship.x, o.y - ship.y); return d < best[0] ? [d, o] : best; }, [Infinity, null]);
    const [d, enemy] = foe, lost = Math.abs(ship.x - a.x) > a.w / 2 || Math.abs(ship.y - a.y) > a.h / 2;
    let want = Math.atan2(a.y - ship.y, a.x - ship.x), aim = Infinity;
    if (enemy) {
      const lead = d / 420, at = Math.atan2(enemy.y + (enemy.vy - ship.vy) * lead - ship.y, enemy.x + (enemy.vx - ship.vx) * lead - ship.x);
      aim = Math.abs(turnTo(ship.rot, at));
      if (ship.away <= 0 && d < ship.r + enemy.r + 28) { ship.away = between(0.7, 1.5); ship.out = at + Math.PI + between(-1.3, 1.3); }   // too close, it turns away and comes back
      if (!lost) want = ship.away > 0 ? ship.out : at + Math.sin(time * 1.7 + ship.sway) * 0.12;
    }
    ship.away -= dt;
    const turn = turnTo(ship.rot, want);
    steer(ship, ship.fly, dt, { turn: Math.max(-1, Math.min(1, turn * 3)), push: CALM * (Math.abs(turn) < 1 ? 1 : 0.5) });
    for (const o of ships) if (o !== ship) { const x = ship.x - o.x, y = ship.y - o.y, l = Math.hypot(x, y) || 1, near = ship.r + o.r + 6; if (l < near) { ship.vx += x / l * (near - l) * 12 * dt; ship.vy += y / l * (near - l) * 12 * dt; } }
    for (const m of flamesOf(ship)) particles.stream(effectAt(m), ...placeOn(ship, m), dt * ship.thrust, { angle: ship.rot, vx: ship.vx, vy: ship.vy });
    // Short bursts
    ship.trigger += dt;
    if (ship.trigger > 1) ship.trigger = between(-0.7, -0.2);
    if (aim < 0.28 && d < REACH) ship.marks.forEach((m, i) => {
      if (m.name !== 'muzzle' || time < (ship.ready.get(i) ?? 0) || ship.trigger < 0 && !isRocket(m)) return;
      const w = weaponAt(m);
      ship.ready.set(i, time + (isRocket(m) ? between(2, 5) : w.every / ship.firing * between(0.9, 1.2)));
      shootFrom(ship, m, w, shots, particles.play, { side: ship.side, power: w.every * DAMAGE / ship.guns });
    });
    ship.lit = Math.max(0, ship.lit - dt * 7);
  }
  function hit(s, ship) {
    shots.remove(s);
    ship.health -= s.power;
    ship.lit = 0.8;
    particles.play('hit', s.x, s.y, { vx: ship.vx, vy: ship.vy });
    if (ship.health > 0) return;
    ships.remove(ship);
    blasts.play(ship);
    waiting.push({ side: ship.side, in: between(1, 3) });
  }
  // How far the path of the shot in this step was from the ship, fast ones would fly through
  const miss = (s, o) => { const x = s.x - s.px, y = s.y - s.py, l = x * x + y * y, k = l ? Math.max(0, Math.min(1, ((o.x - s.px) * x + (o.y - s.py) * y) / l)) : 0; return Math.hypot(s.px + x * k - o.x, s.py + y * k - o.y); };
  return {
    pools: [ships, shots, ...blasts.pools], reset,
    // The builds could have changed in the Ships view meanwhile, who flies in next has the new one
    refresh: () => builds.ready.then(() => { made.clear(); loaded = true; }),
    // drift = how fast the whole fight moves to the right through space
    update(dt, time, drift = 0) {
      if (!loaded) return;
      for (const w of waiting) if ((w.in -= dt) <= 0) enter(w.side);
      for (let i = waiting.length; i--;) if (waiting[i].in <= 0) waiting.splice(i, 1);
      for (const ship of ships) { fly(ship, dt, time); ship.x += drift * dt; }
      blasts.update(dt, drift);
      const v = view();
      for (const s of shots) {
        moveShot(s, dt, particles.stream);
        s.x += drift * dt;
        const target = ships.list.find(o => !o.dead && o.side !== s.side && miss(s, o) < o.r * 0.85);
        if (target) hit(s, target);
        else if (s.life <= 0 || Math.abs(s.x - v.x) > v.w / 2 + 60 || Math.abs(s.y - v.y) > v.h / 2 + 60) shots.remove(s);
      }
    },
    draw(g, alpha, time) {
      g.layer('particles'); particles.draw(g);
      g.layer('shots'); for (const s of shots) g.object(s, alpha);
      blasts.draw(g, alpha);
      g.layer('ships'); for (const s of ships) if (spriteOf(s.sprite)) drawCraft(g, s, alpha, time);
    }
  };
}
