// Ships view: pick a hull, click its sockets and fit parts. Every hull remembers its own build (collection `ships`)
import { createCamera, createGraphics, openStore, paintSolid, row, solid, twin } from 'engine';
import { HULLS } from './hulls.js';
import { SLOTS } from './parts.js';
import { PAINT } from './shapes.js';
import { choices, createShip, fit, isBuild, partOf, randomBuild, starter } from './build.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const button = (text, click, props) => { const b = el('button', { type: 'button', textContent: text, ...props }); b.addEventListener('click', click); return b; };
const FLAME = { hot: ['#ff8a3c', '#fff0b8'], blue: ['#3c9cff', '#d8f8ff'] };

// Flames of all engines of a ship standing at x, y. Draw it before the ship
export function drawFlames(g, ship, x, y, rot, k, t, power = 1) {
  const u = Math.cos(rot) * k, v = Math.sin(rot) * k, at = (px, py) => [x + px * u - py * v, y + px * v + py * u];
  (ship.points.exhaust ?? []).forEach((e, i) => {
    const w = e.from[2] * e.scale, [far, near] = FLAME[e.from[3] ?? 'hot'];
    for (const [wide, long, color, alpha] of [[1, 6, far, 0.75], [0.55, 3.6, near, 0.95]]) {
      const l = w * long * power * (0.85 + 0.15 * Math.sin(t * 47 + i * 2) + 0.08 * Math.sin(t * 83 + i));
      g.triangle(...at(e.x - w * wide, e.y - 0.3), ...at(e.x + w * wide, e.y - 0.3), ...at(e.x, e.y + l), color, { alpha, add: 1 });
    }
    g.glow(...at(e.x, e.y + w), w * 4 * k, far, { alpha: 0.35 * power });
  });
}

// Sockets of a part right under the one that carries it
const inOrder = (sockets, under = '') => sockets.filter(s => s.path.startsWith(under) && !s.path.slice(under.length).includes('/')).flatMap(s => [s, ...inOrder(sockets, s.path + '/')]);

