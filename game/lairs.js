// Planets of guardians (the table Guardians): one lies in the zone of each, given by the seed of the game, aside from everything else, and stays there. It glows red until its guardian is beaten, then it is a planet like any other (lodes.js).
// The ship is let in only with what the zone and the guardian want (gates.js), so that nobody falls into a fight that cannot be won. The fight itself is in arena.js.
import { onTable, random, rowOf, rowsOf } from 'engine';
import { nameOf } from '../data/names.js';
import { without } from './gates.js';
import { zoneRow } from './zones.js';

const INSIDE = 900, BEFORE = 500, FREE = 160, CROWDED = 20;   // how far behind the beginning of its zone a lair lies at least, how far before the end of fragments (px), free space around, asteroids in a cell of a biome that leave no room
const NEAR = 1000, RED = '#ff4d40';
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// taken(x, y, r) = is something built or lying there. onWin(row) = what the player gets for a beaten guardian
export function createLairs(stage, pilot, field, { taken, onWin }) {
  let places = {}, beaten = new Set(), stale = false;   // places: id of a guardian: [x, y]
  onTable(() => { stale = true; });
  const guardians = () => rowsOf('guardians').filter(r => rowOf('planets', r.planet) && rowOf('enemies', r.id) && zoneRow(r.zone));
  const lairOf = row => ({ id: row.id, x: places[row.id][0], y: places[row.id][1], name: nameOf('enemies', rowOf('enemies', row.id)), dead: beaten.has(row.id) });
  // Those that have no place yet get one
  function lay() {
    stale = false;
    const fresh = guardians().filter(row => !places[row.id]), { seed } = field.state;
    for (const row of fresh) {
      const rnd = random('lair', seed, row.id), zone = zoneRow(row.zone), r = rowOf('planets', row.planet).size, a = rnd() * Math.PI * 2, d = zone.from + INSIDE + rnd() * Math.max(0, zone.till - BEFORE - zone.from - INSIDE), from = { x: Math.cos(a) * d, y: Math.sin(a) * d };
      const bad = (x, y) => Math.hypot(x, y) < zone.from + r || taken(x, y, r + FREE) || field.cosmos.hot(x, y, r) || field.cosmos.near(x, y, r).some(b => b.row.crowd > CROWDED) || !field.open(x, y, r + FREE);
      let at = from;
      for (let i = 0; i < 300; i++) { const b = i * 2.4, e = 120 * Math.sqrt(i), p = { x: from.x + Math.cos(b) * e, y: from.y + Math.sin(b) * e }; if (!bad(p.x, p.y)) { at = p; break; } }
      places[row.id] = [Math.round(at.x), Math.round(at.y)];
    }
    field.orbit(fresh.map(planetOf));
  }
  const planetOf = row => ({ row: rowOf('planets', row.planet), look: 1, x: places[row.id][0], y: places[row.id][1], lair: row.id });
  return {
    // The guardian of a zone: { id, x, y, name, dead } or null
    of(zone) { const row = guardians().find(r => r.zone === String(zone)); return row && places[row.id] ? lairOf(row) : null; },
    // The row of the guardian who still lives on a planet, or null
    on: planet => (planet?.lair && !beaten.has(planet.lair) && rowOf('guardians', planet.lair)) || null,
    // What the ship lacks to be let in: names
    lacks: row => without([zoneRow(row.zone)?.needs, row.needs], pilot.build),
    near: (x, y, r) => guardians().some(row => places[row.id] && far(lairOf(row), { x, y }) < r + rowOf('planets', row.planet).size),
    win(row) { if (beaten.has(row.id)) return; beaten.add(row.id); onWin(row); },
    // Beside a guardian, who is then there again, for the debug menu
    visit(id) { const row = guardians().find(r => r.id === id); if (!row) return null; beaten.delete(id); const { x, y } = lairOf(row); return { x, y: y + rowOf('planets', row.planet).size + 20, rot: -Math.PI / 2 }; },
    get state() { return { places, beaten: [...beaten] }; },
    // After the field and buildings
    reset(was) { places = { ...was?.places }; beaten = new Set(was?.beaten); field.orbit(guardians().filter(row => places[row.id]).map(planetOf)); lay(); },
    update() {
      if (stale) lay();
      for (const row of guardians()) { const at = lairOf(row); if (far(at, pilot.body) < NEAR) field.keepOut(at.x, at.y, rowOf('planets', row.planet).size + 20); }
    },
    draw(g) {
      if (pilot.light.blind) return;
      for (const row of guardians()) {
        const { x, y, dead } = lairOf(row), r = rowOf('planets', row.planet).size * 0.75, t = stage.time * 0.35 % 1;
        if (dead || !g.camera.sees(x, y, r * 3)) continue;
        g.layer('lairs', { z: -510 });
        g.glow(x, y, r * 2.1, RED, { alpha: 0.4 + 0.12 * Math.sin(stage.time * 2.2) });
        g.ring(x, y, r + 6 + t * 46, RED, { width: 1.2, alpha: 0.6 * (1 - t), add: 1 });
      }
    }
  };
}
