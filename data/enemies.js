// Enemies: what they fly and their numbers. The ship is a hull, its parts are fitted in the Ships view. Nothing in the game reads the numbers yet. Ids are stored in edits, they must not change.
// Damage and firing multiply those of the fitted weapons, distances are in game pixels, speeds in pixels per second, turning in degrees per second
const enemy = (kind, id, name, health, shield, speed, turning, damage, firing, sight, distance, drops, amount) => ({ id, name, kind, ship: 'enemy-' + id, health, shield, speed, turning, damage, firing, sight, distance, drops, amount });
const small = (...a) => enemy('small', ...a), boss = (...a) => enemy('boss', ...a);
export default {
  id: 'enemies', name: 'Enemies', one: 'Enemy',
  fields: [
    { k: 'kind', label: 'Kind', type: 'select', options: [['small', 'Small'], ['boss', 'Boss']] }, { k: 'ship', label: 'Ship', type: 'sprite', folder: 'Enemy ships' },
    { k: 'health', label: 'Health', type: 'range', min: 5, max: 5000, step: 5 }, { k: 'shield', label: 'Shield', type: 'range', min: 0, max: 2000, step: 5 },
    { k: 'speed', label: 'Speed', type: 'range', min: 0, max: 400, step: 5 }, { k: 'turning', label: 'Turning', type: 'range', min: 10, max: 720, step: 5 },
    { k: 'damage', label: 'Damage ×', type: 'range', min: 0, max: 5, step: 0.05 }, { k: 'firing', label: 'Fire rate ×', type: 'range', min: 0.1, max: 4, step: 0.05 },
    { k: 'sight', label: 'Sight', type: 'range', min: 50, max: 1500, step: 10 }, { k: 'distance', label: 'Distance it keeps', type: 'range', min: 0, max: 800, step: 10 },
    { k: 'drops', label: 'Drops', type: 'mix', table: 'materials' }, { k: 'amount', label: 'Amount of drops', type: 'range', min: 0, max: 200, step: 1 }
  ],
  rows: [
    //                       health shield speed turning damage firing sight distance drops amount
    small('mite', 'Mite',       15,   0, 210, 420, 0.4, 1,    260,  60, { iron: 1 }, 1),
    small('tick', 'Tick',       25,   0, 180, 360, 0.5, 1,    280,  90, { iron: 1 }, 2),
    small('needle', 'Needle',   20,   0, 300, 300, 0.6, 1.2,  320, 120, { iron: 1, crystal: 0.2 }, 2),
    small('moth', 'Moth',       35,   0, 160, 300, 0.6, 0.8,  340, 160, { crystal: 1 }, 2),
    small('shard', 'Shard',     40,  30, 170, 240, 0.8, 0.8,  360, 220, { crystal: 1, plasma: 0.2 }, 3),
    small('fang', 'Fang',       50,   0, 230, 260, 1,   1,    340, 100, { iron: 1, crystal: 0.3 }, 3),
    small('crab', 'Crab',       90,   0, 100, 160, 0.8, 1,    300, 120, { iron: 1 }, 5),
    small('scythe', 'Scythe',   60,  20, 220, 220, 1,   0.8,  380, 180, { crystal: 1, plasma: 0.3 }, 4),
    small('lancer', 'Lancer',   55,   0, 120, 110, 1.6, 0.5,  520, 380, { iron: 0.5, plasma: 1 }, 4),
    small('brute', 'Brute',    140,  40,  80,  90, 1.2, 0.8,  360, 200, { iron: 1, plasma: 0.4 }, 8),
    boss('warden', 'Warden',  1200, 400,  60,  45, 1.5, 1,    700, 260, { iron: 1, crystal: 1, plasma: 1, dark: 0.5 }, 60)
  ]
};
