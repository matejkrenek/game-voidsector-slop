// The first steps of a new player: one short lesson at a time over the bottom of the picture, only when what it teaches is of use, and gone as soon as the player has done it. Who does something before it is taught never sees the lesson.
// The words and their order are in data/lessons.js, here is when each one fits (`when`) and what counts as learned (`done`). Lessons that only say something have `time`, seconds after which they are read; `long` = after so many seconds it gives up, because the thing is not needed to go on. `fight` = also with an enemy around, `soon` = it does not wait until another one is learned.
// The switch Nápověda in the settings (settings.hints) turns them off. What has been learned is saved with the game; games saved before there were lessons know everything.
// The HUD, the dock and the build mode read data.lesson: null | { keys: [[key, text]], text, more, way: null | { angle, far: px }, done: it has just been learned, t: seconds it is there, fade: 0 to 1 }, drawn by ui/lesson.js
import { rowOf } from 'engine';
import { lessons } from '../data/lessons.js';
import { settings } from '../ui/data.js';
import { tr } from '../lang/index.js';

const PAUSE = 1.6, AGAIN = 0.3, PRAISE = 1.1, IN = 0.25, OUT = 0.4;   // seconds between two lessons, after one that only stopped to fit, for which a finished one is lit, in which one comes and goes
const LOOK = 0.3, SEEN = 1400, DANGER = 440;   // seconds between looks for ore, how far it is looked for and how near an enemy is a fight (px)
const FLOWN = 260, BRAKED = 0.4, HURT = 0.5, LOW = 0.45, HOT = 0.35;   // px and seconds that count as learned, parts of the hull, fuel and heat
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// free() = the ship is in the hands of the player, level() = of the mining beam
export function createLessons(stage, pilot, { free, base, field, targets, blueprints, salvage, level }) {
  const { data, input, sfx } = stage, ship = pilot.body;
  let known = new Set(), now = null, t = 0, praise = 0, leaves = 0, wait = 0, look = 0, ore = null, did = {};   // now: the lesson that is shown, t: for how long, praise and leaves: what is left of its end. ore: the nearest stone to mine, { angle, far, near }. did: what the player has done so far, what can be told only over some time
  const can = id => !!data.abilities?.[id], based = () => base.built, knows = id => known.has(id);
  const held = () => stage.ui.screen === 'build' ? data.build.items[data.build.at]?.kind : undefined;   // what is picked in the build mode
  const full = () => data.max_cargo > 0 && data.cargo >= data.max_cargo;
  const empty = () => ['cannon', 'rockets'].some((id, i) => can(id) && !(data[['bullets', 'rockets'][i]] >= 1) && data['spare_' + ['bullets', 'rockets'][i]] >= 1), loading = () => data.reload_bullets > 0 || data.reload_rockets > 0;
  const RULES = {
    reload: { fight: true, soon: true, when: empty, done: loading },
    fire: { fight: true, soon: true, when: () => can('cannon'), done: () => can('cannon') && data.abilities.cannon.on },
    rockets: { fight: true, soon: true, when: () => can('rockets'), done: () => can('rockets') && data.abilities.rockets.on, long: 20 },
    roll: { fight: true, soon: true, when: () => can('roll'), done: () => pilot.move === 'roll', long: 14 },
    loop: { fight: true, when: () => can('loop'), done: () => pilot.move === 'loop', long: 12 },
    sun: { soon: true, when: () => data.heat?.value > HOT, time: 5 },
    repair: { soon: true, when: () => based() && data.hp < data.max_hp * HURT, time: 7 },
    fuel: { soon: true, when: () => knows('mine') && data.fuel < data.max_fuel * LOW, time: 7 },
    cargo: { soon: true, when: () => based() && full(), time: 7 },
    fly: { when: () => true, done: () => did.flown > FLOWN },
    brake: { when: () => true, done: () => did.braked > BRAKED, long: 12 },
    seek: { when: () => !!ore && !ore.near, done: () => did.mined },
    mine: { when: () => !!ore?.near, done: () => did.mined },
    zoom: { when: () => input.way === 'mouse' && !data.surface, done: () => did.zoomed, long: 12 },
    gather: { when: () => knows('mine') && !base.at && !data.goal?.ready, done: () => !!base.at, time: 8 },
    build: { when: () => !!data.goal?.ready || !base.at && full(), done: () => !!base.at },   // a hold full of the wrong ore is enough, the rest is brought to the outline
    deliver: { when: () => !!base.at && !based(), done: based },
    core: { when: () => !base.at, done: () => !!base.at },
    outline: { when: () => base.waits && !based(), done: based, time: 6 },
    exit: { when: () => knows('core') && !based(), done: () => did.exit, long: 20 },
    choose: { when: () => based() && !held(), done: () => based() && !!held() },
    room: { when: () => based() && held() === 'room', done: () => did.room, long: 25 },
    corridor: { when: () => held() === 'corridor', time: 9 },
    demolish: { when: () => held() === 'demolish', time: 7 },
    supply: { when: () => based() && base.waits, time: 7 },
    camera: { when: () => knows('room'), done: () => did.camera, long: 10 },
    rooms: { when: () => based() && !!data.step?.text.includes('[B]'), done: () => did.rooms, long: 20 },
    land: { when: based, done: () => did.docked },
    pick: { when: () => !data.dock?.panel, done: () => did.shut && !!data.dock?.panel },
    next: { when: () => !!data.step && !data.dock?.panel, time: 7 },
    pin: { when: () => data.pin === tr('PŘIPNOUT'), done: () => data.pins?.length > 0, long: 9 },
    leave: { when: () => !data.dock?.panel && knows('next'), done: () => did.left },
    scan: { when: () => can('scan'), done: () => did.scanned, long: 30 },
    fragments: { when: () => knows('scan'), done: () => did.fragment, time: 9 },
    archive: { when: () => knows('scan'), done: () => did.archive, long: 10 },
    dash: { when: () => can('nitro'), done: () => pilot.move === 'dash', long: 20 },
    pulse: { when: () => can('pulse'), done: () => can('pulse') && data.abilities.pulse.on, long: 20 },
    light: { when: () => can('light'), done: () => pilot.move === 'light', long: 20 },
    guard: { when: () => can('guard'), time: 7 },
    wreck: { when: () => field.offers && field.salvages, done: () => salvage.cuts > 0, long: 25 },
    trader: { when: () => !!data.trader?.near, done: () => did.traded, long: 20 },
    planet: { when: () => data.visit === tr('NAVŠTÍVIT'), done: () => data.surface, long: 15 },
    low: { when: () => data.depth === tr('NÍŽ'), done: () => data.depth === tr('VÝŠ'), long: 20 },
    chart: { when: () => !!data.chart && !data.boss, time: 7 },
    zones: { when: () => Number(data.zone?.id) >= 2 && !data.zone.said, time: 8 }
  };
  // The nearest asteroid with ore that the beam of the ship cuts
  function find() {
    const tough = id => (rowOf('materials', id)?.beam ?? 1) > level(), all = field.ores(ship.x, ship.y, SEEN).filter(o => o.stones?.some(s => s.material && !tough(s.material)));
    const one = all.reduce((best, o) => !best || far(o, ship) - o.r < far(best, ship) - best.r ? o : best, null);
    if (!one) return null;
    const gap = Math.max(0, far(one, ship) - one.r - ship.r);
    return { angle: Math.atan2(one.y - ship.y, one.x - ship.x), far: gap, near: gap < rowOf('tools', 'beam').reach * (ore?.near ? 1.8 : 1) };
  }
  function watch(dt, screen) {
    if (screen === 'hud' && free()) {
      if (ship.thrust > 0.3) did.flown = (did.flown ?? 0) + Math.hypot(ship.vx, ship.vy) * dt;
      if (input.down('down') || settings.mouse && (input.down('left') || input.down('right'))) did.braked = (did.braked ?? 0) + dt;
      if (did.docked) did.left = true;
      if (!data.surface && (input.wheel || input.hit('closer') || input.hit('farther'))) did.zoomed = true;
    }
    if (screen === 'build') {
      const { length } = base.roles;
      if (based()) { did.rooms = true; if (did.held === 'room' && length > (did.count ?? length)) did.room = true; }
      did.count = length; did.held = held();
      if (input.wheel || input.move.x || input.move.y) did.camera = true;
    } else { did.count = undefined; if (base.at) did.exit = true; }
    if (screen === 'dock') { did.docked = true; if (!data.dock?.panel) did.shut = true; } else did.shut = false;   // the list of the core opens by itself
    if (screen === 'trade') did.traded = true;
    if (screen === 'archive') did.archive = true;
    if (data.scan?.web) did.scanned = true;
    did.danger = data.surface ? !!data.boss : targets.pool.list.some(e => !e.dead && far(e, ship) < DANGER + e.r);
    if ((look -= dt) > 0) return;
    look = LOOK;
    if (!knows('fragments')) { const { partly, waiting } = blueprints.lists; if (partly.length + waiting.length) did.scanned = did.fragment = true; }
    ore = data.surface || knows('mine') ? null : find();
  }
  // How it looks for the way the player holds the game. null = there is nothing to say there
  function words(l) {
    const { way } = input;
    if (way === 'touch') return l.touch && { keys: [], text: tr(l.touch.text ?? l.text), more: l.touch.text ? '' : tr(l.more ?? '') };
    const keys = (!settings.mouse && l.steer || l.keys || []).map(([key, text, pad]) => [tr(way === 'pad' && pad || key), tr(text)]);
    return { keys, text: tr(l.text ?? ''), more: way === 'pad' && ['fire', 'rockets'].includes(l.id) ? '' : tr(l.more ?? '') };
  }
  const fits = (l, screen) => (l.on ?? 'hud') === screen && (screen !== 'hud' || free() && !data.goal?.tow && (!did.danger || RULES[l.id].fight)) && !!RULES[l.id].when() && !!words(l);
  const next = screen => lessons.find(l => !known.has(l.id) && fits(l, screen)) ?? null;
  const learn = id => known.add(id);
  function show() {
    const text = now && words(now);
    data.lesson = text ? { ...text, way: now.id === 'seek' && ore && !praise ? ore : null, done: praise > 0, t, fade: Math.min(1, t / IN) * (praise ? Math.min(1, praise / OUT) : leaves ? leaves / OUT : 1) } : null;
  }
  return {
    get state() { return [...known]; },
    // was = what a saved game knows, undefined = a game saved before there were lessons
    reset(was = lessons.map(l => l.id)) { known = new Set(was); now = ore = null; did = {}; t = praise = leaves = look = 0; wait = PAUSE; data.lesson = null; },
    // Ore has got into the hold
    mined() { did.mined = true; },
    // Once in a step, on every screen of the game
    update(dt, screen) {
      if (known.size >= lessons.length && !now) { data.lesson = null; return; }
      watch(dt, screen);
      for (const l of lessons) {
        const rule = RULES[l.id];
        if (known.has(l.id) || !rule.done?.()) continue;
        learn(l.id);
        if (now === l && !leaves) { praise = PRAISE; if (settings.hints) sfx.play('tick', { vol: 0.7 }); }
      }
      if (!settings.hints) { now = null; data.lesson = null; return; }
      if (!now) {
        if ((wait -= dt) > 0) return;
        now = next(screen);
        t = praise = leaves = 0;
        return show();
      }
      t += dt;
      const { time, long } = RULES[now.id], end = praise || leaves;
      if (praise) praise = Math.max(0, praise - dt);
      else if (leaves) leaves = Math.max(0, leaves - dt);
      else if (!fits(now, screen) || !RULES[now.id].soon && RULES[next(screen).id].soon) leaves = OUT;   // it comes back once it is of use again
      else if (t > (time ?? long ?? Infinity)) { learn(now.id); leaves = OUT; }
      if (end && !praise && !leaves) { wait = known.has(now.id) ? PAUSE : AGAIN; now = null; }
      show();
    }
  };
}
