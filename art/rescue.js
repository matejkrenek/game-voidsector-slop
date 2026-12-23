// The little robots of the base, which also come for a ship without fuel (game/robot.js draws them): beetles in the green of the player's ship, a little lighter so that they are seen over it. Nose up, their legs move
import { mirrored } from './colors.js';

const COLORS = { E: '#6f9f86', M: '#4b7863', K: '#1b2f26', J: '#557d6a', P: '#5fd992' };   // head and edge, shell, the gap between its wings, legs, eye
const FRAMES = [`.EP JEM .MK JMK .EK`, `.EP .EM JMK .MK JEK`].map(mirrored);
export default [{ id: 'rescue-robot', name: 'Robot', folder: 'Rescue', main: COLORS.P, colors: COLORS, w: 5, h: 5, frames: FRAMES, fps: 9 }];
