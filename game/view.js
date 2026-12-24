// The Game view: the name of the studio (studio.js), the menu and settings with a fight behind them, and the game. A new game begins with a film (opening.js), then the player flies a random bare ship (start.js), whose abilities are found one by one (owned.js, blueprints.js, scanner.js), Continue in the menu goes on with the saved one (save.js). So far the game is flying through endless space, mining what is there (field.js) and building a base to dock in (base.js), where the ship is supplied (dock.js). Everything is built in the build mode (builder.js). A destroyed ship begins again in the base, without one the game is over. The debug menu adds enemies and allies, small enemies live a life of their own (targets.js, hunt.js).
// Esc in the game opens its menu: the game goes on behind it, dark and without controls. It has statistics (tally.js), and settings and controls open from there too.
// Level and experience in the HUD are samples, the rest is real. Enemies from the debug menu hurt the ship (player.js)
import { SCREENS, SITUATIONS, createStage2d, dev, openDialogues, openTables, partsOf, picture, rowOf, rowsOf, spriteOf } from 'engine';
import { biomeName, named, rarityName } from '../data/names.js';
import { soundFolders } from '../sound/sounds.js';
import { pictureOf, waresOf, wareName } from '../data/wares.js';
import { GREEN } from '../ui/look.js';
import { effectsVolume, musicVolume, onSetting, settings, uiVolume } from '../ui/data.js';
import { hullOf, randomBuild } from '../ships/build.js';
import { blastRows, blastSounds, createBlasts } from '../ships/blast.js';
import { guardRow } from '../ships/guard.js';
import { lookRows } from '../ships/light-looks.js';
import { ACTIONS, createPilot } from '../ships/pilot.js';
import { AMMO, createSupplies } from '../ships/supplies.js';
import { READY, createBackground } from '../space/background.js';
import { createActions } from './actions.js';
import { createAhead } from './ahead.js';
import { createAllies } from './allies.js';
import { IDLE, createBase } from './base.js';
import { blueprintName, createBlueprints } from './blueprints.js';
import { createBuilder } from './builder.js';
import { createDock } from './dock.js';
import { createSites } from './sites.js';
import { createCrash } from './crash.js';
import { createDebug } from './debug.js';
import { createDecor } from './decor.js';
import { createMenuScene } from './menu-scene.js';
import { createExecution } from './execution.js';
import { CELL, createField } from './field.js';
import { createFactory, lineKey } from './factory.js';
import { createFinds } from './finds.js';
import { createSalvage } from './salvage.js';
import { createGates } from './gates.js';
import { createWorkshop } from './workshop.js';
import MERCHANTS, { KINDS } from '../data/merchants.js';
import { createMarket } from './market.js';
import { createMerchants } from './merchants.js';
import { createMood } from './mood.js';
import { createOwnScene } from './own-scene.js';
import { ABILITIES, TOOLS, abilityName, createOwned } from './owned.js';
import { TOP as HIGHEST, atPart, levelOf, lineOf, trained, tuned } from '../ships/levels.js';
import { createPlayer } from './player.js';
import { createDrive } from './drive.js';
import { createDuties } from './duties.js';
import { createEnding } from './ending.js';
import { NAMES, PITCH, createOpening } from './opening.js';
import { createRadio } from './radio.js';
import { createRescue } from './rescue.js';
import { TOP, createRobots } from './robots.js';
import { createSave } from './save.js';
import { createArchive } from './archive.js';
import { createArena } from './arena.js';
import { createLairs } from './lairs.js';
import { createLandmarks } from './landmarks.js';
import { createLodes } from './lodes.js';
import { createChart } from './chart.js';
import { createPins } from './pins.js';
import { createSteps } from './steps.js';
import { createLessons } from './lessons.js';
import { createReadings } from './readings.js';
import { createScanner } from './scanner.js';
import { createSensor } from './sensor.js';
import { createShards } from './shards.js';
import { createSpill } from './spill.js';
import { startShip } from './start.js';
import { createStudio } from './studio.js';
import { createStrongholds } from './strongholds.js';
import { createSuns } from './suns.js';
import { createTalk } from './talk.js';
import { createTally } from './tally.js';
import { createTargets } from './targets.js';
import { createTelemetry, telemetry } from './telemetry.js';
import { createFeedback } from './feedback.js';
import { createAsking } from './asking.js';
import { choose } from '../ui/form.js';
import { createTrade } from './trade.js';
import { createTurrets } from './turrets.js';
import { createVisit } from './visit.js';
import { createWaking } from './waking.js';
import { createZoom } from './zoom.js';
import { decimal, sayingOf, tr } from '../lang/index.js';
import { VERSION } from '../ui/changes.js';

// What is around the start. Its look is in the Sprites view: Space (Behind the menu), Planets and Asteroids
export const SPACE = {
  seed: 1,
  home: { sky: 'menu', planets: [
    { id: 'ice', x: 20, y: -88, depth: 0.1, dim: 0.35 },
    { id: 'jupiter', x: 150, y: 28, depth: 0.14, dim: 0.12 }
  ] },
  belts: [
    { depth: 0.35, count: 10, kinds: ['pebble', 'small', 'small', 'rock'], dim: 0.55, spin: 0.15 },
    { depth: 0.75, count: 5, kinds: ['small', 'rock', 'iron', 'crystal', 'plasma', 'dark', 'boulder'], dim: 0.25, spin: 0.2 }
  ]
};

const USUAL = SCREENS.find(s => s.id === 'hud').music;   // the music of the flight when nothing happens
const VEIL = 0.55, ARCHIVE = 0.85;   // how dark the game is behind its menu, and behind the archive with its pictures
const FADES = 0.45;   // seconds in which the menu goes away after Continue
const AT_HOME = 420;   // how near the base a zone of space does nothing to the ship (px)
const BESIDE = 380;   // how much nearer to a wreck than to the player's buildings the enemy builds (px)
const YOUNG = 15;   // seconds of a new game before it takes the place of the saved one, so that one click in the menu does not lose it
const ASKED = 0.6;   // seconds in which the question about sending data takes no answer, a key that skipped the logo is still down
const STARTS = 2.2;   // seconds between the last stage of the drive and the last film
const SPOKEN = 0.5;   // how loud the music is under a voice on the radio

