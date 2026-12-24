// What happens in space behind the menu and settings: the camera drifts past planets and asteroids and ships fight in front of them. Silent, so that the music is heard
import { createBattle } from './battle.js';

const DRIFT = 70;   // pixels per second. The ships fly along, everything else passes by, the farther the slower

export function createMenuScene(stage, background) {
  const { camera } = stage;
  const battle = createBattle({
    stage,
    particles: stage.particles,
    view: () => camera,
    // The menu is on the left, on a tall screen it is over everything
    area: () => camera.w > camera.h ? { x: camera.x + camera.w * 0.2, y: camera.y, w: camera.w * 0.56, h: camera.h * 0.8 } : { x: camera.x, y: camera.y, w: camera.w * 0.8, h: camera.h * 0.8 }
  });
  stage.track(...battle.pools);
  let dark = 0;
  return {
    // From the beginning, at the start of space
    enter() { camera.follow(null); camera.jump(0, 0); battle.reset(); },
    // Ships could have been changed meanwhile
    refresh: battle.refresh,
    update(dt) { camera.x += DRIFT * dt; battle.update(dt, stage.time, DRIFT); },
    draw(g, alpha) {
      dark += ((['settings', 'controls', 'credits', 'changelog'].includes(stage.ui.screen) ? 0.62 : 0) - dark) * 0.12;   // so that small texts can be read
      g.fade = [background.color, dark];
      background.draw(g, stage.time, { rocky: true });
      battle.draw(g, alpha, stage.time);
    }
  };
}
