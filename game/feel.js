// Turns what the simulation reports into sounds, particles, shaking and texts
import { mix } from 'engine';
import { MATERIALS } from './station.js';
import { ORE } from '../art/things.js';

export function createFeel(stage, data) {
  const { particles: fx, sfx, camera, loop } = stage, flash = f => stage.flashes.push({ t: 0, life: 0.22, seed: Math.random(), ...f });
  let chain = 0, last = 0, alertEnd = 0;
  const tell = (text, sound) => { data.alert = text; alertEnd = stage.time + 2.6; if (sound) sfx.play(sound, { vol: 0.8 }); };
  const say = {
    sound: e => sfx.play(e.id, e),
    shake: e => camera.shake(e.power / 14),
    shot(e) { fx.play('muzzle', e.x + Math.cos(e.a) * 13, e.y + Math.sin(e.a) * 13, { tint: e.color }); sfx.play(e.id, { x: e.x, y: e.y, vol: 0.55 }); if (e.id === 'scatter') camera.shake(0.1); },
    spark: e => fx.play('hit', e.x, e.y, { tint: e.color, scale: e.n / 3 }),
    damage(e) { if (e.quiet) return; fx.say(Math.round(e.n), e.x, e.y - 4, { font: 'digits', color: e.crit ? '#ffd76a' : '#ffffff', scale: e.crit ? 1.5 : 1, life: 0.55 }); },
    die(e) {
      if (e.boss) { fx.play('big-boom', e.x, e.y); sfx.play('big-boom', { ...e, vol: 1 }); camera.shake(1); loop.freeze?.(0.18); flash({ x: e.x, y: e.y, r: 260, color: e.color, life: 0.7 }); return; }
      fx.play('boom', e.x, e.y, { scale: Math.min(2.4, e.r / 10) });
      sfx.play(e.r > 16 ? 'big-boom' : 'boom', { x: e.x, y: e.y, vol: e.r > 16 ? 0.7 : 0.6, rate: 1.15 - e.r / 80 });
      camera.shake(e.r > 16 ? 0.45 : 0.09);
      if (e.r > 16) loop.freeze?.(0.05);
    },
    blast(e) { flash({ x: e.x, y: e.y, r: e.r, color: e.color, life: 0.26, strike: e.strike }); camera.shake(Math.min(0.35, e.r / 420)); if (e.strike) sfx.play('arc', { x: e.x, y: e.y, vol: 0.9, rate: 0.7 }); else if (e.r > 60) sfx.play('boom', { x: e.x, y: e.y }); },
    zap: e => flash({ points: e.points, color: e.color, life: 0.2 }),
    rail: e => flash({ x: e.x, y: e.y, a: e.a, len: e.len, color: e.color, life: 0.25 }),
    dash(e) { fx.play('dash', e.x, e.y, { angle: e.a }); sfx.play('dash', e); },
    wound(e) {
      if (e.shield) { fx.play('shield', e.x, e.y); sfx.play('shield-hit', e); camera.shake(0.25); } else { fx.play('hit', e.x, e.y, { tint: '#ff5c5c', scale: 1.6 }); sfx.play('wound', e); camera.shake(0.55); loop.freeze?.(0.04); stage.red = 1; }
      fx.say('-' + Math.round(e.n), e.x, e.y - 14, { font: 'digits', color: e.shield ? '#80e0ff' : '#ff6b6b' });
    },
    crumble(e) { fx.play('crumble', e.x, e.y, { scale: e.end ? Math.max(0.8, e.r / 14) : 0.6 }); if (e.ore !== 'stone') fx.play('pickup', e.x, e.y, { tint: ORE[e.ore][1], scale: 1.5 }); sfx.play('crumble', { x: e.x, y: e.y, vol: e.end ? 0.9 : 0.5, rate: 1.4 - e.r / 60 }); if (e.end) camera.shake(e.r / 150); },
    // Picked quickly one after another, the tone rises
    ore(e) { const now = stage.time; chain = now - last < 0.6 ? Math.min(12, chain + 1) : 0; last = now; sfx.play('ore', { vol: 0.5, rate: 2 ** (chain / 12) }); fx.say('+' + e.n, stage.ship.x, stage.ship.y - 16, { font: 'digits', color: mix(MATERIALS[e.kind].color, '#ffffff', 0.3), life: 0.7 }); },
    xp() { sfx.play('xp', { vol: 0.4 }); fx.play('pickup', stage.ship.x, stage.ship.y, { tint: '#5cff8a', scale: 0.7 }); },
    heal(e) { sfx.play('heal'); fx.say('+' + e.n, stage.ship.x, stage.ship.y - 16, { font: 'digits', color: '#7dffa0' }); },
    unload(e) { sfx.play('unload', { vol: 0.4 }); fx.play('pickup', stage.ship.x * 0.4, stage.ship.y * 0.4, { tint: MATERIALS[e.kind].color, scale: 1.6 }); },
    open(e) { fx.play('crumble', e.x, e.y, { scale: 1.6 }); sfx.play('module', e); },
    module: () => sfx.play('module'),
    note(e) { tell(e.text, e.sound ?? 'alarm'); },
    alert(e) { tell(e.text, e.sound ?? 'alarm'); },
    boss(e) { tell(e.name, 'boss-roar'); camera.shake(0.8); },
    over(e) { if (!e.won) { fx.play('big-boom', e.x, e.y); sfx.play('big-boom'); sfx.play('lost'); camera.shake(1); } else { fx.play('jump', e.x, e.y); sfx.play('home'); } }
  };
  return { emit: (type, e) => say[type]?.(e), step() { if (data.alert && stage.time > alertEnd) data.alert = ''; }, tell };
}
