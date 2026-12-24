// The player's ship under the controls of a stage: flying, maneuvers (moves.js), shooting from its own guns and the shockwave. Used by Fly in the Ships view (flight.js) and by the game (game/view.js).
// All its numbers are in the Database (data/)
import { createPool, effectOf, makeSprite, onTable, place as jump, rowOf, spriteOf, wholeSprite } from 'engine';
import { craftAhead, drawCraft, moveShot, shootFrom } from './craft.js';
import { settings } from '../ui/data.js';
import { createEngineSound, engineSounds } from './engine-sound.js';
import { createGuard } from './guard.js';
import { tuned } from './levels.js';
import { createLight, lightSounds } from './light.js';
import { createMoves } from './moves.js';
import { sizeRow } from './sizes.js';
import { flightWith, lightness, statsOf } from './stats.js';
import { effectAt, effectsOf, isRocket, weaponAt } from './weapons.js';

// For createStage2d
export const ACTIONS = { fire: ['Space', 'Mouse0', 'Pad7', 'Pad0'], rocket: ['KeyF', 'Mouse2', 'Pad6', 'Pad2'], wave: ['KeyQ', 'Pad3'], mine: ['KeyR', 'Pad4'], reload: ['KeyC', 'Pad11'], light: ['KeyV'], build: ['KeyB', 'Pad9'], scan: ['KeyT', 'Pad8'], move: ['ShiftLeft', 'ShiftRight', 'KeyE', 'Pad5', 'Pad1'] };

// Steering with the mouse: how eagerly the nose goes after the pointer, how much faster than with keys, the push of side thrusters (A and D) against the engines, and how far the pointer has to move (px of the view) before the ship turns to it again after a half loop
const EAGER = 4.5, QUICK = 1.5, SIDE = 0.55, MOVED = 12;
const RESERVE = 0.45;   // push of the engines without fuel near the base
const LOOSE = 0.3;   // drag of a ship without power against the usual one
const SLOW = 0.4;   // weapons that wait at least this long between shots show it in the HUD, the waiting of faster ones would only flicker

export const shade = dim => '#' + [1, 0.97, 1.1].map(k => Math.round(Math.min(255, 255 * (1 - dim) * k)).toString(16).padStart(2, '0')).join('');

