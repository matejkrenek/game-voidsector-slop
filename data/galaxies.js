// Far galaxies, generated sprites in the Sprites view. Made by space/galaxy.js, every seed gives another one
import { GALAXIES, galaxySprite } from '../space/galaxy.js';

const arms = r => r.kind === 'spiral' || r.kind === 'barred';
const galaxy = (id, name, kind, size, color, second, more) => ({ id, name, kind, size, color, second, arms: 2, twist: 2.6, tilt: 0.6, lean: -20, core: 0.5, dust: 0.5, stars: 0.6, bright: 1, ...more });
export default {
  id: 'galaxies', name: 'Galaxies', one: 'Galaxy', folder: 'Galaxies', looks: 6,
  fields: [
    { k: 'size', label: 'Size', type: 'range', min: 12, max: 220, step: 2 }, { k: 'kind', label: 'Kind', type: 'select', options: Object.entries(GALAXIES) },
    { k: 'color', label: 'Colour', type: 'color' }, { k: 'second', label: 'Colour of the core', type: 'color' },
    { k: 'arms', label: 'Arms', type: 'range', min: 1, max: 6, step: 1, when: arms }, { k: 'twist', label: 'Winding', type: 'range', min: 0, max: 6, when: arms },
    { k: 'tilt', label: 'Seen from', type: 'range', min: 0.12, max: 1 }, { k: 'lean', label: 'Lean', type: 'range', min: -90, max: 90, step: 5 },
    { k: 'core', label: 'Core', type: 'range', min: 0.1, max: 1.2 }, { k: 'dust', label: 'Dark dust', type: 'range', min: 0, max: 1, when: arms }, { k: 'stars', label: 'Stars', type: 'range', min: 0, max: 2 }, { k: 'bright', label: 'Brightness', type: 'range', min: 0.2, max: 2 }
  ],
  rows: [
    galaxy('spiral', 'Spiral', 'spiral', 120, '#5a78e0', '#f0c890'), galaxy('grand', 'Four arms', 'spiral', 140, '#4ab8c8', '#f0e0b0', { arms: 4, twist: 2, tilt: 0.75 }), galaxy('barred', 'Barred', 'barred', 120, '#a060d8', '#f0a878', { twist: 1.8, tilt: 0.7, core: 0.4 }),
    galaxy('edge', 'From the side', 'spiral', 130, '#6a80d0', '#f0c080', { tilt: 0.14, core: 0.3, dust: 0.9 }), galaxy('ring', 'Ring', 'ring', 96, '#d860a0', '#f0d0a0', { tilt: 0.65 }), galaxy('smooth', 'Smooth', 'smooth', 80, '#b07850', '#f0d8a8', { tilt: 0.7 }), galaxy('far', 'Far away', 'spiral', 30, '#6a90d8', '#f0d8b0', { stars: 0 })
  ],
  look: galaxySprite
};
