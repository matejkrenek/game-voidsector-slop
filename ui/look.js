// The look of the game UI: a green phosphor monitor, like military scopes and radars. One colour in three strengths, amber only for danger
export const GREEN = { ink: '#b4ffc4', main: '#3dff74', dim: '#4fc474', line: '#1f7a3c', fill: '#0b2413', back: '#030a05', warn: '#ffb52e' };
// The HUD in the game is not green: signs and gauges have colours of their own
export const GAUGES = { hp: '#ff5a64', fuel: '#ffb84d', bullets: '#ffe27a', rockets: '#ff8a4d', nitro: '#5ad1ff', boost: '#5ad1ff', light: '#eaf4ff', pulse: '#c08bff', guard: '#5fe88a', scan: '#5ad1ff', cannon: '#ffe27a', research: '#5ad1ff', low: '#ff3b30', ink: '#e8f0ee', dim: '#9aaba6', track: '#ffffff26' };
export const SCAN = '#5ad1ff', SHARD = '#ff9ad0';   // blueprints, shards for the jump drive

export const skins = {
  phosphor: { name: 'Phosphor', accent: GREEN.main, on: GREEN.back, ink: GREEN.ink, dim: GREEN.dim, panel: GREEN.fill, dark: GREEN.back, trim: ['#12401f', GREEN.line, GREEN.main] },
  danger: { name: 'Danger', accent: '#ff5a4d', on: '#120302', ink: '#ffc4bc', dim: '#d0564c', panel: '#2a0c0a', dark: '#0a0303', trim: ['#40140f', '#7a2a22', '#ff5a4d'] }
};

// size, cap and line are in game pixels (the screen is 360 high). The family is in font.css
const mono = 'Voidsector Mono';   // Share Tech Mono with Czech letters, ui/font/build.py
export const fonts = {
  micro: { name: 'Smallest', family: mono, size: 8.5, cap: 6, line: 11, spacing: 0.2 },
  tiny: { name: 'Tiny', family: mono, size: 9.5, cap: 6.7, line: 12, spacing: 0.3 },
  small: { name: 'Label', family: mono, size: 11, cap: 7.7, line: 14, spacing: 0.4 },
  text: { name: 'Normal', family: mono, size: 13, cap: 9.1, line: 17, spacing: 0.3 },
  big: { name: 'Large', family: mono, size: 18, cap: 12.6, line: 23, spacing: 1 },
  title: { name: 'Heading', family: mono, size: 25, cap: 17.5, line: 31, spacing: 2.5 },
  huge: { name: 'Huge', family: mono, size: 44, cap: 31, line: 54, spacing: 4 },
  digits: { name: 'Digits', family: mono, size: 13, cap: 9.1, line: 17, spacing: 0.3 },
  num: { name: 'Large digits', family: mono, size: 25, cap: 17.5, line: 31, spacing: 0.5 }
};
