// Turrets of the player's base: they look for the nearest enemy in their reach, turn to it and shoot by themselves, whether the player is at home or not. They need no ammo and enemies do not shoot at them.
// A turret is a room with the role `turret` in the table Building blocks: its `weapon`, `reach` and `head`, the picture that turns on its block. Weapons with `seek` steer their shots after the enemy.
// It draws the heads of all blocks that have one, also the dish of the sensor (sensor.js), and marks of higher levels (levels.js)
import { canvasOf, createPool, makeSprite, picture, rowOf, spriteOf } from 'engine';
import { moveShot, shootFrom } from '../ships/craft.js';

const TURN = 4.5, AIM = 0.1, HOLD = 1.1;   // rad/s, how exactly they aim before they shoot (rad), how many times farther than its reach an enemy is not let go
const KICK = 2.5, SWAY = 0.5, LOOK = 0.25;   // how far a shot throws the head back (px), how far they look around while there is nobody (rad), seconds between looking what stands in the base
const PIP = '#7af0a4', UP = Math.PI / 2;   // heads are drawn with the nose up
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from)), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// The picture of a block with its head on it, for lists: id of a sprite
export function wholeBlock({ part, head }) {
  const top = spriteOf(head), id = part + '-whole';
  if (!top) return part;
  if (spriteOf(id)) return id;
  const a = picture(spriteOf(part)), b = picture({ ...top, turns: 0 }), w = Math.max(a.width, b.width), h = Math.max(a.height, b.height), c = canvasOf(w, h), g = c.getContext('2d');
  for (const img of [a, b]) g.drawImage(img, Math.floor((w - img.width) / 2), Math.floor((h - img.height) / 2));
  makeSprite({ id, name: spriteOf(part).name, hidden: true, w, h, draw: g => g.drawImage(c, 0, 0) });
  return id;
}
// How much a turret takes in a second
export function strength(row) { const w = rowOf('weapons', row.weapon); return w ? w.damage * (row.power ?? 1) / w.every : 0; }

// enemies() = the pool of enemies (targets.js)
export function createTurrets(stage, base, { enemies }) {
  const shots = createPool(), heads = new Map();
  let list = [], wait = 0;
  stage.track(shots);
  // head: { x, y: from the middle of the core, row, block, rot, prot, rest: where it looks when idle, kick, ready: when it shoots again, next: which muzzle, foe }
  function look() {
    list = base.modules.filter(m => spriteOf(m.row.head)).map(m => {
      const key = m.x + ',' + m.y + m.row.id, rest = Math.atan2(m.y, m.x);
      if (!heads.has(key)) { stage.gfx.prepare([m.row.head]); heads.set(key, { rot: rest, prot: rest, rest, kick: 0, ready: 0, next: 0, foe: null }); }
      return Object.assign(heads.get(key), { x: m.x, y: m.y, row: m.row, block: m.block });
    });
    for (const [key, h] of heads) if (!list.includes(h)) heads.delete(key);
  }
  function aim(h, dt) {
    const at = { x: base.at.x + h.x, y: base.at.y + h.y }, w = rowOf('weapons', h.row.weapon), reach = h.row.reach ?? 0, sees = (e, k = 1) => !e.dead && far(e, at) < reach * k + e.r;
    if (!w) return;
    if (!h.foe || !sees(h.foe, HOLD)) h.foe = [...enemies()].filter(e => sees(e)).sort((a, b) => far(a, at) - far(b, at))[0] ?? null;
    const most = TURN * dt, { foe } = h;
    if (!foe) { h.rot += Math.max(-most / 4, Math.min(most / 4, turnTo(h.rot, h.rest + Math.sin(stage.time * 0.4 + h.x) * SWAY))); return; }
    // Where the enemy will be when the shot gets there
    const soon = far(foe, at) / Math.max(1, w.speed), to = turnTo(h.rot, Math.atan2(foe.y + foe.vy * soon - at.y, foe.x + foe.vx * soon - at.x));
    h.rot += Math.max(-most, Math.min(most, to));
    if (Math.abs(to) > AIM || stage.time < h.ready || foe.evades) return;
    const top = spriteOf(h.row.head), muzzles = (top.marks ?? []).filter(m => m.name === 'muzzle'), m = muzzles[h.next++ % Math.max(1, muzzles.length)]?.at ?? [top.w / 2, 0];
    h.ready = stage.time + w.every; h.kick = 1;
    shootFrom({ ...at, vx: 0, vy: 0, rot: h.rot }, { name: 'muzzle', part: h.row.head, effect: w.effect, x: top.h / 2 - m[1] - 0.5, y: m[0] + 0.5 - top.w / 2 }, w, shots, stage.fx.play, { damage: w.damage * h.row.power, foe, life: reach * 1.5 / Math.max(1, w.speed) + (w.push ? 1 : 0) });
    if (w.kick && stage.camera.sees(at.x, at.y, 0)) stage.camera.shake(w.kick);
  }
  return {
    shots,
    reset() { shots.clear(); heads.clear(); list = []; wait = 0; },
    // In the build mode, where everybody waits, only what stands is looked at
    rest(dt) { if ((wait -= dt) <= 0) { wait = LOOK; look(); } for (const h of list) h.prot = h.rot; },
    // After the base, before the enemies, who are hit by the shots
    update(dt) {
      if ((wait -= dt) <= 0) { wait = LOOK; look(); }
      if (base.at) for (const h of list) {
        h.prot = h.rot; h.kick = Math.max(0, h.kick - dt * 7);
        if (h.row.role === 'turret') aim(h, dt); else if (h.block.seeks) h.rot += dt * 1.4;
      }
      for (const s of shots) {
        const most = (s.kind.seek ?? 0) * dt;
        if (most && !s.foe.dead) s.rot += Math.max(-most, Math.min(most, turnTo(s.rot, Math.atan2(s.foe.y - s.y, s.foe.x - s.x))));
        moveShot(s, dt, stage.fx.stream);
        if (s.life <= 0) shots.remove(s);
      }
    },
    // From base.js, over its picture, in the layer that it has chosen: blocks = { x, y, level }
    drawTops(g, alpha, blocks) {
      const { x, y } = base.at;
      for (const h of list) { const rot = h.prot + turnTo(h.prot, h.rot) * alpha, k = h.kick * KICK; g.sprite(h.row.head, x + h.x - Math.cos(rot) * k, y + h.y - Math.sin(rot) * k, { rot: rot + UP }); }
      for (const b of blocks) for (let i = 1; i < b.level; i++) { const u = x + b.x + (i - b.level / 2) * 5, v = y + b.y + b.h / 2 - 5; g.rect(u - 1, v - 1, 2, 2, PIP); g.glow(u, v, 5, PIP, { alpha: 0.4 }); }
    },
    draw(g, alpha) { g.layer('shots'); for (const s of shots) g.object(s, alpha); }
  };
}
