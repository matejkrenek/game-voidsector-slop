// Ships view: pick a hull, click its sockets and fit parts. Hulls and parts are sprites, so those drawn in the Sprites view show up here too.
// Every hull remembers its own build (collection `ships`). Fly tries the ship out with its effects and sounds.
// Building has sounds too, the slider in the corner is the volume of effects from the settings of the game
import { compose, createDownload, createEffects, drawSheet, effectOf, enlarged, fileName, frameCount, onSprite, onTable, openArt, openStore, openTables, picture, pngOf, project, row, spriteIcon, spriteOf, twin, wholeSprite, zip } from 'engine';
import { KINDS } from '../art/parts.js';
import { effectsVolume, onSetting, setEffectsVolume, settings } from '../ui/data.js';
import { choices, fit, flightOf, hullGroups, hullOf, hulls, isBuild, randomBuild, startOf, starter } from './build.js';
import { lightness, partRow, statsOf } from './stats.js';
import { blastRows } from './blast.js';
import { createFlight } from './flight.js';
import { lookRows } from './light-looks.js';
import { allShips, shipPicture, showcase } from './pictures.js';
import { effectsOf, isRocket, weaponAt } from './weapons.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const button = (text, click, props) => { const b = el('button', { type: 'button', textContent: text, ...props }); b.addEventListener('click', click); return b; };
const TURNS = 64, HEARD = ['click', 'part-install', 'part-remove', 'dock', 'undock'];
const nameOf = id => spriteOf(id)?.name ?? id;
// Sockets of a part right under the one that carries it
const inOrder = (sockets, under = '') => sockets.filter(s => s.path.startsWith(under) && !s.path.slice(under.length).includes('/')).flatMap(s => [s, ...inOrder(sockets, s.path + '/')]);

