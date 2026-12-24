// The logo "RATOS PRESENTS", shown once before the game starts. A browser plays no sound before the first click or key, so it waits for one where that is so. An app and a browser that allows sound at once do not wait.
// The slams are the sound 'studio' (sound/progress.js). Before them the hall wakes up (the sound 'studio-hall'), at the end the camera flies away ('studio-dive').
// The screen Studio reads data.studio = { t: seconds of the logo, null = it waits }, drawn by ui/studio.js
import { onSound, soundAllowed } from 'engine';
import { DIVE, LEAD, LONG } from '../studio/scene.js';
import { closeStudio, prepareStudio } from '../ui/studio.js';

const PATIENCE = 3000;   // ms the logo waits for its sounds, then it goes on without them

// done() = the menu can come
export function createStudio(root, stage, done) {
  const { data } = stage;
  let on = false, last = 0, ready = false, wants = false;   // ready: the scene can be drawn and its sounds heard, wants: a key was pressed before that
  const SOUNDS = { hall: 'studio-hall', slams: 'studio', dive: 'studio-dive' }, sound = id => stage.uiSounds.use({ snd: { press: id } });
  function play() { if (!ready) { wants = true; return; } data.studio.t = 0; last = performance.now(); sound(SOUNDS.hall); }
  function press() { if (!on) return; if (data.studio.t === null) play(); else if (data.studio.t > 0.3) end(); }
  function leave() { on = false; data.studio.t = LONG; closeStudio(); }
  function end() { leave(); done(); }
  data.studio = { t: null };
  root.addEventListener('pointerup', press);
  addEventListener('keyup', e => { if (e.key !== 'Tab') press(); });   // the stage keeps keydown for itself
  return {
    begin() { on = true; Promise.all([prepareStudio(), Promise.race([stage.uiSounds.ready(Object.values(SOUNDS)), new Promise(r => setTimeout(r, PATIENCE))])]).then(() => { ready = true; if (on && wants && data.studio.t === null) play(); }); if (soundAllowed()) play(); else onSound(() => { if (on && data.studio.t === null && !navigator.userActivation?.hasBeenActive) play(); }); },   // after a click press() starts it
    // In every picture
    update() {
      if (on && stage.ui.screen !== 'studio') leave();
      if (!on || data.studio.t === null) return;
      const now = performance.now(), was = data.studio.t, t = was + Math.min(0.1, (now - last) / 1000);
      data.studio.t = t; last = now;
      if (was < LEAD && t >= LEAD) sound(SOUNDS.slams);
      if (was < DIVE && t >= DIVE) sound(SOUNDS.dive);
      if (t >= LONG) end();
    }
  };
}