export function createShipsView(root, onHash) {
  root.classList.add('ships');
  const list = el('div', { className: 'stories' }), tree = el('div', { className: 'stories sockets' }), foot = el('div', { className: 'foot' }), state = el('span');
  const canvas = el('canvas'), stage = el('main', {}, canvas), title = el('div', { className: 'head' }), props = el('div', { className: 'parts' });
  root.append(el('nav', { className: 'lib' }, el('h1', { textContent: 'Hulls' }), list, el('h1', { textContent: 'Sockets' }), tree, foot), stage, el('aside', { className: 'side' }, title, props));
  canvas.setAttribute('aria-label', 'Ship, click a socket to change its part');

  let saved = new Map(), hull = HULLS[0], build = starter(hull), ship = createShip(build), picked = null, hover = null, both = true, active = false, raf = 0, clock = 0, last = 0, gfx = null;
  const camera = Object.assign(createCamera(), { y: 3 }), icons = new Map();
  const store = openStore(all => { saved = new Map(all.map(b => [b.id, b])); if (active && JSON.stringify(saved.get(hull.id)?.parts ?? hull.start) !== JSON.stringify(build.parts)) open(hull.id); }, s => { state.textContent = s; }, 'ships', isBuild);
  const socket = path => ship.sockets.find(s => s.path === path);

  function open(id) {
    hull = HULLS.find(h => h.id === id) ?? HULLS[0];
    build = saved.get(hull.id) ?? starter(hull);
    refresh();
    if (active) onHash(hull.id);
  }
  function refresh() {
    ship = createShip(build);
    if (!socket(picked)) picked = null;
    drawList(); drawParts();
  }
  function change(next) { build = next; store.save(build); refresh(); }
  const pick = path => { picked = path; drawList(); drawParts(); };

  function drawList() {
    list.replaceChildren(...HULLS.map(h => row(h.name, h === hull, () => { picked = null; open(h.id); })));
    tree.replaceChildren(...inOrder(ship.sockets).map(s => {
      const side = /-l(\/|$)/.test(s.path) ? ' left' : /-r(\/|$)/.test(s.path) ? ' right' : '', r = row(s.name + side, s.path === picked, () => pick(s.path));
      if (s.path.includes('/')) r.classList.add('deep');
      r.append(el('i', { textContent: s.part ? partOf(s.part).name : 'Empty' }));
      r.addEventListener('pointerenter', () => { hover = s.path; });
      r.addEventListener('pointerleave', () => { hover = null; });
      return r;
    }));
    foot.replaceChildren(button('Random', () => change(randomBuild(hull))), button('Reset', () => change(starter(hull))), state);
  }
  function iconOf(part) {
    if (!icons.has(part.id)) {
      const body = solid(part.shapes, PAINT), c = el('canvas', { width: 128, height: 128 }), ctx = c.getContext('2d'), all = body.facets.flatMap(f => f.points), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
      const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], k = Math.min(8, 108 / Math.max(r - l, b - t));
      ctx.setTransform(k, 0, 0, k, 64 - (l + r) / 2 * k, 64 - (t + b) / 2 * k);
      paintSolid(ctx, body);
      icons.set(part.id, c.toDataURL());
    }
    return el('img', { src: icons.get(part.id), alt: '' });
  }
  function drawParts() {
    const s = picked && socket(picked);
    if (!s) { title.textContent = hull.name; return props.replaceChildren(el('p', { textContent: 'Click a socket on the ship.' })); }
    title.textContent = s.name;
    const card = (part, name) => { const b = button('', () => change(fit(build, picked, part?.id ?? null, both))); b.append(part ? iconOf(part) : el('b', { textContent: '×' }), el('span', { textContent: name })); b.setAttribute('aria-pressed', (part?.id ?? null) === s.part); return b; };
    const groups = s.slot.map(kind => [kind, choices(s).filter(p => p.slot === kind)]), mirror = el('input', { type: 'checkbox', checked: both });
    mirror.addEventListener('change', () => { both = mirror.checked; });
    props.replaceChildren(...(twin(picked) ? [el('label', {}, mirror, 'Both sides')] : []), ...groups.flatMap(([kind, parts]) => [el('h2', { textContent: SLOTS[kind] }), el('div', { className: 'grid' }, ...parts.map(p => card(p, p.name)))]), el('div', { className: 'grid none' }, card(null, 'Empty')));
  }

  // --- The stage: the ship large with its sockets, and how it looks in the game in the corner
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0)), g = gfx;
    last = now; clock += dt;
    camera.zoom += (Math.min(9, Math.min(camera.w, camera.h) * 0.4 / (ship.body.r + 4)) - camera.zoom) * (1 - Math.exp(-dt * 9));
    g.begin();
    g.layer('back', { screen: true });
    g.glow(camera.w / 2, camera.h / 2, camera.h * 0.75, '#28406e', { alpha: 0.35 });
    g.layer('flames'); drawFlames(g, ship, 0, 0, 0, 1, clock);
    g.layer('ship'); g.solid(ship.body, 0, 0);
    g.layer('sockets');
    const z = 1 / camera.zoom, twins = both && picked ? twin(picked) : null;
    for (const s of ship.sockets) {
      const on = s.path === picked || s.path === twins, near = s.path === hover, color = on ? '#ffffff' : '#7df0ff', r = (near ? 9 : 7) * z;
      g.disc(s.x, s.y, r, '#0a1020', { alpha: 0.55 });
      g.ring(s.x, s.y, r, color, { width: (on ? 2.4 : 1.4) * z, alpha: on || near ? 1 : 0.7 });
      if (!s.part) { g.rect(s.x - 3 * z, s.y - 0.6 * z, 6 * z, 1.2 * z, color); g.rect(s.x - 0.6 * z, s.y - 3 * z, 1.2 * z, 6 * z, color); }
    }
    const x = 52, y = camera.h - 52, rot = clock * 0.6;
    g.layer('small', { screen: true }); g.ring(x, y, 44, '#33415f', { width: 1 });
    drawFlames(g, ship, x, y, rot, 1, clock); g.solid(ship.body, x, y, { rot });
    g.end();
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || !gfx) return;
    const k = Math.max(1, h / 360);
    gfx.resize(w / k, h / k, k * Math.min(2, devicePixelRatio || 1));
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  }
  function under(e) {
    const r = canvas.getBoundingClientRect(), p = camera.toWorld((e.clientX - r.left) / r.width * camera.w, (e.clientY - r.top) / r.height * camera.h);
    const [best, d] = ship.sockets.map(s => [s, Math.hypot(s.x - p.x, s.y - p.y) * camera.zoom]).sort((a, b) => a[1] - b[1])[0];
    return d < 14 ? best.path : null;
  }
  canvas.addEventListener('pointermove', e => { hover = under(e); canvas.style.cursor = hover ? 'pointer' : ''; });
  canvas.addEventListener('pointerleave', () => { hover = null; });
  canvas.addEventListener('click', e => pick(under(e)));
  new ResizeObserver(resize).observe(stage);

  return {
    show(sub) {
      active = true;
      gfx ??= createGraphics(canvas, camera, { look: 'smooth', background: '#0a0d18', bloom: 0.5 });
      resize();
      open(sub ?? hull.id);
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    },
    hide() { active = false; cancelAnimationFrame(raf); }
  };
}
