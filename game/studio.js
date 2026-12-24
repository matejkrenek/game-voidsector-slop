// The logo "RATOS uvádí VOIDSECTOR", shown once before the game starts. A browser plays no sound before the first click or key, so it waits for one if there was none yet. An app does not wait.
// The slams are the sound 'studio' (sound/progress.js). Before them the hall wakes up (the sound 'studio-hall'), at the end the camera flies away ('studio-dive').
// The screen Studio reads data.studio = { t: seconds of the logo, null = it waits }, drawn by ui/studio.js
import { desktop } from 'engine';
import { DIVE, LEAD, LONG } from '../studio/scene.js';
import { closeStudio, prepareStudio } from '../ui/studio.js';

// done() = the menu can come
export function createStudio(root, stage, done) {
  const { data } = stage;
  let on = false, last = 0, ready = false, wants = false;   // ready: the scene can be drawn, wants: a key was pressed before that
  const SOUNDS = { hall: 'studio-hall', slams: 'studio', dive: 'studio-dive' }, sound = id => stage.uiSounds.use({ snd: { press: id } }), heard = () => !!desktop || (navigator.userActivation?.hasBeenActive ?? false);
  function play() { if (!ready) { wants = true; return; } data.studio.t = 0; last = performance.now(); sound(SOUNDS.hall); }
  function press() { if (!on) return; if (data.studio.t === null) play(); else if (data.studio.t > 0.3) end(); }
  function leave() { on = false; data.studio.t = LONG; closeStudio(); }
  function end() { leave(); done(); }
  data.studio = { t: null };
  root.addEventListener('pointerup', press);
  addEventListener('keyup', e => { if (e.key !== 'Tab') press(); });   // the stage keeps keydown for itself
  return {
    begin() { on = true; prepareStudio().then(() => { ready = true; if (on && wants && data.studio.t === null) play(); }); stage.uiSounds.prepare([{ id: 'studio', els: [{ snd: SOUNDS }] }]); if (heard()) play(); },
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
