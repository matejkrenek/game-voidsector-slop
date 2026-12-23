// Cutscenes of the game played outside of it, for the Cutscenes view: the same code as in the game (game/execution.js, talk.js, base.js) in empty space with ships made only for it.
// A film: { id, name, song (situation of the music), parts, moments, options, begin(options), update(dt, t) }
//   row      its row of the table Cutscenes, if that is not its id
//   parts    [{ name, table, row, k }] one after another, k = the field of the row that says how long it takes. Without k it has a given length `time`, or nobody knows it ahead and it lasts until `until()` is true
//   moments  (starts of parts) => [[seconds, name]] what happens inside of them
import { SCREENS, createPool, partsOf, rowOf, rowsOf } from 'engine';
import { waresOf } from '../data/wares.js';
import { openBuilds } from '../ships/build.js';
import { createPilot } from '../ships/pilot.js';
import { createBackground } from '../space/background.js';
import { createAllies } from '../game/allies.js';
import { IDLE, createBase } from '../game/base.js';
import { createEnding, endingTimes } from '../game/ending.js';
import { createExecution, executionTimes } from '../game/execution.js';
import { createField } from '../game/field.js';
import { FILMS } from '../game/films.js';
import { createOpening, openingTimes } from '../game/opening.js';
import { createRadio } from '../game/radio.js';
import { createRescue, rescueTimes } from '../game/rescue.js';
import { createVisit } from '../game/visit.js';
import { TOWS } from '../game/tows.js';
import { createTalk } from '../game/talk.js';
import { SPACE } from '../game/view.js';

const HOLOGRAM = [0.5, 1.8], TALK = [0.8, 7, 1.2];   // seconds: when the hologram shows and when it is put down; before a talk, the talk, after it
const BELOW = 190, SLOW = 75;   // how far under the base the ship comes from, how fast it flies in
const DRIVE = { x: 80, y: -8, block: { part: 'block-reactor', x: 4, y: -2, turn: 0 } };   // the room in the last film: its middle and its square
const HOME = { x: 0, y: 0 }, PLACE = 125;   // the base in films, how far from the ship it is built

