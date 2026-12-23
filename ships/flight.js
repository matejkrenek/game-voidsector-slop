// Trying a ship out in the Ships view: the ship under the controls (pilot.js) in an empty space. Nothing else is here
import { createBackdrop2d, createStage2d } from 'engine';
import { effectsVolume, onSetting } from '../ui/data.js';
import { createBlasts } from './blast.js';
import { ACTIONS, createPilot } from './pilot.js';

const BACK = 1.6;   // seconds after an explosion before the ship is here again

export function createFlight(host) {
  const sky = createBackdrop2d([{ parallax: 0.15, count: 9, size: [1, 1], colors: ['#2c4038', '#3c5a4c'] }, { parallax: 0.4, count: 4, size: [1, 2], colors: ['#48705c', '#6a9a80'] }], 'flight');
  const stage = createStage2d(host, {
    height: 270, background: '#060a0c', bloom: 0.5, live: [], hearing: { reach: 900 }, actions: ACTIONS,
    update(dt, stage) {
      blasts.update(dt);
      if (!gone) return pilot.update(dt, stage);
      pilot.rest(dt);
      if ((gone = Math.max(0, gone - dt))) return;
      pilot.body.lit = 1; pilot.watch(false);
    },
    draw(g, alpha, stage) { g.fade = pilot.light.fade ?? ['#000000', 0]; if (!pilot.light.blind) sky.draw(g, stage.time); blasts.draw(g, alpha); pilot.draw(g, alpha, stage, gone > 0); }
  });
  const blasts = createBlasts(stage);
  let gone = 0;   // seconds until a ship that was blown up is back
  stage.track(...blasts.pools);
  const pilot = createPilot(stage), volume = () => stage.sfx.volume(effectsVolume());
  volume();
  onSetting.add(volume);
  pilot.watch();
  // Blows the ship up in one of the ways of the table Explosions of ships
  function blast(kind) {
    if (gone || pilot.light.flying) return;
    pilot.light.cancel();
    const { x, y } = pilot.body;
    gone = blasts.play(pilot.body, { kind, kick: 1, freeze: true }) + BACK;
    pilot.enter(x, y);
  }
  return { ship: pilot.ship, ask: pilot.ask, blast, get look() { return pilot.light.look; }, set look(id) { pilot.light.look = id; }, start: () => stage.start(), stop: () => stage.stop() };
}
