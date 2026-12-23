// How small enemies fight, each by its style (column Fights in the table Enemies):
//   swarm    circles around closely and dives in from time to time
//   runs     flies at its foe, breaks off before it hits it and comes back
//   circle   goes around at its distance with the nose on the foe and changes sides
//   sniper   stays far away, aims before it shoots, moves aside after a shot and runs from whoever comes close
//   push     comes slowly nearer and does not get out of the way
// Some of them flee for a while when they are badly hurt (column Flees). When somebody sits behind them, they weave or turn on them with a half loop
import { rowOf } from 'engine';
import { shootFrom } from '../ships/craft.js';
import { weaponAt } from '../ships/weapons.js';
import { between, turnTo } from './helm.js';

const AIM = 0.2, STEADY = { sniper: 0.7 };   // how exactly they aim before they shoot (rad), how long they have to aim (s)
const SWAY = 0.09;   // how much their aim wanders (rad), so that they can be missed by
const NEAR = 26, SOON = 0.3;   // who flies at the foe breaks off this far from it (px), sooner when it is fast (s)
const TURNS = 2.2, SHOW = [2, 4.5];   // turning by more than this (rad) can be a half loop, how long they fly plainly between maneuvers (s)
const FLEE = [3.5, 5.5], BEHIND = 190;   // how long they flee (s), from how near somebody behind them worries them (px)

// What a fighter remembers. dives, away, flee: how long it still lasts or when it ends
export const fighter = () => ({ side: Math.random() < 0.5 ? -1 : 1, sway: between(0, 6), timer: between(0.3, 1.5), dives: false, away: 0, out: 0, flee: 0, fled: false, plain: 0, steady: 0, angle: null });

