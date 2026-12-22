// Sounds of the game, computed by the engine's synthesizer. Values of layers are described at LAYER in engine/sound/synth.js. Do not change ids
import { soundParts } from 'engine';
const { L, tone, thump, hiss, ring, crack, notes, s } = soundParts;

export default {
  'Weapons': [
    s('laser', 'Pulse cannon', { crush: 0.25, vol: 0.6 }, tone('square', 1500, 260, 0, 0.12, 0.5, { speed: 2, lp: 6000, lpTo: 1500 }), thump(260, 90, 0, 0.07, 0.5)),
    s('needle', 'Needler', { crush: 0.2, vol: 0.45 }, tone('triangle', 2600, 900, 0, 0.07, 0.6, { speed: 2 }), hiss(9000, 3000, 0, 0.04, 0.3, { hp: 2500 })),
    s('scatter', 'Scattergun', { crush: 0.4, vol: 0.85 }, hiss(6000, 300, 0, 0.22, 0.9), thump(210, 45, 0, 0.2, 1, { drive: 0.4 }), tone('saw', 700, 120, 0, 0.12, 0.3)),
    s('missile', 'Missile launch', { crush: 0.3, vol: 0.55 }, hiss(900, 5000, 0, 0.35, 0.7, { attack: 0.04, res: 0.4 }), tone('saw', 180, 520, 0, 0.25, 0.25)),
    s('arc', 'Arc coil', { crush: 0.45, vol: 0.6 }, crack(1400, 200, 0, 0.25, 1, { hp: 700 }), tone('saw', 1200, 180, 0, 0.16, 0.4, { rough: 0.9 })),
    s('rail', 'Rail spike', { crush: 0.25, room: 0.25, vol: 0.75 }, tone('saw', 3200, 110, 0, 0.35, 0.6, { speed: 3, lp: 9000, lpTo: 700 }), thump(170, 34, 0, 0.35, 0.9), ring(1900, 0.01, 0.35, 0.2)),
    s('nova', 'Nova', { crush: 0.2, room: 0.5, roomSize: 0.7 }, thump(130, 24, 0, 0.9, 1, { drive: 0.4 }), hiss(9000, 200, 0, 0.8, 0.8), tone('sine', 1200, 90, 0, 0.7, 0.5)),
    s('shield-up', 'Fortress', { room: 0.3 }, notes('triangle', [330, 495, 660], 0.06, 0.5, 0.45), tone('saw', 110, 220, 0, 0.5, 0.3, { lp: 800, lpTo: 3000 })),
    s('dash', 'Dash', { crush: 0.2, vol: 0.6 }, hiss(7000, 700, 0, 0.26, 0.8, { attack: 0.02, res: 0.35 }), tone('sine', 520, 130, 0, 0.18, 0.4)),
    s('enemy-shot', 'Enemy shot', { crush: 0.45, vol: 0.4 }, tone('square', 620, 210, 0, 0.13, 0.6, { lp: 3000, lpTo: 900 }))
  ],
  'Space': [
    s('boom', 'Small explosion', { crush: 0.45, vol: 0.7 }, thump(180, 34, 0, 0.35, 1, { drive: 0.4 }), hiss(4200, 180, 0, 0.32, 0.9), crack(300, 30, 0.03, 0.3, 0.5, { lp: 2500 })),
    s('big-boom', 'Large explosion', { crush: 0.4, room: 0.5, roomSize: 0.8 }, thump(120, 20, 0, 1.5, 1, { drive: 0.6 }), hiss(5000, 90, 0, 1.4, 1), crack(400, 14, 0.05, 1.3, 0.8, { lp: 3000, lpTo: 400 }), thump(90, 22, 0.25, 1, 0.8)),
    s('wound', 'Hull hit', { crush: 0.5 }, thump(240, 45, 0, 0.3, 1, { drive: 0.5 }), hiss(3000, 200, 0, 0.2, 0.8), ring(320, 0, 0.3, 0.3)),
    s('shield-hit', 'Shield hit', { crush: 0.2, vol: 0.7 }, tone('sine', 900, 320, 0, 0.25, 0.6), ring(1250, 0, 0.25, 0.3), hiss(6000, 1500, 0, 0.08, 0.4)),
    s('crumble', 'Rock crumbles', { crush: 0.35, vol: 0.65 }, crack(260, 40, 0, 0.45, 1, { lp: 2600, lpTo: 600 }), thump(120, 45, 0, 0.18, 0.7), hiss(1400, 200, 0, 0.3, 0.5)),
    s('hatch', 'Hatch', { crush: 0.4, vol: 0.6 }, tone('saw', 90, 260, 0, 0.3, 0.5, { rough: 0.7, lp: 1500 }), hiss(2000, 500, 0.05, 0.2, 0.4)),
    s('boss-roar', 'Boss roar', { crush: 0.45, room: 0.5, roomSize: 0.7 }, tone('saw', 95, 42, 0, 1.2, 0.9, { rough: 0.9, lp: 1800, lpTo: 300, attack: 0.08 }), tone('square', 62, 31, 0, 1.2, 0.5, { attack: 0.05 }), hiss(1500, 200, 0, 0.9, 0.5)),
    s('charge', 'Beam charging', { crush: 0.2, room: 0.3 }, tone('saw', 90, 900, 0, 1.1, 0.5, { attack: 0.5, fade: 0.6, lp: 900, lpTo: 6000 }), tone('sine', 180, 1800, 0, 1.1, 0.3, { attack: 0.6, fade: 0.6 })),
    s('jump', 'Jump', { room: 0.6, roomSize: 0.9 }, tone('saw', 60, 1900, 0, 0.9, 0.5, { attack: 0.5, fade: 0.8, lp: 700, lpTo: 9000 }), thump(110, 22, 0.85, 1.3, 1, { drive: 0.4 }), hiss(9000, 200, 0.85, 1.2, 0.8)),
    s('engine-loop', 'Engine', { vol: 0.5, vary: 0, crush: 0.3 }, L('noise', 0, 1.6, 0.8, { lp: 420, lpTo: 420, fade: 0, attack: 0.02, res: 0.2, name: 'Noise' }), tone('saw', 58, 58, 0, 1.6, 0.35, { fade: 0, lp: 300, lpTo: 300 })),
    s('beam-loop', 'Mining beam', { vol: 0.45, vary: 0, crush: 0.3 }, tone('saw', 220, 220, 0, 1.4, 0.4, { fade: 0, vib: 0.4, vibRate: 11, lp: 1700, lpTo: 1700 }), L('crackle', 0, 1.4, 0.5, { from: 90, to: 90, fade: 0, lp: 3500, lpTo: 3500, name: 'Crackle' }))
  ],
  'Signals': [
    s('ore', 'Ore', { vol: 0.4 }, tone('triangle', 820, 1240, 0, 0.09, 0.6), ring(1600, 0.02, 0.14, 0.15)),
    s('xp', 'Data shard', { vol: 0.25, crush: 0.1 }, tone('sine', 1300, 1700, 0, 0.06, 0.6)),
    s('unload', 'Unloading', { vol: 0.4 }, tone('triangle', 380, 300, 0, 0.08, 0.7), ring(760, 0, 0.1, 0.2)),
    s('heal', 'Repair', {}, notes('sine', [523, 784, 1046], 0.06, 0.25, 0.4)),
    s('flux', 'Flux cell', { room: 0.4 }, notes('triangle', [392, 587, 784, 1175], 0.08, 0.5, 0.4), tone('sine', 98, 196, 0, 0.6, 0.4)),
    s('drive', 'Jump drive', { room: 0.4, crush: 0.2 }, tone('saw', 55, 220, 0, 1.2, 0.6, { attack: 0.3, lp: 500, lpTo: 3500 }), notes('square', [220, 330, 440], 0.18, 0.3, 0.22)),
    s('alarm', 'Alarm', { crush: 0.35, vol: 0.55 }, tone('square', 660, 660, 0, 0.16, 0.5), tone('square', 495, 495, 0.2, 0.16, 0.5), tone('square', 660, 660, 0.4, 0.16, 0.5)),
    s('module', 'Module installed', { room: 0.2 }, ring(620, 0, 0.3, 0.3), notes('triangle', [440, 660, 880], 0.05, 0.3, 0.4)),
    s('lost', 'Run lost', { room: 0.6, crush: 0.3 }, notes('saw', [220, 208, 165, 110], 0.28, 0.7, 0.4, { lp: 1600 }), thump(90, 24, 0, 1.4, 0.8)),
    s('home', 'Home', { room: 0.6 }, notes('triangle', [392, 494, 587, 784, 988, 1175], 0.12, 0.9, 0.35), tone('saw', 98, 98, 0, 1.6, 0.25, { lp: 900, lpTo: 300 }))
  ]
};
// Sounds of the interface: [name, sound] by the keys of COMMON in engine/ui/sounds.js. The empty ones are played by game/feel.js itself
export const uiSounds = {
  common: { 'Buttons': { take: ['Take a module', 'module'] }, 'In game': { hurt: ['Losing health', ''], heal: ['Gaining health', ''], kill: ['Enemy killed', ''], coin: ['Gold', ''], level: ['New level', ''], wave: ['New wave', ''], boss: ['Boss hit', ''], bossDead: ['Boss defeated', ''] }, 'Slots': { cd2: ['Dash', ''], cd3: ['Ability', ''], ready: ['Recharged', ''] } },
  open: { level: 'new-level', over: '', map: 'open-window' }, hover: ['module', 'starmap', 'builder']
};
