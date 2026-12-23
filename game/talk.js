// Talking to an ally: the camera flies to the ship, the screen Talk shows its hull, engine and weapons around it, and the pilot rambles on the radio until it is closed. Whoever does not fly with the player yet can be recruited, everybody can be executed (execution.js). The game goes on meanwhile, the player's ship brakes.
// Opened by the key of the action `talk` when an ally is near and nobody fights, otherwise the same key shoots rockets
import { rowOf } from 'engine';
import { joins } from '../data/last-words.js';
import { placeOn } from '../ships/craft.js';
import { IDLE } from './base.js';
import { isRocket, weaponAt } from '../ships/weapons.js';

const FASTEST = 400;   // FASTEST: the speed that fills the gauge
const ROCKETS = ['Mouse2', 'Pad6', 'Pad2'];   // these always shoot rockets

// song() = the music that an execution would start with, it is loaded meanwhile
export function createTalk(stage, { allies, radio, player, watch, song, execute }) {
  const { data, camera, input } = stage;
  let partner = null, near = null, felt = 0;   // felt = health of the player in the last step
  data.ally = null;
  // What the screen Talk shows around the ship. Places are parts of the picture: [0 to 1, 0 to 1], so that they fit the UI whatever its size is
  function about() {
    const a = partner, spot = ([x, y]) => { const p = camera.toScreen(x, y); return [p.x / camera.w, p.y / camera.h]; }, place = m => spot(placeOn(a, m)), weapons = new Map();
    for (const m of a.marks) if (m.name === 'muzzle') { const w = weaponAt(m), at = place(m), had = weapons.get(w.id); if (!had || at[0] < had.at[0]) weapons.set(w.id, { id: isRocket(m) ? 'rockets' : 'bullets', name: w.name, at }); }
    const engine = a.marks.filter(m => m.name !== 'muzzle').map(place).sort((p, q) => q[0] - p[0])[0];
    return { ours: a.ours, at: spot([a.x, a.y]), r: a.r * camera.zoom / camera.h, health: a.health / a.most, speed: Math.min(1, a.fly.push / Math.max(0.2, a.fly.drag) / FASTEST), engine, weapons: [...weapons.values()].slice(0, 5) };
  }
  const api = {
    // What the ship of the player is controlled by now
    get input() {
      if (partner) return IDLE;
      return near ? Object.create(input, { down: { value: action => action === 'rocket' ? ROCKETS.some(input.down) : input.down(action) } }) : input;
    },
    open(ally) {
      partner = ally; near = null;
      radio.finish();
      radio.say(ally);
      felt = data.hp;
      data.ally = about();   // the screen asks at once what to show
      stage.music.prepare([song()]);
      camera.follow(ally, { smooth: 4, now: false });
      camera.zoomTo(rowOf('films', 'talk').zoom);
      stage.show('talk');
    },
    // The rest of the line, or another one
    next() { if (partner && !radio.finish()) radio.say(partner); },
    recruit() {
      if (!partner || partner.ours) return;
      allies.recruit(partner);
      stage.sfx.play('level-up', { vol: 0.5 });
      radio.say(partner, joins[Math.floor(Math.random() * joins.length)]);
    },
    execute() { if (partner) execute(partner); },
    // Called when the screen Talk is left, however that happened
    closed() {
      if (!partner) return;
      partner = null;
      radio.stop();
      camera.zoomTo(1);
      watch(false);
    },
    reset() { partner = near = null; camera.zoom = 1; camera.wantZoom = null; radio.reset(); },
    // Before every picture
    draw() { data.ally = partner && about(); if (partner) data.order = partner.wants ? 'FORM UP' : 'ROAM FREE'; },
    // Whom the player talks to
    get partner() { return partner; },
    // busy = the ship is docking, it cannot begin now. broken = the ship has no power, the radio only crackles
    update(dt, busy, broken) {
      if (partner) {
        if (partner.dead || player.dead || data.hp < felt) stage.show('hud');   // no time for talking
        else { felt = data.hp; if (input.hit('Pad1')) stage.show('hud'); else if (input.hit('Pad8')) api.next(); else if (input.hit('Pad2')) api.recruit(); else if (input.hit('Pad3')) api.execute(); }
      } else {
        near = player.dead || busy ? null : allies.near(near);
        if (near && input.hit('talk')) api.open(near);
      }
      if (broken || !player.dead) radio.update(dt, allies.pilots, partner, broken);
    }
  };
  return api;
}
