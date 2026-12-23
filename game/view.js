// The Game view: the menu, settings and HUD the way a player sees them, with a living space behind the menu. The game itself comes later
import { createStage2d, openTables } from 'engine';
import { GREEN } from '../ui/look.js';
import { musicVolume, onSetting, uiVolume } from '../ui/data.js';
import { createMenuScene } from './menu-scene.js';

export function createGameView(root) {
  const scene = createMenuScene();
  const stage = createStage2d(root, { height: 270, background: GREEN.back, bloom: 0.5, live: [], behind: ['menu', 'settings'], update: scene.update, draw: scene.draw });
  const setVolume = () => { stage.uiSounds.volume(uiVolume()); stage.music.volume(musicVolume()); };
  openTables();
  setVolume();
  onSetting.add(setVolume);
  return {
    show: () => { stage.start(stage.ui.screen ?? 'menu'); stage.ready.then(() => scene.open(stage)); },
    hide: () => stage.stop()
  };
}
