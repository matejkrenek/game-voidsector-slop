// Original music of the game, written and computed by music/soundtrack.py. Format in engine/sound/music.js
const DIR = new URL('./music/', import.meta.url).href;
const STEMS = [{ id: 'pad', name: 'Pads', color: '#5fd0c5' }, { id: 'bass', name: 'Bass', color: '#ff9d5c' }, { id: 'arp', name: 'Arpeggio', color: '#b58cff' }, { id: 'lead', name: 'Lead', color: '#4ea1ff' }, { id: 'drums', name: 'Drums', color: '#ff6464' }];
const song = (id, name, title, bpm, stems) => ({ id, dir: DIR, file: id + '-', name, title, bpm, credit: 'original music', stems: STEMS.filter(s => stems.includes(s.id)) });
export const SONGS = [
  song('home', 'Lights of the Station', 'Menu and dock', 84, ['pad', 'bass', 'arp', 'lead']),
  song('void', 'Eight Jumps', 'Flight', 112, ['pad', 'bass', 'arp', 'lead', 'drums']),
  song('boss', 'Something Huge', 'Bosses', 140, ['pad', 'bass', 'arp', 'drums'])
];
const mix = (song, m) => ({ song, pad: 0, bass: 0, arp: 0, lead: 0, drums: 0, tone: 18000, pixel: 0, ...m });
export const SITUATIONS = [
  { id: 'menu', name: 'Menu', mix: mix('home', { pad: 0.8, bass: 0.5, arp: 0.5, lead: 0.6, tone: 12000 }) },
  { id: 'dock', name: 'Dock and map', mix: mix('home', { pad: 0.7, bass: 0.6, arp: 0.35, tone: 5000 }) },
  { id: 'drift', name: 'Exploring', mix: mix('void', { pad: 0.75, arp: 0.35, bass: 0.3, tone: 5000 }) },
  { id: 'fight', name: 'Fight', mix: mix('void', { pad: 0.5, arp: 0.5, bass: 0.75, drums: 0.7, tone: 14000 }) },
  { id: 'storm', name: 'Charging the drive', mix: mix('void', { pad: 0.45, arp: 0.6, bass: 0.8, lead: 0.7, drums: 0.9, pixel: 0.12 }) },
  { id: 'boss', name: 'Boss', mix: mix('boss', { pad: 0.6, bass: 0.85, arp: 0.5, drums: 0.95, pixel: 0.12 }) }
];
