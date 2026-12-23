// The Game view: the menu, settings and HUD the way a player sees them. The game itself comes later
import { createStage2d, openTables } from 'engine';
import { GREEN } from '../ui/look.js';
import { musicVolume, onSetting, uiVolume } from '../ui/data.js';

export function createGameView(root) {
  const stage = createStage2d(root, { look: 'smooth', background: GREEN.back });
  const setVolume = () => { stage.uiSounds.volume(uiVolume()); stage.music.volume(musicVolume()); };
  openTables();
  setVolume();
  onSetting.add(setVolume);
  return { show: () => stage.start(stage.ui.screen ?? 'menu'), hide: () => stage.stop() };
}
