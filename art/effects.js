// Effects of the player's ship with their sounds. Ids: `trail…` belong to the flames of engines, `fire-<part>` to weapons, see ships/weapons.js.
// Format of the parts in engine/2d/particles.js, all of it can be changed in the Sprites view, tab Effects
const FIRE = ['#fff0c0', '#ffb35c', '#ff7a3c', '#8a3424'], ION = ['#ffffff', '#8ae0ff', '#3c9cff', '#2440a0'], GREEN = ['#f0fff4', '#7af0a4', '#3fdc78', '#1f7a3c'], RED = ['#fff0e8', '#ff9a80', '#ff4d40', '#8a1f1a'], SMOKE = ['#5a6660', '#3a4540', '#252d2a'], RIFT = ['#ffffff', '#d8b8ff', '#a070ff', '#5a2ce0'], BENT = ['#ffffff', '#b4fff0', '#3cdcc8', '#1c7a7a'];
const still = { speed: [0, 0], drag: 0, inherit: 1 };   // stays with the ship
const flash = (color, size, life = 0.08) => ({ shape: 'glow', n: 1, ...still, life: [life, life], size: [size, size * 0.4], colors: [color], alpha: [0.9, 0], add: 1 });
const sparks = (colors, n, o) => ({ shape: 'line', n, speed: [60, 170], spread: 50, life: [0.06, 0.16], size: [4, 1], colors, add: 1, drag: 5, inherit: 1, ...o });
const smoke = (n, o) => ({ shape: 'disc', n, speed: [10, 45], dir: 180, spread: 50, life: [0.25, 0.6], size: [1.5, 4], colors: SMOKE, alpha: [0.7, 0], inherit: 0.3, ...o });
const wake = (colors, o) => ({ shape: 'dot', rate: 60, speed: [15, 45], dir: 180, spread: 24, life: [0.2, 0.5], size: [2, 1], colors, alpha: [1, 0.2], add: 1, drag: 2, ...o });

