// What flies out of guns and rockets, nose to the right. Which weapon fires which one is in data/weapons.js
import { MAIN, RED } from './colors.js';

const shot = (id, name, colors, rows) => ({ id, name, folder: 'Shots', colors, w: rows[0].length, h: rows.length, rows, turns: 64 });
const line = (chars, n) => Array.from({ length: n }, (_, i) => chars[Math.floor(i / n * chars.length)]).join('');
const BODY = { E: '#5a8a72', J: '#2b4a3b', L: '#3c6652', P: MAIN };
const HOT = { r: '#a8261e', R: RED.P, w: '#fff0e8' };
export default [
  shot('bolt', 'Bolt', { g: '#1f8a48', G: MAIN, w: '#e8fff0' }, ['..GGG.', 'gGGwww', '..GGG.']),
  shot('needle', 'Needle', { g: '#5a8a20', G: '#b4f04a', w: '#f8ffe0' }, ['ggGGGww']),
  shot('tracer', 'Tracer', { r: '#a8501c', o: '#ffa03c', w: '#fff2c8' }, ['rooww']),
  shot('beam', 'Beam', { b: '#2458b8', B: '#58b4ff', w: '#f0faff' }, [line('...bbbBBb..', 56), line('bBBwwwwwwwB', 56), line('...bbbBBb..', 56)]),
  shot('orb', 'Orb', { v: '#8a5cf0', V: '#c8a8ff', w: '#ffffff' }, ['.vV.', 'vVwV', 'vVwV', '.vV.']),
  shot('red-bolt', 'Red bolt', HOT, ['..rRRRR..', 'rrRRRwwww', '..rRRRR..']),
  shot('red-beam', 'Red beam', HOT, [line('...rrrRRRRr...', 84), line('rrRRRRRRRRR', 84), line('RRwwwwwwwwwR', 84), line('rrRRRRRRRRR', 84), line('...rrrRRRRr...', 84)]),
  shot('plasma', 'Plasma ball', HOT, ['...rrr...', '.rrRRRrr.', '.rRRRRRr.', 'rRRRwwRRr', 'rRRwwwRRr', 'rRRRwwRRr', '.rRRRRRr.', '.rrRRRrr.', '...rrr...']),
  shot('shell', 'Siege shell', { E: RED.E, J: RED.M, r: '#a8261e', R: RED.P, w: '#fff0e8' }, ['EEEEEEEE.....', 'JJJRJJJEEE...', 'JJJRJJJJRRRr.', 'JJJRJJJRRwwRr', 'JJJRJJJJRRRr.', 'JJJRJJJEEE...', 'EEEEEEEE.....']),
  shot('rocket', 'Rocket', BODY, ['EE.....', 'JLLLLEP', 'EE.....']),
  shot('mini-rocket', 'Small rocket', BODY, ['ELLEP']),
  shot('heavy-rocket', 'Heavy rocket', BODY, ['EE.EEEEEEE..', 'JLLLJLLLLEP.', 'JJJJJJJJJEPP', 'JLLLJLLLLEP.', 'EE.EEEEEEE..'])
];