export function createShipsView(root, onHash) {
  root.classList.add('ships');
  const list = el('div', { className: 'stories' }), tree = el('div', { className: 'stories sockets' }), foot = el('div', { className: 'foot' }), state = el('span');
  const canvas = el('canvas'), space = el('div', { className: 'space', hidden: true }), modes = el('div', { className: 'modes' }), loud = el('input', { type: 'range', min: 0, max: 1, step: 0.05 }), volume = el('label', { className: 'volume' }, 'Sound', loud), keys = el('div', { className: 'keys', hidden: true }), stage = el('main', {}, canvas, space, modes, volume, keys), title = el('div', { className: 'head' }), props = el('div', { className: 'parts' }), ctx = canvas.getContext('2d');
  const lib = el('nav', { className: 'lib' }, list, el('h1', { textContent: 'Sockets' }), tree, foot);
  root.append(lib, stage, el('aside', { className: 'side' }, title, props));
  canvas.setAttribute('aria-label', 'Ship, click a socket to change its part');

  let saved = new Map(), hull = hulls()[0], build = starter(hull), ship, whole, turned = [], picked = null, hover = null, both = true, active = false, raf = 0, stale = 0, k = 1, ox = 0, oy = 0, flying = false, flight = null;
  const sounds = createEffects();
  const heard = () => { sounds.volume(effectsVolume()); loud.value = effectsVolume(); }, toShip = () => space.querySelector('canvas[tabindex]')?.focus();   // keys fly the ship again
  heard();
  onSetting.add(heard);
  loud.addEventListener('input', () => setEffectsVolume(+loud.value));
  loud.addEventListener('change', () => { if (flying) toShip(); else sounds.play('click'); });
  openArt();
  openTables();
  onTable(() => { if (active) drawParts(); });
  // A sprite was changed or drawn: the ship is put together again
  onSprite(id => { if (!id?.startsWith?.('flown-ship') && active && !stale) stale = requestAnimationFrame(() => { stale = 0; open(hull.id); }); });
  const store = openStore(all => { saved = new Map(all.map(b => [b.id, b])); if (active && JSON.stringify(saved.get(hull.id)?.parts ?? startOf(hull)) !== JSON.stringify(build.parts)) open(hull.id); }, s => { state.textContent = s; }, 'ships', isBuild);
  const socket = path => ship.sockets.find(s => s.path === path);

  function open(id) {
    hull = hullOf(id) ?? hulls()[0];
    build = saved.get(hull.id) ?? starter(hull);
    refresh();
    if (active) onHash(hull.id);
  }
  function refresh() {
    ship = compose(hull, build.parts);
    whole = wholeSprite('ship', hull.name, hull, build.parts, { turns: TURNS });
    turned = [];
    if (!socket(picked)) picked = null;
    if (flying) { (flight ??= createFlight(space)).ship(hull, build.parts); drawKeys(); }
    drawList(); drawParts();
  }
  const land = () => { flight?.stop(); cancelAnimationFrame(raf); };
  function mode(fly) {
    land();
    flying = fly;
    canvas.hidden = fly; space.hidden = keys.hidden = !fly;
    if (fly) picked = null;
    drawModes(); refresh();
    if (!active) return;
    if (fly) flight.start(); else raf = requestAnimationFrame(tick);
  }
  function drawModes() {
    modes.replaceChildren(...[['Build', false], ['Fly', true]].map(([name, on]) => { const b = button(name, () => { if (on === flying) return; sounds.play(on ? 'undock' : 'dock', { vol: 0.7 }); mode(on); }); b.setAttribute('aria-pressed', on === flying); return b; }));
  }
  // Picks how light speed looks and shows it at once
  function look(id) { flight.look = id; flight.ask('light'); drawKeys(); toShip(); }
  // What can be tried and how, the buttons are for fingers
  function drawKeys() {
    const guns = m => m.name === 'muzzle' && !isRocket(m), rockets = m => m.name === 'muzzle' && isRocket(m), key = (k, text) => el('span', {}, el('b', { textContent: k }), text), press = (k, text, what) => { const b = button('', () => { flight.ask(what); toShip(); }); b.append(el('b', { textContent: k }), text); return b; }, line = (name, buttons) => el('div', { className: 'line' }, name, ...buttons);
    keys.replaceChildren(...(settings.mouse ? [key('Mouse', 'Turn'), key('W / S', 'Fly, brake'), key('A / D', 'Slip aside')] : [key('WASD', 'Fly')]), ...(ship.marks.some(guns) ? [key('Space', 'Guns')] : []), ...(ship.marks.some(rockets) ? [press('F', 'Rockets', 'rocket')] : []), press('Q', 'Shockwave', 'wave'), press('Shift', 'Dash, hold it for a boost', 'dash'), press('V', 'Light speed', 'light'), press('Shift + A / D', 'Barrel roll', 'roll'), press('Shift + S', 'Half loop', 'loop'),
      line('Light speed', [button('By chance', () => look(null)), ...lookRows().map(r => button(r.name, () => look(r.id)))].map((b, i) => { b.setAttribute('aria-pressed', (flight.look ?? null) === (i ? lookRows()[i - 1].id : null)); return b; })),
      line('Blow it up', blastRows().map(r => button(r.name, () => { flight.blast(r.id); toShip(); }))));
  }
  function change(next, sound = 'part-install') { sounds.play(sound); build = next; store.save(build); refresh(); }
  const pick = path => { if (path && path !== picked) sounds.play('click'); picked = path; drawList(); drawParts(); };

  function drawList() {
    list.replaceChildren(...hullGroups().flatMap(([folder, all]) => [el('h1', { textContent: folder }), ...all.map(h => row(h.name, h.id === hull.id, () => { if (h.id !== hull.id) sounds.play('click'); picked = null; open(h.id); }))]));
    tree.replaceChildren(...inOrder(ship.sockets).map(s => {
      const side = /-l(\/|$)/.test(s.path) ? ' left' : /-r(\/|$)/.test(s.path) ? ' right' : '', r = row(s.name + side, s.path === picked, () => pick(s.path));
      if (s.path.includes('/')) r.classList.add('deep');
      r.append(el('i', { textContent: s.part ? nameOf(s.part) : 'Empty' }));
      r.addEventListener('pointerenter', () => { hover = s.path; });
      r.addEventListener('pointerleave', () => { hover = null; });
      return r;
    }));
    foot.replaceChildren(button('Random', () => change(randomBuild(hull))), button('Reset', () => change(starter(hull))), state);
  }
  const downloads = createDownload(lib, () => [
    'This ship', downloads.entry(`${nameOf(hull.id)}, PNG`, async () => [fileName(nameOf(hull.id)) + '.png', await pngOf(enlarged(shipPicture(build)))]),
    'All ships', downloads.entry('One large picture', async () => [fileName(project(), 'ships') + '.png', await pngOf(await drawSheet(project(), (await showcase()).map(g => ({ ...g, big: true }))))]),
    downloads.entry('PNG in a ZIP', async () => [fileName(project(), 'ships') + '.zip', await zip(await Promise.all((await allShips()).map(async s => [s.name + '.png', await pngOf(enlarged(s.canvas))])))])
  ]);
  function iconOf(id) {
    const c = el('canvas', { width: 64, height: 64 });
    c.getContext('2d').drawImage(spriteIcon(id, 64), 0, 0);
    return c;
  }
  const edit = id => button('Edit sprite', () => { location.hash = '#sprites-sprites-' + id; }, { className: 'edit' });
  // The row of the Database with the numbers of a weapon or of a ship
  const numbers = (table, row, text) => button(text, () => { location.hash = `#data-${table}-${row.id}`; }, { className: 'edit' });
  // An effect of the ship with its sound, a click opens it in the editor
  function fxRow(id) {
    const e = effectOf(id), r = row(e.name ?? id, false, () => { location.hash = '#sprites-effects-' + id; });
    r.append(el('i', { textContent: e.sound ? sounds.nameOf(e.sound) : 'No sound' }));
    return r;
  }
  // Numbers of the whole ship, or what one part adds to it. Ships of enemies have none
  const NAMES = [['mass', 'Weight', v => v + ' t'], ['health', 'Health'], ['fuel', 'Fuel'], ['bullets', 'Gun ammo loaded'], ['rockets', 'Rockets loaded'], ['cargo', 'Cargo space']];
  const listed = (stats, more = []) => el('dl', {}, ...[...NAMES.filter(([k]) => stats[k]).map(([k, name, text = String]) => [name, text(stats[k])]), ...more].flatMap(([name, text]) => [el('dt', { textContent: name }), el('dd', { textContent: text })]));
  function shipNumbers() { const stats = statsOf(hull.id, build.parts); return stats ? [el('h2', { textContent: 'With all its parts' }), listed(stats, [['Speed', Math.round(lightness(stats) * stats.thrust * 100) + ' %']])] : []; }
  function partNumbers(id) { const r = statsOf(hull.id, {}) && partRow(id); return r ? [el('h2', { textContent: nameOf(id) + ' adds' }), listed(r), numbers('parts', r, 'Edit part')] : []; }
  function drawParts() {
    const s = picked && socket(picked);
    if (!s) { title.textContent = hull.name; return props.replaceChildren(...(flying ? [] : [el('p', { textContent: 'Click a socket on the ship.' })]), edit(hull.id), numbers(...flightOf(hull.id), 'Edit flight'), ...shipNumbers(), el('h2', { textContent: 'Effects and sounds' }), ...effectsOf(ship.marks).map(fxRow)); }
    title.textContent = s.name;
    const muzzle = ship.marks.find(m => m.name === 'muzzle' && m.path === picked);
    const card = (part, name) => { const b = button('', () => { if ((part?.id ?? null) !== s.part) change(fit(build, picked, part?.id ?? null, both), part ? 'part-install' : 'part-remove'); }); b.append(part ? iconOf(part.id) : el('b', { textContent: '×' }), el('span', { textContent: name })); b.setAttribute('aria-pressed', (part?.id ?? null) === s.part); return b; };
    const mirror = el('input', { type: 'checkbox', checked: both }), all = choices(s);
    mirror.addEventListener('change', () => { both = mirror.checked; });
    props.replaceChildren(...(twin(picked) ? [el('label', {}, mirror, 'Both sides')] : []), ...s.kinds.flatMap(kind => [el('h2', { textContent: KINDS[kind] ?? kind }), el('div', { className: 'grid' }, ...all.filter(p => p.part === kind).map(p => card(p, p.name ?? p.id)))]), el('div', { className: 'grid none' }, card(null, 'Empty')), ...(s.part ? [...partNumbers(s.part), edit(s.part)] : []), ...(muzzle ? [numbers('weapons', weaponAt(muzzle), 'Edit weapon')] : []));
  }

  // --- The stage: the ship large with its sockets, and how it looks in the game in the corner
  function flames(now, draw) {
    for (const m of ship.marks) {
      const s = m.name.startsWith('flame') && spriteOf(m.name);
      if (s) draw(picture({ ...s, turns: 0 }, Math.floor(now / 1000 * (s.fps ?? 8) + m.x) % frameCount(s)), m.x - (s.joint?.[0] ?? s.w >> 1), m.y - (s.joint?.[1] ?? 0));
    }
  }
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(stage.clientWidth * dpr), h = Math.round(stage.clientHeight * dpr), u = dpr;
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; canvas.style.width = w / dpr + 'px'; canvas.style.height = h / dpr + 'px'; }
    k = Math.max(1, Math.floor(Math.min(w * 0.8 / ship.canvas.width, h * 0.68 / ship.canvas.height, 14 * u)));
    ox = Math.round((w - ship.canvas.width * k) / 2) + ship.x * k; oy = Math.round((h - ship.canvas.height * k) / 2) + ship.y * k;   // the corner of the hull's drawing
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0a0d18'; ctx.fillRect(0, 0, w, h);
    flames(now, (img, x, y) => ctx.drawImage(img, ox + x * k, oy + y * k, img.width * k, img.height * k));
    ctx.drawImage(ship.canvas, ox - ship.x * k, oy - ship.y * k, ship.canvas.width * k, ship.canvas.height * k);
    const twins = both && picked ? twin(picked) : null;
    for (const s of ship.sockets) {
      const on = s.path === picked || s.path === twins, near = s.path === hover, x = ox + (s.x + 0.5) * k, y = oy + (s.y + 0.5) * k, r = (near ? 10 : 8) * u;
      ctx.globalAlpha = on || near ? 1 : 0.75;
      ctx.fillStyle = '#0a1020a0'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.strokeStyle = ctx.fillStyle = on ? '#ffffff' : '#7df0ff'; ctx.lineWidth = (on ? 3 : 2) * u; ctx.strokeRect(x - r, y - r, r * 2, r * 2);
      if (!s.part) { ctx.fillRect(x - 4 * u, y - u, 8 * u, 2 * u); ctx.fillRect(x - u, y - 4 * u, 2 * u, 8 * u); }
    }
    ctx.globalAlpha = 1;
    const turn = Math.floor(now / 1000 * 8) % TURNS, img = turned[turn] ??= picture(whole, 0, turn), room = 120 * Math.max(1, Math.round(h / 360)), z = Math.min(room / 120, room / img.width);   // bosses are drawn smaller to fit in
    ctx.strokeStyle = '#33415f'; ctx.lineWidth = u; ctx.strokeRect(8 * u, h - room - 8 * u, room, room);
    ctx.drawImage(img, Math.round(8 * u + (room - img.width * z) / 2), Math.round(h - 8 * u - (room + img.height * z) / 2), img.width * z, img.height * z);
  }
  function under(e) {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * canvas.width, y = (e.clientY - r.top) / r.height * canvas.height;
    const [best, d] = ship.sockets.map(s => [s, Math.hypot(ox + (s.x + 0.5) * k - x, oy + (s.y + 0.5) * k - y) / canvas.width * r.width]).sort((a, b) => a[1] - b[1])[0] ?? [];
    return d < 15 ? best.path : null;
  }
  canvas.addEventListener('pointermove', e => { hover = under(e); canvas.style.cursor = hover ? 'pointer' : ''; });
  canvas.addEventListener('pointerleave', () => { hover = null; });
  canvas.addEventListener('click', e => pick(under(e)));

  drawModes();
  return {
    show(sub) {
      active = true;
      sounds.prepare(HEARD);
      open(sub ?? hull.id);
      land();
      if (flying) flight.start(); else raf = requestAnimationFrame(tick);
    },
    hide() { active = false; land(); }
  };
}
