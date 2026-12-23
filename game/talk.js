// Talking to an ally: the camera flies to the ship, the screen Talk shows what it is, and the pilot rambles on the radio until it is closed. The game goes on meanwhile, the player's ship brakes.
// Opened by the key of the action `talk` when an ally is near and nobody fights, otherwise the same key shoots rockets
const ZOOM = 3;
const ROCKETS = ['Mouse2', 'Pad6', 'Pad2'];   // these always shoot rockets
const IDLE = { fingers: [], move: { x: 0, y: 0 }, aim: null, way: 'mouse', down: action => action === 'down', hit: () => false };

export function createTalk(stage, { allies, radio, player, watch }) {
  const { data, camera, input } = stage;
  let partner = null, near = null;
  data.ally = null;
  const api = {
    get on() { return !!partner; },
    // Who would answer now
    get near() { return near; },
    // What the ship of the player is controlled by now
    get input() {
      if (partner) return IDLE;
      return near ? Object.create(input, { down: { value: action => action === 'rocket' ? ROCKETS.some(input.down) : input.down(action) } }) : input;
    },
    open(ally) {
      partner = ally; near = null;
      radio.finish();
      radio.say(ally);
      data.ally = allies.about(ally);
      camera.follow(ally, { smooth: 4, now: false });
      camera.zoomTo(ZOOM);
      stage.show('talk');
    },
    // The rest of the line, or another one
    next() { if (partner && !radio.finish()) radio.say(partner); },
    // Called when the screen Talk is left, however that happened
    closed() {
      if (!partner) return;
      partner = null;
      radio.stop();
      camera.zoomTo(1);
      watch(false);
    },
    reset() { partner = near = data.ally = null; camera.zoom = 1; camera.wantZoom = null; radio.reset(); },
    update(dt) {
      if (partner) {
        if (partner.dead || player.dead || data.hp < data.ally.felt) stage.show('hud');   // no time for talking
        else { data.ally.health = partner.health; data.ally.felt = data.hp; if (input.hit('Pad1')) stage.show('hud'); else if (input.hit('Pad8')) api.next(); }
      } else {
        near = player.dead ? null : allies.near(near);
        if (near && input.hit('talk')) api.open(near);
      }
      radio.update(dt, allies.pilots, partner);
    }
  };
  return api;
}
