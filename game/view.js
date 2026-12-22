// The Game view: the menu, settings and HUD the way a player sees them. The game itself comes later
import { createStage2d } from 'engine';
import { GREEN } from '../ui/look.js';
import { uiVolume } from '../ui/data.js';

export function createGameView(root) {
  const stage = createStage2d(root, { look: 'smooth', background: GREEN.back });
  stage.uiSounds.volume(uiVolume());
  return { show: () => stage.start(stage.ui.screen ?? 'menu'), hide: () => stage.stop() };
}
