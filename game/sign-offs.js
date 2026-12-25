// How a pilot ends a message: "roger", "over", "copy that". Recordings made by sound/voice/radio.py, because computed sounds cannot say words
import { sharedAudio } from 'engine';

const DIR = new URL('../sound/voice/radio/', import.meta.url).href;
const WORDS = ['roger', 'roger-that', 'roger-over', 'copy', 'copy-over', 'over', 'out', 'ten-four'];

// volume() = how loud effects are
export function createSignOffs(volume) {
  let ctx = null, ready = null, waves = [], last = -1, now = null;
  const load = () => ready ??= Promise.all(WORDS.map(async w => {
    const r = await fetch(`${DIR}${w}.ogg`);
    if (!r.ok) throw new Error(`${w}: ${r.status}`);
    return new OfflineAudioContext(1, 1, 44100).decodeAudioData(await r.arrayBuffer());
  })).then(all => { waves = all; }).catch(e => { ready = null; console.error('Words of the radio', e); });
  return {
    load,
    get speaking() { return !!now; },
    // One of them, never the same twice in a row
    play(rate = 1) {
      if (!waves.length) return;
      ctx ??= sharedAudio();
      let i = Math.floor(Math.random() * (waves.length - (last < 0 ? 0 : 1)));
      if (last >= 0 && i >= last) i++;
      last = i;
      const src = new AudioBufferSourceNode(ctx, { buffer: waves[i], playbackRate: rate }), gain = new GainNode(ctx, { gain: volume() });
      src.connect(gain).connect(ctx.destination);
      const mine = now = { src, gain };
      src.onended = () => { if (now === mine) now = null; };
      ctx.resume().catch(() => {});
      src.start();
    },
    stop() { if (!now) return; now.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.015); now.src.stop(ctx.currentTime + 0.08); now = null; }
  };
}
