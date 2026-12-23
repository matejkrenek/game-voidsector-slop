// Whole backgrounds of space, generated sprites in the Sprites view. Put together by space/sky.js from the other tables, every seed gives another place
import { skySprite } from '../space/sky.js';

const sky = (id, name, back, more) => ({ id, name, width: 320, height: 180, back, roams: true, dust: 1, dustColor: '#7f9fc8', nebulaCount: 2, nebulae: {}, galaxyCount: 1, galaxies: {}, auroraCount: 1, auroras: {}, starCount: 3, stars: { white: 1 }, ...more });
const own = (id, name, back, more) => sky(id, name, back, { roams: false, ...more });
const part = (count, label, table, name, max) => [{ k: count, label, type: 'range', min: 0, max, step: 1 }, { k: table, label: name, type: 'mix', table, when: r => r[count] > 0 }];
export default {
  id: 'skies', name: 'Space', one: 'Space', folder: 'Space', looks: 4,
  fields: [
    { k: 'roams', label: 'Met in ordinary space, not only in biomes', type: 'check' },
    { k: 'back', label: 'Colour of space', type: 'color' }, { k: 'dust', label: 'Small stars', type: 'range', min: 0, max: 3 }, { k: 'dustColor', label: 'Colour of small stars', type: 'color' },
    ...part('auroraCount', 'Number of auroras', 'auroras', 'Auroras', 3), ...part('galaxyCount', 'Number of galaxies', 'galaxies', 'Galaxies', 6), ...part('nebulaCount', 'Number of nebulae', 'nebulae', 'Nebulae', 5), ...part('starCount', 'Number of bright stars', 'stars', 'Bright stars', 12)
  ],
  rows: [
    sky('menu', 'Behind the menu', '#04080e', { nebulaCount: 1, nebulae: { teal: 1, violet: 1, rose: 0.6, threads: 0.5 }, galaxies: { spiral: 1, grand: 0.6, edge: 0.5, far: 1 }, auroraCount: 0, starCount: 2, stars: { white: 1, blue: 0.3, gold: 0.5, cluster: 0.3 } }),
    sky('polar', 'Polar lights', '#04090d', { auroraCount: 2, auroras: { polar: 1, ice: 0.6 }, nebulaCount: 1, nebulae: { green: 1 }, galaxies: { far: 1 } }),
    sky('galaxy', 'Galaxy', '#05070f', { auroraCount: 0, galaxyCount: 3, galaxies: { spiral: 1, barred: 0.5, far: 1.5 }, nebulae: { violet: 1, teal: 0.5 } }),
    sky('clouds', 'Star clouds', '#090711', { auroraCount: 0, nebulaCount: 4, nebulae: { rose: 1, violet: 1, threads: 0.6 }, galaxies: { far: 1 }, starCount: 5, stars: { white: 1, gold: 0.6, cluster: 0.5 } }),
    sky('storm', 'Storm', '#070812', { auroras: { storm: 1, violet: 0.5 }, nebulae: { threads: 1, violet: 0.5 }, galaxyCount: 0 }),
    sky('deep', 'Deep space', '#030608', { dust: 0.6, auroraCount: 0, nebulaCount: 1, nebulae: { teal: 1, shell: 0.6 }, galaxyCount: 4, galaxies: { far: 2, edge: 0.6, smooth: 0.4 }, starCount: 1 }),
    sky('all', 'Everything', '#05080f', { roams: false, auroras: { polar: 1, violet: 1, ember: 0.6, ice: 1, storm: 0.6 }, galaxyCount: 2, galaxies: { spiral: 1, grand: 1, barred: 1, edge: 1, ring: 0.6, smooth: 0.6, far: 1 }, nebulaCount: 3, nebulae: { teal: 1, rose: 1, violet: 1, threads: 1, shell: 0.6, green: 1 }, starCount: 5, stars: { white: 1, blue: 0.5, red: 0.4, gold: 0.6, twin: 0.5, cluster: 0.5 } }),
    // Skies of biomes (biomes.js)
    own('garden', 'Galactic garden', '#0d0820', { dust: 2, dustColor: '#d8a8f0', auroraCount: 1, auroras: { rainbow: 1, violet: 0.6 }, galaxyCount: 1, galaxies: { grand: 1, ring: 1, spiral: 0.8 }, nebulaCount: 2, nebulae: { rose: 1, violet: 0.8, teal: 1 }, starCount: 4, stars: { white: 1, blue: 0.7, gold: 0.7, cluster: 0.8, twin: 0.5 } }),
    own('steel', 'Cold steel', '#070b10', { auroraCount: 0, nebulaCount: 1, nebulae: { steel: 1 }, galaxies: { far: 1, edge: 0.6 }, starCount: 2, stars: { white: 1, twin: 0.4 } }),
    own('acid', 'Acid', '#060d05', { dustColor: '#a8c878', auroras: { acid: 1 }, nebulaCount: 1, nebulae: { green: 1 }, galaxyCount: 0, starCount: 1 }),
    own('amber', 'Golden clouds', '#0f0a04', { dustColor: '#e8c888', auroraCount: 0, nebulaCount: 2, nebulae: { gold: 1 }, galaxies: { smooth: 1 }, starCount: 4, stars: { gold: 1, cluster: 0.5 } }),
    own('inferno', 'Dying light', '#100507', { dustColor: '#d08878', auroras: { ember: 1 }, nebulaCount: 1, nebulae: { shell: 1, rose: 0.5 }, galaxyCount: 0, starCount: 2, stars: { red: 1 } }),
    own('cradle', 'Newborn stars', '#041014', { dust: 2, dustColor: '#a8f0e8', auroras: { ice: 1 }, nebulaCount: 2, nebulae: { teal: 1, threads: 0.7 }, galaxies: { grand: 1 }, starCount: 6, stars: { blue: 1, white: 1, cluster: 1 } })
  ],
  look: skySprite
};
