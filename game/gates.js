// The zones of space (zones.js) as the ship meets them: in which one it is, what it needs there and what happens without it. A ship that lacks something of its zone or of a nearer one loses its hull bit by bit: dust, radiation, heat, star wind (columns of the table Zones). Zones without damage only warn.
// Nothing happens at home in the base or near it, at light speed and while somebody talks to the player, see safe().
// The HUD reads data.zone: null | { id, name, said: 0 to 1, how much of its name is seen after the ship has come in, missing: [names of what the ship lacks], danger: what it is, burns: it takes the hull now, ahead: null | { missing, danger } of a farther zone that is near }, drawn by ui/zone.js
import { nameOf, partName } from '../data/names.js';
import { rowOf } from 'engine';
import { flightOf } from '../ships/build.js';
import { levelOf, lineOf, partOf } from '../ships/levels.js';
import { rankOf, sizeOf } from '../ships/sizes.js';
import { zoneAt, zones } from './zones.js';
import { tr } from '../lang/index.js';

const NEAR = 600, BACK = 150, SAID = 6;   // from how far a zone is announced, how far back over its border the ship is still in it (px), how long its name is seen (s)
const CALM = 1.5, EVERY = 0.6, BEEP = 1.6;   // seconds in a zone before it hurts, between two losses, between two alarms
const RESERVE = 1.1;   // how many times more fuel than the straight way home needs
const DANGERS = { enemies: 'NEPŘÁTELÉ', dust: 'PRACH', radiation: 'RADIACE', heat: 'ŽÁR', wind: 'HVĚZDNÝ VÍTR' };
const clamp = v => Math.max(0, Math.min(1, v)), smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const parts = build => Object.values(build.parts).filter(Boolean), shieldOf = build => Math.max(0, ...parts(build).filter(id => partOf(id) === 'shield').map(levelOf));
const shield = level => ({ kind: 'shield', name: () => partName('shield' + (level > 1 ? '@' + level : '')), has: build => shieldOf(build) >= level });
// Has the ship what a zone needs? Of more needs of one kind only the last one is told
const NEEDS = {
  weapon: { kind: 'weapon', name: () => tr('zbraň'), has: build => parts(build).some(id => ['gun', 'rocket'].includes(lineOf(id))) },
  'shield-1': shield(1), 'shield-2': shield(2), 'shield-3': shield(3),
  middle: { kind: 'size', name: () => tr('{0} loď', nameOf('sizes', rowOf('sizes', 'middle'))), has: build => rankOf(sizeOf(build.hull)) >= rankOf('middle') }
};

// What a ship lacks in a zone and in all before it: { missing: names, danger, hurts }
export function lacks(zone, build) {
  const unmet = zones().filter(z => z.from <= zone.from && NEEDS[z.needs] && !NEEDS[z.needs].has(build)), last = unmet.at(-1), told = new Map(unmet.map(z => [NEEDS[z.needs].kind, NEEDS[z.needs].name().toUpperCase()]));
  return { missing: [...told.values()], danger: last ? tr(DANGERS[last.danger] ?? '') : '', hurts: Math.max(0, ...unmet.map(z => Number(z.hurts) || 0)) };
}

// The same for a list of ids of needs: names of those the ship does not meet, of one kind only the last one
export const without = (needs, build) => [...new Map(needs.filter(id => NEEDS[id] && !NEEDS[id].has(build)).map(id => [NEEDS[id].kind, NEEDS[id].name().toUpperCase()])).values()];

// safe() = nothing can happen to the ship now, home() = where it goes for fuel { x, y }
export function createGates(stage, pilot, player, { safe, home }) {
  const { data, sfx, fx } = stage, ship = pilot.body;
  let zone = null, said = 0, inside = 0, tick = 0, beep = 0;
  // Is there not enough fuel for the way back from here?
  function dry() { const { x, y } = home(), burn = flightOf(pilot.build.hull)[1].burn ?? 1; return data.fuel < Math.hypot(ship.x - x, ship.y - y) / Math.max(1, pilot.top) * burn * RESERVE; }
  function reset() { zone = null; said = inside = tick = beep = 0; data.zone = null; }
  return {
    reset() { reset(); sfx.prepare(['radar-ping', 'heat-alarm', 'heat-burn']); },
    // The ship is over a planet
    leave() { data.zone = null; inside = 0; },
    // After the ship has moved
    update(dt) {
      const far = Math.hypot(ship.x, ship.y), now = zoneAt(far, true), out = !zone || now.from > zone.from, fast = pilot.light.blind;
      said = Math.max(0, said - dt);
      if (now !== zone && !fast && (out || far < zone.from - BACK)) {
        if (zone && zone.id !== now.id) { said = SAID; sfx.play('radar-ping'); if (out) inside = 0; }
        zone = now;
      }
      const { missing, danger, hurts } = lacks(zone, pilot.build), next = zones().find(z => z.from > zone.from), near = next && !fast && next.from - far < NEAR ? lacks(next, pilot.build) : null, calm = safe() || fast || player.dead;
      const lost = missing.length && hurts > 0;
      if (!lost || calm) inside = tick = beep = 0;
      else if ((inside += dt) > CALM) {
        const size = Math.max(0.8, ship.r / 18);
        fx.stream('heat-embers', ship.x, ship.y, dt * 0.8, { angle: Math.random() * 7, vx: ship.vx, vy: ship.vy, scale: size });
        if ((beep -= dt) <= 0) { beep = BEEP; sfx.play('heat-alarm', { vol: 0.55 }); }
        if ((tick += dt) >= EVERY) {
          tick -= EVERY;
          const a = Math.random() * 7;
          player.hurt(data.max_hp * hurts * EVERY, ship.x + Math.cos(a) * ship.r * 0.5, ship.y + Math.sin(a) * ship.r * 0.5);
          sfx.play('heat-burn', { x: ship.x, y: ship.y, vol: 0.35 });
        }
      }
      const short = near ? [...near.missing.some(m => !missing.includes(m)) ? near.missing : [], ...dry() ? [tr('PALIVO NA CESTU ZPÁTKY')] : []] : [], ahead = short.length ? { missing: short, danger: near.missing.includes(short[0]) ? near.danger : '' } : null;
      data.zone = { id: zone.id, name: nameOf('zones', zone), said: Math.min(smooth((SAID - said) / 1.2), smooth(said / 1.4)), missing, danger, burns: !!lost && !calm, ahead };
    }
  };
}
