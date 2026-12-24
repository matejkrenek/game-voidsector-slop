// Shards of the energy that the jump has split, one in every zone of the table Jump drive. They are what the jump drive of the base is built with (drive.js).
// Each is held by the main base of its zone (strongholds.js, main()), or by whoever lair() says. It is seen over the core and floats free once the core is gone, a ship that comes near takes it. Shards are no cargo: they do not get lost with the ship. A base that is gone in another way leaves its shard where it stood.
// The sensor of the base knows where the next one is (sensor.js)
import { makeSprite, rowOf, rowsOf } from 'engine';
import { shardSprite } from '../art/shards.js';
import { tr } from '../lang/index.js';

const NEAR = 170, PULL = 190, TAKE = 12;   // from how far a shard flies to the ship, how fast (px/s), how near it is taken (px)
const LOOK = 0.5, SEEN = 60;   // seconds between looks at who holds them, how far outside of the picture they are drawn
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// lair(zone id) = null, or { x, y, name, dead } of somebody else who holds the shard of the zone and gives it with give(). onGet(zone, how many there are now) = one was taken
export function createShards(stage, pilot, strongholds, { lair: lairOf = () => null, onGet = () => {} } = {}) {
  const { camera, particles, sfx } = stage, ship = pilot.body;
  let have = new Set(), spots = new Map(), wait = 0;   // spots: zone id: { x, y, loose: it floats free }
  const rows = () => rowsOf('drive').filter(s => rowOf('zones', String(s.zone))), spriteFor = row => 'shard-' + row.id;
  const lair = id => spots.get(id)?.loose ? null : lairOf(id);   // one that already floats free stays there
  const holder = id => strongholds.site('main-' + id);
  // Where the shard of a zone is now, null = the player has it
  function spot(row) {
    const id = String(row.zone);
    if (have.has(id)) return null;
    const boss = lair(id);
    if (boss) return { x: boss.x, y: boss.y, boss: boss.name, dead: !!boss.dead };
    const at = spots.get(id);
    return at && { x: at.x, y: at.y, loose: at.loose };
  }
  function look() {
    for (const row of rows()) {
      const id = String(row.zone), at = spots.get(id);
      if (have.has(id) || at?.loose || lairOf(id)) continue;
      const s = holder(id) ?? (at ? null : strongholds.main(rowOf('zones', id)));
      if (s) spots.set(id, { x: s.x, y: s.y, loose: false }); else at.loose = true;
    }
  }
  function draws() { for (const row of rows()) { makeSprite(shardSprite(spriteFor(row), row.color)); stage.gfx.prepare([spriteFor(row)]); } }
  const api = {
    has: zone => have.has(String(zone)),
    get count() { return have.size; },
    // The player gets the shard of a zone, once
    give(zone) {
      const id = String(zone);
      if (have.has(id) || !rows().some(s => String(s.zone) === id)) return false;
      have.add(id); spots.delete(id);
      sfx.play('mission-done');
      ship.lit = 1;
      onGet(id, have.size);
      return true;
    },
    // The first one the player does not have: { zone, stage: id of the row, x, y, loose, boss: name of who holds it, dead }, null = there are none left
    get next() { for (const row of rows()) { const at = spot(row); if (at) return { zone: String(row.zone), stage: row.id, ...at }; } return null; },
    // A building of the enemy was destroyed
    fell(site) {
      const row = rows().find(s => site?.id === 'main-' + s.zone), id = String(row?.zone);
      if (!row || have.has(id) || lair(id)) return;
      spots.set(id, { x: site.x, y: site.y, loose: true });
      particles.say(tr('STŘEP'), site.x, site.y - 34, { color: row.color, font: 'small', rise: 12, life: 3 });
    },
    get state() { return { have: [...have], spots: Object.fromEntries([...spots].map(([id, s]) => [id, [Math.round(s.x), Math.round(s.y), s.loose ? 1 : 0]])) }; },
    // After the bases of the enemy
    reset(was) {
      have = new Set(was?.have); spots = new Map(Object.entries(was?.spots ?? {}).map(([id, [x, y, loose]]) => [id, { x, y, loose: !!loose }])); wait = 0;
      sfx.prepare(['mission-done']);
      draws(); look();
    },
    // After the ship has moved. free = it can take one now
    update(dt, free) {
      if ((wait -= dt) <= 0) { wait = LOOK; look(); }
      if (!free) return;
      for (const [id, s] of spots) {
        const d = far(s, ship);
        if (!s.loose || d > NEAR + ship.r) continue;
        if (d < ship.r + TAKE) { particles.play('power-up', s.x, s.y); api.give(id); continue; }
        const step = Math.min(d, PULL * dt); s.x += (ship.x - s.x) / d * step; s.y += (ship.y - s.y) / d * step;
      }
    },
    draw(g) {
      if (pilot.light.blind) return;
      const { time } = stage;
      for (const row of rows()) {
        const id = String(row.zone), s = spots.get(id);
        if (have.has(id) || !s || lair(id) || !camera.sees(s.x, s.y, SEEN)) continue;
        const y = s.y + Math.sin(time * 1.8) * 2.5, beat = 0.5 + 0.5 * Math.sin(time * 2.6);
        g.layer('shards', { z: -250 });
        g.glow(s.x, y, 34 + 8 * beat, row.color, { alpha: 0.4 + 0.2 * beat });
        g.sprite(spriteFor(row), s.x, y, { rot: Math.sin(time * 0.7) * 0.25 });
      }
    }
  };
  return api;
}
