// Original music of the game, written and computed by music/soundtrack.py, places.py, bosses.py, scenes.py and jumps.py. Format in engine/sound/music.js
const DIR = new URL('./music/', import.meta.url).href;
const STEMS = [{ id: 'pad', name: 'Pads', color: '#5fd0c5' }, { id: 'bass', name: 'Bass', color: '#ff9d5c' }, { id: 'arp', name: 'Arpeggio', color: '#b58cff' }, { id: 'lead', name: 'Lead', color: '#4ea1ff' }, { id: 'drums', name: 'Drums', color: '#ff6464' }];
const ALL = STEMS.map(s => s.id);
// names: what a stem is called in this song, when it is another instrument
const song = (id, name, title, bpm, stems, names = {}) => ({ id, dir: DIR, file: id + '-', name, title, bpm, credit: 'original music', stems: STEMS.filter(s => stems.includes(s.id)).map(s => ({ ...s, name: names[s.id] ?? s.name })) });
export const SONGS = [
  song('home', 'Lights of the Station', 'Map', 84, ['pad', 'bass', 'arp', 'lead']),
  song('void', 'Eight Jumps', 'Flight', 112, ['pad', 'bass', 'arp', 'lead', 'drums']),
  song('shop', 'Going Up', 'Shop', 124, ALL, { pad: 'Electric piano', arp: 'Guitar', lead: 'Vibraphone and flute' }),
  song('docked', 'Berth Twelve', 'In the dock', 92, ALL),
  song('upgrade', 'Sparks and Solder', 'Upgrades', 108, ALL, { arp: 'Clavinet', drums: 'Drums and tools' }),
  song('deep', 'Nobody for Light Years', 'Deep space', 60, ['pad', 'bass', 'arp', 'lead'], { pad: 'Cold pads and wind', bass: 'Drone and heartbeat', arp: 'Sonar and hull', lead: 'Far voice' }),
  song('boss', 'Something Huge', 'Bosses', 140, ['pad', 'bass', 'arp', 'drums']),
  song('hive', 'Hive Queen', 'Boss: drum and bass', 172, ALL),
  song('leviathan', 'Leviathan', 'Boss: slow and heavy', 80, ALL, { pad: 'Choir', arp: 'Brass and bells', lead: 'Horn', drums: 'War drums' }),
  song('foundry', 'Foundry Zero', 'Boss: industrial techno', 132, ALL, { bass: 'Acid bass', lead: 'Siren' }),
  song('cathedral', 'The Cathedral', 'Boss: gothic waltz', 150, ALL, { pad: 'Choir and organ', arp: 'Organ and bells', lead: 'Strings' }),
  song('twin', 'Glitch Twin', 'Boss: chip tune in seven', 168, ALL),
  song('star', 'Last Star Standing', 'Boss: the last fight', 150, ALL, { pad: 'Strings and choir', arp: 'Guitars', lead: 'Solo guitar' }),
  { ...song('betrayal', 'One of Ours', 'Execution of an ally', 72, ALL, { pad: 'Strings and choir', bass: 'Drone and basses', arp: 'Piano', lead: 'Cello', drums: 'Heartbeat and war drums' }), fresh: true },   // the scene is cut to it, see game/execution.js. Those below have the same plan, one for each film (game/films.js)
  { ...song('requiem', 'Closing In', 'Execution: the circle', 54, ALL, { pad: 'Choir and organ', bass: 'Organ pedal', arp: 'Music box and bells', lead: 'Far voice and strings', drums: 'War drums' }), fresh: true },
  { ...song('mercy', 'You Can Go', 'Execution: let go', 144, ALL, { pad: 'Strings', bass: 'Low strings', arp: 'Guitar and piano', lead: 'Flute and cello', drums: 'Running heart' }), fresh: true },
  { ...song('march', 'Between the Rows', 'Execution: two rows', 72, ALL, { pad: 'Strings and brass', bass: 'Basses', arp: 'Tolling bells', lead: 'Lone trumpet', drums: 'Field drums' }), fresh: true },
  { ...song('descent', 'No Way Home', 'Execution: the dive', 144, ALL, { pad: 'Strings and guitars', bass: 'Machine bass', lead: 'Far voice and solo guitar' }), fresh: true },
  { ...song('exile', 'Two of Everyone', 'Opening', 80, ALL, { pad: 'Strings and choir', bass: 'Low strings and drone', arp: 'Running strings and piano', lead: 'Horns and cello', drums: 'War drums' }), fresh: true },   // game/opening.js is cut to it
  { ...song('voyage', 'The Long Way Home', 'Main menu', 88, ALL, { pad: 'Strings and choir', bass: 'Low strings', arp: 'Running strings and bells', lead: 'Horns and strings', drums: 'War drums' }), fresh: true },
  { ...song('rescue', 'Somebody Came', 'Rescue', 96, ALL, { pad: 'Strings and choir', bass: 'Low strings and drone', arp: 'Racing strings and bells', lead: 'Horns and strings', drums: 'War drums' }), fresh: true },   // game/rescue.js is cut to it
  { ...song('blackout', 'Dead in the Water', 'Power outage', 126, ALL, { pad: 'Strings and choir', bass: 'Low strings and machine bass', arp: 'Racing strings and bell', lead: 'Horns', drums: 'War drums' }), fresh: true },   // game/crash.js, from its first blow every time
  { ...song('light', 'Faster Than Light', 'Light speed', 171.43, ALL, { pad: 'Choir, strings and air', bass: 'Restless bass', arp: 'Racing strings and pluck', lead: 'Horns and whistle', drums: 'Drum and bass' }), fresh: true },   // the first 1.4 s are the charging, then the start (game/mood.js)
  { ...song('arrival', 'Quiet Again', 'Light speed: arrival', 171.43, ALL, { pad: 'Strings and choir', bass: 'Deep blow', arp: 'Bells', lead: 'Horn and whistle', drums: 'One blow' }), fresh: true }   // the ship stops 0.35 s after its beginning
];
const mix = (song, m) => ({ song, pad: 0, bass: 0, arp: 0, lead: 0, drums: 0, tone: 18000, pixel: 0, ...m });
export const SITUATIONS = [
  { id: 'menu', name: 'Menu', mix: mix('voyage', { pad: 0.75, bass: 0.7, arp: 0.65, lead: 0.9, drums: 0.8 }) },
  { id: 'exile', name: 'Opening', mix: mix('exile', { pad: 0.8, bass: 0.75, arp: 0.75, lead: 0.95, drums: 0.9 }) },
  { id: 'ending', name: 'Ending', mix: mix('voyage', { pad: 0.8, bass: 0.7, arp: 0.7, lead: 0.95, drums: 0.85 }) },   // game/ending.js is cut to it
  { id: 'dock', name: 'Map', mix: mix('home', { pad: 0.7, bass: 0.6, arp: 0.35, tone: 5000 }) },
  { id: 'drift', name: 'Exploring', mix: mix('void', { pad: 0.75, arp: 0.35, bass: 0.3, tone: 5000 }) },
  { id: 'mourning', name: 'After an execution', mix: mix('void', { pad: 0.6, bass: 0.12, tone: 1600 }) },   // the same song as Exploring, only its pads, and it grows into it (game/view.js)
  { id: 'fight', name: 'Fight', mix: mix('void', { pad: 0.5, arp: 0.5, bass: 0.75, drums: 0.7, tone: 14000 }) },
  { id: 'storm', name: 'Charging the drive', mix: mix('void', { pad: 0.45, arp: 0.6, bass: 0.8, lead: 0.7, drums: 0.9, pixel: 0.12 }) },
  { id: 'light', name: 'Light speed', mix: mix('light', { pad: 0.5, bass: 0.48, arp: 0.52, lead: 0.68, drums: 0.62 }) },
  { id: 'arrival', name: 'Light speed: arrival', mix: mix('arrival', { pad: 0.75, bass: 0.65, arp: 0.65, lead: 0.7, drums: 0.55 }) },
  { id: 'boss', name: 'Boss', mix: mix('boss', { pad: 0.6, bass: 0.85, arp: 0.5, drums: 0.95, pixel: 0.12 }) },
  { id: 'shop', name: 'Shop', mix: mix('shop', { pad: 0.6, bass: 0.6, arp: 0.6, lead: 0.7, drums: 0.5, tone: 9000 }) },
  { id: 'docked', name: 'In the dock', mix: mix('docked', { pad: 0.7, bass: 0.6, arp: 0.35, lead: 0.55, drums: 0.45, tone: 9000 }) },
  { id: 'upgrade', name: 'Upgrades', mix: mix('upgrade', { pad: 0.45, bass: 0.7, arp: 0.55, lead: 0.55, drums: 0.6, tone: 12000 }) },
  { id: 'deep', name: 'Deep space', mix: mix('deep', { pad: 0.5, bass: 0.55, arp: 0.6, lead: 0.5, tone: 7000 }) },
  { id: 'mining', name: 'Mining', mix: mix('upgrade', { pad: 0.6, bass: 0.55, arp: 0.35, lead: 0.25, drums: 0.4, tone: 7000 }) },   // the workshop with its tools, calmer
  { id: 'boss-hive', name: 'Hive Queen', mix: mix('hive', { pad: 0.5, bass: 0.85, arp: 0.5, lead: 0.6, drums: 0.95 }) },
  { id: 'boss-leviathan', name: 'Leviathan', mix: mix('leviathan', { pad: 0.7, bass: 0.9, arp: 0.55, lead: 0.8, drums: 1 }) },
  { id: 'boss-foundry', name: 'Foundry Zero', mix: mix('foundry', { pad: 0.45, bass: 0.85, arp: 0.5, lead: 0.55, drums: 1 }) },
  { id: 'boss-cathedral', name: 'The Cathedral', mix: mix('cathedral', { pad: 0.7, bass: 0.7, arp: 0.6, lead: 0.75, drums: 0.8 }) },
  { id: 'boss-twin', name: 'Glitch Twin', mix: mix('twin', { pad: 0.45, bass: 0.8, arp: 0.5, lead: 0.65, drums: 0.9, pixel: 0.12 }) },
  { id: 'boss-star', name: 'Last Star Standing', mix: mix('star', { pad: 0.6, bass: 0.75, arp: 0.75, lead: 0.75, drums: 0.95 }) },
  { id: 'betrayal', name: 'Execution: line', mix: mix('betrayal', { pad: 0.8, bass: 0.7, arp: 0.75, lead: 0.95, drums: 0.8 }) },
  { id: 'requiem', name: 'Execution: circle', mix: mix('requiem', { pad: 0.8, bass: 0.7, arp: 0.8, lead: 0.9, drums: 0.8 }) },
  { id: 'mercy', name: 'Execution: let go', mix: mix('mercy', { pad: 0.75, bass: 0.7, arp: 0.85, lead: 0.95, drums: 0.75 }) },
  { id: 'march', name: 'Execution: rows', mix: mix('march', { pad: 0.75, bass: 0.7, arp: 0.7, lead: 0.95, drums: 0.85 }) },
  { id: 'descent', name: 'Execution: dive', mix: mix('descent', { pad: 0.75, bass: 0.8, arp: 0.7, lead: 0.85, drums: 0.9 }) },
  { id: 'blackout', name: 'Power outage', mix: mix('blackout', { pad: 0.7, bass: 0.75, arp: 0.7, lead: 0.85, drums: 0.9 }) },
  { id: 'rescue', name: 'Rescue', mix: mix('rescue', { pad: 0.75, bass: 0.75, arp: 0.7, lead: 0.95, drums: 0.9 }) },
  { id: 'limbo', name: 'Ship lost', mix: mix('deep', { pad: 0.2, bass: 0.9, tone: 900 }) }
];
