// Biomes view: kinds of space the endless world is made of. The list on the left, the values of one on the right (table Biomes, data/biomes.js), and in the middle a patch of it to fly through, with the real asteroids of the game (game/field.js), the background it has there (space/background.js) and the ship from the Ships view.
// Every change is seen at once, Overview shows the whole patch
import { createRowEditor, createStage2d, onTable, openArt, partsOf, row, rowOf, rowsOf, tableStatus } from 'engine';
import { createField } from '../game/field.js';
import { READY, createBackground } from '../space/background.js';
import { hullOf, openBuilds } from '../ships/build.js';
import { ACTIONS, createPilot } from '../ships/pilot.js';
import { effectsVolume, onSetting, settings } from '../ui/data.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const button = (text, click, props) => { const b = el('button', { type: 'button', textContent: text, ...props }); b.addEventListener('click', click); return b; };
const TABLE = 'biomes', EDGE = 1.24, AWAY = 90, WAIT = 250;   // how far the edge of a patch can reach against its radius, how far in front of it the ship starts (px), how long after a change the patch is made again (ms)

function createSpace(host) {
  const sky = createBackground({ home: { sky: 'menu', planets: [] } }), builds = openBuilds();
  let shown = null, seed = 1, wide = false;
  const stage = createStage2d(host, {
    height: 270, background: '#060a0c', bloom: 0.5, live: [], hearing: { reach: 900 }, actions: ACTIONS,
    update(dt, stage) { if (!shown) return; pilot.update(dt, stage); field.update(dt); },
    draw(g, alpha, stage) { if (!shown) return; g.fade = pilot.light.fade ?? ['#000000', 0]; sky.draw(g, stage.time, { light: 0.6, small: !pilot.light.blind, patches: field.patches(READY) }); field.draw(g, alpha); pilot.draw(g, alpha, stage); },
    onResize: () => look()
  });
  const pilot = createPilot(stage, 'flown-ship-biomes', { onWave: (x, y, row) => field.wave(x, y, row), onLight(what) { if (what !== 'soon') field.keepOut(pilot.body.x, pilot.body.y, pilot.body.r + 12); } });
  const field = createField(stage, pilot), volume = () => stage.sfx.volume(effectsVolume());
  volume();
  onSetting.add(volume);
  function look() {
    if (!shown) return;
    const { camera } = stage, zoom = wide ? Math.min(camera.w, camera.h) / (shown.size * EDGE * 2) : 1;
    if (wide) camera.follow({ x: 0, y: 0 }, { smooth: 0 }); else pilot.watch();
    camera.zoom = zoom; camera.zoomTo(zoom);
  }
  function enter() {
    const { body } = pilot;
    stage.particles.clear();
    pilot.enter(0, shown.size * EDGE + AWAY);
    body.rot = body.prot = -Math.PI / 2;
    field.enter({ seed, only: shown });
    stage.data.max_cargo = Infinity;
    look();
  }
  return {
    // The patch of this biome from its beginning
    show(biome) {
      if (!shown) { const hull = partsOf('hull')[0], build = builds.get(hull); pilot.ship(hullOf(build.hull) ?? hull, build.parts); }
      shown = biome;
      enter();
    },
    again() { seed++; enter(); },
    overview(yes) { wide = yes; look(); },
    ask: pilot.ask, focus: () => stage.paper.focus({ preventScroll: true }),
    async start() { await builds.ready; return stage.start(); }, stop: () => stage.stop()
  };
}

export function createBiomesView(root, onHash) {
  root.classList.add('ships', 'biomes');
  const list = el('div', { className: 'stories sockets' }), foot = el('div', { className: 'foot' }), state = el('span'), host = el('div', { className: 'space' }), modes = el('div', { className: 'modes' }), keys = el('div', { className: 'keys' });
  const name = el('input', { type: 'text', maxLength: 40 }), props = el('div');
  name.setAttribute('aria-label', 'Name');
  root.append(el('nav', { className: 'lib' }, el('h1', { textContent: 'Biomes' }), list, foot), el('main', {}, host, modes, keys), el('aside', { className: 'side' }, el('div', { className: 'head' }, name), props));
  openArt();
  let active = false, wide = false, space = null, shown = '', timer = 0;
  const editor = createRowEditor(props, { redraw: () => draw(), open });
  onTable(() => { if (!active) return; if (!editor.refresh()) return open(TABLE); draw(); });

  function open(_, id) {
    editor.show(TABLE, rowOf(TABLE, id) ? id : undefined);
    name.value = editor.row.name;
    draw();
    if (active) onHash(editor.row.id);
  }
  // The patch is made again only when something else than the name has changed
  function renew() {
    clearTimeout(timer);
    const now = JSON.stringify({ ...editor.row, name: '' });
    if (!active || now === shown) return;
    const first = !shown.includes(`"id":"${editor.row.id}"`), make = () => { shown = now; space.show(structuredClone(editor.row)); };
    if (first) make(); else timer = setTimeout(make, WAIT);
  }
  function draw() {
    const { row: cur } = editor;
    list.replaceChildren(...rowsOf(TABLE).map(r => row(r.id === cur.id ? cur.name : r.name, r.id === cur.id, () => { if (r.id !== cur.id) open(TABLE, r.id); })));
    foot.replaceChildren(button('New', () => { editor.add(TABLE, cur); name.select(); }), button(editor.original ? 'Reset' : 'Delete', editor.reset, { disabled: editor.original && !editor.edited }), state);
    state.textContent = tableStatus();
    if (document.activeElement !== name) name.value = cur.name;
    renew();
  }
  function drawModes() {
    const mode = (text, on) => { const b = button(text, () => { wide = on; space.overview(on); drawModes(); space.focus(); }); b.setAttribute('aria-pressed', on === wide); return b; };
    modes.replaceChildren(mode('Fly', false), mode('Overview', true), el('i'), button('Another one', () => { space.again(); space.focus(); }));
    const key = (k, text) => el('span', {}, el('b', { textContent: k }), text), press = (k, text, what) => { const b = button('', () => { space.ask(what); space.focus(); }); b.append(el('b', { textContent: k }), text); return b; };
    keys.replaceChildren(...(settings.mouse ? [key('Mouse', 'Turn'), key('W / S', 'Fly, brake'), key('A / D', 'Slip aside')] : [key('WASD', 'Fly')]), press('Q', 'Shockwave', 'wave'), key('R', 'Mine'), press('Shift', 'Dash', 'dash'));
  }
  name.addEventListener('input', () => { if (name.value.trim()) { editor.row.name = name.value.trim(); editor.change(); } });
  addEventListener('pagehide', () => editor.table && editor.flush());

  return {
    show(sub) {
      active = true;
      space ??= createSpace(host);
      drawModes();
      space.start().then(() => { if (active) open(TABLE, sub ?? editor.row?.id); else space.stop(); });
    },
    hide() { if (editor.table) editor.flush(); clearTimeout(timer); active = false; space?.stop(); }
  };
}