export function createSet(stage) {
  const { camera, data } = stage, background = createBackground(stage, SPACE), pilot = createPilot(stage, 'flown-ship-film'), ship = pilot.body, field = createField(stage, pilot), radio = createRadio(stage), builds = openBuilds(), nobody = createPool();
  const allies = createAllies(stage, ship, field, radio);
  const execution = createExecution(stage, { allies, pilot, radio, after() {} });
  const opening = createOpening(stage, { radio, after() {} });
  const talk = createTalk(stage, { allies, radio, player: { dead: false }, watch: pilot.watch, song: () => execution.song, execute() {} });
  let docked = false, inside = false, ally = null, film = null;   // inside: is the base in this film
  const base = createBase(stage, pilot, field, { name: 'film-home', onTow() {}, onDock(yes) { docked = yes; if (yes) camera.zoomTo(rowOf('films', 'dock').zoom); else { pilot.watch(false); camera.zoomTo(1); } } });
  const rescue = createRescue(stage, { pilot, field, base });
  const ending = createEnding(stage, pilot, { radio, from: () => ({ x: ship.x, y: ship.y, home: base.at, drive: { x: base.at.x + DRIVE.x, y: base.at.y + DRIVE.y } }), world: (g, alpha) => base.draw(g, alpha), after() {} });
  const visit = createVisit(stage, pilot, field, { landed: () => stage.show(null), back: () => stage.show(null) }), WORLD = 'forest';
  const near = () => { field.enter({ seed: 5 }); field.settle(WORLD); field.update(0, true); visit.look(true); };   // a planet in front of the ship
  stage.gfx.background = background.color;

  const song = SCREENS.find(s => s.id === 'hud').music, core = () => rowsOf('blocks').find(r => r.part === 'block-home');
  const fly = (dt, input = IDLE) => pilot.update(dt, { ...stage, time: stage.time, input: base.input ?? input });
  const part = (row, k, name) => ({ name, table: 'films', row, k });
  // Who flies in the film: pilots of the ships one after another
  function someone(i) { const known = allies.known(); return allies.add(known[i % known.length].id); }
  function place(a, x, y, rot) { Object.assign(a, { x, y, px: x, py: y, rot, prot: rot, vx: 0, vy: 0, bx: 0, by: 0, face: rot }); return a; }
  function withBase() { inside = true; base.reset(); }

  const films = [
    {
      id: 'opening', name: 'Opening', song: opening.song, options: [],
      parts: [part('opening', 'squad', 'The squad'), part('opening', 'hole', 'Black hole'), part('opening', 'jump', 'Jump'), part('opening', 'alone', 'Alone'), part('opening', 'doubles', 'The doubles'), part('opening', 'home', 'Way home'), part('opening', 'title', 'Title')],
      moments: openingTimes,
      begin({ hull }) { stage.show('opening'); opening.begin({ hull }); },
      update(dt) { opening.update(dt); }
    },
    {
      id: 'ending', name: 'Ending', song: ending.song, options: [],
      parts: [part('ending', 'charge', 'Shards wake up'), part('ending', 'jump', 'Jump'), part('ending', 'home', 'Home'), part('ending', 'title', 'Title'), part('ending', 'roll', 'Credits')],
      moments: endingTimes,
      begin() { withBase(); base.stand(HOME.x, HOME.y); base.load({ x: HOME.x, y: HOME.y, done: true, blocks: [...base.plan, DRIVE.block] }); pilot.enter(HOME.x, HOME.y + 20); stage.show('ending'); ending.begin(); },
      update(dt) { ending.update(dt); }
    },
    // The game draws one of them, all have the lengths of the same row
    ...FILMS.map(({ id, name, song }) => ({
      id: 'execution-' + id, name: 'Execution: ' + name, row: 'execution', song, options: ['who', 'crew', 'take'],
      parts: [part('execution', 'gather', 'Lining up'), part('execution', 'words', 'Last words'), part('execution', 'guns', 'Along the guns'), part('execution', 'aim', 'Aiming'), part('execution', 'fire', 'Shots'), part('execution', 'after', 'Aftermath'), part('execution', 'dark', 'Dark')],
      moments: () => { const at = executionTimes(); return [[at.say, 'Pilot speaks'], [at.fire, 'You shoot'], [at.all, 'All shoot'], [at.end, 'Explosion'], [at.last, 'One of the others speaks']]; },
      begin({ who, crew, take }) {
        for (let i = 0; i < crew; i++) { const a = someone(i), row = Math.floor(i / 2) + 1, side = i % 2 ? 1 : -1; allies.recruit(place(a, side * row * 46, row * 42, -Math.PI / 2)); }
        const victim = place(someone(crew + 1), 20, -130, 0.6);
        if (who === 'ally') allies.recruit(victim);
        camera.follow(null); camera.jump(victim.x, victim.y); camera.zoom = rowOf('films', 'talk').zoom;
        execution.begin(victim, { film: id, seed: take });
      },
      update(dt) { if (execution.on) execution.update(dt); }
    })),
    {
      id: 'talk', name: 'Talk to an ally', song, options: ['who'],
      parts: [{ name: 'Nearby', time: TALK[0] }, { name: 'Talk', time: TALK[1] }, { name: 'Back', time: TALK[2] }],
      moments: () => [],
      begin({ who }) { ally = place(someone(0), 70, -70, 2.4); if (who === 'ally') allies.recruit(ally); pilot.watch(); },
      update(dt, t) {
        if (t < TALK[0] + TALK[1]) { if (t >= TALK[0] && !talk.partner) talk.open(ally); } else if (talk.partner) { talk.closed(); stage.show(null); }
        if (talk.partner) talk.update(dt, false);
        fly(dt);
        allies.update(dt, nobody, nobody.list, ally);
      }
    },
    {
      id: 'home', name: 'Building the base', song, options: [],
      parts: [{ name: 'Hologram', time: HOLOGRAM[1] }, { name: 'Building', table: 'blocks', get row() { return core().id; }, k: 'time' }, { name: 'Done', time: 1.6 }],
      moments: ([, build, done]) => [[HOLOGRAM[0], 'Hologram'], [build, 'Put down'], [done, 'Core stands']],
      begin() { withBase(); base.grant(); camera.follow(null); camera.jump(ship.x + PLACE / 2, ship.y); },
      update(dt, t) {
        fly(dt);
        if (t < HOLOGRAM[0] && t + dt >= HOLOGRAM[0]) base.show(base.core(ship.x + PLACE, ship.y));
        base.update(dt, true);
        if (t < HOLOGRAM[1] && t + dt >= HOLOGRAM[1]) base.order(base.core(ship.x + PLACE, ship.y));
      }
    },
    {
      id: 'dock', name: 'Docking', song, options: [],
      parts: [{ name: 'Flying in', until: () => base.busy }, part('dock', 'land', 'Landing'), part('dock', 'turn', 'Turning'), { name: 'Docked', time: 1.6 }],
      moments: ([, land, turn, docked]) => [[land, 'Base takes over'], [turn, 'Touches the pad'], [docked, 'Dock opens']],
      begin() { withBase(); base.stand(HOME.x, HOME.y); pilot.enter(HOME.x, HOME.y + BELOW); pilot.watch(); },
      update(dt) { fly(dt, { ...IDLE, down: action => action === 'up' && ship.vy > -SLOW }); base.update(dt, true); }
    },
    ...TOWS.map(({ id, name }) => ({
      id: 'rescue-' + id, name: 'Rescue: ' + name, row: 'rescue', song: rescue.song, options: [],
      parts: [part('rescue', 'alone', 'Alone'), part('rescue', 'robots', 'Robots'), part('rescue', 'tow', 'Towing'), part('rescue', 'home', 'To the base'), part('dock', 'land', 'Landing'), part('dock', 'turn', 'Turning'), { name: 'Docked', time: 1.6 }],
      moments: () => rescueTimes(id),
      begin() { withBase(); base.stand(HOME.x, HOME.y); pilot.enter(-900, 620); ship.rot = ship.prot = 0.7; stage.show('rescue'); rescue.begin({ id }); },
      update(dt) { if (docked && rescue.on) rescue.end(); if (rescue.on) rescue.update(dt); else { fly(dt); base.update(dt, true); } }
    })),
    {
      id: 'visit', name: 'Visiting a planet', song: 'dock', options: [],
      parts: [part('visit', 'dive', 'Down'), part('visit', 'air', 'In the clouds'), part('visit', 'land', 'To the ground'), { name: 'Over the ground', time: 2 }],
      moments: ([, air, land]) => [[air, 'Into the clouds'], [land, 'Clouds open']],
      begin() { near(); stage.show('visit'); visit.ask(); },
      update(dt) { visit.update(dt); }
    },
    {
      id: 'leave', name: 'Leaving a planet', song, options: [],
      parts: [part('leave', 'climb', 'Climbing'), part('leave', 'clouds', 'In the clouds'), part('leave', 'out', 'Out to space'), { name: 'Back in space', time: 1 }],
      moments: ([, clouds, out]) => [[clouds, 'Into the clouds'], [out, 'Out of the air']],
      begin() { near(); visit.ask(); visit.skip(); stage.show('visit'); visit.ask(); },
      update(dt) { if (visit.on) visit.update(dt); else fly(dt); }
    },
    {
      id: 'undock', name: 'Leaving the base', song, options: [],
      parts: [{ name: 'Docked', time: 0.8 }, part('undock', 'open', 'Roof opens'), { name: 'Out', until: () => !base.busy }, { name: 'Away', time: 1.2 }],
      moments: ([, open, out, away]) => [[open, 'Dock lets go'], [out, 'Pushed out'], [away, 'You fly']],
      begin() { withBase(); base.stand(HOME.x, HOME.y); base.recall(); camera.jump(HOME.x, HOME.y); camera.zoom = rowOf('films', 'dock').zoom; },
      update(dt, t) { if (docked && t >= 0.8) base.leave(); fly(dt); base.update(dt, true); }
    }
  ];
  return {
    films,
    hulls: () => partsOf('hull'),
    // Everything as before the film, then its first moment
    begin(next, options) {
      film = next;
      if (execution.on) execution.end();
      rescue.end();
      visit.reset();
      opening.end(); ending.end();
      talk.closed(); talk.reset(); allies.clear(); stage.particles.clear(); stage.fx.clear();
      inside = docked = false; ally = null; stage.time = 100; stage.loop.speed = 1; data.store = {}; data.radio = null;
      for (const m of waresOf()) data[m.id] = 0;
      stage.show(null);
      camera.zoom = 1; camera.wantZoom = null;
      const hull = partsOf('hull').find(h => h.id === options.hull) ?? partsOf('hull')[0];
      pilot.ship(hull, builds.get(hull).parts); pilot.enter(0, 0);
      film.begin(options);
    },
    draw(g, alpha) {
      if (opening.on) { g.fade = opening.fade; if (opening.space) background.draw(g, stage.time, { light: 0.8 }); return opening.draw(g, alpha); }
      if (ending.on) { g.fade = ending.fade; if (ending.space) background.draw(g, stage.time, { light: 0.8 }); return ending.draw(g, alpha); }
      g.fade = rescue.fade ?? execution.fade;
      visit.aim(alpha);
      if (visit.on && !visit.space) { visit.draw(g, alpha); if (visit.ground) pilot.draw(g, alpha, stage); return; }
      background.draw(g, stage.time, { light: 0.6 });
      if (visit.on || film?.id === 'leave') field.draw(g, alpha);
      if (visit.on) return visit.draw(g, alpha);
      if (inside && (!rescue.on || rescue.home)) base.draw(g, alpha);
      if (rescue.on) rescue.draw(g, alpha);
      talk.draw();
      if (execution.on) execution.draw(g, alpha);
      allies.draw(g, alpha, execution.on ? execution.seen : talk.partner && (a => a === talk.partner ? 1 : 0.2));
      pilot.draw(g, alpha, stage);
    }
  };
}
