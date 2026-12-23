// The little robot of the base (sprite rescue-robot in art/rescue.js): a tiny ship, nose up in the sprite. rot = where its nose points, 0 = right.
// r = { x, y, rot, burn: 0 to 1, how hard its engine works }, time in seconds, i = which one it is, so that they do not blink together
export const ROBOT = 'rescue-robot';
const ION = '#6ad4ff', EYE = '#7af0a4';

export function drawRobot(g, { x, y, rot, burn = 0.5 }, time, i = 0) {
  const k = 0.35 + 0.4 * burn, at = along => [x + Math.cos(rot) * along, y + Math.sin(rot) * along];
  if (burn > 0) { g.sprite('flame-ion', ...at(-4 - 3 * k), { rot: rot + Math.PI / 2, scale: k, t: time + i * 0.3 }); g.glow(...at(-5), 9, ION, { alpha: 0.55 * burn }); }
  g.sprite(ROBOT, x, y, { rot: rot + Math.PI / 2 });
  g.glow(...at(2), 5, EYE, { alpha: 0.45 + 0.25 * Math.sin(time * 9 + i * 2) });
}
