// Lists of a name and a value: the controls, and what the player has done so far (game/tally.js)
import { drawText, measure, skinOf } from 'engine';
import { settings } from './data.js';

// Keys as they are set in ships/pilot.js, game/view.js and the screens
const STEER = { mouse: [['Turn', 'MOUSE'], ['Forward, brake', 'W  S'], ['Slip aside', 'A  D']], keys: [['Forward', 'W'], ['Turn', 'A  D'], ['Brake', 'S']] };   // by the switch in the settings
const CONTROLS = {
  flight: [['Dash, hold to boost', 'SHIFT'], ['Barrel roll', 'SHIFT + A / D'], ['Half loop', 'SHIFT + S'], ['Light speed', 'V'], ['Menu', 'ESC']],
  weapons: [['Guns', 'SPACE / LEFT BUTTON'], ['Rockets', 'F / RIGHT BUTTON'], ['Shockwave', 'Q'], ['Reload', 'C']],
  world: [['Mine', 'R'], ['Base, ring or outpost', 'B'], ['Leave the dock', 'W'], ['Talk to a pilot or merchant', 'F'], ['Allies roam or return', 'G']]
};
export const GROUPS = Object.keys(CONTROLS), ROW = 17;

function list(g, b, el, c, rows) {
  const s = skinOf(c.skin), put = (text, x, y, color) => drawText(g, text, x, y, b.w + 40, ROW, { font: 'tiny', edge: 'none', color });
  rows.forEach(([name, value], i) => { const y = b.y + i * ROW, text = String(value); put(name.toUpperCase(), b.x, y, s.dim); put(text, b.x + b.w - measure(text, 'tiny'), y, s.ink); });
}
export const drawControls = (g, b, el, c) => list(g, b, el, c, [...el.of === 'flight' ? STEER[settings.mouse ? 'mouse' : 'keys'] : [], ...CONTROLS[el.of] ?? []]);
export const drawTally = (g, b, el, c) => list(g, b, el, c, c.data.tally ?? []);
