// Trying a ship out in the Ships view: the ship under the controls (pilot.js) in an empty space. Nothing else is here
import { createBackdrop2d, createStage2d } from 'engine';
import { effectsVolume, onSetting } from '../ui/data.js';
import { ACTIONS, createPilot } from './pilot.js';

export function createFlight(host) {
  const sky = createBackdrop2d([{ parallax: 0.15, count: 9, size: [1, 1], colors: ['#2c4038', '#3c5a4c'] }, { parallax: 0.4, count: 4, size: [1, 2], colors: ['#48705c', '#6a9a80'] }], 'flight');
  const stage = createStage2d(host, {
    height: 270, background: '#060a0c', bloom: 0.5, live: [], hearing: { reach: 900 }, actions: ACTIONS,
    update: (dt, stage) => pilot.update(dt, stage),
    draw(g, alpha, stage) { g.fade = pilot.light.fade ?? ['#000000', 0]; if (!pilot.light.blind) sky.draw(g, stage.time); pilot.draw(g, alpha, stage); }
  });
  const pilot = createPilot(stage), volume = () => stage.sfx.volume(effectsVolume());
  volume();
  onSetting.add(volume);
  pilot.watch();
  return { ship: pilot.ship, ask: pilot.ask, start: () => stage.start(), stop: () => stage.stop() };
}
