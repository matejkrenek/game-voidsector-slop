// The little robot of the base (sprite rescue-robot in art/rescue.js): a beetle, nose up in the sprite. rot = where its nose points, 0 = right.
// r = { x, y, rot, burn: 0 to 1, how hard its engine works, size: 1 = as usual }, time in seconds, i = which one it is, so that they do not all move at once
export const ROBOT = 'rescue-robot';
export const SIZE = 0.7;   // of the sprite, a beetle next to a ship
const ION = '#6ad4ff';

export function drawRobot(g, { x, y, rot, burn = 0.5, size = 1 }, time, i = 0) {
  const at = along => [x + Math.cos(rot) * along * size, y + Math.sin(rot) * along * size];
  if (burn > 0) { g.line(...at(-1.8), ...at(-2.3 - 1.7 * burn * (0.7 + 0.3 * Math.sin(time * 40 + i * 2))), ION, { width: 0.7 * size, alpha: 0.8 }); g.glow(...at(-2.5), 3 * size, ION, { alpha: 0.2 * burn }); }
  g.sprite(ROBOT, x, y, { rot: rot + Math.PI / 2, scale: SIZE * size, t: time + i * 0.07 });
}
