// The build mode (the button Build or B, in flight and in the dock): the player picks a thing from a row of icons and puts it anywhere with the pointer. The screen is Build (ui/screens.js, ui/builder.js).
// The core comes first. A room put away from the others gets a corridor to them by itself, a corridor alone is led from one place to another (plan.js, base.js), rings and outposts are from sites.js. The last icon demolishes what stands (demolish.js).
// Without robots (robots.js) things are put down as outlines whatever the player has, the ship then brings the materials (base.js), and rings and outposts are not offered.
// Only what the player has the blueprint for is there (blueprints.js), one icon stands for all the rest.
// Meanwhile the ship and everybody else wait, only robots build and mines work. The camera is moved by the keys of flight, by dragging and by the wheel, the right button and Esc go a step back.
// The UI reads data.build: { items: [{ id, name, icon, cost, can, off: why it is not offered }], at: the picked one, over: the one pointed at, adds: signs of what it brings, help: what it is for, say: { text, bad } or null, cost: with corridors, choose(i), hover(i), press(u, v), drag(u, v), back() }, u, v = place in the picture 0 to 1
import { canvasOf, picture, rowOf, rowsOf, spriteOf } from 'engine';
import { nameOf, roomHelp } from '../data/names.js';
import { createDemolition } from './demolish.js';
import { canPay, costOf } from './price.js';
import { wholeBlock } from './turrets.js';
import { tr } from '../lang/index.js';