export function createGameView(root) {
  let background = null, menu = null, own = null, blasts = null, pilot = null, field = null, targets = null, strongholds = null, allies = null, talk = null, player = null, base = null, dock = null, sites = null, turrets = null, sensor = null, blueprints = null, factory = null, workshop = null, duties = null, steps = null, lessons = null, actions = null, finds = null, salvage = null, scanner = null, archive = null, pins = null, suns = null, gates = null, builder = null, execution = null, crash = null, waking = null, opening = null, rescue = null, supplies = null, ahead = null, decor = null, merchants = null, trade = null, ending = null, shards = null, spill = null, drive = null, visiting = null, lairs = null, arena = null, lodes = null, landmarks = null, chart = null, zoom = null, playing = null;   // playing: is the game on, or the menu. null = neither yet
  let aside = false, listed = false;   // the menu of the game is open, or what was opened from it. listed: the archive was opened from there
  let dark = 0, then = null, towed = false;   // black over the picture, then() runs once it is complete
  let song = '', feel = null;   // the situation of the music chosen in the debug menu, '' = by what happens (mood.js)
  let grounded = false;   // the music of a planet plays
  let mood = '', hush = false;   // what played in the last step, was the world silent because the player lies in the dark
  let finished = false, homeward = 0;   // has the player been home already, seconds since the drive is whole and the ship at the base
  let young = 0;   // what is left of YOUNG
  const owned = createOwned(() => pilot?.retune()), robots = createRobots();
  let radio = null, room = 1;   // the music is quieter while somebody speaks on the radio: 1 = as loud as set
  // What the debug menu changes on the ship. text(value) is written next to the slider
  const filled = (id, name) => ({ name, max: () => stage.data['max_' + id], get: () => stage.data[id], set: v => { stage.data[id] = v; }, text: v => `${Math.ceil(v)} / ${stage.data['max_' + id]}` });
  const ammo = (id, name) => ({ name, max: () => stage.data['max_' + id] + stage.data['max_spare_' + id], get: () => stage.data[id] + stage.data['spare_' + id], set: v => { const n = Math.min(v, stage.data['max_' + id]); stage.data[id] = n; stage.data['spare_' + id] = v - n; }, text: v => `${v} / ${stage.data['max_' + id] + stage.data['max_spare_' + id]}` });
  const gauges = [
    filled('hp', tr('Zdraví')), filled('fuel', tr('Palivo')), ammo('bullets', tr('Střelivo')), ammo('rockets', tr('Rakety')),
    { name: tr('Hmotnost'), min: 1, max: () => Math.max(200, pilot.weight), get: () => pilot.weight, set: v => { pilot.weight = v; }, text: v => tr('{0} t, rychlost {1}', decimal(Math.round(v * 10) / 10), Math.round(pilot.top)) },
    { name: tr('Nákladový prostor'), max: () => Math.max(1000, stage.data.max_cargo), get: () => stage.data.max_cargo, set: v => { stage.data.max_cargo = v; }, text: v => `${stage.data.cargo} / ${v}` }
  ];
  function refill() { for (const k of ['hp', 'fuel', ...AMMO.flatMap(k => [k, 'spare_' + k])]) stage.data[k] = stage.data['max_' + k]; }
  const debug = createDebug(root, {
    gauges, refill, unload, materials: () => waresOf().map(w => ({ ...w, name: wareName(w.id) })), ore: w => picture(spriteOf(pictureOf(w))),
    give(id, n) { const to = stage.ui.screen === 'dock' || builder.on && base.busy ? stage.data.store : stage.data; to[id] = (to[id] ?? 0) + n; },   // more than the hold can take is fine here
    biomes: () => rowsOf('biomes').map(b => ({ id: b.id, name: biomeName(b), rarity: b.modular ? null : rowOf('rarities', b.rarity), rare: b.modular ? '' : rarityName(b.rarity) })), biome: toBiome,
    suns: () => named('suns', rowsOf('suns')), sun: id => visit(suns.visit(id)),
    planets: () => named('planets', rowsOf('planets')), planetPicture: id => picture(spriteOf('planets-' + id)), planet: id => { if (stage.ui.screen === 'hud' && !player.dead && !base.busy) field.settle(id); },
    // A copy of the ship blows up in front of it
    blasts: () => named('blasts', blastRows()), blast(kind) { const { body } = pilot, d = body.r * 2 + 34, c = Math.cos(body.rot), s = Math.sin(body.rot); blasts.play({ sprite: body.sprite, r: body.r, rot: body.rot, x: body.x + c * d, y: body.y + s * d, vx: body.vx, vy: body.vy }, { kind, kick: 0.6 }); },
    looks: () => [{ id: '', name: tr('Náhodně') }, ...named('jumps', lookRows())], look: () => pilot.light.look ?? '', setLook(id) { pilot.light.look = id; },
    abilities: () => ABILITIES.map(id => ({ id, name: abilityName(id), on: owned.has(id) })), ability(id) { if (!id) ABILITIES.forEach(owned.add); else if (owned.has(id)) owned.remove(id); else owned.add(id); },
    // Everything on the ship and all it can do one level higher, after the highest one back to the first
    levels() {
      const { build } = pilot, now = owned.level('beam') % HIGHEST + 1;
      for (const id of [...ABILITIES, ...TOOLS]) if (owned.has(id)) owned.set(id, now);
      pilot.ship(hullOf(build.hull), Object.fromEntries(Object.entries(build.parts).map(([path, id]) => [path, lineOf(id) ? atPart(id, now) : id])), false);
    },
    level: () => owned.level('beam'),
    blueprints: () => rowsOf('blueprints').filter(b => !b.start).map(b => ({ id: b.id, name: blueprintName(b), on: blueprints.has(b.id) })), blueprint(id) { if (!id) for (const b of rowsOf('blueprints')) blueprints.learn(b.id); else if (blueprints.has(id)) blueprints.forget(id); else blueprints.learn(id); },
    grant: () => base.grant(), robots: () => robots.load((robots.level + 1) % (TOP + 1)), crew: () => robots.level, outage: () => crash.outage(),
    shard() { const { next } = shards; if (next) shards.give(next.zone); }, ending: () => { if (['hud', 'dock'].includes(stage.ui.screen) && !player.dead) jump(); },
    toShard() { const to = shards.next; if (to && !base.busy && !player.dead) { const a = Math.atan2(-to.y, -to.x), d = to.loose ? 260 : 900; visit({ x: to.x + Math.cos(a) * d, y: to.y + Math.sin(a) * d, rot: a + Math.PI }); } },
    situations: [{ id: '', name: tr('Podle dění') }, ...named('music', SITUATIONS)], enemies: () => named('enemies', targets.known()), picture: id => targets.picture(id),
    tune(id) { song = id; tune(); }, ship: anyShip, enemy: id => targets.add(id, pilot.body), clear: () => targets.clear(),
    outpost: () => strongholds.add('outpost'), stronghold: () => strongholds.add('base'), feed: () => strongholds.feed(), raze: () => strongholds.clear(),
    seek() { if (!base.busy && !player.dead) visit(finds.visit()); },
    visit() { const to = !base.busy && !player.dead && strongholds.visit; if (to) { pilot.enter(to.x, to.y); stage.camera.jump(to.x, to.y); } },
    ask: () => asking.ask(),
    lairs: () => named('enemies', rowsOf('guardians').map(r => rowOf('enemies', r.id)).filter(Boolean)), lair(id) { visit(lairs.visit(id)); },
    landmarks: () => named('landmarks', rowsOf('landmarks')), landmark(id) { if (stage.ui.screen === 'hud' && !player.dead && !base.busy && !visiting.on) landmarks.visit(id); },
    allies: () => named('ships', allies.known()), allyPicture: id => allies.picture(id), ally: id => allies.add(id), dismiss: () => allies.clear(), merchants: named('merchants', KINDS), merchantPicture: kind => picture(spriteOf(MERCHANTS.find(m => m.kind === kind).sprite)), merchant: kind => merchants.call(kind), decorations: () => { for (const d of rowsOf('decorations')) decor.add(d.id); }, roaming: () => allies.roaming, roam: () => allies.order(),
    armed: () => targets.armed, arm: () => targets.arm(!targets.armed),
    after: () => stage.paper.focus({ preventScroll: true }),
    // What was chosen there and could not be changed back without it
    left() { song = ''; if (!pilot) return; pilot.light.look = ''; if (!targets.armed) targets.arm(true); }   // the music follows in the next step of the game
  });
  const stage = createStage2d(root, {
    height: 270, background: GREEN.back, bloom: 0.5, live: ['hud', 'build', 'talk', 'execution', 'rescue', 'visit', 'opening', 'ending'], behind: ['studio', 'consent', 'menu', 'settings', 'controls', 'credits', 'changelog', 'feedback'], over: ['dock', 'trade', 'over', 'pause', 'archive'], muffled: ['talk', 'dock', 'over', 'pause', 'archive'], actions: { ...ACTIONS, talk: ['KeyF', 'Pad8'], order: ['KeyG', 'Pad10'], destruct: ['KeyK', 'Pad11'], closer: ['NumpadAdd', 'Equal'], farther: ['NumpadSubtract', 'Minus'] }, hearing: { reach: 900 },
    update(dt, stage) {
      if (!menu) return;
      makeRoom(dt);
      if (aside) { stage.input.clear(); count(); }   // a gamepad must not fly the ship from the menu
      if (opening.on) return opening.update(dt);
      if (ending.on) return ending.update(dt);
      if (playing) { archive.update(dt, stage.ui.screen === 'archive'); pins.update(stage.ui.screen); steps.update(dt); drive.update(); lessons.update(dt, stage.ui.screen); actions.update(dt, stage.ui.screen); asking.update(dt, stage.ui.screen); }
      if (!playing) { if (own.on) { if (own.stale) renew(); return own.update(dt); } return menu.update(dt); }
      young = Math.max(0, young - dt);
      if (execution.on || rescue.on) {   // the rest of the world waits
        field.rest(); turrets.rest(dt);
        return (execution.on ? execution : rescue).update(dt);
      }
      if (visiting.on) return away(dt);
      if (builder.on) return work(dt);
      if (leaves(dt)) return;
      if (then) { if ((dark += dt / 0.5) >= 1) { dark = 1; if (!player.dead) then(); then = null; } } else dark = Math.max(0, dark - dt / 0.8);
      const alive = !player.dead, moves = alive || player.phase === 'dying';   // a lost ship still drifts for a while
      if (base.busy || talk.partner) pilot.light.cancel();
      talk.update(dt, base.busy || waking.on || crash.out || pilot.light.flying, crash.out && moves);
      if (!talk.partner && !waking.on && stage.input.hit('order')) allies.order();
      if (moves) { pilot.update(dt, { ...stage, time: stage.time, input: waking.on ? IDLE : crash.input ?? base.input ?? talk.input }); base.update(dt, !talk.partner && !crash.out && !waking.on); sites.update(dt); dock.update(dt); field.update(dt, base.busy || crash.out || waking.on); }
      if (alive) { save.update(dt); tally.update(dt, pilot.body); }
      allies.update(dt, { list: [...targets.pool.list, ...strongholds.marks] }, targets.fire, talk.partner);
      turrets.update(dt);
      sensor.update(dt);
      blueprints.update(dt); factory.update(dt);
      if (alive) { suns.update(dt); gates.update(dt); }
      strongholds.update(dt, pilot.shots, allies.shots, turrets.shots); lairs.update(); landmarks.look();
      shards.update(dt, alive && free()); spill.update(dt, alive && free());
      finds.update(dt, pilot.shots, allies.shots, turrets.shots); salvage.update(dt); scanner.update(dt, alive && free());
      targets.update(dt, pilot.shots, allies.shots, turrets.shots);
      blasts.update(dt);
      merchants.update(dt);
      crash.update(dt);
      waking.update(dt);
      zoom.update();
      feel.update(dt);
      if (player.update(dt)) targets.arm();
      visiting.look(free() && !stage.data.goal?.tow);
      if (towable() && !towed) stage.music.prepare([rescue.song]);   // the film may come soon
      towed = towable();
      if (hush !== (player.phase === 'dark')) setVolume();
      if (mood !== music() && stage.ui.screen === 'hud') { stage.music.linger(crash.out ? 0 : feel.fade(mood, music())); if (music() === 'light') stage.music.from(feel.cue); tune(); }
      stage.data.abilities = pilot.abilities;
      if (stage.data.abilities.scan) stage.data.abilities.scan.on = scanner.on;
      stage.data.heading = pilot.body.rot + Math.PI / 2;
      if (stage.input.hit('build') && !towable()) plan();
    },
    draw(g, alpha, stage) {
      countFrames();
      studio.update();
      feedback.place();
      if (!menu) return;
      if (opening.on) { g.fade = opening.fade; if (opening.space) background.draw(g, stage.time, { light: 0.8 }); return opening.draw(g, alpha); }
      if (ending.on) { g.fade = ending.fade; if (ending.space) background.draw(g, stage.time, { light: 0.8 }); return ending.draw(g, alpha); }
      if (!playing && !own.on) return menu.draw(g, alpha);
      g.fade = !playing ? own.fade ?? ['#000000', 0] : aside ? ['#000000', Math.max(stage.ui.screen === 'archive' ? ARCHIVE : VEIL, player.dark, dark)] : player.dark ? ['#000000', player.dark] : dark ? ['#000000', dark] : rescue.on ? rescue.fade : own.fade ?? waking.fade ?? crash.fade ?? pilot.light.fade ?? execution.fade;
      stage.data.needs = []; stage.data.ship = null;
      if (builder.on) alpha = 1;   // nobody moves
      visiting.aim(alpha);
      if (visiting.on) { alpha = visiting.ground ? alpha : 1; if (!visiting.space) return below(g, alpha); }
      background.draw(g, stage.time, { light: own.light - 0.35 * crash.dark, small: !pilot.light.blind, patches: pilot.light.blind ? [] : field.patches(READY) });   // so that the HUD can be read and ships are seen
      suns.draw(g, { quiet: rescue.on || execution.on });
      // In a film the world is as the player left it. What waits is drawn where it stands, not between its last two steps
      const film = execution.on || rescue.on, still = film ? 1 : alpha;
      own.draw(g);
      field.draw(g, rescue.home ? alpha : still);
      lairs.draw(g); finds.draw(g); salvage.draw(g); scanner.draw(g); strongholds.draw(g, still); shards.draw(g); spill.draw(g); sites.draw(g, still); base.draw(g, rescue.home ? alpha : still);
      targets.draw(g, still, film);
      merchants.draw(g, still, !film && talk.partner && talk.partner !== merchants.one ? 0.2 : 1);
      if (rescue.on) { allies.draw(g, still, () => 1); rescue.draw(g, alpha); return pilot.draw(g, alpha, stage); }
      if (!film) { sensor.draw(g); turrets.draw(g, alpha); blasts.draw(g, alpha); trade.draw(g); }
      talk.draw();
      waking.draw();
      if (dock.yard || builder.on) workshop.draw(g);
      if (!film && !waking.on && (dock.yard || stage.ui.screen !== 'dock')) duties.draw(g);
      dock.draw(g);
      builder.draw(g);
      if (!own.on && !waking.on) stage.data.needs = [...stage.ui.screen === 'dock' && stage.data.dock.panel ? [] : dock.detail ? dock.needs : base.needs].map(n => { const p = stage.camera.toScreen(n.x, n.y); return { ...n, x: p.x / stage.camera.w, y: p.y / stage.camera.h }; });
      if (execution.on) execution.draw(g, alpha);
      allies.draw(g, alpha, execution.on ? execution.seen : talk.partner && (a => a === talk.partner ? 1 : 0.2), own.on || waking.on);
      if (visiting.on) return visiting.draw(g, alpha);
      if (!player.gone) crash.draw(g, alpha);
      pilot.draw(g, alpha, stage, player.gone || dock.trying);
      if (free() && !execution.on) place(alpha);
      if (!execution.on) suns.drawHeat(g, alpha, player.gone || dock.trying);
    },
    onUse(el, kind, id) {
      if (aside && id === 'menu' && stage.ui.screen !== 'pause') { stage.uiSounds.use(el); stage.show('pause'); return false; }
      if (id === 'pin') { if (pins.toggle(stage.ui.screen) && stage.ui.screen === 'archive') archive.open(); return false; }
      if (id === 'archiveBack') { if (!archive.back()) stage.show(listed ? 'pause' : 'hud'); return false; }
      if (id === 'allow' || id === 'refuse') { if (stage.ui.time < ASKED) return false; telemetry.answer(id === 'allow'); stage.uiSounds.use(el); stage.show('menu'); return false; }
      if (id === 'write') { feedback.write(el.value); return false; }
      if (id === 'send') { stage.uiSounds.use(el); feedback.send(); return false; }
      if (id === 'reply') { choose(stage.data, Number(el.key) - 1); return false; }
      if (id === 'continue') { resume(); return false; }
      if (id === 'again') { playing = null; stage.show('hud'); return false; }   // no film for the second time
      if (id === 'visit') { goDown(); return false; }
      if (id === 'depth') { visiting.depth(); return false; }
      if (id === 'skip') { if (visiting.on) visiting.skip(); else if (rescue.on) { dark = 1; recall(); } return false; }
      if (['next', 'recruit', 'execute'].includes(id)) { talk[id](); return false; } if (id === 'order') { allies.order(talk.partner); return false; } if (id === 'home') { base.ask(); return false; } if (id === 'build') { plan(); return false; }
    },
    onLeave: () => save.now(),
    onScreen: id => turn(id)
  });
  // The build mode, when the player has the ship in hand or stands in the dock. Everybody waits then, only the base and mines go on
  const foes = () => !visiting.on ? targets : arena.on ? arena.targets : landmarks.garrison.targets;   // where the ship is now
  const free = () => !player.dead && !then && !base.busy && !talk.partner && !crash.out && !waking.on && pilot.move !== 'light';
  const goDown = () => { if (!player.dead && !crash.out) visiting.ask(); };   // to the planet nearby, or back up
  const threatened = () => targets.pool.list.some(e => !e.dead && Math.hypot(e.x - pilot.body.x, e.y - pilot.body.y) < 440 + e.r);
  const towable = () => stage.data.goal?.tow?.way === 'tow';   // robots come when they are asked to
  // The last stage of the drive stands and the ship is at home: the way home begins, once by itself, then whenever the player asks for it in the drive
  function leaves(dt) {
    const { x, y } = pilot.body, screen = stage.ui.screen;
    if (finished || !drive.whole || !(screen === 'dock' || screen === 'hud' && free() && base.near(x, y, AT_HOME))) { homeward = 0; return false; }
    if ((homeward += dt) < STARTS) return false;
    jump();
    return true;
  }
  function jump() { if (!finished) steps.finish(); finished = stage.data.finished = true; homeward = 0; stage.show('ending'); }
  function plan() {
    if (visiting.on) return;
    if (stage.ui.screen === 'dock' || free()) builder.open();
  }
  // Over a planet or on the way there: the rest of the world waits
  function away(dt) {
    visiting.update(dt); blueprints.update(dt); factory.update(dt); stage.data.scan = null;
    if (visiting.ground) if (arena.on) fight(dt); else { lodes.update(dt); landmarks.update(dt); chart.update(); scanner.update(dt, visiting.low); if (landmarks.garrison.on) harm(dt); if (visiting.on) speech(dt); }
    if (!visiting.on) return;   // the ship is lost
    const { abilities } = pilot;
    stage.data.abilities = { ...abilities, light: abilities.light && { on: false, wait: 0, off: true }, scan: abilities.scan && { on: scanner.on, wait: 0, off: arena.on || !visiting.low } };
    stage.data.heading = pilot.body.rot + Math.PI / 2;
    save.update(dt);
  }
  // In the arena of a guardian the ship can be lost like in space
  function fight(dt) {
    arena.update(dt);
    speech(dt);
    harm(dt);
  }
  // Voices and music over a planet, where the rest of the world is silent
  function speech(dt) {
    radio.update(dt, [], null, crash.out);
    if (mood !== music()) { stage.music.linger(1.5); tune(); }
  }
  // Whatever hits the ship there
  function harm(dt) {
    blasts.update(dt);
    crash.update(dt);
    player.update(dt);
  }
  // The ground of a planet and what is on it
  function below(g, alpha) {
    visiting.draw(g, alpha);
    if (arena.on) arena.draw(g, alpha); else { lodes.draw(g); landmarks.draw(g, alpha); }
    if (!visiting.ground) return;
    field.drawGround(g, alpha);
    if (arena.on || landmarks.garrison.on) blasts.draw(g, alpha);
    if (!arena.on && visiting.low) scanner.draw(g);
    if (!player.gone) crash.draw(g, alpha);
    pilot.draw(g, alpha, stage, player.gone);
    if (!player.dead && !arena.on) place(alpha);
  }
  // Where the ship is in the picture, for the signs around it (ui/ways.js)
  function place(alpha) {
    const { camera, data } = stage, { x, y, px, py, r } = pilot.body, at = camera.toScreen(px + (x - px) * alpha, py + (y - py) * alpha);
    data.ship = { x: at.x / camera.w, y: at.y / camera.h, r: r * camera.zoom / camera.h, scale: camera.zoom / camera.h };
  }
  // Away from a planet, whatever was going on there
  function lift() {
    const { from } = visiting;
    lodes.end(); landmarks.end(); chart.end(); arena.close(); field.land(false); visiting.reset(); grounded = false;
    if (from) { pilot.enter(from.x, from.y); stage.camera.zoom = 1; stage.camera.zoomTo(1); pilot.watch(); }
  }
  function work(dt) {
    const { body } = pilot;
    Object.assign(body, { px: body.x, py: body.y, prot: body.rot });
    pilot.rest(dt);
    base.update(dt, false); turrets.rest(dt); sites.update(dt); dock.update(dt); field.update(dt, true);
    blueprints.update(dt); factory.update(dt); stage.data.scan = null;
    save.update(dt);
    builder.update(dt);
  }
  // Really drawn frames, counted twice a second
  let frames = 0, since = 0;
  function countFrames() {
    const now = performance.now(), time = now - since;
    frames++;
    if (time < 500) return;
    if (time < 2000) stage.data.fps = Math.round(frames * 1000 / time);   // longer = the view was closed
    frames = 0; since = now;
    debug.refresh();
  }
  // A ship without power and a lost one have music of their own, the rest is chosen by mood.js. After an execution its song rings out, then it is quiet for a while before the usual music grows back
  const RINGS = 10, LEAVES = 4;   // seconds: the song of an execution, that of a dock, shop or menu under the music of the flight
  const music = () => !crash?.out ? song || (grounded ? arena?.song ?? (landmarks?.garrison.hot ? 'fight' : 'dock') : feel?.now ?? USUAL) : player.dead && player.phase !== 'dying' ? 'limbo' : 'blackout';
  function tune() { stage.tune(mood = music()); debug.playing(song, mood); }
  function anyShip() {
    const hulls = partsOf('hull'), hull = hulls[Math.floor(Math.random() * hulls.length)];
    pilot.ship(hull, randomBuild(hull).parts);
  }
  // In the base: closer, with the music of the dock
  function onDock(yes) {
    if (yes) { dock.open(); stage.show('dock'); return; }
    dock.close(); pilot.watch(false); stage.camera.zoomTo(1); stage.show('hud');
  }
  // Puts the ship somewhere else: { x, y, rot }, for the debug menu
  function visit(to) {
    const { body } = pilot;
    if (!to || stage.ui.screen !== 'hud' || player.dead || then || base.busy || crash.out || waking.on || visiting.on || pilot.light.flying) return false;
    pilot.enter(to.x, to.y);
    body.rot = body.prot = to.rot;
    stage.camera.jump(body.x, body.y);
    return true;
  }
  // Into the middle of the nearest patch of a biome
  function toBiome(id) {
    const { body } = pilot, to = field.biome(id);
    if (!to) return;
    if (visit({ ...field.landing(to, body.r, (x, y) => strongholds.near(x, y, 300) || finds.near(x, y, 60)), rot: body.rot })) stage.particles.say(`${biomeName(to.row)} (${rarityName(to.row.rarity)})`.toUpperCase(), body.x, body.y - body.r - 14, { color: rowOf('rarities', to.row.rarity)?.color, font: 'tiny', rise: 10, life: 4 });
  }
  function unload() { for (const w of waresOf()) stage.data[w.id] = 0; stage.data.cargo = 0; }
  // Without fuel: robots come for the ship, the picture is black by now
  function fetch() { dark = 0; targets.fire.clear(); allies.shots.clear(); stage.show('rescue'); stage.tune(mood = rescue.song); rescue.begin({ wait: stage.music.prepare([rescue.song]) }); }
  // Back to the base at once, whatever was in the hold is lost
  function recall(quiet) { unload(); base.recall(quiet === true); stage.camera.jump(pilot.body.x, pilot.body.y); }
  // The wreck is gone: true = there is a base to wake up in
  function comeBack() {
    watch.lost();
    if (visiting.on) lift();
    if (!base.built) { stage.show('over'); stage.sfx.play('ship-lost'); return false; }
    recall(true);
    return true;
  }
  // What a beaten guardian leaves (the table Guardians): its blueprint whole, or the first large one the player still lacks
  function prize(row) {
    const left = rowsOf('blueprints').filter(b => Array.from({ length: b.pieces }, (_, i) => i).some(i => blueprints.wants(b.id, i))), one = left.find(b => b.id === row.blueprint) ?? left.sort((a, b) => a.zone - b.zone || b.pieces - a.pieces)[0];
    stage.sfx.play('unlock');
    if (one) for (let i = 0; i < one.pieces; i++) blueprints.find(one.id, i);
    shards.give(row.zone);
  }
  function awake() { stage.data.hp = stage.data.max_hp; onDock(true); if (spill.news) blueprints.say('cargo', tr('NÁKLAD ZŮSTAL VE VESMÍRU'), tr('DOVEDE TĚ K NĚMU ŠIPKA S BEDNOU')); }
  // --- What the player has reached, for the developer
  const watch = createTelemetry(() => ({ minutes: Math.round(tally.state.time / 6) / 10, goal: steps?.now, zone: (playing || own?.on) && Number(stage.data.zone?.id) || null }));
  const feedback = createFeedback(root, stage, watch.answers);
  const asking = createAsking(stage, { able: () => telemetry.reachable, send: watch.answers, calm: () => free() && !own.on && !visiting.on && !threatened() && !pilot.light.flying && stage.input.way !== 'pad' && !['lesson', 'notice', 'radio', 'boss'].some(k => stage.data[k]) });
  // --- The saved game
  const tally = createTally(), count = () => { stage.data.tally = tally.lines([[tr('Spojenci'), allies.crew.length], [tr('Moduly základny'), base.modules.length]]); };
  const flying = () => playing && !player.dead && !then && !rescue.on && stage.ui.screen !== 'over';
  function state() {
    if (!menu || !flying() || young && save.time) return null;
    const { build } = pilot, at = visiting.from ?? pilot.body;
    return { abilities: owned.state, ship: { ...build, x: at.x, y: at.y, rot: at.rot }, supplies: supplies.state, field: field.state, base: base.state, sites: sites.state, strongholds: strongholds.state, store: stage.data.store, robots: robots.level, shards: shards.state, spill: spill.state, finished, blueprints: blueprints.state, factory: factory.state, finds: finds.state, salvage: salvage.state, lairs: lairs.state, lodes: lodes.state, landmarks: landmarks.state, archive: archive.state, pins: pins.state, lessons: lessons.state, works: dock.works, allies: allies.state, decor: decor.state, merchants: merchants.state, grown: dock.grown, tally: tally.state };
  }
  stage.data.version = VERSION;
  const save = createSave(state, yes => { const first = yes && !stage.data.saved; stage.data.saved = yes; if (first && stage.ui.screen === 'menu') stage.ui.show('menu'); if (menu && playing === false && save.time !== shown) behind(); });
  // The saved game that can be continued, null = there is none
  function kept() { const was = save.read(), hull = was && hullOf(was.ship.hull); return hull ? { ...was, hull } : null; }
  // What is behind the menu: the saved game, or space with a fight when there is none. from = the camera of the game that has just been saved, it flies on from there
  let shown = 0;   // the time of the save that is seen there
  function behind(from) {
    const was = kept();
    shown = save.time;
    if (!was) { stage.data.finished = false; own.leave(); stage.data.abilities = null; return menu.enter(); }
    load(was, !!from);
    own.open(from, from ? VEIL : 0);
  }
  // Sprites or tables have come later than the saved game
  function renew() { load(kept(), true); own.renew(); }
  // The saved game goes on where it was, in the dock if the ship stood there
  function resume() {
    if (!menu || playing || !own.on) return;
    if (own.stale) renew();
    playing = true;
    watch.begin(true);
    stage.show('hud', { fade: FADES });
    // It wakes up there, in the dock under the open roof
    const docked = base.busy;
    if (docked) base.peek(true);
    waking.begin(() => { if (docked) { base.peek(false); onDock(true); } }, own.wake);
  }
  // How far from the start a game saved before there were suns or zones has got (px): there space stays as it was
  function knownOf({ ship, base, sites, field, strongholds }) {
    const cells = Object.keys(field.changes ?? {}).map(key => { const [x, y] = key.split(','); return { x: x * CELL, y: y * CELL }; });
    return Math.round(Math.max(...[ship, base, ...cells, ...[sites, strongholds?.sites?.filter(s => s.set)].flatMap(list => Array.isArray(list) ? list : [])].filter(o => Number.isFinite(o?.x)).map(o => Math.hypot(o.x, o.y)))) + 1500;
  }
  // From the menu to the game and back
  function turn(id) {
    feedback.turn(id);
    if (id === 'archive') { listed = aside; archive?.open(); }
    aside = id === 'pause' || id === 'archive' || aside && ['settings', 'controls'].includes(id);
    const game = aside || ['hud', 'talk', 'trade', 'execution', 'rescue', 'visit', 'dock', 'build', 'over'].includes(id);
    if (id === 'hud') { stage.music.linger(LEAVES); tune(); feel?.ready(); }
    if (!menu) return;
    if (aside) {
      stage.sfx.mute(false); stage.music.muffle(true);   // settings and controls are silent only over the main menu
      count();
      if (id === 'pause') save.now();
    }
    if (id !== 'opening') opening.end();
    if (id !== 'ending') ending.end();
    const { x, y, zoom } = stage.camera, from = !game && playing && !visiting.on && save.now() ? { x, y, zoom } : null;
    if (visiting.on && !game) save.now();
    if (!game && playing) { asking.end(); watch.leave(); }
    if (id === 'over') save.clear();
    debug.show(['hud', 'dock', 'build'].includes(id) && !visiting.on);
    if (id !== 'build') builder.end();
    if (id !== 'talk' && id !== 'trade') talk.closed();
    if (id !== 'execution') execution.end();
    if (id !== 'rescue' && rescue.on) { rescue.end(); if (id === 'dock') { stage.music.linger(5); tune(); } }
    const film = id === 'opening' ? opening : id === 'ending' ? ending : null;
    if (game === playing && !film) return;
    playing = film ? null : game;
    player.reset();
    lift();
    if (hush) setVolume();
    feel.reset();
    talk.reset();
    waking.reset();
    crash.reset();
    stage.particles.clear();
    blasts.clear();
    dark = 0; then = null;
    if (film) return film.begin({ wait: stage.music.prepare([film.song]) });   // it is cut to its music
    if (!game) return behind(from);
    own.leave();
    load();
    watch.begin(false);
    dark = 1;   // out of black
    tune();
  }
  // The world of a new game, or of a saved one. again = the same one is there already, so space and allies stay where they are
  function load(was, again) {
    const places = again ? allies.places : [];
    targets.clear();
    allies.clear();
    stage.camera.zoom = 1; stage.camera.zoomTo(1);
    pilot.watch();
    owned.load(was ? was.abilities : {}); young = was ? 0 : YOUNG; robots.load(was ? was.robots : 0); blueprints.load(was ? was.blueprints : { known: [] });
    if (was) pilot.ship(was.hull, was.ship.parts); else startShip(pilot);
    pilot.enter(was?.ship.x ?? 0, was?.ship.y ?? 0);
    if (!again) field.enter(was && { ...was.field, old: was.field.old ?? knownOf(was), kept: was.field.kept ?? knownOf(was) });
    crash.prepare();
    stage.music.prepare(['blackout', 'limbo', 'light', 'arrival']);
    decor.load(was?.decor);
    merchants.reset(was?.merchants);
    base.reset();
    turrets.reset();
    sensor.reset(); scanner.reset();
    suns.reset(); gates.reset();
    dock.reset(); factory.load();
    sites.reset();
    strongholds.reset(was?.strongholds);
    tally.load(was?.tally);
    if (was) {
      const { body } = pilot;
      body.rot = body.prot = was.ship.rot;
      pilot.watch();
      dock.grown = was.grown ?? 0; dock.works = was.works; factory.load(was.factory);
      supplies.load(was.supplies); Object.assign(stage.data.store, was.store);
      if (was.base) { base.load(was.base); sites.load(was.sites); }
      allies.load(was.allies, places);
      if (was.base?.docked && base.built) base.recall(true);
    }
    lairs.reset(was?.lairs); lodes.reset(was?.lodes); landmarks.reset(was?.landmarks); chart.end();
    finds.reset(was?.finds); salvage.reset(was?.salvage); shards.reset(was?.shards); spill.reset(was?.spill); finished = stage.data.finished = !!was?.finished; homeward = 0; archive.load(was ? was.archive : []); pins.load(was?.pins); steps.reset(); lessons.reset(was ? was.lessons : []); drive.update();
    stage.data.abilities = pilot.abilities;
  }
  // Once the edits of the user are loaded
  function open() {
    if (!menu) {
      background = createBackground(stage, SPACE);
      stage.gfx.background = background.color;
      menu = createMenuScene(stage, background);
      supplies = createSupplies(stage, owned.level);
      zoom = createZoom(stage, { free: () => stage.ui.screen === 'hud' && free(), idle: () => stage.ui.screen === 'hud' && !waking.on && !pilot.light.phase });
      pilot = createPilot(stage, 'flown-ship-game', { supplies, zoom: () => zoom.value, reserve: () => !!base?.gliding, can: id => owned.can(id) && trained(id, pilot?.build.parts), level: owned.level, ahead: (...way) => !!ahead && !visiting.on && !waking.on && !crash.out && !base.busy && ahead(...way), onLight(what, look) { if (what === 'soon') allies.leap(look); else { allies.land(look); field.keepOut(pilot.body.x, pilot.body.y, pilot.body.r + 12); } }, onWave(x, y, row) { if (visiting.on) { (arena.on ? arena : landmarks.garrison).wave(x, y, row); return; } targets.wave(x, y, row); strongholds.wave(x, y, row); field.wave(x, y, row); } });
      decor = createDecor(stage);
      pilot.body.decor = decor.ship;
      blasts = createBlasts(stage);
      stage.track(...blasts.pools);
      stage.sfx.prepare(blastSounds());
      field = createField(stage, pilot, { crash: () => crash, onOre(n) { tally.add('ore', n); lessons.mined(); }, level: () => owned.level('beam'), onOpen: (...at) => finds.free(...at), buried: planet => lodes?.buried(planet) ?? {}, salvage: () => salvage });
      visiting = createVisit(stage, pilot, field, {
        mined: planet => sites.on(planet),
        gate(planet) { const row = lairs.on(planet), missing = row ? lairs.lacks(row) : []; return row && { text: missing.length ? tr('CHYBÍ ') + missing[0] : tr('DO ARÉNY'), shut: missing.length > 0 && !(settings.debug && dev.on) }; },
        arena(planet) { const row = lairs.on(planet); return row && { r: row.arena }; },
        lodes: planet => lodes.on(planet),
        steer: () => arena.on || landmarks.garrison.on ? crash.input : null, wild: () => arena.wild || landmarks.garrison.hot,
        begun() { const row = lairs.on(visiting.planet); if (row) { arena.begin(row); stage.music.prepare(arena.songs); } else { lodes.begin(visiting.planet); landmarks.begin(visiting.planet); chart.begin(); } if (stage.data.radio) radio.stop(); Object.assign(stage.data, { scan: null, trader: null, sensor: null, trail: null, spill: null, goal: null, needs: [], contacts: [] }); suns.leave(); gates.leave(); grounded = true; stage.show('visit'); stage.music.linger(3); tune(); },
        landed() { field.land(true); stage.show('hud'); if (arena.on) arena.enter(); },
        leaves() { field.land(false); if (stage.data.radio) radio.stop(); if (arena.on) arena.leave(); Object.assign(stage.data, { sensor: null, trail: null }); grounded = false; stage.show('visit'); stage.music.linger(4); tune(); },
        back() { lodes.end(); landmarks.end(); chart.end(); arena.close(); stage.show('hud'); }
      });
      player = createPlayer(stage, pilot, blasts, { safe: () => base.busy, lose: () => crash.lose(), burst: () => spill.leave(visiting.from ?? pilot.body), back: comeBack, awake });
      base = createBase(stage, pilot, field, { onDock, onTow() { then ??= fetch; }, onBlow: () => player.blow(), robots, crash: () => crash, decor, tops: (...a) => turrets.drawTops(...a) });
      turrets = createTurrets(stage, base, { enemies: () => targets.pool });
      suns = createSuns(stage, pilot, field, player, { safe: () => base.busy || builder.on || !!talk.partner });
      gates = createGates(stage, pilot, player, { safe: () => base.busy || builder.on || !!talk.partner || waking.on || base.near(pilot.body.x, pilot.body.y, AT_HOME), home: () => base.built ? base.at : { x: 0, y: 0 } });
      sites = createSites(stage, pilot, field, base, { crash: () => crash, room: () => dock.room, store: (id, n) => dock.store(id, n), robots });
      blueprints = createBlueprints(stage, { owned, lab: () => base.blocks.find(b => b.role === 'research') ?? null });
      finds = createFinds(stage, pilot, field, blueprints, { taken: (x, y, r) => base.near(x, y, r) || sites.at(x, y, r) || strongholds.near(x, y, r) || lairs.near(x, y, r), crash: () => crash, opened: key => salvage.has(key) });
      salvage = createSalvage(stage, pilot, field, { ruins: () => finds.ruins, power: () => tuned('beam', 2).power, hurt: (n, x, y) => player.hurt(n, x, y) });
      lodes = createLodes(stage, pilot, field, finds, visiting);
      chart = createChart(stage, pilot, visiting, lodes, finds, () => landmarks);
      lairs = createLairs(stage, pilot, field, { taken: (x, y, r) => base.near(x, y, r) || sites.at(x, y, r) || strongholds.near(x, y, r), onWin: prize });
      sensor = createSensor(stage, base, field, finds, pilot.body, { get next() { return shards.next; } });
      pins = createPins(stage, blueprints);
      dock = createDock(stage, pilot, base, sites, decor, sensor, robots, blueprints, owned, () => workshop, pins, { get drive() { return drive; }, get shards() { return shards; }, jump }, () => duties);
      factory = createFactory(stage, { dock, rooms: () => base.modules.filter(m => m.row.role === 'factory').map(m => ({ key: lineKey(m.block), row: m.row })), onDone: id => { blueprints.say(id, tr('TOVÁRNA: HOTOVO'), tr('ČEKÁ VE SKLADU')); stage.sfx.play('unlock', { vol: 0.6 }); } });
      workshop = createWorkshop(stage, { factory, blueprints, owned, robots, pilot, base, sites, grown: () => dock.grown });
      builder = createBuilder(stage, pilot, { base, sites, dock, robots, blueprints, finds, pins });
      stage.paper.addEventListener('pointerdown', e => { if (builder.on) stage.input.way = e.pointerType === 'touch' ? 'touch' : 'mouse'; }, { capture: true });   // before the UI gets it
      radio = createRadio(stage);
      allies = createAllies(stage, pilot.body, field, radio, blasts);
      execution = createExecution(stage, { allies, pilot, radio, tune: stage.tune, after() { pilot.watch(); targets.arm(); if (stage.ui.screen === 'hud') { feel.mourn(); stage.music.linger(RINGS); tune(); } } });
      rescue = createRescue(stage, { pilot, field, base, arrived: unload });
      opening = createOpening(stage, { radio, after: () => stage.show('hud') });
      ending = createEnding(stage, pilot, {
        radio, after: () => stage.show('menu'),
        from() { const { body } = pilot, { module } = drive, home = base.at ?? body; return { x: body.x, y: body.y, home: { x: home.x, y: home.y }, drive: module ? { x: home.x + module.x, y: home.y + module.y } : { x: home.x, y: home.y } }; },
        world(g, alpha) { suns.draw(g, { quiet: true }); field.draw(g, alpha); finds.draw(g); salvage.draw(g); sites.draw(g, alpha); base.draw(g, alpha); }
      });
      const market = createMarket(stage.data, pilot.body, decor, () => owned.level('beam'));
      merchants = createMerchants(stage, pilot.body, field, radio, market, {
        danger: () => strongholds.near(pilot.body.x, pilot.body.y, 300) || threatened(),
        away: () => base.busy || player.dead || waking.on || crash.out || pilot.light.flying
      });
      trade = createTrade(stage, { player: pilot.body, field, base, decor, finds, market, radio, close() { const { one } = merchants; stage.show('hud'); if (one) trade.bye(one); } });
      talk = createTalk(stage, { allies, merchants, trade, player, watch: pilot.watch, radio, song: () => execution.song, execute: execution.begin });
      targets = createTargets(stage, field, blasts, () => [player, ...allies.foes], () => tally.add('kills'), t => strongholds.deliver(t));
      strongholds = createStrongholds(stage, pilot, field, targets, { foes: () => [player, ...allies.foes], own: (x, y, r) => base.near(x, y, r) || sites.at(x, y, r) || finds.near(x, y, r - BESIDE) || lairs.near(x, y, r), onFall(row, x, y, r, site) { finds.drop(row.fragments ?? 0, x, y, r); shards.fell(site); }, crash: () => crash });
      landmarks = createLandmarks(stage, pilot, field, visiting, { lodes, blasts, player, radio: () => radio, archive: () => archive, onKill: () => tally.add('kills') });
      shards = createShards(stage, pilot, strongholds, { lair: id => lairs.of(id), onGet(zone, n) {
        const all = rowsOf('drive').length;
        blueprints.say('shard', tr('STŘEP {0}/{1}', n, all), tr('VLOŽ HO DO SKOKOVÉHO JÁDRA'));
        if (!stage.data.radio) radio.say({ name: NAMES[0], voice: PITCH[0] }, sayingOf('story-shard-' + n), 0);
      } });
      spill = createSpill(stage, pilot, field);
      drive = createDrive(stage, { base, shards });
      duties = createDuties(stage, { base, dock, blueprints, factory, drive, shards, robots });
      duties.prepare();
      steps = createSteps(stage, { base, blueprints, owned, pilot, robots, factory: () => factory, home: { drive, shards, over: () => finished } }, (goal, n) => { watch.reached(goal, n); asking.reached(goal); });
      field.foes = strongholds.near;
      archive = createArchive(stage, { blueprints, pins, landmarks: () => landmarks, biome: () => visiting.on ? null : field.cosmos?.at(pilot.body.x, pilot.body.y), stocked: () => base.built, looks: { enemy: id => targets.picture(id), pilot: id => allies.picture(id), blueprint: dock.pictureOf } });
      const all = createReadings(stage, { field, targets, allies, merchants, strongholds, sites, base, finds, blueprints, lodes, landmarks: () => landmarks, salvage, ship: pilot.body, level: () => owned.level('beam') }), readings = { things: () => visiting.on ? [] : all.things() };   // over the ground there are only fragments
      scanner = createScanner(stage, pilot, field, blueprints, finds, readings, archive);
      arena = createArena(stage, pilot, visiting, field, { player, crash: () => crash, blasts, radio, lairs, onKill: () => tally.add('kills') });
      crash = createCrash(stage, pilot, player, { targets: { get pool() { return foes().pool; }, hurt: (...a) => foes().hurt(...a) }, allies: { get foes() { return visiting.on ? [] : allies.foes; } }, safe: () => base.busy });
      ahead = createAhead(pilot.body, { field, targets, buildings: () => [...base.barriers, ...sites.barriers, ...strongholds.barriers, ...finds.barriers], harm: crash.harm, least: () => guardRow().least });
      lessons = createLessons(stage, pilot, { free: () => free() && !own.on, base, field, targets, blueprints, salvage, level: () => owned.level('beam') });
      actions = createActions(stage, { free: () => free() && !own.on, danger: threatened, field, talk, visiting, visit: goDown, depth: () => visiting.depth() });
      waking = createWaking(stage, pilot, { allies });
      own = createOwnScene(stage, { pilot, base, field, finds, salvage, allies, sites, turrets });
      feel = createMood(stage, {
        usual: USUAL, body: pilot.body, light: pilot.light, threats: wide => [...targets.after([player, ...allies.crew.map(a => a.foe)], wide), ...strongholds.threats],
        company: far => { const { body } = pilot, { one } = merchants; return base.busy || !!talk.partner || base.near(body.x, body.y, far) || !!one && Math.hypot(one.x - body.x, one.y - body.y) < far; }
      });
      turn(stage.ui.screen);
      stage.sfx.prepare(Object.values(soundFolders).flat().map(s => s.id));   // computed away from the game, so that no first shot or explosion has to wait
    }
    menu.refresh();
  }
  function makeRoom(dt) {
    const want = radio.speaking ? SPOKEN : 1, was = room;
    room = Math.abs(want - room) < 0.01 ? want : room + (want - room) * (1 - Math.exp(-dt * (want < room ? 12 : 3)));
    if (room !== was) stage.music.volume(musicVolume() * room);
  }
  const setVolume = () => { hush = player?.phase === 'dark'; stage.uiSounds.volume(uiVolume()); stage.music.volume(musicVolume() * room); stage.sfx.volume(hush ? 0 : effectsVolume()); };
  openTables();
  openDialogues();
  setVolume();
  onSetting.add(setVolume);
  const studio = createStudio(root, stage, () => stage.show(telemetry.asks ? 'consent' : 'menu'));
  addEventListener('pagehide', () => { save.now(); asking.end(); watch.leave(); });
  return {
    show() { const first = !stage.ui.screen; stage.start(stage.ui.screen ?? 'studio').then(() => { if (first) studio.begin(); }); if (first) stage.music.prepare(['menu', 'exile']); stage.ready.then(open); },
    hide() { save.now(); stage.stop(); }
  };
}
