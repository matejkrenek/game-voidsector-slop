// Game view: the stage, controls, screens and everything between runs. The run itself is in run.js, drawing in draw.js
import { createStage2d, createBackdrop2d, drawText, spriteOf } from 'engine';
import { createRun, blankBag } from './run.js';
import { createFeel } from './feel.js';
import { drawSector } from './draw.js';
import { RULES } from './rules.js';
import { SHIPS } from './ships.js';
import { ABILITIES } from './weapons.js';
import { KINDS } from './sector.js';
import { BOSSES } from './bosses.js';
import { PARTS, canPay, canPlace, canRemove, countOf, partAt, pay, priceOf } from './station.js';
import { openSave } from '../progress/save.js';
import { shipIds } from '../ui/data.js';

const MENUS = ['menu', 'hangar', 'build', 'help'];
const skyOf = (kind, seed) => {
  const [low, mid, high] = KINDS[kind].sky;
  return createBackdrop2d([
    { parallax: 0.04, clouds: true, colors: [low, low, mid], scale: 2, cover: 0.56, alpha: 0.9 },
    { parallax: 0.07, clouds: true, colors: [mid, high], scale: 3, cover: 0.32, alpha: 0.4 },
    { parallax: 0.08, count: 46, size: [1, 1], colors: ['#8a94b8', '#6a7090', '#b8a088'], alpha: 0.6 },
    { parallax: 0.2, count: 14, size: [1, 2], colors: ['#ffffff', '#bcd4ff', '#ffd9b8', '#b8ffd0'], twinkle: 0.6 },
    { parallax: 0.5, count: 4, size: [1, 2], colors: ['#ffffff'], alpha: 0.5 }
  ], seed);
};