const GREEN = '#3fdc78', LIGHT = '#7af0a4', BLOCKED = '#ff4d40';
const ORDER = ['corridor', 'storage', 'research', 'factory', 'hangar', 'armory', 'sensor', 'drive', 'multi'], REPEATED = ['corridor', 'storage', 'factory', 'multi', 'turret'];   // roles from the left, those that can be built more times
const PAN = 420, ZOOM = [0.45, 2], AROUND = 1300, HOME = 520, EDGE = 80;   // px/s, limits of the zoom, how far from the ship and from the base the camera gets, free space around the whole base
const ICON = 30, CELL = 16, CORE = 60;   // CORE: half of the Home core
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createBuilder(stage, pilot, { base, sites, dock, robots, blueprints, finds, pins }) {
  const { data, camera, input, sfx } = stage, ship = pilot.body, icons = new Map();
  let on = false, docked = false, inside = false, list = [], picked = '', first = null, tap = null, done = null, want = null, spot = null, key = '', wait = 0, zoom = 1, drag = null;
  // inside: kinds of turrets are offered instead of everything, they have one icon together. picked: id of an item. first: the square where a corridor begins. tap: where a finger has pointed, a mouse is read all the time. done: where something was just put down. want: what would be built at spot, as base.js and sites.js return it
  const eye = { x: 0, y: 0 }, demolition = createDemolition(stage, pilot, { base, sites, dock });

  // --- What is offered
  function iconOf(id, from) {
    if (!icons.has(id)) {
      const c = canvasOf(ICON, ICON), g = c.getContext('2d'), k = Math.min(1, ICON / Math.max(from.width, from.height)), w = Math.round(from.width * k), h = Math.round(from.height * k);
      g.imageSmoothingQuality = 'high';
      g.drawImage(from, Math.floor((ICON - w) / 2), Math.floor((ICON - h) / 2), w, h);
      icons.set(id, c);
    }
    return icons.get(id);
  }
  // A piece of a corridor with a bend, so that it is not only a line
  function tubes() {
    const c = canvasOf(ICON, ICON), g = c.getContext('2d'), tube = picture(spriteOf('block-tube')), put = (img, x, y, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn * Math.PI / 2); g.drawImage(img, -Math.floor(img.width / 2), -Math.floor(img.height / 2)); g.restore(); };
    put(tube, 8, 22); put(tube, 8, 14); put(tube, 14, 8, 1); put(tube, 22, 8, 1); put(picture(spriteOf('block-bend')), 8, 8);
    return c;
  }
  // Two crossed bars
  function cross() {
    const c = canvasOf(ICON, ICON), g = c.getContext('2d');
    for (let i = 0; i < 20; i++) for (const x of [i + 4, 23 - i]) for (const [color, w, dy] of [['#5c1712', 4, 1], [BLOCKED, 3, 0]]) { g.globalCompositeOperation = color === BLOCKED ? 'source-over' : 'destination-over'; g.fillStyle = color; g.fillRect(x, i + 5 + dy, w, 1); }
    return c;
  }
  // What the player has no blueprint for
  function question() {
    const c = canvasOf(ICON, ICON), g = c.getContext('2d');
    g.fillStyle = GREEN;
    ['.XXXX.', 'XX..XX', '....XX', '...XX.', '..XX..', '..XX..', '......', '..XX..'].forEach((r, y) => [...r].forEach((p, x) => { if (p === 'X') g.fillRect(6 + x * 3, 3 + y * 3, 3, 3); }));
    return c;
  }
  // An arrow to the left
  function arrow() {
    const c = canvasOf(ICON, ICON), g = c.getContext('2d');
    g.fillStyle = GREEN; g.fillRect(8, 14, 17, 3);
    for (let i = 0; i < 8; i++) for (const y of [15 - i, 15 + i]) g.fillRect(6 + i, y - 1, 3, 3);
    return c;
  }
  const { knows } = blueprints;
  function offer() {
    const rows = rowsOf('blocks'), core = rows.find(r => r.part === 'block-home'), rooms = rows.filter(r => r.role && spriteOf(r.part) && costOf(r, data).length).map(r => base.next(r)).sort((a, b) => (ORDER.indexOf(a.role) + 99) % 99 - (ORDER.indexOf(b.role) + 99) % 99);
    const item = (id, kind, row, icon, off = '') => { const cost = costOf(row, data); return { id, kind, row, name: nameOf(kind === 'ring' || kind === 'outpost' ? 'sites' : 'blocks', row), icon, cost, can: !off && (!robots.level || canPay(cost)), off }; }, locked = base.at ? '' : tr('CHCE SÍDLO'), manned = locked || (robots.level ? '' : tr('JEN ROBŮTCI')), { roles } = base, stand = base.blocks.map(b => b.role);
    const room = r => item(r.id, r.role === 'corridor' ? 'corridor' : 'room', r, r.role === 'corridor' ? icons.get('tube') ?? icons.set('tube', tubes()).get('tube') : iconOf(r.id, picture(spriteOf(wholeBlock(r)))), locked || (!REPEATED.includes(r.role) && roles.includes(r.role) ? stand.includes(r.role) ? tr('HOTOVO') : tr('STAVÍ SE') : '')), towers = rooms.filter(r => r.role === 'turret' && knows('room', r.id)), hidden = [...rooms.filter(r => !knows('room', r.id)), ...['ring', 'outpost'].filter(id => !knows('site', id))].length;
    if (inside) { list = data.build.items = [{ id: 'back', kind: 'back', name: tr('Zpět'), icon: icons.get('arrow') ?? icons.set('arrow', arrow()).get('arrow'), cost: [], can: true, off: '' }, ...towers.map(room)]; return; }
    list = [
      ...(base.at ? [] : [item('core', 'core', core, iconOf('core', picture(spriteOf(core.part))))]),
      ...rooms.filter(r => r.role !== 'turret' && knows('room', r.id)).map(room),
      ...(towers.length ? [{ id: 'turrets', kind: 'group', name: tr('Turety'), icon: iconOf(towers[0].id, picture(spriteOf(wholeBlock(towers[0])))), cost: [], can: true, off: locked }] : []),
      ...(knows('site', 'ring') ? [item('ring', 'ring', rowOf('sites', 'ring'), iconOf('ring', picture(spriteOf('ring-icon'))), manned)] : []), ...(knows('site', 'outpost') ? [item('outpost', 'outpost', rowOf('sites', 'outpost'), iconOf('outpost', sites.icon), manned)] : []),
      ...(hidden ? [{ id: 'unknown', kind: 'unknown', name: tr('Neznámé'), icon: icons.get('question') ?? icons.set('question', question()).get('question'), cost: [], can: false, off: hidden + '×' }] : []),
      ...(base.at ? [{ id: 'demolish', kind: 'demolish', name: tr('Zbourat'), icon: icons.get('cross') ?? icons.set('cross', cross()).get('cross'), cost: [], can: true, off: '' }] : [])
    ];
    data.build.items = list;
  }
  const now = () => list.find(i => i.id === picked);
  // What the pointed or picked thing brings
  function adds(item) {
    if (!item) return [];
    if (item.kind === 'unknown') return [{ id: 'scan', name: tr('Najdi a naskenuj úlomky') }];
    if (item.kind === 'room') return dock.adds(item.row);
    if (item.kind === 'core') return [{ id: 'cargo', name: '+' + (item.row.storage ?? 0) }, { id: 'base', name: tr('Dokování') }];
    if (['corridor', 'group', 'back'].includes(item.kind)) return [];
    if (item.kind === 'demolish') return item.id === picked && want?.ok ? want.back.map(({ id, n }) => ({ id, name: '+' + n })) : [];
    const mix = item.id === picked && want?.mix;
    return mix && Object.keys(mix).length ? Object.entries(mix).map(([id, part]) => ({ id, name: Math.round(item.row.rate * part * 10) / 10 + '/min' })) : [{ id: item.id, name: item.row.rate + '/min' }];
  }

  // --- Picking and putting down
  function choose(i) {
    const item = list[i];
    if (!item || item.off) { sfx.play('error'); return; }
    if (item.kind === 'group' || item.kind === 'back') { enter(item.kind === 'group'); sfx.play('upgrade-offer', { vol: 0.4 }); return; }
    if (picked === item.id) { pick(''); return; }
    pick(item.id);
    sfx.play('upgrade-offer', { vol: 0.4 });
    // The camera goes where the thing can be
    if (['room', 'corridor'].includes(item.kind) || item.kind === 'demolish' && far(eye, base.at) < HOME) {
      const { frame } = base, seen = Math.min(1, camera.w / (frame.w + EDGE * 2), camera.h / (frame.h + EDGE * 2.5));
      if (zoom > seen) zoom = Math.max(ZOOM[0], seen);
      if (Math.abs(frame.x - eye.x) + frame.w / 2 + CELL * 2 > camera.w / zoom / 2 || frame.y - frame.h / 2 - CELL * 2 < eye.y - camera.h / zoom / 2 || frame.y + frame.h / 2 > eye.y + camera.h / zoom / 4) { eye.x = frame.x; eye.y = frame.y + EDGE / 4; }
    } else if (item.kind === 'ring') {
      const planet = sites.planets.sort((a, b) => far(a, eye) - far(b, eye))[0];
      if (planet && !camera.sees(planet.x, planet.y, -planet.r)) { eye.x = planet.x; eye.y = planet.y; }
    }
  }
  function enter(yes) { inside = yes; pick(''); data.build.over = -1; offer(); }
  function pick(id) { picked = id; first = tap = want = done = null; key = ''; show(); }
  function show() { const kind = now()?.kind; base.show(want && ['core', 'room', 'corridor'].includes(kind) ? want : null); sites.show(want && ['ring', 'outpost'].includes(kind) ? want : null); demolition.show(kind === 'demolish' ? want : null); }
  // What would be built where the pointer is. A room next to a planet or a mine has no place there, only the base knows about the rest
  function propose(item, { x, y }) {
    if (item.kind === 'demolish') return demolition.look(x, y);
    if (item.kind === 'core') { const at = base.core(x, y); return at.ok && finds.near(x, y, CORE) ? { ...at, ok: false, why: tr('PŘEKÁŽÍ ÚLOMEK') } : at; }
    if (item.kind === 'ring' || item.kind === 'outpost') { const at = sites.look(item.kind, x, y); return at?.ok && item.kind === 'outpost' && finds.near(x, y, CORE) ? { ...at, ok: false, why: tr('NĚCO TU PŘEKÁŽÍ') } : at; }
    if (item.kind === 'corridor') return first ? base.corridor(first, base.under(x, y).square) : null;
    const place = base.room(item.row, x, y), taken = place.ok && (finds.near(place.x, place.y, place.r) || sites.near(place.x, place.y, place.r) || !docked && Math.abs(ship.x - place.x) < place.r + ship.r && Math.abs(ship.y - place.y) < place.r + ship.r);
    return taken ? { ...place, ok: false, why: tr('NĚCO TU PŘEKÁŽÍ') } : place;
  }
  function aim() {
    const item = now(), touch = input.way === 'touch';
    spot = !item || data.build.over >= 0 ? null : touch ? tap : camera.toWorld(input.x, input.y);
    if (done && spot && far(done, spot) < CELL) spot = null; else if (spot) done = null;   // the next one shows once the pointer moves away
    if (!spot) { if (want) { want = null; key = ''; show(); } return; }
    const next = [picked, Math.round(spot.x / (base.at && item.kind !== 'outpost' ? CELL / 2 : 1)), Math.round(spot.y / (base.at && item.kind !== 'outpost' ? CELL / 2 : 1)), first?.x, first?.y].join();
    if (next === key && wait > 0) return;
    key = next; wait = 0.25;   // prices and space change by themselves too
    want = propose(item, spot);
    show();
  }
  function place() {
    const item = now();
    if (!item) return;
    aim();
    if (!spot) return;
    if (item.kind === 'corridor' && !first) {
      const under = base.under(spot.x, spot.y);
      if (under.free) { first = under.square; tap = null; key = ''; sfx.play('part-install', { vol: 0.6 }); } else sfx.play('error');
      return;
    }
    const door = docked || far(ship, spot) > 700 ? [base.at?.x, base.at?.y] : [ship.x, ship.y];
    if (!want || !(item.kind === 'demolish' ? demolition.run(want) : ['ring', 'outpost'].includes(item.kind) ? sites.begin(want, door) : base.order(want))) { sfx.play('error'); return; }
    pins.made(item);
    done = item.kind === 'corridor' ? null : spot;
    first = tap = want = null; key = '';
    offer();
    if (now()?.off || !now()) picked = '';   // what can be built again stays in the hand
    show();
  }
  function back() {
    if (first) { first = tap = want = null; key = ''; show(); } else if (picked) pick(''); else if (inside) enter(false); else close();
  }
  function say() {
    const item = now();
    if (!item) return base.waits && base.short && !robots.level ? { text: tr('VE SKLADU CHYBÍ MATERIÁL, DOVEZ HO') } : null;
    if (want && !want.ok) return { text: want.why, bad: true };
    if (item.kind === 'demolish') return { text: want?.text ?? tr('VYBER, CO ZBOURAT') };
    if (want && robots.level && !canPay(want.cost)) return { text: tr('NEDOSTATEK MATERIÁLU'), bad: true };
    if (item.kind === 'corridor') return { text: first ? tr('BOD B') : tr('BOD A') };
    return { text: item.kind === 'ring' ? tr('VYBER PLANETU') : item.kind === 'outpost' ? tr('K ASTEROIDŮM S RUDOU') : tr('VYBER MÍSTO') };
  }
  const world = (u, v) => camera.toWorld(u * camera.w, v * camera.h);
  data.build = {
    items: [], at: -1, over: -1, adds: [], help: '', say: null, cost: null,
    choose, back,
    hover(i) { data.build.over = i; },
    // A finger points first and puts down with another tap at the same place
    press(u, v) {
      const p = world(u, v);
      drag = { u, v };
      data.build.over = -1;
      if (input.way === 'touch' && !(now()?.kind === 'corridor' && !first) && !(tap && far(tap, p) < CELL * 1.5)) { tap = p; return; }
      if (input.way === 'touch') tap ??= p;
      place();
    },
    drag(u, v) {
      if (picked) { if (input.way === 'touch') tap = world(u, v); return; }
      eye.x -= (u - drag.u) * camera.w / camera.zoom; eye.y -= (v - drag.v) * camera.h / camera.zoom;
      drag = { u, v };
    }
  };

  function open() {
    if (on) return;
    on = true; docked = stage.ui.screen === 'dock';
    if (docked) dock.close();
    inside = false; pick(''); data.build.over = -1; zoom = 1;
    offer();
    if (docked) { const { frame } = base; eye.x = frame.x; eye.y = frame.y + EDGE / 4; zoom = Math.max(ZOOM[0], Math.min(1, camera.w / (frame.w + EDGE * 2), camera.h / (frame.h + EDGE * 2.5))); } else { eye.x = ship.x; eye.y = ship.y; }
    camera.follow(eye, { smooth: 9, now: false });
    stage.show('build');
    if (!base.at) choose(0);
  }
  function close() {
    end();
    if (docked) { dock.open(); stage.show('dock'); } else stage.show('hud');
  }
  // Another screen may end it too
  function end() {
    if (!on) return;
    on = false; pick('');
    camera.zoomTo(1); pilot.watch(false);
  }
  return {
    get on() { return on; },
    open, end,
    update(dt) {
      const { move } = input, x = eye.x, y = eye.y;
      wait -= dt;
      if (input.hit('build')) return close();
      if (input.hit('Mouse2')) { if (picked || inside) back(); }
      for (let i = 0; i < list.length; i++) if (input.hit('Digit' + (i + 1))) choose(i);
      if (input.wheel) zoom = Math.max(ZOOM[0], Math.min(ZOOM[1], zoom * 0.85 ** input.wheel));
      eye.x += move.x * PAN * dt / zoom; eye.y += move.y * PAN * dt / zoom;
      if (far(eye, ship) > AROUND && !(base.at && far(eye, base.at) < HOME)) { eye.x = x; eye.y = y; }
      camera.zoomTo(zoom);
      offer();
      aim();
      const b = data.build, item = list[b.over] ?? now();
      Object.assign(b, { at: list.findIndex(i => i.id === picked), adds: adds(item), help: item?.row ? roomHelp(item.row) : '', name: item?.name ?? '', say: b.over >= 0 && list[b.over]?.id !== picked ? null : say(), cost: want?.cost ?? null });
    },
    // Marks over the world: squares around the pointer, both ends of a corridor
    draw(g) {
      const item = now();
      if (!on || !item || !spot || !base.at || !['room', 'corridor'].includes(item.kind)) return;
      const { square, box, block, free } = base.under(spot.x, spot.y), { x: hx, y: hy } = base.at;
      g.layer('build-marks', { z: 540 });
      for (let u = -5; u <= 6; u++) for (let v = -5; v <= 6; v++) { const d = Math.hypot(u - 0.5, v - 0.5); if (d < 6) g.rect(hx + (square.x + u) * CELL - 8.5, hy + (square.y + v) * CELL - 8.5, 1, 1, LIGHT, { alpha: 0.45 * (1 - d / 6) }); }
      // How far a turret or a sensor would reach
      if (item.row.reach && want?.x !== undefined) { const n = Math.min(240, Math.round(item.row.reach / 6)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + stage.time * 0.03; g.rect(want.x + Math.cos(a) * item.row.reach - 1, want.y + Math.sin(a) * item.row.reach - 1, 2, 2, want.ok ? GREEN : BLOCKED, { alpha: 0.55 }); } }
      if (item.kind !== 'corridor') return;
      const mark = (b, color) => { const w = b.w / 2, h = b.h / 2, k = Math.min(7, w); for (const s of [-1, 1]) for (const t of [-1, 1]) { g.line(b.x + s * w, b.y + t * h, b.x + s * (w - k), b.y + t * h, color, { width: 1.5 }); g.line(b.x + s * w, b.y + t * h, b.x + s * w, b.y + t * (h - k), color, { width: 1.5 }); } };
      if (first) mark(base.under(hx + first.x * CELL, hy + first.y * CELL).box, GREEN);
      mark(box, free && (!want || want.ok) ? GREEN : BLOCKED);
      if (!block && !want) g.glow(box.x, box.y, 10, GREEN, { alpha: 0.5 });
    }
  };
}
