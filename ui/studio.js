// The logo of the studio in the UI. It is a 3D scene (studio/scene.js) drawn into the picture of the UI, it has its own look, not the one of the game
import { drawText, measure } from 'engine';
import { LONG, createScene } from '../studio/scene.js';

const BACK = '#040405', PALE = '#8f989e', FADE = 0.3;
let scene = null;
// Everything is drawn once, so that nothing is missing or late when the logo starts
export function prepareStudio() { if (!scene) { scene = createScene(); for (const t of [1, 3.3]) scene.render(t, 64, 36); } }
export function closeStudio() { scene?.close(); scene = null; }

// t = seconds, null = it waits for a key
export function drawStudio(g, b, t, time) {
  g.fillStyle = BACK; g.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
  if (t === null) { const text = 'STISKNI LIBOVOLNOU KLÁVESU'; if (Math.floor(time * 1.6) % 2 === 0) drawText(g, text, b.x + (b.w - measure(text, 'small')) / 2, b.y + b.h / 2 - 7, 300, 14, { font: 'small', edge: 'none', color: PALE }); return; }
  if (t >= LONG) return;   // it is over, the scene is gone
  prepareStudio();
  const { a, d } = g.getTransform();
  g.save();
  g.globalAlpha *= Math.max(0, Math.min(1, t / 0.25, (LONG - t) / FADE)); g.imageSmoothingEnabled = true;
  g.drawImage(scene.render(t, b.w * a, b.h * d), b.x, b.y, b.w, b.h);
  // Darker corners
  const dark = g.createRadialGradient(b.x + b.w / 2, b.y + b.h / 2, b.h * 0.45, b.x + b.w / 2, b.y + b.h / 2, Math.hypot(b.w, b.h) * 0.56);
  dark.addColorStop(0, '#00000000'); dark.addColorStop(1, '#000000b0'); g.fillStyle = dark; g.fillRect(b.x, b.y, b.w, b.h);
  g.restore();
}
