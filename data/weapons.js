// Weapons: how each one shoots and what is seen and heard. A gun or rocket finds its row by `part`, one without a row by the effect at its muzzle, see ships/weapons.js
const weapon = (id, name, shot, every, speed, more) => ({ id, name, part: id, shot, effect: 'fire-' + id, trail: '', every, speed, damage: 10, uses: 1, push: 0, from: 0, seek: 0, spread: 0, kick: 0, ...more });
export default {
  id: 'weapons', name: 'Weapons', one: 'Weapon',
  fields: [
    { k: 'part', label: 'Part of the ship', type: 'sprite', folder: 'Guns' }, { k: 'shot', label: 'Shot', type: 'sprite', folder: 'Shots' },
    { k: 'every', label: 'Delay between shots (s)', type: 'range', min: 0.03, max: 5 }, { k: 'speed', label: 'Speed of the shot (px/s)', type: 'range', min: 20, max: 2000, step: 10 },
    { k: 'damage', label: 'Damage of one shot', type: 'range', min: 0, max: 500, step: 0.5 },
    { k: 'uses', label: 'Ammo for one shot', type: 'range', min: 0, max: 50, step: 1 },
    { k: 'push', label: 'Acceleration, 0 = full speed at once', type: 'range', max: 1500, step: 10 }, { k: 'from', label: 'Speed at the start (px/s)', type: 'range', max: 1000, step: 10, when: r => r.push > 0 },
    { k: 'seek', label: 'Turns after the enemy, only from turrets (rad/s)', type: 'range', max: 10, step: 0.1 },
    { k: 'spread', label: 'Spread (degrees)', type: 'range', max: 60, step: 0.5 }, { k: 'kick', label: 'Shake of the camera', type: 'range' },
    { k: 'effect', label: 'Effect of a shot, with its sound', type: 'effect' }, { k: 'trail', label: 'Trail behind the shot', type: 'effect' }
  ],
  rows: [
    weapon('cannon', 'Cannon', 'bolt', 0.3, 420, { damage: 8 }), weapon('twin', 'Twin cannon', 'needle', 0.17, 520, { damage: 5 }), weapon('gatling', 'Gatling', 'tracer', 0.07, 560, { damage: 2, spread: 5 }),
    weapon('rail', 'Railgun', 'beam', 1.1, 1500, { damage: 40, uses: 4, kick: 0.22 }), weapon('turret', 'Turret', 'orb', 0.42, 260, { damage: 12 }),
    weapon('missile', 'Missile', 'rocket', 0.9, 380, { damage: 30, from: 60, push: 420, trail: 'trail-rocket' }), weapon('pod', 'Rocket pod', 'mini-rocket', 0.35, 400, { damage: 12, from: 140, push: 600, trail: 'trail-rocket', spread: 8 }),
    weapon('torpedo', 'Torpedo', 'heavy-rocket', 1.6, 240, { damage: 70, uses: 2, from: 20, push: 160, trail: 'trail-torpedo', kick: 0.18 }),
    // Of turrets of the base, they need no ammo. Their parts are the heads of art/blocks.js
    weapon('tower-gatling', 'Gatling turret', 'tracer', 0.09, 560, { damage: 2, uses: 0, spread: 6, effect: 'fire-gatling' }), weapon('tower-cannon', 'Cannon turret', 'bolt', 0.5, 460, { damage: 12, uses: 0, spread: 1, effect: 'fire-cannon' }),
    weapon('tower-missile', 'Missile turret', 'rocket', 1.6, 400, { damage: 34, uses: 0, from: 60, push: 420, seek: 3.5, trail: 'trail-rocket', effect: 'fire-missile' }), weapon('tower-rail', 'Rail turret', 'beam', 2.6, 1500, { damage: 75, uses: 0, effect: 'fire-rail', kick: 0.12 }),
    // Of enemies
    weapon('enemy-spike', 'Spike gun', 'bolt', 0.6, 300, { damage: 8, effect: 'fire-cannon' }), weapon('enemy-stinger', 'Stinger', 'beam', 2, 1100, { damage: 25, effect: 'fire-rail', kick: 0.1 }), weapon('enemy-maw', 'Maw', 'orb', 0.9, 200, { damage: 12, effect: 'fire-turret' }),
    weapon('enemy-rack', 'Rocket rack', 'mini-rocket', 1.2, 320, { damage: 14, effect: 'fire-pod', from: 100, push: 400, trail: 'trail-rocket', spread: 10 }),
    // Built into the nose of a hull
    weapon('enemy-needle', 'Nose of the Needle', 'bolt', 0.4, 400, { damage: 6, effect: 'fire-cannon' }), weapon('enemy-lancer', 'Lance of the Lancer', 'beam', 2, 1100, { damage: 18, effect: 'fire-rail', kick: 0.1 }),
    // Of bosses
    weapon('boss-battery', 'Triple battery', 'red-bolt', 0.45, 340, { damage: 12, effect: 'fire-battery', spread: 4 }), weapon('boss-turret', 'Heavy turret', 'red-bolt', 0.7, 300, { damage: 18, effect: 'fire-battery' }),
    weapon('boss-spitter', 'Plasma spitter', 'plasma', 1.1, 150, { damage: 25, effect: 'fire-spitter', spread: 14 }), weapon('boss-lance', 'Beam lance', 'red-beam', 3, 1300, { damage: 60, effect: 'fire-lance', kick: 0.4 }),
    weapon('boss-hammer', 'Siege hammer', 'shell', 2.4, 260, { damage: 70, effect: 'fire-hammer', kick: 0.35 }), weapon('boss-silo', 'Missile silo', 'heavy-rocket', 2.2, 280, { damage: 45, effect: 'fire-torpedo', from: 30, push: 220, trail: 'trail-rocket', spread: 24 })
  ]
};
