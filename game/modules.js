// Modules offered on a new level and in the dock. gun = changes the main gun, auto = a weapon that fires by itself (weapons.js), hull = a passive
// fuse: a full weapon together with this passive on level 3 offers a fusion
import { RULES } from './rules.js';

const n = (v, unit = '') => '+' + v + unit;
export const MODULES = {
  twin: { kind: 'gun', name: 'Split barrel', text: 'One more projectile, less damage each', max: 3 },
  coils: { kind: 'gun', name: 'Hot coils', text: 'Fire rate ' + n(16, '%'), max: 5 },
  core: { kind: 'gun', name: 'Dense plasma', text: 'Gun damage ' + n(22, '%'), max: 5 },
  pierce: { kind: 'gun', name: 'Phase rounds', text: 'Shots pass through one more target', max: 3 },
  bounce: { kind: 'gun', name: 'Ricochet', text: 'Shots jump to another enemy', max: 3 },
  missiles: { kind: 'auto', name: 'Seeker rack', text: 'Homing missiles with a blast', fuse: 'payload', fused: ['Swarmfall', 'Missiles never stop coming'] },
  drones: { kind: 'auto', name: 'Wingmen', text: 'Drones circle you and shoot', fuse: 'shield', fused: ['Aegis wing', 'Drones also shoot down enemy fire'] },
  arc: { kind: 'auto', name: 'Arc coil', text: 'Lightning jumps between enemies', fuse: 'cooler', fused: ['Thunderhead', 'Twice the jumps, each one explodes'] },
  mines: { kind: 'auto', name: 'Mine layer', text: 'Drops mines behind the ship', fuse: 'drill', fused: ['Excavator', 'Mines break into more mines'] },
  rail: { kind: 'auto', name: 'Rail spike', text: 'A beam through everything in line', fuse: 'crit', fused: ['Voidpiercer', 'Fires both ways, always critical'] },
  field: { kind: 'auto', name: 'Static field', text: 'Burns everything near the hull', fuse: 'engine', fused: ['Event horizon', 'The field pulls enemies in'] },
  plating: { kind: 'hull', name: 'Plating', text: 'Hull ' + n(25) + ' and repair' },
  shield: { kind: 'hull', name: 'Shield cell', text: 'Shield ' + n(15) + ', charges faster' },
  engine: { kind: 'hull', name: 'Afterburner', text: 'Speed ' + n(9, '%') + ', dash charges faster' },
  magnet: { kind: 'hull', name: 'Tractor field', text: 'Pick-up range ' + n(40, '%') },
  drill: { kind: 'hull', name: 'Drill optics', text: 'Mining ' + n(35, '%') + ' and longer beam' },
  crit: { kind: 'hull', name: 'Targeting', text: 'Critical chance ' + n(8, '%') },
  cooler: { kind: 'hull', name: 'Cryo loop', text: 'Modules fire ' + n(12, '%') + ' faster' },
  payload: { kind: 'hull', name: 'Payload', text: 'Blasts and fields ' + n(15, '%') + ' larger' },
  greed: { kind: 'hull', name: 'Refinery', text: 'Ore ' + n(20, '%') + ', hold ' + n(15) },
  repair: { kind: 'hull', name: 'Nanobots', text: 'Repairs ' + n(0.5) + ' hull per second' }
};
export const maxOf = id => MODULES[id].max ?? RULES.levels;
export const FUSED = RULES.levels + 1;
export const nameOf = (id, level) => level >= FUSED ? MODULES[id].fused[0] : MODULES[id].name;
export const canFuse = (own, id) => own[id] === RULES.levels && own[MODULES[id].fuse] >= 3;

// Up to `count` different modules that make sense now. Fusions come first, then a weighted draw
export function offers(own, rnd, count = 3) {
  const of = kind => Object.keys(own).filter(id => MODULES[id].kind === kind).length, out = Object.keys(MODULES).filter(id => MODULES[id].fuse && canFuse(own, id)).slice(0, 1);
  const pool = Object.entries(MODULES).filter(([id, m]) => !out.includes(id) && (own[id] ?? 0) < maxOf(id) && (own[id] || m.kind === 'gun' || of(m.kind) < (m.kind === 'auto' ? RULES.autos : RULES.passives)))
    .map(([id, m]) => [id, own[id] ? 1.6 : m.kind === 'auto' ? 1.4 : 1]);
  while (out.length < count && pool.length) {
    let at = rnd() * pool.reduce((s, p) => s + p[1], 0), i = 0;
    while (i < pool.length - 1 && (at -= pool[i][1]) > 0) i++;
    out.push(pool.splice(i, 1)[0][0]);
  }
  return out;
}