// helm = createHelm(), fire = the pool of their shots
export function createHunt(stage, { aim, can, control, fly, go }, fire) {
  const speedOf = a => { const m = a.marks.find(m => m.name === 'muzzle'); return m && weaponAt(m).speed || 420; };
  const target = (a, foe) => { const [at, d] = aim(a, foe, speedOf(a)); return [at + Math.sin(stage.time * 1.3 + a.sway) * SWAY, d]; };
  const show = (a, id, side) => { if (stage.time < a.plain || !can(a, id)) return false; go(a, id, side); a.plain = stage.time + between(...SHOW); return true; };
  // Is the foe behind it with the nose on it?
  const chased = (a, foe, d) => { const from = Math.atan2(a.y - foe.y, a.x - foe.x); return d < BEHIND && Math.abs(turnTo(foe.rot, from)) < 0.5 && Math.abs(turnTo(a.rot, from)) < 1; };
  // Away in the direction a.out
  function leave(a, foe, dt, d, row) {
    if (chased(a, foe, d) && Math.random() < row.dodge * dt * 2) { if (show(a, Math.random() < 0.5 && !a.flee ? 'loop' : 'roll', a.side = -a.side)) a.away = Math.min(a.away, 0.6); }
    return control(a, dt, turnTo(a.rot, a.out + Math.sin(stage.time * 4 + a.sway) * 0.45), 1);
  }
  const styles = {
    swarm(a, foe, dt, row, at, d) {
      if ((a.timer -= dt) <= 0) { a.dives = !a.dives; a.timer = a.dives ? between(1.4, 2.2) : between(0.7, 1.8); a.angle = null; if (!a.dives && Math.random() < 0.4) a.side = -a.side; }
      if (a.dives && d < a.r + foe.r + NEAR * 0.5) { a.dives = false; a.timer = between(0.9, 1.8); a.angle = null; }
      if (a.dives) return control(a, dt, turnTo(a.rot, at), 1);
      a.angle ??= Math.atan2(a.y - foe.y, a.x - foe.x);
      if (d < row.distance * 2.5) a.angle += a.side * dt * 1.9;
      const wide = foe.r + row.distance * (1.4 + 0.4 * Math.sin(stage.time * 2.3 + a.sway));
      return fly(a, dt, { x: foe.x + Math.cos(a.angle) * wide, y: foe.y + Math.sin(a.angle) * wide, vx: foe.vx, vy: foe.vy });
    },
    runs(a, foe, dt, row, at, d) {
      if (a.away > 0) { a.away -= dt; return leave(a, foe, dt, d, row); }
      const closing = Math.max(0, ((a.vx - foe.vx) * (foe.x - a.x) + (a.vy - foe.vy) * (foe.y - a.y)) / (d || 1));
      if (!a.moves.now && d < a.r + foe.r + NEAR + closing * SOON) {
        a.side = Math.random() < 0.5 ? -1 : 1;
        a.away = (row.distance + 60) / Math.max(80, row.push / Math.max(0.2, row.drag)) + between(0.2, 0.7); a.out = at + a.side * between(0.9, 1.7);
        if (Math.random() < row.dodge) show(a, 'roll', a.side);
        return leave(a, foe, dt, d, row);
      }
      const turn = turnTo(a.rot, at);
      if (Math.abs(turn) > TURNS && d > 90) show(a, 'loop', Math.sign(turn));
      else if (d > row.sight && Math.abs(turn) < 0.25 && can(a, 'dash')) go(a, 'dash');
      return control(a, dt, turn, Math.abs(turn) < 1 ? 1 : 0.4);
    },
    circle(a, foe, dt, row, at, d) {
      if ((a.timer -= dt) <= 0) { a.side = -a.side; a.timer = between(1.8, 4); if (Math.random() < row.dodge) show(a, 'roll', a.side); }
      const far = foe.r + row.distance, from = Math.atan2(a.y - foe.y, a.x - foe.x) - a.side * (d < far * 1.6 ? 0.55 : 0);   // its own right is the way back around the foe
      return fly(a, dt, { x: foe.x + Math.cos(from) * far, y: foe.y + Math.sin(from) * far, vx: foe.vx * 0.7, vy: foe.vy * 0.7, face: at, look: d < far * 1.8 });
    },
    sniper(a, foe, dt, row, at, d) {
      if (a.away > 0) { a.away -= dt; return leave(a, foe, dt, d, row); }
      if (d < row.distance * 0.45) { a.away = between(1, 1.8); a.out = at + Math.PI + between(-0.5, 0.5); return leave(a, foe, dt, d, row); }
      const from = Math.atan2(a.y - foe.y, a.x - foe.x) - a.side * (a.steady ? 0 : 0.14), far = foe.r + Math.max(row.distance * 0.8, Math.min(row.distance, d));
      return fly(a, dt, { x: foe.x + Math.cos(from) * far, y: foe.y + Math.sin(from) * far, loose: 12, pace: 90, face: at, look: d < far * 1.5 });
    },
    push(a, foe, dt, row, at, d) {
      if ((a.timer -= dt) <= 0) { a.side = -a.side; a.timer = between(3, 6); }
      const far = foe.r + a.r + row.distance * (0.6 + 0.4 * Math.sin(stage.time * 0.5 + a.sway)), from = Math.atan2(a.y - foe.y, a.x - foe.x) - a.side * 0.12;
      return fly(a, dt, { x: foe.x + Math.cos(from) * far, y: foe.y + Math.sin(from) * far, loose: 10, face: at, look: true });
    }
  };
  return {
    // One step of the fight, returns how much it turns
    attack(a, foe, dt) {
      const row = rowOf('enemies', a.enemy), [at, d] = target(a, foe);
      if (!a.fled && a.health < a.most * row.flees / 100) { a.fled = true; a.flee = between(...FLEE); if (can(a, 'dash') && Math.abs(turnTo(a.rot, at)) > 1.5) go(a, 'dash'); }
      if (a.flee > 0) {
        a.flee = Math.max(0, a.flee - dt); a.out = at + Math.PI + a.side * 0.3;
        if (Math.abs(turnTo(a.rot, a.out)) > TURNS && can(a, 'loop')) go(a, 'loop', a.side);
        return leave(a, foe, dt, d, row);
      }
      return (styles[row.style] ?? styles.runs)(a, foe, dt, row, at, d);
    },
    shoot(a, foe, dt) {
      const row = rowOf('enemies', a.enemy), [at, d] = target(a, foe), ready = Math.abs(turnTo(a.rot, at)) < AIM && d < row.sight + foe.r && a.moves.now !== 'loop' && a.moves.now !== 'roll' && !a.flee;
      a.steady = ready ? a.steady + dt : 0;
      if (!ready || stage.time < a.calm || a.steady < (STEADY[row.style] ?? 0)) return;
      a.marks.forEach((m, i) => {
        if (m.name !== 'muzzle' || stage.time < (a.ready.get(i) ?? 0)) return;
        const w = weaponAt(m);
        a.ready.set(i, stage.time + w.every / row.firing * between(0.9, 1.15));
        shootFrom(a, m, w, fire, stage.fx.play, { damage: (w.damage ?? 10) * row.damage * (a.power ?? 1) }, a.moves.at(m.x, m.y));
        if (row.style === 'sniper') { a.steady = 0; a.side = Math.random() < 0.5 ? -1 : 1; }
      });
    }
  };
}
