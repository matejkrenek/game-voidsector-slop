// Enemies: what they fly and their numbers. The ship is a hull, its parts are fitted in the Ships view. It flies by the same numbers as ships (ships.js), top speed = acceleration / drag. Small ones live by the rest in the game (game/targets.js), of bosses it uses only health, shield, turning, sight and weapons so far. Drops are not read yet. Ids are stored in edits, they must not change.
// Firing multiplies the fire rate of the fitted weapons (weapons.js), damage their damage. Distances are in game pixels
const enemy = (kind, id, name, health, shield, push, turn, damage, firing, sight, distance, drops, amount, style = 'runs', dodge = 0, flees = 0, cargo = 0) => ({ id, name, kind, hull: 'enemy-' + id, health, shield, push, turn, drag: 1.3, brake: 5, damage, firing, sight, distance, drops, amount, style, dodge, flees, cargo });
const small = (...a) => enemy('small', ...a), boss = (...a) => enemy('boss', ...a);
export default {
  id: 'enemies', name: 'Enemies', one: 'Enemy',
  fields: [
    { k: 'kind', label: 'Kind', type: 'select', options: [['small', 'Small'], ['boss', 'Boss']] }, { k: 'hull', label: 'Ship', type: 'sprite', folder: 'Enemy ships' },
    { k: 'health', label: 'Health', type: 'range', min: 5, max: 10000, step: 5 }, { k: 'shield', label: 'Shield', type: 'range', min: 0, max: 5000, step: 5 },
    { k: 'push', label: 'Acceleration (px/s²)', type: 'range', max: 1000, step: 10 }, { k: 'turn', label: 'Turning (rad/s)', type: 'range', max: 10, step: 0.1 },
    { k: 'drag', label: 'Drag, slows the ship down', type: 'range', max: 6, step: 0.1 }, { k: 'brake', label: 'Brakes', type: 'range', max: 15, step: 0.1 },
    { k: 'damage', label: 'Damage ×', type: 'range', min: 0, max: 5, step: 0.05 }, { k: 'firing', label: 'Fire rate ×', type: 'range', min: 0.1, max: 4, step: 0.05 },
    { k: 'sight', label: 'Sight (px)', type: 'range', min: 50, max: 1500, step: 10 }, { k: 'distance', label: 'Distance it keeps (px)', type: 'range', min: 0, max: 800, step: 10 },
    { k: 'style', label: 'Fights', type: 'select', options: [['swarm', 'Circles closely and dives in'], ['runs', 'Attack runs'], ['circle', 'Circles at its distance'], ['sniper', 'Aims from far away'], ['push', 'Comes slowly nearer']], when: r => r.kind === 'small' },
    { k: 'dodge', label: 'Chance to dodge a shot', type: 'range', min: 0, max: 1, step: 0.05, when: r => r.kind === 'small' }, { k: 'flees', label: 'Flees once under this health (%)', type: 'range', min: 0, max: 100, step: 5, when: r => r.kind === 'small' },
    { k: 'cargo', label: 'Ore it mines before it takes it away, 0 = does not mine', type: 'range', min: 0, max: 200, step: 1, when: r => r.kind === 'small' },
    { k: 'drops', label: 'Drops', type: 'mix', table: 'materials' }, { k: 'amount', label: 'Amount of drops', type: 'range', min: 0, max: 200, step: 1 }
  ],
  rows: [
    //                       health shield  push  turn damage firing sight distance drops amount style dodge flees cargo
    small('mite', 'Mite',       15,   0, 270, 7.3, 0.4, 1,    260,  60, { iron: 1 }, 1, 'swarm', 0.1, 0, 6),
    small('tick', 'Tick',       25,   0, 230, 6.3, 0.5, 1,    280,  90, { iron: 1 }, 2, 'swarm', 0.15, 0, 14),
    small('needle', 'Needle',   20,   0, 390, 5.2, 0.6, 1.2,  320, 120, { iron: 1, crystal: 0.2 }, 2, 'runs', 0.5, 0, 8),
    small('moth', 'Moth',       35,   0, 210, 5.2, 0.6, 0.8,  340, 160, { crystal: 1 }, 2, 'circle', 0.5, 35, 16),
    small('shard', 'Shard',     40,  30, 220, 4.2, 0.8, 0.8,  360, 220, { crystal: 1, plasma: 0.2 }, 3, 'circle', 0.3, 0, 16),
    small('fang', 'Fang',       50,   0, 300, 4.5, 1,   1,    340, 100, { iron: 1, crystal: 0.3 }, 3, 'runs', 0.4, 0, 10),
    small('crab', 'Crab',       90,   0, 130, 2.8, 0.8, 1,    300, 120, { iron: 1 }, 5, 'push', 0, 0, 36),
    small('scythe', 'Scythe',   60,  20, 290, 3.8, 1,   0.8,  380, 180, { crystal: 1, plasma: 0.3 }, 4, 'circle', 0.5, 25, 12),
    small('lancer', 'Lancer',   55,   0, 160, 1.9, 1.6, 0.5,  520, 380, { iron: 0.5, plasma: 1 }, 4, 'sniper', 0.25, 30, 8),
    small('brute', 'Brute',    140,  40, 100, 1.6, 1.2, 0.8,  360, 200, { iron: 1, plasma: 0.4 }, 8, 'push', 0.05, 0, 30),
    boss('hive', 'Hive Queen',        900,    0, 90, 1.1, 0.45, 1,   700, 210, { crystal: 1, plasma: 1 }, 60),
    boss('leviathan', 'Leviathan',   1600,    0, 160, 1.1, 0.6, 1,  800, 180, { crystal: 1, dark: 0.5 }, 90),
    boss('foundry', 'Foundry Zero',  2800,    0, 40, 0.4, 0.5, 0.8, 650, 220, { iron: 1, plasma: 0.3 }, 140),
    boss('cathedral', 'The Cathedral', 5000,    0, 50, 0.5, 1.3, 0.9, 900, 420, { crystal: 0.6, dark: 1 }, 120),
    boss('star', 'Last Star',        5000, 2000, 30, 0.6, 1.5, 1.2, 1000, 300, { iron: 0.5, crystal: 0.5, plasma: 1, dark: 1 }, 200),
    { ...boss('twin', 'Twin', 2200, 0, 300, 5, 1, 1, 620, 175, { heart: 0.3, amber: 1 }, 40), hull: 'arrow' }   // in the game it has the ship of the player (game/guardians/twin.js), its health is for a ship that takes 100 a second
  ]
};
