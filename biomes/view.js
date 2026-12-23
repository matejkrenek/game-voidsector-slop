// Biomes view: kinds of space the endless world is made of. The list on the left: whole biomes (table Biomes, data/biomes.js) and modules that modular ones are put together from (table Modules, data/modules.js), the values of one on the right, and in the middle a patch of it to fly through, with the real asteroids of the game (game/field.js), the background it has there (space/background.js) and the ship from the Ships view.
// Every change is seen at once, Overview shows the whole patch
import { createRowEditor, createStage2d, onTable, openArt, partsOf, random, row, rowOf, rowsOf, tableStatus } from 'engine';
import { KINDS } from '../data/modules.js';
import { compose } from '../game/biomes.js';
import { createField } from '../game/field.js';
import { READY, createBackground } from '../space/background.js';
import { hullOf, openBuilds } from '../ships/build.js';
import { ACTIONS, createPilot } from '../ships/pilot.js';
import { effectsVolume, onSetting, settings } from '../ui/data.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const button = (text, click, props) => { const b = el('button', { type: 'button', textContent: text, ...props }); b.addEventListener('click', click); return b; };
const TABLE = 'biomes', MODULES = 'modules', EDGE = 1.24, AWAY = 90, WAIT = 250;   // how far the edge of a patch can reach against its radius, how far in front of it the ship starts (px), how long after a change the patch is made again (ms)

// onShow(biome) = what is seen now, a modular biome is another one each time
function createSpace(host, onShow) {
  const builds = openBuilds();
  let row = null, shown = null, seed = 1, wide = false;
  const stage = createStage2d(host, {
    height: 270, background: '#060a0c', bloom: 0.5, live: [], hearing: { reach: 900 }, actions: ACTIONS,
    update(dt, stage) { if (!shown) return; pilot.update(dt, stage); field.update(dt); },
    draw(g, alpha, stage) { if (!shown) return; g.fade = pilot.light.fade ?? ['#000000', 0]; sky.draw(g, stage.time, { light: 0.6, small: !pilot.light.blind, patches: field.patches(READY) }); field.draw(g, alpha); pilot.draw(g, alpha, stage); },
    onResize: () => look()
  });
  const sky = createBackground(stage, { home: { sky: 'menu', planets: [] } });
  const pilot = createPilot(stage, 'flown-ship-biomes', { onWave: (x, y, row) => field.wave(x, y, row), onLight(what) { if (what !== 'soon') field.keepOut(pilot.body.x, pilot.body.y, pilot.body.r + 12); } });
  const field = createField(stage, pilot), volume = () => stage.sfx.volume(effectsVolume());
  volume();
  onSetting.add(volume);
  function look() {
    if (!shown) return;
    const { camera } = stage, zoom = wide ? Math.min(camera.w, camera.h) / (shown.radius * EDGE * 2) : 1;
    if (wide) camera.follow({ x: 0, y: 0 }, { smooth: 0 }); else pilot.watch();
    camera.zoom = zoom; camera.zoomTo(zoom);
  }
  function enter() {
    const { body } = pilot;
    shown = row.modular || row.kind ? compose(random('biome-view', seed), row.kind ? { id: 'mix' } : row, Infinity, row.kind && { [row.kind]: row }) : row;
    onShow(shown);
    stage.particles.clear();
    pilot.enter(0, shown.radius * EDGE + AWAY);
    body.rot = body.prot = -Math.PI / 2;
    field.enter({ seed, only: shown });
    stage.data.max_cargo = Infinity;
    look();
  }
  return {
    // The patch of this biome from its beginning. A module is shown in a biome with any others
    show(biome) {
      if (!shown) { const hull = partsOf('hull')[0], build = builds.get(hull); pilot.ship(hullOf(build.hull) ?? hull, build.parts); }
      row = biome;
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
  const list = el('div', { className: 'stories sockets' }), foot = el('div', { className: 'foot' }), state = el('span'), host = el('div', { className: 'space' }), modes = el('div', { className: 'modes' }), what = el('span'), keys = el('div', { className: 'keys' });
  const name = el('input', { type: 'text', maxLength: 40 }), props = el('div');
  name.setAttribute('aria-label', 'Name');
  root.append(el('nav', { className: 'lib' }, el('h1', { textContent: 'Biomes' }), list, foot), el('main', {}, host, modes, keys), el('aside', { className: 'side' }, el('div', { className: 'head' }, name), props));
  openArt();
  let active = false, wide = false, space = null, shown = '', timer = 0;
  const editor = createRowEditor(props, { redraw: () => draw(), open });
  onTable(() => { if (!active) return; if (!editor.refresh()) return open(TABLE); draw(); });

  function open(_, id) {
    const table = [TABLE, MODULES].find(t => rowOf(t, id)) ?? TABLE;
    editor.show(table, rowOf(table, id) ? id : undefined);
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
    const lines = rows => rows.map(r => row(r.id === cur.id ? cur.name : r.name, r.id === cur.id, () => { if (r.id !== cur.id) open(TABLE, r.id); }));
    list.replaceChildren(el('h3', { textContent: 'Biomes' }), ...lines(rowsOf(TABLE)), ...Object.entries(KINDS).flatMap(([kind, title]) => [el('h3', { textContent: 'Modules: ' + title.toLowerCase() }), ...lines(rowsOf(MODULES).filter(r => r.kind === kind))]));
    foot.replaceChildren(button('New', () => { editor.add(editor.table.id, cur); name.select(); }), button(editor.original ? 'Reset' : 'Delete', editor.reset, { disabled: editor.original && !editor.edited }), state);
    state.textContent = tableStatus();
    if (document.activeElement !== name) name.value = cur.name;
    renew();
  }
  function tell(biome) {
    const rarity = rowOf('rarities', biome.rarity);
    what.textContent = [biome.parts && biome.name, rarity?.name].filter(Boolean).join(', ');
    what.style.color = rarity?.color ?? '';
  }
  function drawModes() {
    const mode = (text, on) => { const b = button(text, () => { wide = on; space.overview(on); drawModes(); space.focus(); }); b.setAttribute('aria-pressed', on === wide); return b; };
    modes.replaceChildren(mode('Fly', false), mode('Overview', true), el('i'), button('Another one', () => { space.again(); space.focus(); }), what);
    const key = (k, text) => el('span', {}, el('b', { textContent: k }), text), press = (k, text, what) => { const b = button('', () => { space.ask(what); space.focus(); }); b.append(el('b', { textContent: k }), text); return b; };
    keys.replaceChildren(...(settings.mouse ? [key('Mouse', 'Turn'), key('W / S', 'Fly, brake'), key('A / D', 'Slip aside')] : [key('WASD', 'Fly')]), press('Q', 'Shockwave', 'wave'), key('R', 'Mine'), press('Shift', 'Dash', 'dash'));
  }
  name.addEventListener('input', () => { if (name.value.trim()) { editor.row.name = name.value.trim(); editor.change(); } });
  addEventListener('pagehide', () => editor.table && editor.flush());

  return {
    show(sub) {
      active = true;
      space ??= createSpace(host, tell);
      drawModes();
      space.start().then(() => { if (active) open(TABLE, sub ?? editor.row?.id); else space.stop(); });
    },
    hide() { if (editor.table) editor.flush(); clearTimeout(timer); active = false; space?.stop(); }
  };
}