function createGame(host) {
  let run = null, over = 0, aim = -Math.PI / 2, act = {}, ghost = 0, song = '', back = 'menu', saveWait = 0, scene = null, hum = null, beam = null;
  const save = openSave(() => { if (!run) refresh(); });
  const data = { hp: 100, max_hp: 100, shield: 0, max_shield: 30, cargo: 0, max_cargo: 60, station: 1, max_station: 1, charge: 0, max_charge: 1, xp: 0, max_xp: 10, boss: 0, max_boss: 1, boss_name: '', cd1: 1, cd2: 1, cd3: 1, cd4: 1, kills: 0, gold: 0, wave: 0, time: 0, potions: 0, enemies: 0, score: 0, level: 1, threat: 1, sector: 1, rerolls: 0, alert: '', prompt: '', goal: '', part: 'storage', own: {}, cards: [], act: (id, x) => acts[id]?.(x) };

  // --- Data for the screens between runs ---
  function refresh() {
    const s = save.now, id = data.ship ??= s.ship, k = SHIPS[id], owned = s.ships.includes(id), hangars = countOf(s.station, 'hangar');
    Object.assign(data, { bank: s.bank, parts: s.station, best: s.best, wins: s.wins, ship: id, ship_owned: owned, ship_name: k.name, ship_text: k.text, ability: ABILITIES[k.ability].name, hangars, ship_action: owned ? 'Launch' : 'Buy', build_text: data.part ? PARTS[data.part].text : '' });
  }
  const show = id => stage.show(id);
  function turnShip(by) { data.ship = shipIds[(shipIds.indexOf(data.ship) + by + shipIds.length) % shipIds.length]; refresh(); }
  function begin() {
    const s = save.now;
    s.ship = data.ship; s.runs++;
    save.save();
    run = createRun({ ship: data.ship, station: s.station, bank: s.bank, seed: String(Math.random()).slice(2, 10), emit: (type, e) => feel.emit(type, e) });
    over = 0;
    data.running = true;
    data.map = run.map;
    travel(run.nodes()[0]);
  }
  function travel(id) {
    run.enter(id);
    scene = sceneOf(run.node.kind, run.seed + id, run.depth);
    data.aimed = null;
    stage.ship = run.ship;
    stage.particles.clear();
    stage.flashes.length = 0;
    Object.assign(eye, { x: 0, y: 60, px: 0, py: 60 });
    stage.camera.jump(0, 60);
    save.now.best = Math.max(save.now.best, run.depth);
    song = '';
    ghost = 1;
    show('hud');
    stage.particles.play('jump', 0, 0);
    stage.sfx.play('jump', { vol: 0.7, rate: 1.3 });
    feel.tell(run.node.boss ? 'Something is coming' : run.sector.kind.name);
    save.save();
  }
  const sceneOf = (kind, seed, n) => ({ backdrop: skyOf(kind, seed), planet: [{ id: `planet-${kind}-0`, x: (n % 2 ? 190 : -200) + (n * 37) % 60, y: -70 - (n * 53) % 60 }, { id: `planet-${kind}-1`, x: (n % 2 ? -210 : 180) + (n * 61) % 70, y: 60 + (n * 29) % 60 }].filter(p => spriteOf(p.id)) });
  function finish() {
    const s = save.now;
    if (run.over.won) s.wins++;
    s.kills += run.kills;
    save.save();
    Object.assign(data, { over_title: run.over.won ? 'Home' : 'Lost', over_text: run.over.reason, gain: run.banked, running: false });
    run.done = true;
    show('over');
    stage.tune('dock');
  }
  function offer() { run.offer(); if (!run.choices.length) return; data.cards = run.choices; data.level_title = 'Level ' + run.level; show('level'); }
  const resume = () => { if (run.picks > 0) offer(); if (!(run.picks > 0)) show('hud'); };
  const shelf = () => { const g = run.shelf(); Object.assign(data, { goods: g, restock: g.reroll, repair: g.repair, hull_text: `Hull ${Math.ceil(run.ship.hull)} of ${run.stat.hull}` }); };
  const shop = ok => { if (ok) { fill(); shelf(); save.save(); } return ok; };

  const acts = {
    prevShip: () => turnShip(-1), nextShip: () => turnShip(1),
    launch() {
      const s = save.now, k = SHIPS[data.ship];
      if (s.ships.includes(data.ship)) { begin(); return true; }
      if (countOf(s.station, 'hangar') < k.hangars || !canPay(s.bank, k.cost)) return false;
      pay(s.bank, k.cost); s.ships.push(data.ship); save.save(); refresh(); stage.sfx.play('module');
    },
    part(id) { data.part = id; refresh(); stage.uiSounds.play('press'); },
    build({ x, y }) {
      const s = save.now, old = partAt(s.station, x, y);
      if (old) {
        if (!canRemove(s.station, old)) return stage.uiSounds.play('deny');
        s.station = s.station.filter(p => p !== old);
        pay(s.bank, priceOf(s.station, old.id), 1);   // everything comes back, so the layout can be changed freely
        stage.uiSounds.play('press');
      } else {
        const cost = priceOf(s.station, data.part);
        if (!canPlace(s.station, data.part, x, y) || !canPay(s.bank, cost)) return stage.uiSounds.play('deny');
        pay(s.bank, cost);
        s.station = [...s.station, { x, y, id: data.part }];
        stage.uiSounds.play('take');
      }
      save.save();
      refresh();
    },
    pick0: () => pick(0), pick1: () => pick(1), pick2: () => pick(2),
    reroll() { if (!run.reroll()) return false; data.cards = run.choices; data.rerolls = run.rerolls; },
    buy0: () => shop(run.buy(0)), buy1: () => shop(run.buy(1)), buy2: () => shop(run.buy(2)), restock: () => shop(run.restock()), fix: () => shop(run.fix()),
    dock() { if (!run?.docked || run.over) return false; shelf(); show('dock'); },
    jump() { if (!run.jump()) return false; save.save(); if (run.over) { stage.camera.shake(0.5); show('hud'); } else { data.path = run.path; data.reach = run.nodes(); data.aimed = data.reach[0]; show('map'); } },
    travel(id) { if (run && data.reach.includes(id)) travel(id); },
    dash() { act.dash = true; }, ability() { act.ability = true; },
    quit() { run.over = { won: false, reason: 'You gave up' }; finish(); },
    home() { if (run && !run.over) return show('pause'); run = null; data.running = false; scene = null; refresh(); show('menu'); }
  };
  function pick(i) { if (!run.pick(i)) return false; fill(); resume(); }

  // --- Numbers for the HUD ---
  function fill() {
    const s = run.ship, st = run.stat, stn = run.station;
    Object.assign(data, {
      hp: Math.ceil(s.hull), max_hp: st.hull, shield: s.shield, max_shield: st.shield, cargo: run.holdFull(), max_cargo: st.hold, hold: s.hold, station: stn.hull, max_station: stn.max, charge: stn.charge, phase: run.phase,
      xp: run.xp, max_xp: RULES.xp(run.level), level: run.level, kills: run.kills, time: run.time, sector: run.depth, threat: Math.floor(run.threat), place: run.sector.kind.name, rerolls: run.rerolls, own: run.own, bank: run.bank,
      boss: run.boss ? Math.max(0, run.boss.hp) : 0, max_boss: run.boss?.max ?? 1, boss_name: run.boss ? BOSSES[run.boss.kind].name : '', cd2: 1 - s.dashWait / st.dashWait, cd3: 1 - s.abilityWait / (ABILITIES[run.kind.ability].wait / st.tempo),
      goal: run.outside ? 'Turn back!' : run.node.boss && run.phase === 'gather' ? run.boss ? 'Destroy it' : 'Hold on' : run.phase === 'charge' ? 'Protect the station' : run.phase === 'ready' ? 'Return and jump' : s.flux ? 'Bring the flux to the station' : `Mine flux ${stn.flux}/${stn.need}`,
      prompt: run.docked && !run.over ? run.phase === 'ready' ? 'Jump drive ready' : '' : ''
    });
    if (run.docked && !run.over && !data.prompt && Math.hypot(s.vx, s.vy) < 70) data.prompt = 'Station';
    const dots = data.radar?.dots ?? [];
    dots.length = 0;
    for (const o of run.rocks) if (o.ore !== 'stone' && (o.ore !== 'iron' || o.r > 16)) dots.push([o.x, o.y, o.ore === 'flux' ? '#41ff7a' : '#4a6a60', o.ore === 'flux' ? 3 : 1, o.ore === 'flux']);
    for (const w of run.wrecks) if (!w.open) dots.push([w.x, w.y, '#ffd76a', 2, true]);
    for (const f of run.foes) dots.push([f.x, f.y, f.color, f.boss ? 4 : f.kind === 'nest' ? 3 : 1, f.boss]);
    dots.push([0, 0, '#ffffff', 3, true]);
    data.radar = { x: s.x, y: s.y, range: 620, dots };
  }

  const eye = { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0 };
  const stage = createStage2d(host, {
    data, bloom: 0.55, background: '#05060f', cursor: 'none', hearing: { reach: 620, side: 340 },
    actions: { fire: ['Mouse0', 'Pad7'], mine: ['Mouse2', 'KeyQ', 'Pad6'], dash: ['Space', 'ShiftLeft', 'ShiftRight', 'Pad0', 'Pad5'], ability: ['KeyE', 'Pad2'], dock: ['KeyF', 'Pad3'] },
    onUse(el, kind, id) {
      if (kind === 'go' && id === 'help') back = stage.ui.screen;
      if (kind === 'go' && id === 'hud' && run?.picks > 0) { resume(); return false; }
    },
    onScreen(id) { if (MENUS.includes(id)) refresh(); if (id !== 'hud') { hum?.stop(); beam?.stop(); hum = beam = null; } if (id === 'level') stage.input.clear(); if (MENUS.includes(id)) stage.tune('menu'); else if (id === 'dock' || id === 'map') stage.tune('dock'); },
    onLeave() { if (run && !run.over && stage.ui.screen === 'hud') show('pause'); },
    update(dt, s) {
      if (!run) return;
      const { input } = s, ship = run.ship, touch = input.way === 'touch', stick = input.aim;
      const near = touch && !stick && run.rocks.filter(o => Math.hypot(o.x - ship.x, o.y - ship.y) < run.stat.reach + o.r - 8).sort((a, b) => (b.ore === 'flux') - (a.ore === 'flux') || Math.hypot(a.x - ship.x, a.y - ship.y) - Math.hypot(b.x - ship.x, b.y - ship.y))[0];
      // On a touch screen the right finger aims and shoots, without it the beam mines the nearest rock
      if (stick) aim = Math.atan2(stick.y, stick.x); else if (near) aim = Math.atan2(near.y - ship.y, near.x - ship.x); else if (!touch) aim = Math.atan2(input.pointer.y - ship.y, input.pointer.x - ship.x); else if (Math.hypot(input.move.x, input.move.y) > 0.2) aim = Math.atan2(input.move.y, input.move.x);
      eye.px = ship.x; eye.py = ship.y;
      run.step(dt, { x: input.move.x, y: input.move.y, a: aim, fire: input.down('fire') || !!stick, mine: input.down('mine') || !!near, dash: input.hit('dash') || act.dash, ability: input.hit('ability') || act.ability });
      act = {};
      Object.assign(eye, { x: ship.x, y: ship.y, vx: ship.vx, vy: ship.vy });
      feel.step();
      for (const f of s.flashes) f.t += dt;
      if (s.flashes.some(f => f.t >= f.life)) s.flashes = s.flashes.filter(f => f.t < f.life);
      s.red = Math.max(0, s.red - dt * 3);
      ghost = Math.max(0, ghost - dt * 1.6);
      if (!run.over) {
        const a = ship.a + Math.PI;
        if (ship.thrust) s.particles.stream('thrust', ship.x + Math.cos(a) * 12, ship.y + Math.sin(a) * 12, dt, { angle: Math.atan2(ship.vy, ship.vx), vx: ship.vx * 0.3, vy: ship.vy * 0.3 });
        if (ship.beam?.hit) s.particles.stream('drill', ship.beam.x, ship.beam.y, dt, { angle: a });
        for (const f of run.foes) if (f.speed && s.camera.sees(f.x, f.y, 20) && Math.hypot(f.vx, f.vy) > 25) s.particles.stream('exhaust', f.x - Math.cos(f.a) * f.r, f.y - Math.sin(f.a) * f.r, dt, { angle: f.a });
        for (const m of run.shots) if (m.kind === 'missile') s.particles.stream('missile', m.x, m.y, dt, { angle: m.a });
        hum ??= s.sfx.loop('engine-loop', { vol: 0 });
        beam ??= s.sfx.loop('beam-loop', { vol: 0 });
        hum.set({ vol: ship.thrust ? 0.16 : 0.03, rate: 0.7 + Math.hypot(ship.vx, ship.vy) / 330 });
        beam.set({ vol: ship.beam ? ship.beam.hit ? 0.3 : 0.12 : 0, rate: ship.beam?.hit ? 1.15 : 0.9 });
      } else { hum?.stop(); beam?.stop(); hum = beam = null; }
      fill();
      const awake = run.foes.filter(f => !f.asleep && Math.hypot(f.x - ship.x, f.y - ship.y) < 420).length, want = run.boss || run.bossWait > 0 ? 'boss' : run.phase === 'charge' ? 'storm' : awake > 3 || song === 'fight' && awake > 0 ? 'fight' : 'drift';
      if (want !== song) { song = want; s.tune(want); }
      if (run.over && !run.done) { if ((over += dt) > (run.over.won ? 1.4 : 2)) finish(); return; }
      if (run.done) return;
      if ((saveWait -= dt) <= 0) { saveWait = 15; save.save(); }
      if (input.hit('dock') && run.docked) { acts.dock(); return; }
      if (run.picks > 0 && !(ship.safe > 1.5)) offer();
    },
    draw(g, alpha, s) {
      if (run) {
        drawSector(g, alpha, s, run, { ...scene, station: save.now.station });
        g.fade = ghost > 0 ? ['#d8ffe4', ghost * ghost] : s.red > 0 ? ['#ff2a2a', s.red * 0.22] : ['#000000', 0];
        return;
      }
      // Behind the menu the station hangs in space
      const t = performance.now() / 1000;
      scene ??= sceneOf('belt', 'menu', 0);
      g.fade = ['#000000', 0];
      s.camera.follow(null);
      s.camera.jump(-110 + Math.sin(t * 0.1) * 12, Math.cos(t * 0.13) * 8);
      scene.backdrop.draw(g, t);
      g.layer('planets', { parallax: 0.09, z: -500 });
      g.sprite('planet-belt-0', 110, -20);
      g.layer('rocks');
      for (let i = 0; i < 9; i++) g.sprite(`rock-${8 + i % 4 * 6}-${['iron', 'crystal', 'stone', 'plasma'][i % 4]}-${i % 4}`, -130 + i * 47 + Math.sin(t * 0.2 + i) * 6, (i % 2 ? 120 : -110) + (i * 37) % 50 + Math.cos(t * 0.17 + i * 2) * 6);
      g.layer('ships');
      const bob = Math.sin(t * 0.8) * 3;
      g.glow(0, bob, 90 + Math.sin(t * 2) * 5, '#41ff7a', { alpha: 0.25 });
      for (const p of save.now.station) g.sprite('part-' + p.id, (p.x - 4) * 28, (p.y - 2) * 28 + bob, { scale: 2 });
      const a = t * 0.35, f = Math.round(((a + Math.PI / 2) / (Math.PI * 2)) * 32) & 31;
      g.sprite('ship-' + (data.ship ?? 'viper'), Math.cos(a) * 105, Math.sin(a) * 66 + bob, { frame: f });
    },
    paint(ctx, W, H, s) {
      if (!run || s.ui.screen !== 'hud') return;
      const ship = run.ship, mark = (o, color, text) => {   // an arrow at the edge of the view towards something important
        const dx = o.x - s.camera.x, dy = o.y - s.camera.y, k = 1 / Math.hypot(dx / (W / 2 - 84), dy / (H / 2 - 58));   // along an ellipse, so it does not cover the numbers in the corners
        if (k >= 1) return;
        const x = Math.round(W / 2 + dx * k), y = Math.round(H / 2 + dy * k), a = Math.atan2(dy, dx), at = (l, b) => [Math.round(x + Math.cos(a + b) * l), Math.round(y + Math.sin(a + b) * l)];
        for (const [c, l] of [['#04080c', 12], [color, 9]]) { ctx.fillStyle = c; ctx.beginPath(); for (const q of [at(l, 0), at(l * 0.8, 2.4), at(l * 0.8, -2.4)]) ctx.lineTo(...q); ctx.fill(); }
        drawText(ctx, text + ' ' + Math.round(Math.hypot(o.x - ship.x, o.y - ship.y) / 10), x - 40 - Math.cos(a) * 28, y - 7 - Math.sin(a) * 15, 81, 14, { font: 'small', align: 0.5, edge: 'outline', color });
      };
      if (!run.over) {
        const gem = run.gems.find(g => g.kind === 'flux'), veins = run.rocks.filter(o => o.ore === 'flux').sort((a, b) => Math.hypot(a.x - ship.x, a.y - ship.y) - Math.hypot(b.x - ship.x, b.y - ship.y));
        if (run.phase === 'gather' && !run.node.boss) { if (gem) mark(gem, '#7dffb0', 'Flux cell'); else if (run.station.flux + ship.flux < run.station.need) veins.slice(0, 2).forEach((v, i) => mark(v, i ? '#2f8a5e' : '#41ff7a', 'Flux')); }
        if (ship.flux || run.phase !== 'gather' || run.holdFull() >= run.stat.hold || run.outside) mark(run.station, '#ffffff', 'Station');
        if (run.boss) mark(run.boss, run.boss.color, 'Boss');
      }
      if (s.input.way !== 'touch' && !s.input.aim) {
        const k = W / s.camera.w, x = Math.round((s.input.pointer.x - s.camera.x) * k + W / 2), y = Math.round((s.input.pointer.y - s.camera.y) * k + H / 2);
        for (const [c, o] of [['#04080c', 1], ['#c9ffd8', 0]]) { ctx.fillStyle = c; for (const [u, v, w, h] of [[-8, 0, 5, 1], [4, 0, 5, 1], [0, -8, 1, 5], [0, 4, 1, 5], [0, 0, 1, 1]]) ctx.fillRect(x + u - o, y + v - o, w + o * 2, h + o * 2); }
      }
    }
  });
  Object.assign(stage, { flashes: [], red: 0, ship: { x: 0, y: 0 } });
  const feel = createFeel(stage, data);
  // Between a run and the menus the camera changes its owner
  const enter = travel;
  travel = id => { enter(id); stage.camera.follow(eye, { smooth: 9, lead: 0.22 }); };
  stage.sfx.prepare(['laser', 'boom', 'enemy-shot', 'crumble', 'ore', 'xp', 'wound', 'shield-hit', 'dash', 'engine-loop', 'beam-loop', 'jump', 'alarm', 'flux', 'nova', 'needle', 'scatter', 'missile', 'arc', 'rail', 'drive', 'big-boom', 'unload', 'module', 'boss-roar', 'hatch', 'charge']);
  refresh();
  Object.defineProperty(stage, 'run', { get: () => run });
  return Object.assign(stage, { begin, acts });
}
export function createGameView(root) {
  let stage = null, open = 'menu';
  return {
    async show() { stage ??= createGame(root); globalThis.voidsector = stage; await stage.start(open === 'hud' ? 'pause' : open); },
    hide() { if (!stage) return; open = stage.ui.screen ?? 'menu'; stage.stop(); }
  };
}
