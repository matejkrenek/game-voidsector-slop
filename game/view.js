// The Game view: the menu and settings with a fight behind them, and the game. So far the game is flying through endless space with a random ship and mining what is there (field.js).
// Hull, level and experience in the HUD are samples, the rest is real
import { createStage2d, openTables, partsOf } from 'engine';
import { GREEN } from '../ui/look.js';
import { effectsVolume, musicVolume, onSetting, uiVolume } from '../ui/data.js';
import { randomBuild } from '../ships/build.js';
import { ACTIONS, createPilot } from '../ships/pilot.js';
import { createBackground } from '../space/background.js';
import { createMenuScene } from './menu-scene.js';
import { createField } from './field.js';

// What is around the start. Its look is in the Sprites view: Space (Behind the menu), Planets and Asteroids
const SPACE = {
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

export function createGameView(root) {
  let background = null, menu = null, pilot = null, field = null, playing = null;   // playing: is the game on, or the menu. null = neither yet
  const stage = createStage2d(root, {
    height: 270, background: GREEN.back, bloom: 0.5, live: ['hud'], behind: ['menu', 'settings'], actions: ACTIONS, hearing: { reach: 900 },
    update(dt, stage) {
      if (!menu) return;
      if (!playing) return menu.update(dt);
      pilot.update(dt, stage);
      field.update(dt);
      stage.data.heading = pilot.body.rot + Math.PI / 2;
    },
    draw(g, alpha, stage) {
      countFrames();
      if (!menu) return;
      if (!playing) return menu.draw(g, alpha);
      g.fade[1] = 0;
      background.draw(g, stage.time, { light: 0.6 });   // so that the HUD can be read and ships are seen
      field.draw(g, alpha);
      pilot.draw(g, alpha, stage);
    },
    onScreen: turn
  });
  // Really drawn frames, counted twice a second
  let frames = 0, since = 0;
  function countFrames() {
    const now = performance.now(), time = now - since;
    frames++;
    if (time < 500) return;
    if (time < 2000) stage.data.fps = Math.round(frames * 1000 / time);   // longer = the view was closed
    frames = 0; since = now;
  }
  // From the menu to the game and back
  function turn(id) {
    const game = id === 'hud';
    if (!menu || game === playing) return;
    playing = game;
    stage.particles.clear();
    if (!game) return menu.enter();
    const hulls = partsOf('hull'), hull = hulls[Math.floor(Math.random() * hulls.length)];
    pilot.ship(hull, randomBuild(hull).parts);
    pilot.enter(0, 0);
    field.enter();
    pilot.watch();
  }
  // Once the edits of the user are loaded
  function open() {
    if (!menu) {
      background = createBackground(SPACE);
      stage.gfx.background = background.color;
      menu = createMenuScene(stage, background);
      pilot = createPilot(stage, 'flown-ship-game');
      field = createField(stage, pilot);
      turn(stage.ui.screen);
    }
    menu.refresh();
  }
  const setVolume = () => { stage.uiSounds.volume(uiVolume()); stage.music.volume(musicVolume()); stage.sfx.volume(effectsVolume()); };
  openTables();
  setVolume();
  onSetting.add(setVolume);
  return { show: () => { stage.start(stage.ui.screen ?? 'menu'); stage.ready.then(open); }, hide: () => stage.stop() };
}
