// The name of the studio, shown once before the game starts. A browser plays no sound before the first click or key, so it waits for one if there was none yet.
// The screen Studio reads data.studio = { t: seconds of the logo, null = it waits }, drawn by ui/studio.js
const LONG = 3.6;

// done() = the menu can come
export function createStudio(root, stage, done) {
  const { data } = stage;
  let on = false, last = 0;
  const heard = () => navigator.userActivation?.hasBeenActive ?? false;
  function play() { data.studio.t = 0; last = performance.now(); stage.uiSounds.preview('studio'); }
  function press() { if (!on) return; if (data.studio.t === null) play(); else if (data.studio.t > 0.3) end(); }
  function end() { on = false; done(); }
  data.studio = { t: null };
  root.addEventListener('pointerup', press);
  addEventListener('keyup', e => { if (e.key !== 'Tab') press(); });   // the stage keeps keydown for itself
  return {
    begin() { on = true; if (heard()) play(); },
    // In every picture
    update() { on &&= stage.ui.screen === 'studio'; if (!on || data.studio.t === null) return; const now = performance.now(); data.studio.t += Math.min(0.1, (now - last) / 1000); last = now; if (data.studio.t >= LONG) end(); }
  };
}
