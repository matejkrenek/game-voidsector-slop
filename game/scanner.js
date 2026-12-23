// The scanner of the ship, a part of its own kind (art/parts.js), made in the core of the base. Close to a fragment it reads its blueprint (blueprints.js, where fragments lie is in finds.js), and from farther everything else around, around which it shows for a while what it is (readings.js) and which it enters in the archive (archive.js). The key is held until it is read, a blow to the ship interrupts it and it begins again. A fragment that has been read is gone.
// Fragments go first, then what is near and rather in front of the nose. Numbers and sounds are in the Database, table Tools.
// The HUD reads data.scan, drawn by ui/scan.js: null | { x, y: of the thing and r: its size, in parts of the picture (r of its height), part: 0 to 1, able: is there a scanner, inside: the fragment is in an asteroid that has to be broken first, lost: it has just been interrupted, none: nothing is in reach, web: null | what has been read, for ui/web.js, with t: seconds since then and fade: 1 to 0 }
import { spriteOf } from 'engine';
import { levelOf, tuned } from '../ships/levels.js';
import FRAGMENTS, { GLOW } from '../art/fragments.js';

const SIZE = 9, WIDEST = 40;   // of a fragment, the widest fan of light on a larger thing
const LOST = 1.2, DRIFT = 2;   // seconds for which it says that it was interrupted or that nothing is there, pixels by which fragments sway
const SHOWN = 8, FADES = 0.5, LEFT = 260;   // seconds for which it shows what it has read and in which it goes away, how much farther than it can be read the ship may fly before that (px)
const ASIDE = 45, UNDER = 30;   // px that a radian from the nose and being over the thing cost when one is chosen
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createScanner(stage, pilot, field, blueprints, finds, readings, archive) {
  const { data, camera, fx, sfx } = stage, ship = pilot.body, tool = () => tuned('scanner', levelOf(fitted())), play = (id, at, vol = 0.8) => { if (id) sfx.play(id, { x: at.x, y: at.y, vol }); };
  let target = null, t = 0, lost = 0, none = 0, health = 0, spent = false, card = null;   // target: one of finds.pieces() or of readings.things(), which have `of`. t: seconds of reading, health: of the ship in the last step, spent: the key has to be pressed again, card: what it shows, { thing, about, t: seconds left }
  const fitted = () => Object.values(pilot.build.parts).find(id => spriteOf(id)?.part === 'scanner'), able = () => !!fitted();
  const same = (a, b) => a && b && (a.of || b.of ? a.of === b.of : a.id === b.id && a.i === b.i && a.inside === b.inside && far(a, b) < 20);
  const edge = p => Math.max(0, far(p, ship) - (p.r ?? 0) - ship.r), reach = p => p.of ? tool().sight + (p.extra ?? 0) : tool().reach, near = p => (p.of ? edge(p) : far(p, ship) - ship.r) < reach(p);
  function cost(p) {
    const a = Math.atan2(p.y - ship.y, p.x - ship.x) - ship.rot, over = far(p, ship) < p.r;
    return over ? UNDER + p.r : edge(p) + Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * ASIDE + (p.extra ?? 0);
  }
  function stop(why) {
    if (t > 0) play(tool().off, ship);
    if (why && t > 0) { lost = LOST; spent = true; }
    t = 0;
  }
  function done() {
    play(tool().done, target);
    if (target.of) { card = { thing: target, about: target.about(), t: SHOWN }; archive.discover(card.about.finds); } else { blueprints.find(target.id, target.i); stage.particles.play('hit', target.x, target.y); }
    target = null; t = 0; spent = true;
  }
  const part = ([x, y]) => { const at = camera.toScreen(x, y); return [at.x / camera.w, at.y / camera.h]; };
  function web() {
    const { x, y, r } = card.thing, { title, sub, color, lines } = card.about;
    return { at: part([x, y]), r: r * camera.zoom / camera.h, title: title.toUpperCase(), sub, color, lines: lines.map(l => l.from ? { ...l, from: part(l.from) } : l), t: SHOWN - card.t, fade: Math.min(1, card.t / FADES) };
  }
  const place = p => { const at = camera.toScreen(p.x, p.y); return { x: at.x / camera.w, y: at.y / camera.h, r: (p.r ?? SIZE) * camera.zoom / camera.h }; };
  return {
    // Is something being read?
    get on() { return t > 0; },
    reset() { target = card = null; t = lost = none = 0; spent = false; health = 0; data.scan = null; stage.gfx.prepare(FRAGMENTS.map(f => f.id)); sfx.prepare(['on', 'off', 'hum', 'done'].map(k => tool()[k]).filter(Boolean)); },
    // free = the ship is in the hands of the player
    update(dt, free) {
      const pressed = stage.input.down('scan'), touch = stage.input.way === 'touch', hit = data.hp < health - 0.01;   // on a touch screen fragments are read by themselves, like mining
      health = data.hp; lost = Math.max(0, lost - dt); none = Math.max(0, none - dt);
      if (!pressed) spent = spent && touch && lost > 0;
      const all = finds.pieces(), piece = free ? all.filter(near).sort((a, b) => far(a, ship) - far(b, ship))[0] ?? null : null;
      for (const p of all) if (!p.inside && !p.ground && far(p, ship) < 1500) field.keepOut(p.x, p.y, SIZE + 8);
      const things = free && able() && (pressed && !spent || card || target?.of) ? readings.things() : [];
      // The one that is being read stays the chosen one
      if (target) target = (target.of ? things : all).find(p => same(p, target)) ?? null;
      if (!t && !lost || !target || !free || !near(target)) {
        stop();
        target = piece && !piece.inside ? piece : pressed && !spent && able() ? things.filter(near).sort((a, b) => cost(a) - cost(b))[0] ?? piece : piece;
      }
      if (pressed && !spent && free && !target) { none = LOST; spent = true; if (able()) play(tool().off, ship, 0.6); }
      if (target && hit) stop(true);
      if (target && (pressed || touch && !target.of) && !spent && able() && !target.inside) {
        const time = target.of ? tool().glance : tool().time;
        if (!t) play(tool().on, ship, 0.6);
        t += dt;
        fx.hold('scan', tool().hum, { x: target.x, y: target.y, vol: 0.8, rate: 0.9 + 0.35 * t / time });
        if (t >= time) done();
      } else stop();
      if (target?.of && !t && !lost) target = null;
      if (card) {
        const now = things.find(p => same(p, card.thing));
        if (now) { card.thing = now; card.about = now.about(); }
        card.t = !now || edge(now) > reach(now) + LEFT ? Math.min(card.t, FADES) - dt : card.t - dt;
        if (card.t <= 0 || !free) card = null;
      }
      const shown = target ?? (none ? ship : null);
      data.scan = shown || card ? {
        ...shown && place(shown), idle: !shown, part: target ? t / (target.of ? tool().glance : tool().time) : 0, able: able(), inside: !!target?.inside, lost: lost > 0 && !!target, none: !target && none > 0, web: card && web()
      } : null;
    },
    draw(g) {
      const { time } = stage;
      g.layer('fragments', { z: -350 });
      for (const p of finds.pieces()) {
        if (p.inside || !camera.sees(p.x, p.y, 60)) continue;
        const x = p.x + Math.cos(time * 0.7 + p.turn) * DRIFT, y = p.y + Math.sin(time * 0.9 + p.turn) * DRIFT, beat = Math.max(0, Math.sin(time * 2.2 + p.turn)) ** 6;
        g.glow(x, y, 26, GLOW, { alpha: 0.18 + 0.4 * beat });
        g.sprite(p.sprite, x, y, { rot: p.turn + Math.sin(time * 0.3 + p.turn) * 0.3, flash: 0.16, flashColor: '#a8d8f0' });
      }
      if (!t || !target) return;
      // A fan of light from the nose sweeps over it. Over something large the light falls in front of the ship
      const [nx, ny] = pilot.noseAt(), { color } = tool(), over = far(target, ship) < (target.r ?? 0), x = over ? ship.x + Math.cos(ship.rot) * (ship.r + 50) : target.x, y = over ? ship.y + Math.sin(ship.rot) * (ship.r + 50) : target.y;
      const wide = Math.max(SIZE, Math.min(WIDEST, target.r ?? SIZE)), a = Math.atan2(y - ny, x - nx), short = over ? 0 : Math.max(0, (target.r ?? 0) - WIDEST), ex = x - Math.cos(a) * short, ey = y - Math.sin(a) * short, sweep = Math.sin(time * 7) * wide * 1.2;   // the light ends on the near side of what is large
      g.layer('scan-light', { z: -40 });
      for (const [side, alpha] of [[-wide * 1.3, 0.25], [wide * 1.3, 0.25], [sweep, 0.8]]) g.line(nx, ny, ex - Math.sin(a) * side, ey + Math.cos(a) * side, color, { width: 1, alpha, add: 1 });
      g.glow(ex, ey, wide * 2.2, color, { alpha: 0.35 });
    }
  };
}