// id = of its sprite, every pilot has one of its own. onWave(x, y, row of the ability) = the shockwave went off. onLight(what) = light speed, see light.js
// can(id) = does the ship have the ability: 'dash', 'light', 'guard', 'shockwave' (game/owned.js), and can it do the maneuver: 'roll', 'loop' (trained() in levels.js). Without it the ship has all of them
// level(id) = levels of abilities and tools, 1 to 3 (levels.js)
// ahead = what is in the way of the ship (guard.js), without it there is no crash guard
// reserve() = may it fly slowly without fuel?
// zoom() = the usual zoom of the camera, 1 without it
// supplies = from supplies.js, the ship then burns fuel and uses up ammo. Without them it has no end of both
// A stage calls update and draw, the ship has to be chosen first
export function createPilot(stage, id = 'flown-ship', { onWave, onLight, ahead, supplies, reserve = () => false, can = () => true, level = () => 1, zoom } = {}) {
  const ship = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, rot: -Math.PI / 2, prot: -Math.PI / 2, sprite: id, thrust: 0, lit: 0, hurt: 0, spin: 0, adrift: false, dim: 0, size: 1, heavy: 1, agile: 1, voice: 1, marks: [] }, shots = createPool();
  let marks = [], nose = 0, hull = null, fly = null, shock = null, ready = new Map(), wave = 0, left = null, shot = { bullets: -1, rockets: -1 }, asked = new Set(), parts = {}, stats = null, extra = 0, whole = false;   // left: where the pointer was when a half loop began. whole: a dash asked by a button lasts as long as it can, extra: weight added in the debug menu
  const now = id => tuned(id, level(id));   // the row of an ability at the level of the ship
  const moves = createMoves(ship, { rowFor: id => id === 'dash' ? now('dash') : rowOf('moves', id) }), engine = createEngineSound(ship), light = createLight(ship, stage, { tell: onLight, watch: () => api.watch(false), rowNow: () => now('light'), zoom }), place = ({ x, y }) => moves.at(x, y);
  const guard = ahead ? createGuard(ship, stage, { ahead, noseAt: () => api.noseAt(), rowNow: () => now('guard') }) : null;
  stage.track(shots);
  stage.sfx.prepare(engineSounds);   // long ones, ready before the first flight
  onTable(() => { if (hull) tune(false); });

  // The numbers of the ship and its ability, read again after every change in the Database
  function tune(fresh) {
    stats = statsOf(hull, parts, level);
    if (supplies && stats) supplies.fit(stats, fresh);
    ship.burst = stats?.boost ?? 0;
    const { scale = 1, weight = 1, turn = 1 } = sizeRow(hull) ?? {};
    Object.assign(ship, { size: scale, heavy: weight, agile: Math.sqrt(turn), voice: scale ** -0.35 });   // a large ship pushes others away, its maneuvers are slower and shorter and its engines sound deeper
    weigh(); shock = now('shockwave');
    stage.sfx.prepare([...engineSounds, ...lightSounds(), ...effectsOf(marks).map(id => effectOf(id)?.sound)]);
  }
  function weigh() { ship.light = lightness(stats, (stats?.mass ?? 0) + extra); fly = flightWith(hull, stats, ship.light); }
  const top = () => fly.push / Math.max(0.2, fly.drag);
  // All guns or all rockets whose time has come
  function fire(rockets, { fx, camera, time }) {
    const kind = rockets ? 'rockets' : 'bullets', all = marks.map((m, i) => ({ m, i })).filter(({ m }) => m.name === 'muzzle' && isRocket(m) === rockets).map(o => { const w = weaponAt(o.m); return { ...o, w, uses: w.uses ?? 1 }; });
    if (supplies && all.length && !all.some(o => supplies.has(kind, o.uses))) return supplies.click(kind);
    for (const { m, i, w, uses } of all) if (time >= (ready.get(m.path + '/' + i) ?? 0) && (!supplies || supplies.take(kind, uses))) shoot(m, i, w, fx, camera);
  }
  function shoot(m, i, w, fx, camera) {
    shot[isRocket(m) ? 'rockets' : 'bullets'] = stage.time;
    ready.set(m.path + '/' + i, stage.time + w.every);
    shootFrom(ship, m, w, shots, fx.play, {}, place(m));
    if (w.kick) camera.shake(w.kick);
  }
  // How much the ship turns to the pointer, -1 to 1. Not when the pointer is over the ship, and after a half loop, which ends with the back to it, only once the mouse moves
  function toPointer({ x, y }, input) {
    if (moves.now === 'loop') left ??= { x: input.x, y: input.y };
    else if (left && Math.hypot(input.x - left.x, input.y - left.y) > MOVED) left = null;
    if (left || Math.hypot(x - ship.x, y - ship.y) < ship.r * 0.6) return 0;
    const d = Math.atan2(y - ship.y, x - ship.x) - ship.rot;
    return Math.max(-1, Math.min(1, Math.atan2(Math.sin(d), Math.cos(d)) * EAGER));
  }
  const own = (id, state) => can(id) ? state : null;
  const api = {
    body: ship, shots, light,   // a game removes the shots that hit something
    // Where the tip of its nose is in the world: [x, y]
    noseAt: () => place({ x: nose, y: 0 }),
    // The end of the ship, where its engines are
    tailAt: () => place({ x: -nose, y: 0 }),
    get move() { return light.flying ? 'light' : moves.now; },
    // A blow: it ends the maneuver and turns the ship, spin in rad/s. adrift (no power) is set by the game, dim = how dark the ship is
    knock(spin) { light.cancel(); guard?.end(); moves.stop(); ship.spin = spin; },
    // For the HUD and the list of controls, the maneuvers, the dash, light speed, the crash guard, the shockwave, guns, rockets and the scanner: { on: in use now, wait: 1 to 0 until it can be used again, off: it cannot be used }, null = the ship does not have it
    get abilities() {
      const time = stage.time;
      function weapon(rockets) {
        const kind = rockets ? 'rockets' : 'bullets', reload = supplies ? stage.data['reload_' + kind] : 0;
        const all = marks.map((m, i) => ({ m, i })).filter(({ m }) => m.name === 'muzzle' && isRocket(m) === rockets).map(({ m, i }) => ({ w: weaponAt(m), next: ready.get(m.path + '/' + i) ?? 0 }));
        if (!all.length) return null;
        const slow = Math.min(...all.map(({ w, next }) => w.every < SLOW ? 0 : Math.max(0, (next - time) / w.every)));
        return { on: time - shot[kind] < 0.15, wait: reload ? 1 - reload : slow, off: !!supplies && !reload && !all.some(({ w }) => supplies.has(kind, w.uses ?? 1)) };
      }
      return {
        nitro: own('dash', { on: moves.now === 'dash', wait: moves.wait('dash', time), off: !!supplies && !supplies.hasFuel, uses: moves.uses('dash', time) }),
        roll: own('roll', { on: moves.now === 'roll', wait: moves.wait('roll', time) }), loop: own('loop', { on: moves.now === 'loop', wait: moves.wait('loop', time) }),
        light: own('light', { ...light.state, off: !!supplies && !supplies.hasFuel }),
        guard: own('guard', guard && { ...guard.state, off: !!supplies && !supplies.hasFuel }),
        pulse: own('shockwave', { on: ship.lit > 0, wait: Math.max(0, Math.min(1, (wave - time) / shock.every)), off: false }),
        cannon: weapon(false), rockets: weapon(true),
        scan: Object.values(parts).some(id => spriteOf(id)?.part === 'scanner') ? { on: false, wait: 0 } : null
      };
    },
    // Its weight in tons, which can be set until the ship changes, and the speed it reaches by itself
    get weight() { return (stats?.mass ?? 0) + extra; },
    set weight(t) { extra = t - (stats?.mass ?? 0); weigh(); },
    get top() { return top(); },
    // Levels have changed: its numbers are read again
    retune() { if (hull) tune(false); },
    // Changes the ship, it flies on from where it is. fresh = false: the same ship with other parts, not refilled
    ship(sprite, fitted, fresh = true) { const s = wholeSprite(ship.sprite, sprite.name, sprite, fitted); makeSprite(s); moves.look(s); moves.paint(sprite); craftAhead(stage, s); marks = ship.marks = s.marks; nose = s.w / 2 - 1; ship.r = Math.max(s.w, s.h) * 0.4; hull = sprite.id; parts = fitted; extra = 0; ready.clear(); tune(fresh); },
    // Its hull and parts, as in builds
    get build() { return { id: hull, hull, parts }; },
    // A new start: the ship stands at a place, nothing of what it did before is left
    enter(x, y) { jump(ship, x, y, -Math.PI / 2); Object.assign(ship, { vx: 0, vy: 0, bx: 0, by: 0, thrust: 0, hurt: 0, spin: 0 }); left = null; light.reset(); guard?.reset(); engine.reset(); shots.clear(); asked.clear(); },
    // The camera follows it. now = false: it flies there from where it is
    watch(now = true) { stage.camera.follow(ship, { smooth: 7, lead: 0.12, now }); },
    // In a film somebody else flies it (game/execution.js), only what it left behind fades
    rest(dt) { ship.lit = ship.hurt = 0; moves.trace(dt, 0, 0); for (const s of shots) shots.remove(s); },
    // 'rocket', 'wave', 'light', 'roll', 'dash' or 'loop', for buttons on the screen
    ask: what => asked.add(what),
    update(dt, { input, fx, camera, time }) {
      Object.assign(ship, { px: ship.x, py: ship.y, prot: ship.rot });
      const stick = input.fingers.find(f => f.stick === 'move') && input.move;   // a finger: the ship turns to where it points
      const sides = input.down('right') - input.down('left'), mouse = !stick && !!settings.mouse && input.way === 'mouse' && (input.x || input.y) ? input.pointer : null;   // an input without a pointer is somebody else flying the ship, or the mouse is needed for something else
      let turn = sides, push = +input.down('up'), slide = 0;
      if (mouse) { turn = toPointer(mouse, input); slide = sides; }
      if (stick) { const d = Math.atan2(stick.y, stick.x) - ship.rot; turn = Math.max(-1, Math.min(1, Math.atan2(Math.sin(d), Math.cos(d)) * 4)); push = Math.hypot(stick.x, stick.y); }
      const dead = supplies && !supplies.hasFuel, quick = ['roll', 'dash', 'loop'].find(id => asked.delete(id));   // without fuel it only drifts and turns
      ship.cold = dead;
      if (dead) { const k = reserve() ? RESERVE : 0; push *= k; slide *= k; ship.cold = !k; }
      if ((input.hit('light') || asked.delete('light')) && can('light') && (!dead || light.phase)) light.ask();
      const swift = light.step(dt, { turn, brake: input.down('down') && !stick, fuel: !dead, top: top() }), fast = swift !== null;   // at light speed there is nothing else to do
      if (guard?.watch(can('guard') && !dead && !fast && !ship.adrift && (!moves.now || moves.now === 'dash' && !guard.on || moves.now === 'roll' && guard.on))) moves.stop();   // a dash or a half loop is the pilot's own way out
      if (quick === 'dash') whole = true;
      ship.held = input.down('move') || whole && moves.now === 'dash' || quick === 'dash';
      if (whole && !quick && !moves.now) whole = false;
      if (fast) { asked.clear(); push = 1; slide = 0; }
      moves.ask({ key: !dead && !fast && input.hit('move'), side: mouse ? sides : Math.abs(turn) > 0.4 ? Math.sign(turn) : 0, back: input.down('down') && !stick, asked: dead ? undefined : quick, can }, time);
      turn = fast ? swift : turn * moves.steer;
      ship.rot += (turn * fly.turn * (mouse && !fast ? QUICK : 1) + ship.spin) * dt;
      ship.spin *= Math.exp(-dt * (ship.adrift ? 0.5 : 4));
      ship.thrust += (push - ship.thrust) * Math.min(1, dt * 9);
      const slow = Math.exp(-(fly.drag * (ship.adrift ? LOOSE : 1) + (input.down('down') && !stick && !moves.now ? fly.brake : 0)) * dt);
      if (moves.now) slide = 0;
      const c = Math.cos(ship.rot), s = Math.sin(ship.rot), aside = slide * SIDE, lean = Math.max(-1, Math.min(1, turn + slide * 0.8));
      if (!fast) { ship.bx = (ship.bx + (c * push - s * aside) * fly.push * dt) * slow; ship.by = (ship.by + (s * push + c * aside) * fly.push * dt) * slow; }
      guard?.hold(dt);
      const speed = moves.step(dt, lean, stage);
      supplies?.burn((fly.burn ?? 1) * (fast ? now('light').fuel : moves.now ? rowOf('moves', moves.now).fuel : Math.max(push, Math.abs(aside))) * dt);
      if (moves.now === 'dash') ship.thrust = 1;
      ship.x += ship.vx * dt; ship.y += ship.vy * dt;
      if (moves.boosting) fx.hold('boost', 'boost-loop', { x: ship.x, y: ship.y, vol: 0.5, rate: 1.25, anywhere: true });
      light.after(dt);
      moves.trace(dt, turn, fast ? 0 : speed);
      engine.update(dt, { engines: marks.filter(m => m.name !== 'muzzle').map(effectAt).filter(Boolean), push, turn: lean, speed, top: top() }, stage);
      ship.lit = Math.max(0, ship.lit - dt * 4); ship.hurt = Math.max(0, ship.hurt - dt * 6);

      const over = moves.now === 'loop' || fast, want = { gun: !over && (input.down('fire') || !!input.aim), rocket: !over && (input.down('rocket') || asked.delete('rocket')) };   // no shooting upside down and at light speed
      if (input.hit('reload')) supplies?.reload();
      if (want.gun) fire(false, { fx, camera, time });
      if (want.rocket) fire(true, { fx, camera, time });
      supplies?.update(dt);
      for (const m of marks) {
        if (m.name !== 'muzzle' && ship.thrust > 0.05 && effectAt(m)) { const [x, y] = place(m); fx.stream(effectAt(m), x, y, dt * ship.thrust, { angle: ship.rot, vx: ship.vx, vy: ship.vy, scale: ship.size ** 0.7, quiet: true }); fx.animate(m.name, x, y, ship.thrust); }
      }
      if ((input.hit('wave') || asked.delete('wave')) && can('shockwave') && !fast && time >= wave) {
        wave = time + shock.every; ship.lit = 1;
        if (effectOf(shock.effect)) fx.play(shock.effect, ship.x, ship.y, { vx: ship.vx, vy: ship.vy, scale: shock.radius / Math.max(1, rowOf('abilities', 'shockwave').radius) });
        camera.shake(shock.kick);
        onWave?.(ship.x, ship.y, shock);
      }
      for (const s of shots) {
        moveShot(s, dt, fx.stream);
        if (s.life <= 0 || !camera.sees(s.x, s.y, 80)) shots.remove(s);
      }
    },
    // gone = without the ship itself, it has just exploded
    draw(g, alpha, { time, particles }, gone = false) {
      g.layer('particles'); particles.draw(g);
      g.layer('shots'); for (const s of shots) g.object(s, alpha);
      g.layer('trails'); moves.drawTrails(g, alpha);
      if (gone) return;
      light.draw(g, ship.px + (ship.x - ship.px) * alpha, ship.py + (ship.y - ship.py) * alpha, ship.prot + (ship.rot - ship.prot) * alpha);
      g.layer('ship');
      drawCraft(g, ship, alpha, time, { flash: Math.max(ship.lit, ship.hurt) * 0.8, flashColor: ship.hurt > ship.lit ? '#ff8a70' : '#7af0a4', tint: ship.dim ? shade(ship.dim) : undefined }, moves.pose(alpha));
    }
  };
  return api;
}
