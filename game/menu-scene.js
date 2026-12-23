// The living space behind the menu and settings: the camera drifts past planets and asteroids and ships fight in front of them. Silent, so that the music is heard
import { createBackground } from '../space/background.js';
import { createBattle } from './battle.js';

const DRIFT = 14;   // pixels per second
// What the Sprites view has under Space (Behind the menu), Planets and Asteroids is what is seen here
const PLACE = {
  sky: 'menu', seed: 1,
  planets: [
    { id: 'ice', x: 20, y: -88, depth: 0.08, dim: 0.35 }, { id: 'moon', x: 330, y: 70, depth: 0.1, dim: 0.3 }, { id: 'lava', x: -330, y: -60, depth: 0.1, dim: 0.3 },
    { id: 'jupiter', x: 150, y: 28, depth: 0.14, dim: 0.12 }, { id: 'forest', x: 470, y: -50, depth: 0.12, dim: 0.2 }
  ],
  belts: [
    { depth: 0.35, count: 10, kinds: ['pebble', 'small', 'small', 'rock'], dim: 0.55, spin: 0.15 },
    { depth: 0.75, count: 5, kinds: ['small', 'rock', 'iron', 'crystal', 'plasma', 'dark', 'boulder'], dim: 0.25, spin: 0.2 }
  ]
};

export function createMenuScene() {
  let background = null, battle = null, dark = 0;
  return {
    // Once the edits of the user are loaded
    open(stage) {
      if (battle) return battle.refresh();
      const { camera } = stage;
      background = createBackground(PLACE);
      stage.gfx.background = background.color;
      battle = createBattle({
        particles: stage.particles,
        view: () => camera,
        // The menu is on the left, on a tall screen it is over everything
        area: () => camera.w > camera.h ? { x: camera.x + camera.w * 0.2, y: camera.y, w: camera.w * 0.56, h: camera.h * 0.8 } : { x: camera.x, y: camera.y, w: camera.w * 0.8, h: camera.h * 0.8 }
      });
      stage.track(...battle.pools);
      return battle.refresh();
    },
    update(dt, stage) { stage.camera.x += DRIFT * dt; battle?.update(dt, stage.time); },
    draw(g, alpha, stage) {
      if (!battle) return;
      const want = stage.ui.screen === 'settings' ? 0.62 : 0;   // so that small texts can be read
      dark += (want - dark) * 0.12;
      g.fade = [background.color, dark];
      background.draw(g, stage.time);
      battle.draw(g, alpha, stage.time);
    }
  };
}