const flight = (id, name, sound, vol, parts) => ({ id, name, folder: 'Flight', sound, vol, lasting: true, parts });
const fire = (id, name, sound, parts, vol = 0.8) => ({ id, name, folder: 'Shooting', sound, vol, parts });
export default [
  flight('trail', 'Engine trail', 'engine-loop', 0.6, [wake(FIRE), wake(FIRE.slice(2), { rate: 26, speed: [0, 6], spread: 360, life: [0.6, 1.1], size: [1, 1], alpha: [0.6, 0] })]),
  flight('trail-big', 'Big engine trail', 'boost-loop', 0.55, [wake(FIRE, { shape: 'disc', rate: 70, speed: [30, 80], life: [0.2, 0.55], size: [3, 0.5], area: 2 }), wake(FIRE.slice(2), { rate: 40, speed: [0, 10], spread: 360, life: [0.7, 1.3], size: [2, 1], alpha: [0.6, 0], area: 2 })]),
  flight('trail-ion', 'Ion trail', 'ion-loop', 0.8, [wake(ION, { spread: 6, life: [0.3, 0.7] }), { shape: 'ring', rate: 12, speed: [20, 20], dir: 180, spread: 0, life: [0.6, 0.6], size: [1, 5], colors: ION.slice(1), alpha: [0.8, 0], add: 1, drag: 1 }]),
  { id: 'trail-rocket', name: 'Rocket trail', folder: 'Flight', lasting: true, parts: [wake(FIRE, { rate: 70, life: [0.08, 0.2] }), smoke(6, { rate: 45, speed: [2, 12], life: [0.4, 0.9] })] },
  { id: 'trail-torpedo', name: 'Torpedo trail', folder: 'Flight', lasting: true, parts: [wake(ION, { rate: 90, size: [3, 1], life: [0.3, 0.8] })] },
  fire('fire-cannon', 'Cannon', 'shot-cannon', [flash('#3fdc78', 12), sparks(GREEN, 5)]),
  fire('fire-twin', 'Twin cannon', 'shot-twin', [flash('#b4f04a', 8, 0.06), sparks(['#f8ffe0', '#b4f04a', '#5a8a20'], 3, { spread: 16, speed: [120, 220] })]),
  fire('fire-gatling', 'Gatling', 'shot-gatling', [flash('#ffa03c', 9, 0.05), sparks(FIRE, 2, { spread: 70 }), { shape: 'dot', n: 1, speed: [30, 60], dir: 100, spread: 40, life: [0.3, 0.5], size: [1, 1], colors: ['#d8a04a', '#6a4a24'], drag: 2, inherit: 0.8 }], 0.7),
  fire('fire-rail', 'Railgun', 'shot-rail', [flash('#58b4ff', 26, 0.16), { shape: 'ring', n: 1, ...still, life: [0.22, 0.22], size: [2, 13], colors: ION, alpha: [1, 0], add: 1 }, sparks(ION, 12, { spread: 24, speed: [120, 320], life: [0.1, 0.3], size: [7, 2] }), smoke(4, { spread: 200 })]),
  fire('fire-turret', 'Turret', 'shot-turret', [flash('#a078ff', 9), { shape: 'ring', n: 1, ...still, life: [0.12, 0.12], size: [1, 5], colors: ['#ffffff', '#c8a8ff', '#8a5cf0'], alpha: [1, 0], add: 1 }]),
  fire('fire-missile', 'Missile', 'launch-missile', [flash('#ff7a3c', 10, 0.12), smoke(9)]),
  fire('fire-pod', 'Rocket pod', 'launch-pod', [flash('#ffb35c', 7), smoke(3, { life: [0.15, 0.35], size: [1, 2.5] })]),
  fire('fire-torpedo', 'Torpedo', 'launch-torpedo', [flash('#3c9cff', 18, 0.2), smoke(14, { speed: [15, 70], life: [0.4, 0.9], size: [2, 6] }), sparks(ION, 6, { dir: 180, spread: 60 })]),
  fire('fire-battery', 'Triple battery', 'shot-enemy', [flash('#ff4d40', 16), sparks(RED, 5)]),
  fire('fire-spitter', 'Plasma spitter', 'shot-turret', [flash('#ff4d40', 20, 0.14), { shape: 'ring', n: 1, ...still, life: [0.2, 0.2], size: [2, 10], colors: RED, alpha: [1, 0], add: 1 }]),
  fire('fire-lance', 'Beam lance', 'shot-rail', [flash('#ff4d40', 44, 0.25), { shape: 'ring', n: 1, ...still, life: [0.3, 0.3], size: [4, 24], colors: RED, alpha: [1, 0], add: 1 }, sparks(RED, 18, { spread: 26, speed: [140, 380], life: [0.12, 0.35], size: [9, 2] })], 1),
  fire('fire-hammer', 'Siege hammer', 'launch-torpedo', [flash('#ff7a3c', 36, 0.2), smoke(16, { speed: [20, 90], spread: 200, life: [0.4, 1], size: [2, 8] }), sparks(FIRE, 10, { spread: 40, speed: [100, 260] })], 1),
  { id: 'hit', name: 'Hit', folder: 'Impacts', sound: 'hit-enemy', vol: 0.7, parts: [flash('#ffd08a', 9, 0.1), sparks(FIRE, 6, { spread: 360, speed: [40, 150], inherit: 0.3 })] },
  // Crashes of the player's ship (game/crash.js), the angle is the way it was thrown
  { id: 'scrape', name: 'Scrape', folder: 'Crashes', parts: [sparks(FIRE, 5, { spread: 150, speed: [40, 130], inherit: 0.4 })] },
  { id: 'crash-light', name: 'Crash', folder: 'Crashes', sound: 'crash-light', vol: 0.9, parts: [
    flash('#ffd08a', 22, 0.14), sparks(FIRE, 16, { spread: 170, speed: [70, 240], life: [0.12, 0.4], size: [6, 1], inherit: 0.4 }),
    { shape: 'dot', n: 9, speed: [20, 95], spread: 220, life: [0.5, 1.2], size: [2, 1], colors: ['#6a7a74', '#3a4642', '#212c2a'], drag: 1.2, inherit: 0.5, area: 3 }
  ] },
  { id: 'crash', name: 'Hard crash', folder: 'Crashes', sound: 'crash', vol: 1, parts: [
    flash('#fff0d8', 60, 0.2), { shape: 'ring', n: 1, ...still, inherit: 0.3, life: [0.45, 0.45], size: [5, 60], width: 3, colors: FIRE, alpha: [1, 0], add: 1 },
    sparks(FIRE, 38, { spread: 210, speed: [90, 380], life: [0.2, 0.7], size: [10, 2], drag: 3.5, inherit: 0.4 }),
    { shape: 'disc', n: 8, speed: [10, 60], spread: 260, life: [0.2, 0.5], size: [6, 1], colors: FIRE, drag: 3, area: 4, inherit: 0.4 },
    { shape: 'dot', n: 26, speed: [20, 150], spread: 280, life: [0.8, 2.2], size: [3, 1], colors: ['#8a9a94', '#4a5650', '#2c3632'], drag: 0.8, inherit: 0.6, area: 6 },
    smoke(12, { at: 0.06, spread: 360, speed: [8, 40], life: [0.7, 1.5], size: [3, 9], area: 8, alpha: [0.55, 0] })
  ] },
  { id: 'damaged', name: 'Ship without power', folder: 'Crashes', lasting: true, parts: [
    { shape: 'line', rate: 16, speed: [40, 150], life: [0.06, 0.22], size: [5, 1], colors: ION, add: 1, drag: 4, area: 8, inherit: 1 },
    { shape: 'glow', rate: 3, ...still, life: [0.05, 0.1], size: [13, 4], colors: ['#8ae0ff'], alpha: [0.9, 0], add: 1, area: 8 },
    smoke(4, { rate: 11, spread: 360, speed: [4, 18], life: [0.7, 1.6], size: [2, 6], area: 5, alpha: [0.5, 0] })
  ] },
  { id: 'cough', name: 'Engine coughs', folder: 'Crashes', parts: [
    flash('#ff7a3c', 12, 0.12), { shape: 'dot', n: 8, speed: [25, 90], dir: 180, spread: 40, life: [0.15, 0.4], size: [2, 1], colors: FIRE, add: 1, drag: 2.5, inherit: 1 }, smoke(3, { inherit: 0.8 })
  ] },
  { id: 'power-up', name: 'Power is back', folder: 'Crashes', parts: [
    flash('#7af0a4', 34, 0.35), { shape: 'ring', n: 1, ...still, life: [0.4, 0.4], size: [4, 36], colors: GREEN, alpha: [0.9, 0], add: 1 }
  ] },
  // The hull in the heat of a sun (game/suns.js), the angle is away from it
  { id: 'heat-embers', name: 'Hot hull', folder: 'Suns', lasting: true, parts: [
    { shape: 'dot', rate: 46, speed: [40, 150], spread: 34, life: [0.35, 1], size: [2, 1], colors: FIRE, alpha: [1, 0.1], add: 1, drag: 1.1, area: 9, inherit: 0.8 },
    { shape: 'line', rate: 18, speed: [90, 230], spread: 20, life: [0.1, 0.35], size: [6, 2], colors: FIRE, add: 1, drag: 2, area: 8, inherit: 0.8 }
  ] },
  { id: 'heat-smoke', name: 'Burning hull', folder: 'Suns', lasting: true, parts: [
    { shape: 'disc', rate: 26, speed: [30, 90], spread: 30, life: [0.4, 1], size: [2, 7], colors: ['#ffb35c', '#a04418', '#4a3028', '#241c1a'], alpha: [0.65, 0], drag: 1.2, area: 8, inherit: 0.7 },
    { shape: 'glow', rate: 9, speed: [10, 40], spread: 60, life: [0.12, 0.3], size: [14, 5], colors: ['#ff7a3c'], alpha: [0.7, 0], add: 1, area: 9, inherit: 1 }
  ] },
  { id: 'heat-steam', name: 'Hull cools down', folder: 'Suns', parts: [
    { shape: 'disc', n: 26, speed: [15, 80], spread: 360, life: [0.6, 1.7], size: [2, 9], colors: ['#dfeef4', '#8fa4ae', '#4a5a62'], alpha: [0.45, 0], drag: 1.8, area: 9, inherit: 0.7 },
    { shape: 'dot', n: 12, speed: [20, 90], spread: 360, life: [0.4, 1], size: [1, 1], colors: ['#ffffff', '#9adcff'], add: 1, drag: 1.5, area: 8, inherit: 0.7 }
  ] },
  // The colour of the material is given by the game
  { id: 'rock-hit', name: 'Rock hit', folder: 'Mining', parts: [sparks(['#ffffff'], 4, { spread: 200, speed: [30, 110], inherit: 0.3 }), { shape: 'dot', n: 3, speed: [15, 60], spread: 240, life: [0.3, 0.7], size: [2, 1], colors: ['#44544f', '#2a3633'], drag: 2, inherit: 0.5 }] },
  { id: 'rock-break', name: 'Stone falls apart', folder: 'Mining', parts: [
    flash('#ffffff', 16, 0.14), { shape: 'dot', n: 14, speed: [20, 95], life: [0.4, 1], size: [3, 1], colors: ['#ffffff'], drag: 1.8, area: 5, inherit: 1 },
    sparks(['#ffffff'], 8, { spread: 360, speed: [60, 160], life: [0.12, 0.35] })
  ] },
  { id: 'rock-dust', name: 'Dust of a stone', folder: 'Mining', parts: [
    { shape: 'dot', n: 16, speed: [12, 75], life: [0.5, 1.3], size: [3, 1], colors: ['#44544f', '#35433f', '#212c2a'], drag: 1.6, area: 7, inherit: 1 },
    smoke(6, { spread: 360, speed: [5, 25], life: [0.5, 1], size: [3, 7], area: 6, alpha: [0.5, 0] })
  ] },
  { id: 'mining', name: 'Mining beam cuts', folder: 'Mining', sound: 'beam-loop', vol: 0.8, lasting: true, parts: [
    sparks(['#ffffff'], 6, { rate: 55, dir: 180, spread: 130, speed: [40, 150], life: [0.1, 0.3] }),
    { shape: 'dot', rate: 22, speed: [15, 60], dir: 180, spread: 200, life: [0.3, 0.8], size: [2, 1], colors: ['#ffffff'], drag: 1.5, inherit: 1 }
  ] },
  { id: 'explosion', name: 'Ship explodes', folder: 'Impacts', sound: 'explosion-small', vol: 0.9, parts: [
    flash('#ffb35c', 42, 0.3),
    { shape: 'disc', n: 9, speed: [8, 55], life: [0.25, 0.55], size: [7, 1], colors: FIRE, area: 7, drag: 3, inherit: 0.4 },
    { shape: 'ring', n: 1, ...still, inherit: 0.4, life: [0.35, 0.35], size: [4, 34], colors: FIRE, alpha: [0.8, 0], add: 1 },
    sparks(FIRE, 16, { spread: 360, speed: [80, 230], life: [0.2, 0.5], size: [6, 2], drag: 3, inherit: 0.4 }),
    { shape: 'dot', n: 12, speed: [15, 80], life: [0.6, 1.4], size: [2, 1], colors: ['#ffb35c', '#4a5650', '#2c3632'], drag: 1, inherit: 0.6, area: 5 },
    smoke(8, { at: 0.1, spread: 360, speed: [6, 30], life: [0.6, 1.2], size: [3, 7], area: 8, alpha: [0.5, 0] })
  ] },
  // How ships are destroyed (ships/blast.js), the ship itself breaks into pieces there
  { id: 'blast', name: 'Ship explodes, main blast', folder: 'Explosions', sound: 'explosion-ship', vol: 0.95, parts: [
    flash('#fff4dc', 58, 0.12), flash('#ff8a3c', 74, 0.42),
    { shape: 'disc', n: 8, speed: [10, 70], life: [0.16, 0.34], size: [10, 2], colors: ['#ffffff', '#fff0c0', '#ffb35c'], area: 5, drag: 4, inherit: 0.6 },
    { shape: 'disc', n: 14, at: 0.05, speed: [14, 80], life: [0.3, 0.7], size: [7, 1], colors: FIRE, area: 10, drag: 3, inherit: 0.6 },
    { shape: 'ring', n: 1, ...still, inherit: 0.6, life: [0.42, 0.42], size: [5, 58], width: 2, colors: ['#ffffff', '#fff0c0', '#ffb35c', '#ff7a3c'], alpha: [1, 0], add: 1 },
    sparks(FIRE, 26, { spread: 360, speed: [110, 340], life: [0.2, 0.65], size: [10, 2], drag: 3, inherit: 0.6 }),
    { shape: 'dot', n: 22, speed: [15, 120], life: [0.6, 1.8], size: [2, 1], colors: ['#fff0c0', '#ffb35c', '#c2502c', '#4a5650', '#2c3632'], drag: 1, inherit: 0.6, area: 7 },
    smoke(12, { at: 0.16, spread: 360, speed: [6, 34], life: [0.8, 1.7], size: [4, 10], area: 11, alpha: [0.5, 0], inherit: 0.6 })
  ] },
  { id: 'blast-pop', name: 'Small explosion on the hull', folder: 'Explosions', sound: 'explosion-small', vol: 0.7, parts: [
    flash('#ffc478', 24, 0.16), { shape: 'disc', n: 5, speed: [8, 40], life: [0.14, 0.34], size: [5, 1], colors: ['#ffffff', ...FIRE], area: 3, drag: 3, inherit: 0.8 },
    sparks(FIRE, 8, { spread: 360, speed: [70, 210], life: [0.12, 0.4], size: [6, 1], drag: 3, inherit: 0.8 }), smoke(3, { at: 0.08, spread: 360, speed: [5, 22], life: [0.4, 0.9], size: [2, 5], area: 3, alpha: [0.5, 0], inherit: 0.6 })
  ] },
  { id: 'blast-core', name: 'Reactor explodes', folder: 'Explosions', sound: 'explosion-core', vol: 1, parts: [
    flash('#ffffff', 92, 0.22), flash('#ffb35c', 120, 0.6),
    { shape: 'ring', n: 1, ...still, inherit: 0.6, life: [0.7, 0.7], size: [4, 128], width: 3, colors: ['#ffffff', '#fff0c0', '#ffb35c', '#ff7a3c'], alpha: [1, 0], add: 1 },
    { shape: 'ring', n: 1, at: 0.1, ...still, inherit: 0.6, life: [0.6, 0.6], size: [4, 78], colors: FIRE, alpha: [0.8, 0], add: 1 },
    sparks(['#ffffff', '#fff0c0', '#ffb35c'], 40, { spread: 360, speed: [180, 480], life: [0.2, 0.6], size: [16, 3], drag: 2.5, inherit: 0.6 }),
    { shape: 'disc', n: 10, speed: [20, 110], life: [0.2, 0.5], size: [9, 1], colors: ['#ffffff', ...FIRE], area: 6, drag: 4, inherit: 0.6 },
    smoke(8, { at: 0.3, spread: 360, speed: [10, 46], life: [0.8, 1.6], size: [3, 9], area: 16, alpha: [0.35, 0], inherit: 0.6 })
  ] },
  { id: 'blast-dust', name: 'Rest of a ship falls to dust', folder: 'Explosions', sound: '', parts: [
    flash('#ffffff', 34, 0.22), { shape: 'ring', n: 1, ...still, inherit: 0.6, life: [0.5, 0.5], size: [3, 40], colors: ['#ffffff', '#c8d8e0', '#6a8494'], alpha: [0.8, 0], add: 1 },
    { shape: 'dot', n: 16, speed: [20, 90], life: [0.4, 1.1], size: [1, 1], colors: ['#ffffff', '#c8d8e0', '#6a8494'], alpha: [1, 0], add: 1, drag: 2, area: 5, inherit: 0.6 }
  ] },
  { id: 'blast-snap', name: 'Hull cracks', folder: 'Explosions', sound: 'explosion-small', vol: 0.8, parts: [
    flash('#fff4dc', 40, 0.14), sparks(FIRE, 14, { spread: 24, speed: [120, 320], life: [0.15, 0.45], size: [9, 2], inherit: 0.8 }), sparks(FIRE, 14, { dir: 180, spread: 24, speed: [120, 320], life: [0.15, 0.45], size: [9, 2], inherit: 0.8 }),
    { shape: 'disc', n: 7, speed: [10, 60], life: [0.15, 0.4], size: [5, 1], colors: ['#ffffff', ...FIRE], area: 4, drag: 3, inherit: 0.8 }, smoke(6, { at: 0.1, spread: 360, life: [0.5, 1.1], size: [2, 6], area: 5, alpha: [0.5, 0], inherit: 0.6 })
  ] },
  { id: 'blast-fire', name: 'Burning piece of a ship', folder: 'Explosions', lasting: true, parts: [
    { shape: 'disc', rate: 34, speed: [2, 16], life: [0.12, 0.34], size: [2.6, 0.6], colors: FIRE, area: 2, drag: 2, inherit: 0.4 }, { shape: 'dot', rate: 12, speed: [10, 45], life: [0.2, 0.6], size: [1, 1], colors: FIRE.slice(1), add: 1, drag: 2, inherit: 0.4 },
    smoke(1, { rate: 13, spread: 360, speed: [2, 12], life: [0.5, 1.1], size: [1.5, 4.5], area: 2, alpha: [0.45, 0], inherit: 0.15 })
  ] },
  { id: 'base-weld', name: 'Welding of the base', folder: 'Base', parts: [
    flash('#7af0a4', 10, 0.12), sparks(['#ffffff', '#c8ffd8', '#3fdc78'], 6, { spread: 360, speed: [30, 120], life: [0.1, 0.35], size: [4, 1] }),
    { shape: 'dot', n: 3, speed: [8, 40], life: [0.4, 0.9], size: [1, 1], colors: GREEN, drag: 1.5, add: 1 }
  ] },
  { id: 'base-done', name: 'Base is finished', folder: 'Base', sound: 'base-done', vol: 1, parts: [
    flash('#3fdc78', 90, 0.5), { shape: 'ring', n: 1, ...still, life: [0.9, 0.9], size: [30, 150], width: 2, colors: GREEN, alpha: [0.9, 0], add: 1 },
    { shape: 'dot', n: 50, speed: [30, 110], life: [0.6, 1.4], size: [2, 1], colors: GREEN, alpha: [1, 0], add: 1, drag: 1.2, area: 45 }
  ] },
  { id: 'trail-dash', name: 'Dash trail', folder: 'Maneuvers', lasting: true, parts: [
    { shape: 'line', rate: 70, speed: [120, 260], dir: 180, spread: 6, life: [0.15, 0.35], size: [16, 4], colors: ION, alpha: [0.7, 0], add: 1, area: 14 },
    wake(ION, { rate: 110, speed: [0, 20], life: [0.3, 0.8], area: 5 })
  ] },
  { id: 'move-dash', name: 'Dash', folder: 'Maneuvers', sound: 'dash', vol: 0.9, parts: [
    flash('#3c9cff', 26, 0.18), { shape: 'ring', n: 1, speed: [30, 30], dir: 180, spread: 0, life: [0.4, 0.4], size: [3, 26], width: 2, colors: ION, alpha: [1, 0], add: 1 },
    sparks(ION, 18, { dir: 180, spread: 60, speed: [120, 340], life: [0.12, 0.4], size: [8, 2] })
  ] },
  { id: 'move-roll', name: 'Barrel roll', folder: 'Maneuvers', sound: 'roll', vol: 0.9, parts: [
    sparks(['#ffffff', '#c8e4ff', '#6a94b8'], 12, { dir: 180, spread: 44, speed: [90, 260], life: [0.1, 0.3], size: [6, 1] }),
    { shape: 'disc', n: 7, speed: [30, 110], dir: 180, spread: 50, life: [0.2, 0.45], size: [1.5, 4.5], colors: ['#c8dce8', '#6a8494', '#34444e'], alpha: [0.6, 0], drag: 4, inherit: 0.4 }
  ] },
  { id: 'move-loop', name: 'Half loop', folder: 'Maneuvers', sound: 'half-loop', vol: 0.9, parts: [
    { shape: 'ring', n: 1, speed: [0, 0], life: [0.5, 0.5], size: [6, 34], colors: ['#c8e4ff', '#6a94b8'], alpha: [0.7, 0], add: 1, inherit: 0.4 },
    { shape: 'dot', n: 22, speed: [40, 130], life: [0.3, 0.6], size: [2, 1], colors: ION, alpha: [1, 0.2], add: 1, drag: 3, area: 8 }
  ] },
  // Light speed, a start and an arrival for each look (data/jumps.js), allies have it too
  { id: 'light-jump', name: 'Light speed', folder: 'Abilities', sound: 'jump', vol: 1, parts: [
    flash('#8ae0ff', 90, 0.3), { shape: 'ring', n: 1, speed: [0, 0], life: [0.5, 0.5], size: [6, 80], width: 3, colors: ION, alpha: [1, 0], add: 1 },
    { shape: 'line', n: 26, speed: [500, 1100], dir: 0, spread: 5, life: [0.15, 0.4], size: [40, 8], colors: ION, alpha: [1, 0], add: 1, area: 10 },
    sparks(ION, 24, { dir: 180, spread: 70, speed: [120, 380], life: [0.15, 0.5], size: [9, 2], inherit: 0 })
  ] },
  { id: 'light-arrive', name: 'Light speed ends', folder: 'Abilities', sound: 'jump-arrive', vol: 0.9, parts: [
    flash('#c8e4ff', 70, 0.3), { shape: 'ring', n: 1, ...still, life: [0.45, 0.45], size: [70, 8], width: 2, colors: ION, alpha: [0.2, 1], add: 1 }, { shape: 'ring', n: 1, ...still, life: [0.6, 0.6], size: [6, 95], width: 2, colors: ION, alpha: [0.9, 0], add: 1 },
    { shape: 'line', n: 22, speed: [200, 620], dir: 0, spread: 26, life: [0.15, 0.45], size: [18, 2], colors: ION, alpha: [1, 0], add: 1, drag: 4, area: 8 },
    { shape: 'dot', n: 30, speed: [20, 120], life: [0.4, 1.1], size: [2, 1], colors: ION, alpha: [1, 0], add: 1, drag: 2, area: 10, inherit: 1 }
  ] },
  { id: 'light-jump-tunnel', name: 'Light speed, wormhole', folder: 'Abilities', sound: 'jump', vol: 1, parts: [
    flash('#b48aff', 96, 0.35), ...[[0, 74], [0.07, 52], [0.14, 32]].map(([at, size]) => ({ shape: 'ring', n: 1, at, ...still, life: [0.45, 0.45], size: [size, 4], width: 2, colors: RIFT, alpha: [0, 1], add: 1 })),
    { shape: 'line', n: 30, speed: [300, 800], dir: 0, spread: 14, life: [0.15, 0.4], size: [30, 6], colors: RIFT, alpha: [1, 0], add: 1, area: 16 }, { shape: 'dot', n: 30, speed: [40, 170], life: [0.4, 1], size: [2, 1], colors: RIFT, alpha: [1, 0], add: 1, drag: 2, area: 14 }
  ] },
  { id: 'light-arrive-tunnel', name: 'Light speed ends, wormhole', folder: 'Abilities', sound: 'jump-arrive', vol: 0.9, parts: [
    flash('#c8a0ff', 74, 0.35), ...[[0, 84], [0.09, 58], [0.18, 36]].map(([at, size]) => ({ shape: 'ring', n: 1, at, ...still, life: [0.55, 0.55], size: [6, size], width: 2, colors: RIFT, alpha: [1, 0], add: 1 })),
    { shape: 'dot', n: 36, speed: [30, 140], life: [0.4, 1.2], size: [2, 1], colors: RIFT, alpha: [1, 0], add: 1, drag: 2, area: 12, inherit: 1 }
  ] },
  { id: 'light-jump-bubble', name: 'Light speed, bent space', folder: 'Abilities', sound: 'jump', vol: 1, parts: [
    flash('#8affe8', 80, 0.3), { shape: 'ring', n: 1, ...still, life: [0.3, 0.3], size: [90, 40], width: 2, colors: BENT, alpha: [0.2, 1], add: 1 }, { shape: 'ring', n: 1, at: 0.1, speed: [0, 0], life: [0.7, 0.7], size: [40, 140], width: 4, colors: BENT, alpha: [0.8, 0], add: 1 },
    { shape: 'line', n: 20, speed: [260, 620], dir: 180, spread: 40, life: [0.15, 0.45], size: [20, 3], colors: BENT, alpha: [1, 0], add: 1, area: 22 }
  ] },
  { id: 'light-arrive-bubble', name: 'Light speed ends, bent space', folder: 'Abilities', sound: 'jump-arrive', vol: 0.9, parts: [
    flash('#8affe8', 60, 0.3), { shape: 'ring', n: 1, ...still, life: [0.8, 0.8], size: [40, 120], width: 3, colors: BENT, alpha: [1, 0], add: 1 }, { shape: 'ring', n: 1, at: 0.08, ...still, life: [0.7, 0.7], size: [40, 78], colors: BENT, alpha: [0.8, 0], add: 1 },
    { shape: 'dot', n: 40, speed: [90, 190], life: [0.3, 0.9], size: [2, 1], colors: BENT, alpha: [1, 0], add: 1, drag: 3, area: 34, inherit: 1 }
  ] },
  { id: 'light-jump-grid', name: 'Light speed, grid', folder: 'Abilities', sound: 'jump', vol: 1, parts: [
    flash('#7af0a4', 80, 0.3), ...[0, 90, 180, 270].map(dir => ({ shape: 'line', n: 7, speed: [240, 700], dir, spread: 1, life: [0.2, 0.45], size: [34, 6], width: 2, colors: GREEN, alpha: [1, 0], add: 1, area: 16 })),
    { shape: 'dot', n: 40, speed: [30, 150], life: [0.3, 0.9], size: [3, 2], colors: GREEN, alpha: [1, 0], add: 1, drag: 2, area: 18 }
  ] },
  { id: 'light-arrive-grid', name: 'Light speed ends, grid', folder: 'Abilities', sound: 'jump-arrive', vol: 0.9, parts: [
    flash('#7af0a4', 60, 0.3), ...[0, 90, 180, 270].map(dir => ({ shape: 'line', n: 5, speed: [120, 420], dir, spread: 1, life: [0.2, 0.5], size: [18, 2], width: 2, colors: GREEN, alpha: [1, 0], add: 1, drag: 3, area: 16, inherit: 1 })),
    { shape: 'dot', n: 46, speed: [10, 70], life: [0.4, 1.3], size: [3, 2], colors: GREEN, alpha: [1, 0], add: 1, drag: 2, area: 24, inherit: 1 }
  ] },
  { id: 'light-jump-comet', name: 'Light speed, comet', folder: 'Abilities', sound: 'jump', vol: 1, parts: [
    flash('#ffb35c', 100, 0.35), { shape: 'ring', n: 1, speed: [0, 0], life: [0.5, 0.5], size: [6, 84], width: 4, colors: FIRE, alpha: [1, 0], add: 1 },
    { shape: 'disc', n: 16, speed: [40, 200], dir: 180, spread: 70, life: [0.25, 0.6], size: [8, 1], colors: FIRE, drag: 3, area: 6 }, sparks(FIRE, 34, { dir: 180, spread: 80, speed: [140, 460], life: [0.2, 0.6], size: [11, 2], inherit: 0 }), smoke(8, { at: 0.15, life: [0.6, 1.3], size: [3, 8] })
  ] },
  { id: 'light-arrive-comet', name: 'Light speed ends, comet', folder: 'Abilities', sound: 'jump-arrive', vol: 0.9, parts: [
    flash('#ffc478', 74, 0.35), { shape: 'ring', n: 1, ...still, life: [0.6, 0.6], size: [6, 80], width: 2, colors: FIRE, alpha: [0.9, 0], add: 1 },
    { shape: 'disc', n: 12, speed: [60, 220], dir: 0, spread: 46, life: [0.2, 0.5], size: [6, 1], colors: FIRE, drag: 4, area: 6 }, sparks(FIRE, 26, { spread: 60, speed: [160, 480], life: [0.15, 0.5], size: [12, 2], drag: 4, inherit: 0.4 }),
    { shape: 'dot', n: 30, speed: [15, 100], life: [0.5, 1.5], size: [2, 1], colors: FIRE, alpha: [1, 0], add: 1, drag: 2, area: 12, inherit: 1 }
  ] },
  // The crash guard brakes (ships/guard.js): retro thrusters at the nose
  { id: 'guard', name: 'Crash guard', folder: 'Abilities', sound: 'guard', vol: 0.9, parts: [
    flash('#ffb52e', 26, 0.2), { shape: 'ring', n: 1, ...still, life: [0.35, 0.35], size: [22, 5], width: 2, colors: ['#ffffff', '#ffd08a', '#ffb52e'], alpha: [0.3, 1], add: 1 },
    sparks(ION, 16, { spread: 80, speed: [120, 300], life: [0.12, 0.35], size: [8, 2] })
  ] },
  { id: 'guard-jets', name: 'Retro thrusters', folder: 'Abilities', lasting: true, parts: [
    { shape: 'line', rate: 90, speed: [110, 240], spread: 46, life: [0.08, 0.24], size: [9, 2], colors: ION, alpha: [0.9, 0], add: 1, area: 3, inherit: 1 },
    { shape: 'disc', rate: 34, speed: [40, 110], spread: 60, life: [0.2, 0.5], size: [1.5, 4.5], colors: ['#c8dce8', '#6a8494', '#34444e'], alpha: [0.5, 0], drag: 4, area: 3, inherit: 0.6 }
  ] },
  { id: 'shockwave', name: 'Shockwave', folder: 'Abilities', sound: 'shockwave', vol: 0.9, parts: [
    flash('#3fdc78', 46, 0.3),
    { shape: 'ring', n: 1, ...still, life: [0.55, 0.55], size: [6, 115], width: 3, colors: GREEN, alpha: [1, 0], add: 1 },
    { shape: 'ring', n: 1, ...still, life: [0.65, 0.65], size: [2, 84], colors: GREEN.slice(1), alpha: [0.6, 0], add: 1 },
    { shape: 'dot', n: 64, speed: [150, 210], life: [0.35, 0.6], size: [2, 1], colors: GREEN, alpha: [1, 0.2], add: 1, drag: 0.6, inherit: 1, area: 6 }
  ] }
];
