// Lists of a name and a value: the controls, and what the player has done so far (game/tally.js)
import { drawText, measure, skinOf } from 'engine';
import { settings } from './data.js';

// Keys as they are set in ships/pilot.js, game/view.js and the screens
const STEER = { mouse: [['Zatáčení', 'MYŠ'], ['Vpřed, brzda', 'W  S'], ['Úkrok do strany', 'A  D']], keys: [['Vpřed', 'W'], ['Zatáčení', 'A  D'], ['Brzda', 'S']] };   // by the switch in the settings
const CONTROLS = {
  flight: [['Výpad, držet = turbo', 'SHIFT'], ['Výkrut', 'SHIFT + A / D'], ['Půlpřemet', 'SHIFT + S'], ['Rychlost světla', 'V'], ['Brzda před nárazem', 'SAMA'], ['Menu', 'ESC']],
  weapons: [['Kanóny', 'MEZERNÍK / LEVÉ TL.'], ['Rakety', 'F / PRAVÉ TL.'], ['Rázová vlna', 'Q'], ['Přebít', 'C']],
  world: [['Těžit', 'R'], ['Stavět', 'B'], ['Navštívit planetu, odletět', 'N'], ['Nad planetou níž, výš', 'X / KOLEČKO'], ['Odletět z doku', 'W'], ['Promluvit s pilotem, obchodníkem', 'F'], ['Rozchod nebo návrat spojenců', 'G']]
};
export const GROUPS = Object.keys(CONTROLS), ROW = 17;

function list(g, b, el, c, rows) {
  const s = skinOf(c.skin), put = (text, x, y, color) => drawText(g, text, x, y, b.w + 40, ROW, { font: 'tiny', edge: 'none', color });
  rows.forEach(([name, value], i) => { const y = b.y + i * ROW, text = String(value); put(name.toUpperCase(), b.x, y, s.dim); put(text, b.x + b.w - measure(text, 'tiny'), y, s.ink); });
}
export const drawControls = (g, b, el, c) => list(g, b, el, c, [...el.of === 'flight' ? STEER[settings.mouse ? 'mouse' : 'keys'] : [], ...CONTROLS[el.of] ?? []]);
export const drawTally = (g, b, el, c) => list(g, b, el, c, c.data.tally ?? []);
