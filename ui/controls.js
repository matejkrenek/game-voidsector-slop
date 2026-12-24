// Lists of a name and a value: the controls, and what the player has done so far (game/tally.js)
import { drawText, measure, skinOf } from 'engine';
import { settings } from './data.js';
import { tr } from '../lang/index.js';

// Keys as they are set in ships/pilot.js, game/view.js and the screens. A third item: abilities of the HUD (data.abilities), one of which the ship has to have, otherwise the line is left out
const STEER = { mouse: [['Zatáčení', 'MYŠ'], ['Vpřed, brzda', 'W  S'], ['Úkrok do strany', 'A  D']], keys: [['Vpřed', 'W'], ['Zatáčení', 'A  D'], ['Brzda', 'S']] };   // by the switch in the settings
const CONTROLS = {
  flight: [['Výpad, držet = turbo', 'SHIFT', ['nitro']], ['Výkrut', 'SHIFT + A / D', ['roll']], ['Půlpřemet', 'SHIFT + S', ['loop']], ['Rychlost světla', 'V', ['light']], ['Brzda před nárazem', 'SAMA', ['guard']], ['Přiblížit, oddálit', 'KOLEČKO / + -'], ['Databáze objevů', 'I'], ['Menu', 'ESC']],
  weapons: [['Kanóny', 'MEZERNÍK / LEVÉ TL.', ['cannon']], ['Rakety', 'F / PRAVÉ TL.', ['rockets']], ['Rázová vlna', 'Q', ['pulse']], ['Přebít', 'C', ['cannon', 'rockets']]],
  world: [['Těžit', 'R'], ['Skenovat cokoli, držet', 'T', ['scan']], ['Stavět', 'B'], ['Navštívit planetu, odletět', 'N'], ['Nad planetou níž, výš', 'X / KOLEČKO'], ['Odletět z doku', 'W'], ['Promluvit s pilotem, obchodníkem', 'F'], ['Rozchod nebo návrat spojenců', 'G']]
};
export const GROUPS = Object.keys(CONTROLS), ROW = 17;

function list(g, b, el, c, rows) {
  const s = skinOf(c.skin), put = (text, x, y, color) => drawText(g, text, x, y, b.w + 40, ROW, { font: 'tiny', edge: 'none', color });
  rows.forEach(([name, value], i) => { const y = b.y + i * ROW, text = tr(String(value)); put(tr(name).toUpperCase(), b.x, y, s.dim); put(text, b.x + b.w - measure(text, 'tiny'), y, s.ink); });
}
export const drawControls = (g, b, el, c) => list(g, b, el, c, [...el.of === 'flight' ? STEER[settings.mouse ? 'mouse' : 'keys'] : [], ...(CONTROLS[el.of] ?? []).filter(([, , needs]) => !needs || needs.some(id => c.data.abilities?.[id]))]);
export const drawTally = (g, b, el, c) => list(g, b, el, c, c.data.tally ?? []);
