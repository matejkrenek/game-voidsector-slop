// Shapes of ships, nose up. S = one shape, B = also mirrored
const S = (c, p, more) => ({ c, p, ...more }), B = (c, p, more) => S(c, p, { both: true, ...more });
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const HULL = '#5d6a86', DARK = '#39415c', GLASS = '#7df0ff';

export const PLAYER = {
  viper: [B(DARK, [[2, 2], [13, 9], [13, 13], [3, 10]]), B('team', [[9, 6], [13, 9], [13, 13], [9, 11]]), B(DARK, box(2, 8, 4, 6)), S(HULL, [[0, -17], [5, 0], [5, 11], [-5, 11], [-5, 0]]), S('team', [[0, -17], [2.500, -8], [-2.500, -8]]), S(GLASS, [[0, -6], [2.500, 1], [0, 4], [-2.500, 1]], { lit: true })]
};
