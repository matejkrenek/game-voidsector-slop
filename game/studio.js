// The name of the studio, shown once before the game starts. A browser plays no sound before the first click or key, so it waits for one if there was none yet.
// The slams are the sound 'studio' (sound/progress.js), the voice is a recording made by sound/voice/studio.py.
// The screen Studio reads data.studio = { t: seconds of the logo, null = it waits }, drawn by ui/studio.js
const LONG = 4.4, VOICE = new URL('../sound/voice/studio.ogg', import.meta.url);

// volume() = how loud the voice is, done() = the menu can come
export function createStudio(root, stage, volume, done) {
  const { data } = stage;
  let on = false, last = 0, voice = null, speech = null;
  const heard = () => navigator.userActivation?.hasBeenActive ?? false;
  // Read before it is needed, so that the words sit on the slams
  const words = fetch(VOICE).then(r => r.arrayBuffer()).then(x => new OfflineAudioContext(1, 1, 44100).decodeAudioData(x)).then(x => { voice = x; }).catch(e => console.error('Voice of the logo', e));
  function speak() {
    if (!voice) return;
    speech = new AudioContext();
    const src = new AudioBufferSourceNode(speech, { buffer: voice });
    src.connect(new GainNode(speech, { gain: volume() })).connect(speech.destination); src.start(0, data.studio.t);
  }
  function play() { data.studio.t = 0; last = performance.now(); stage.uiSounds.preview('studio'); speak(); }
  function press() { if (!on) return; if (data.studio.t === null) play(); else if (data.studio.t > 0.3) end(); }
  function quiet() { speech?.close(); speech = null; }
  function end() { on = false; quiet(); done(); }
  data.studio = { t: null };
  root.addEventListener('pointerup', press);
  addEventListener('keyup', e => { if (e.key !== 'Tab') press(); });   // the stage keeps keydown for itself
  return {
    begin() { on = true; if (heard()) words.then(() => { if (on && data.studio.t === null) play(); }); },
    // In every picture
    update() { if (on && stage.ui.screen !== 'studio') { on = false; quiet(); } if (!on || data.studio.t === null) return; const now = performance.now(); data.studio.t += Math.min(0.1, (now - last) / 1000); last = now; if (data.studio.t >= LONG) end(); }
  };
}
