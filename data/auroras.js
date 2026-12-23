// Polar lights, generated sprites in the Sprites view. Made by space/aurora.js, every seed gives other curtains
import { auroraSprite } from '../space/aurora.js';

const aurora = (id, name, color, second, more) => ({ id, name, width: 220, height: 96, color, second, curtains: 2, folds: 1, rays: 0.6, bright: 1, ...more });
export default {
  id: 'auroras', name: 'Auroras', one: 'Aurora', folder: 'Auroras', looks: 4,
  fields: [
    { k: 'width', label: 'Width', type: 'range', min: 60, max: 320, step: 4 }, { k: 'height', label: 'Height', type: 'range', min: 30, max: 160, step: 2 },
    { k: 'color', label: 'Colour at the bottom', type: 'color' }, { k: 'second', label: 'Colour at the top', type: 'color' },
    { k: 'curtains', label: 'Curtains', type: 'range', min: 1, max: 5, step: 1 }, { k: 'folds', label: 'Folds', type: 'range', min: 0, max: 2.5 }, { k: 'rays', label: 'Rays', type: 'range', min: 0, max: 1 }, { k: 'bright', label: 'Brightness', type: 'range', min: 0.2, max: 2 }
  ],
  rows: [
    aurora('polar', 'Polar', '#35d98a', '#4a5fd0'), aurora('violet', 'Violet', '#b05cf0', '#3a4fd8', { folds: 1.6 }), aurora('ember', 'Ember', '#f07a45', '#b03068', { curtains: 3, height: 84 }),
    aurora('ice', 'Ice', '#58d0e8', '#4a68c8', { curtains: 1, height: 72, rays: 0.8 }), aurora('storm', 'Storm', '#45e0b0', '#d050c0', { width: 280, height: 130, curtains: 4, folds: 1.8 }),
    aurora('rainbow', 'Rainbow', '#ff6fc0', '#40c8f0', { width: 260, height: 120, curtains: 3, folds: 1.4, bright: 1.2 }), aurora('acid', 'Acid', '#a8e040', '#2f8a4a', { curtains: 2, folds: 1.8 })
  ],
  look: auroraSprite
};
