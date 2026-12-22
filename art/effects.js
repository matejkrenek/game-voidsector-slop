// Particle effects of the game, the format is described at PART in engine/2d/particles.js
const HOT = ['#ffffff', '#ffe9a0', '#ff9a3c', '#a03a2c'], SMOKE = ['#5a5668', '#3a3848', '#22222e'];
export default [
  { id: 'boom', name: 'Ship explosion', parts: [
    { shape: 'glow', n: 1, speed: [0, 0], life: [0.22, 0.22], size: [46, 14], colors: ['#ffb84a'], add: 1, alpha: [0.8, 0] },
    { shape: 'disc', n: 6, speed: [10, 70], life: [0.18, 0.42], size: [7, 1], colors: HOT, area: 5, drag: 3 },
    { shape: 'line', n: 10, speed: [110, 280], life: [0.18, 0.42], size: [7, 1], colors: HOT, add: 1, drag: 3 },
    { shape: 'dot', n: 7, speed: [30, 120], life: [0.5, 1.1], size: [3, 1], colors: ['#a9b6cc', '#5d6a86', '#39415c'], drag: 1.6 },
    { shape: 'disc', n: 4, at: 0.1, speed: [6, 26], life: [0.4, 0.8], size: [5, 1], colors: SMOKE, area: 7 }
  ] },
  { id: 'big-boom', name: 'Boss explosion', parts: [
    { shape: 'glow', n: 1, speed: [0, 0], life: [0.6, 0.6], size: [190, 40], colors: ['#ffd89a'], add: 1, alpha: [1, 0] },
    { shape: 'ring', n: 1, speed: [0, 0], life: [0.7, 0.7], size: [10, 240], colors: ['#ffffff', '#ffb35c'], add: 1, alpha: [1, 0] },
    { shape: 'disc', n: 34, speed: [20, 170], life: [0.4, 1.1], size: [15, 1], colors: HOT, area: 34, drag: 2 },
    { shape: 'line', n: 50, speed: [150, 460], life: [0.4, 1], size: [12, 2], colors: HOT, add: 1, drag: 2 },
    { shape: 'dot', n: 40, speed: [30, 200], life: [1, 2.4], size: [4, 1], colors: ['#a9b6cc', '#5d6a86', '#39415c'], drag: 1 }
  ] },
  { id: 'hit', name: 'Hit', parts: [{ shape: 'line', n: 3, speed: [60, 190], life: [0.08, 0.22], size: [5, 1], colors: ['#ffffff', '#ffe9a0'], add: 1, drag: 4 }] },
  { id: 'muzzle', name: 'Muzzle flash', parts: [{ shape: 'glow', n: 1, speed: [0, 0], life: [0.06, 0.06], size: [13, 7], colors: ['#ffffff'], add: 1, alpha: [0.8, 0], inherit: 1 }] },
  { id: 'crumble', name: 'Rock crumbles', parts: [{ shape: 'dot', n: 9, speed: [15, 75], life: [0.4, 1], size: [3, 1], colors: ['#8d8590', '#6b6470', '#443f4c'], drag: 2, area: 9 }, { shape: 'disc', n: 3, speed: [4, 20], life: [0.3, 0.7], size: [5, 1], colors: SMOKE, area: 9 }] },
  { id: 'drill', name: 'Mining beam', parts: [{ shape: 'line', rate: 60, speed: [40, 150], spread: 150, life: [0.1, 0.3], size: [4, 1], colors: ['#ffffff', '#ffd98a', '#ff8a3c'], add: 1, drag: 4 }, { shape: 'dot', rate: 22, speed: [20, 60], spread: 200, life: [0.3, 0.7], size: [2, 1], colors: ['#8d8590', '#6b6470'] }] },
  { id: 'thrust', name: 'Engine', parts: [{ shape: 'disc', rate: 55, speed: [70, 130], dir: 180, spread: 16, life: [0.1, 0.26], size: [3, 1], colors: ['#ffffff', '#8affb0', '#2fae62', '#14503a'], add: 0.6, inherit: 1 }] },
  { id: 'exhaust', name: 'Enemy engine', parts: [{ shape: 'dot', rate: 16, speed: [30, 60], dir: 180, spread: 20, life: [0.12, 0.3], size: [2, 1], colors: ['#ffd98a', '#ff7a3c', '#6a2a2a'], add: 0.6 }] },
  { id: 'dash', name: 'Dash', parts: [{ shape: 'line', n: 16, speed: [60, 220], dir: 180, spread: 50, life: [0.15, 0.4], size: [14, 3], colors: ['#ffffff', '#41ff7a'], add: 1, drag: 3 }] },
  { id: 'missile', name: 'Missile smoke', parts: [{ shape: 'disc', rate: 40, speed: [4, 16], dir: 180, spread: 60, life: [0.2, 0.5], size: [2, 1], colors: ['#ffe9a0', '#ff8a3c', '#5a5668', '#3a3848'] }] },
  { id: 'shield', name: 'Shield hit', parts: [{ shape: 'ring', n: 1, speed: [0, 0], life: [0.25, 0.25], size: [14, 24], colors: ['#80e0ff'], add: 1, alpha: [1, 0] }, { shape: 'line', n: 8, speed: [60, 160], life: [0.1, 0.3], size: [5, 1], colors: ['#ffffff', '#80e0ff'], add: 1 }] },
  { id: 'pickup', name: 'Picked up', parts: [{ shape: 'dot', n: 4, speed: [20, 60], life: [0.12, 0.3], size: [2, 1], colors: ['#ffffff'], add: 0.6 }] },
  { id: 'jump', name: 'Jump', parts: [{ shape: 'ring', n: 1, speed: [0, 0], life: [0.6, 0.6], size: [8, 300], colors: ['#ffffff', '#41ff7a'], add: 1, alpha: [1, 0] }, { shape: 'line', n: 70, speed: [200, 600], life: [0.3, 0.8], size: [26, 6], colors: ['#ffffff', '#8affb0', '#41ff7a'], add: 1, area: 20 }] }
];
