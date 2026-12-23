// Buildings view: put together outposts and bases from blocks on a grid. Blocks are sprites, those drawn in the Sprites view show up here too.
// Plans are saved in the collection `buildings`, an edited outpost wins over the default one of the same id
import { BUILDING, blockAt, blockPicture, cellsOf, composeBuilding, createDownload, createEffects, enlarged, fileName, hasRoom, isPlan, looseBlocks, mirrorBlock, onSprite, openArt, openStore, partsOf, pngOf, project, row, spriteIcon, spriteOf, zip } from 'engine';
import { MAIN } from '../art/colors.js';
import { effectsVolume, onSetting } from '../ui/data.js';
import { ENEMY, outposts } from './outposts.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const button = (text, click, props) => { const b = el('button', { type: 'button', textContent: text, ...props }); b.addEventListener('click', click); return b; };
const pressed = (b, on) => { b.setAttribute('aria-pressed', on); return b; };
const COPIES = [['', 'One'], ['sides', 'Both sides'], ['four', 'Four sides']], SOUNDS = ['click', 'part-install', 'part-remove'];

export function createBuildingsView(root, onHash) {
  root.classList.add('ships', 'buildings');
  const list = el('div', { className: 'stories sockets' }), foot = el('div', { className: 'foot' }), state = el('span'), canvas = el('canvas', { tabIndex: 0 }), bar = el('div', { className: 'modes' }), note = el('div', { className: 'keys' }), stage = el('main', {}, canvas, bar, note), props = el('div', { className: 'parts' }), ctx = canvas.getContext('2d');
  const name = el('input', { type: 'text', maxLength: 40 }), lib = el('nav', { className: 'lib' }, el('h1', { textContent: 'Buildings' }), list, foot);
  name.setAttribute('aria-label', 'Name');
  canvas.setAttribute('aria-label', 'Building, click a block to pick it');
  root.append(lib, stage, el('aside', { className: 'side' }, el('div', { className: 'head' }, name), props));

  // hand = block being placed, picked = place of a block in the plan, how = copies. view: middle of the screen in pixels of the drawing and the zoom
  let saved = new Map(), plan, look, hand = null, picked = -1, how = 'sides', undo = [], over = null, drag = null, active = false, raf = 0, dirty = true, stale = 0;
  const view = { x: 0, y: 0, k: 2 }, fingers = new Map(), sounds = createEffects(), heard = () => sounds.volume(effectsVolume());
  heard(); onSetting.add(heard);
  openArt();
  const all = () => [...outposts().map(p => saved.get(p.id) ?? p), ...[...saved.values()].filter(p => !outposts().some(o => o.id === p.id))];
  const original = id => outposts().find(p => p.id === id);
  const store = openStore(items => { saved = new Map(items.map(p => [p.id, p])); if (!active) return; const now = all().find(p => p.id === plan.id); if (!now) open(all()[0].id); else if (JSON.stringify(now) !== JSON.stringify(plan)) { plan = now; refresh(); } else drawList(); }, s => { state.textContent = s; }, 'buildings', isPlan);
  onSprite(() => { if (active && !stale) stale = requestAnimationFrame(() => { stale = 0; refresh(); }); });

  function open(id) {
    plan = all().find(p => p.id === id) ?? all()[0];
    undo = []; hand = null; picked = -1;
    refresh(); fit();
    if (active) onHash(plan.id);
  }
  function refresh() { look = composeBuilding(plan); if (picked >= plan.blocks.length) picked = -1; drawList(); drawBar(); drawSide(); dirty = true; }
  function change(next, sound) { undo.push(plan); if (undo.length > 60) undo.shift(); put(next, sound); }
  function put(next, sound) { if (sound) sounds.play(sound); plan = next; store.save(plan); refresh(); }
  function back() { if (undo.length) { picked = -1; put(undo.pop(), 'click'); } }
  function fit() { const dpr = canvas.width / (stage.clientWidth || 1); view.x = look.canvas.width / 2 - look.x; view.y = look.canvas.height / 2 - look.y; if (canvas.width) view.k = zoomed(Math.min(5 * dpr, canvas.width * 0.92 / look.canvas.width, (canvas.height - 110 * dpr) / look.canvas.height)); dirty = true; }
  const zoomed = k => k >= 1 ? Math.min(12, Math.floor(k)) : Math.max(0.25, k);

  // --- Blocks
  const copies = block => mirrorBlock(block, how).filter((b, i, l) => l.slice(0, i).every(o => { const [w, h] = cellsOf(spriteOf(b.part), b.turn), [u, v] = cellsOf(spriteOf(o.part), o.turn); return b.x >= o.x + u || o.x >= b.x + w || b.y >= o.y + v || o.y >= b.y + h; }));
  function place(block) {
    const fresh = copies(block).filter(b => hasRoom(plan, b));
    if (!fresh.length || !hasRoom(plan, block)) return;
    change({ ...plan, blocks: [...plan.blocks, ...fresh] }, 'part-install');
  }
  // The picked block and its copies on the other sides
  function group(i) { const b = plan.blocks[i], twins = b ? mirrorBlock(b, how) : []; return plan.blocks.flatMap((o, j) => j === i || twins.some(t => t.part === o.part && t.x === o.x && t.y === o.y) ? [j] : []); }
  function remove() { if (picked < 0) return; const gone = group(picked); picked = -1; change({ ...plan, blocks: plan.blocks.filter((_, i) => !gone.includes(i)) }, 'part-remove'); }
  function turn() {
    if (hand) { hand = { ...hand, turn: (hand.turn + 1) % 4 }; dirty = true; return drawBar(); }
    if (picked < 0) return;
    const old = plan.blocks[picked], gone = group(picked), rest = { ...plan, blocks: plan.blocks.filter((_, i) => !gone.includes(i)) };
    const [w, h] = cellsOf(spriteOf(old.part), old.turn), next = { ...old, turn: (old.turn + 1) % 4, x: old.x + Math.trunc((w - h) / 2), y: old.y + Math.trunc((h - w) / 2) };
    if (!hasRoom(rest, next)) return;
    picked = rest.blocks.length;
    change({ ...rest, blocks: [...rest.blocks, ...copies(next).filter(b => hasRoom(rest, b))] }, 'click');
  }
  // Takes the picked block in the hand to put it elsewhere
  function move() { if (picked < 0) return; const { part, turn } = plan.blocks[picked]; remove(); hand = { part, turn }; drawBar(); drawSide(); dirty = true; }
  function drop() { hand = null; picked = -1; drawBar(); drawSide(); dirty = true; }

  // --- Panels
  function drawList() {
    list.replaceChildren(...all().map(p => row(p.name, p.id === plan.id, () => { if (p.id !== plan.id) { sounds.play('click'); open(p.id); } })));
    const add = p => { put({ ...p, id: 'b' + Date.now().toString(36) }, 'click'); open(plan.id); name.select(); };
    const base = original(plan.id);
    foot.replaceChildren(button('New', () => add({ name: 'New building', color: MAIN, blocks: [{ part: 'block-core', x: -1, y: -1, turn: 0 }] })), button('Copy', () => add({ ...plan, name: plan.name + ' 2' })),
      button(base ? 'Reset' : 'Delete', () => { const id = plan.id; store.remove(id); open(base ? id : all()[0].id); }, { disabled: !!base && !saved.has(plan.id) }), state);
  }
  function drawBar() {
    bar.replaceChildren(...COPIES.map(([id, text]) => pressed(button(text, () => { how = id; drawBar(); dirty = true; }), id === how)), el('i'),
      button('Turn', turn, { title: 'R', disabled: !hand && picked < 0 }), ...(hand ? [button('Done', drop, { title: 'Esc' })] : [button('Move', move, { title: 'M', disabled: picked < 0 }), button('Remove', remove, { title: 'Delete', disabled: picked < 0 })]),
      button('Undo', back, { title: 'Ctrl+Z', disabled: !undo.length }), button('Fit', fit));
    const loose = looseBlocks(look.blocks, look.links).length;
    note.textContent = loose ? `${loose} ${loose === 1 ? 'block is' : 'blocks are'} not connected` : '';
  }
  function icon(id) { const c = el('canvas', { width: 64, height: 64 }), s = spriteOf(id), img = plan.color ? blockPicture(s, 0, plan.color) : spriteIcon(id, 64), k = Math.min(1, 64 / Math.max(img.width, img.height)) * (img.width < 33 && img.height < 33 ? 2 : 1), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, Math.round(32 - img.width * k / 2), Math.round(32 - img.height * k / 2), Math.round(img.width * k), Math.round(img.height * k)); return c; }
  function drawSide() {
    if (document.activeElement !== name) name.value = plan.name;
    const color = el('input', { type: 'color', value: plan.color || MAIN }), paint = c => change({ ...plan, color: c }, 'click');
    color.addEventListener('change', () => paint(color.value));
    color.setAttribute('aria-label', 'Colour');
    const swatch = (c, title) => { const b = pressed(button('', () => paint(c), { title }), c === plan.color); b.style.background = c; b.setAttribute('aria-label', title); return b; };
    const card = s => { const b = pressed(button('', () => { sounds.play('click'); hand = hand?.part === s.id ? null : { part: s.id, turn: 0 }; picked = -1; drawBar(); drawSide(); dirty = true; }), hand?.part === s.id); b.append(icon(s.id), el('span', { textContent: s.name ?? s.id }), el('small', { textContent: cellsOf(s).join(' × ') })); return b; };
    const at = props.scrollTop, block = plan.blocks[picked];
    props.replaceChildren(el('div', { className: 'hues' }, swatch(ENEMY, 'Enemy'), swatch(MAIN, 'Yours'), color),
      ...(block ? [el('p', { textContent: spriteOf(block.part)?.name ?? block.part }), button('Edit sprite', () => { location.hash = '#sprites-sprites-' + block.part; }, { className: 'edit' })] : []),
      ...Object.entries(BUILDING.kinds).flatMap(([kind, title]) => [el('h2', { textContent: title }), el('div', { className: 'grid' }, ...partsOf(kind).map(card))]));
    props.scrollTop = at;
  }
  name.addEventListener('change', () => { if (name.value.trim()) change({ ...plan, name: name.value.trim() }); });
  const picture = p => composeBuilding(p).canvas, scale = c => enlarged(c, Math.max(1, Math.min(8, Math.floor(4000 / Math.max(c.width, c.height)))));
  const downloads = createDownload(lib, () => [
    'This building', downloads.entry('PNG', async () => [fileName(plan.name) + '.png', await pngOf(scale(picture(plan)))]),
    'All buildings', downloads.entry('PNG in a ZIP', async () => [fileName(project(), 'buildings') + '.zip', await zip(await Promise.all(all().map(async p => [p.name + '.png', await pngOf(scale(picture(p)))])))])
  ]);

  // --- The stage
  function tick() {
    raf = requestAnimationFrame(tick);
    const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(stage.clientWidth * dpr), h = Math.round(stage.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; canvas.style.width = w / dpr + 'px'; canvas.style.height = h / dpr + 'px'; fit(); }
    if (dirty) { dirty = false; draw(w, h, dpr); }
  }
  function draw(w, h, dpr) {
    const { cell } = BUILDING, { k } = view, X = x => Math.round(w / 2 + (x - view.x) * k), Y = y => Math.round(h / 2 + (y - view.y) * k);
    ctx.imageSmoothingEnabled = k < 1;
    ctx.fillStyle = '#0a0d18'; ctx.fillRect(0, 0, w, h);
    if (cell * k > 9) {
      ctx.fillStyle = '#121728';
      for (let x = Math.floor((view.x - w / 2 / k) / cell) * cell; X(x) < w; x += cell) ctx.fillRect(X(x), 0, 1, h);
      for (let y = Math.floor((view.y - h / 2 / k) / cell) * cell; Y(y) < h; y += cell) ctx.fillRect(0, Y(y), w, 1);
    }
    ctx.drawImage(look.canvas, X(-look.x), Y(-look.y), Math.round(look.canvas.width * k), Math.round(look.canvas.height * k));
    const frame = (b, color, width = 2) => { const [u, v] = cellsOf(spriteOf(b.part), b.turn); ctx.strokeStyle = color; ctx.lineWidth = width * dpr; ctx.strokeRect(X(b.x * cell), Y(b.y * cell), u * cell * k, v * cell * k); };
    for (const b of looseBlocks(look.blocks, look.links)) frame(b, '#ffb347');
    if (picked >= 0) for (const i of group(picked)) frame(plan.blocks[i], i === picked ? '#ffffff' : '#7df0ff');
    if (!hand && over && !drag) { const b = blockAt(plan, ...over); if (b && b.i !== picked) frame(b, '#7df0ff80'); }
    if (hand && over) for (const b of copies(held())) {
      const ok = hasRoom(plan, b), img = blockPicture(spriteOf(b.part), b.turn, plan.color), [u, v] = cellsOf(spriteOf(b.part), b.turn);
      ctx.globalAlpha = ok ? 0.85 : 0.3;
      ctx.drawImage(img, X((b.x + u / 2) * cell - img.width / 2), Y((b.y + v / 2) * cell - img.height / 2), Math.round(img.width * k), Math.round(img.height * k));
      ctx.globalAlpha = 1;
      frame(b, ok ? '#7dffb0' : '#ff5a5a');
    }
  }
  const held = () => { const [w, h] = cellsOf(spriteOf(hand.part), hand.turn); return { ...hand, x: Math.round(over[2] - w / 2), y: Math.round(over[3] - h / 2) }; };
  // Where a pointer is: whole squares and exactly
  function squareAt(e) { const r = canvas.getBoundingClientRect(), s = canvas.width / r.width, x = (((e.clientX - r.left) * s - canvas.width / 2) / view.k + view.x) / BUILDING.cell, y = (((e.clientY - r.top) * s - canvas.height / 2) / view.k + view.y) / BUILDING.cell; return [Math.floor(x), Math.floor(y), x, y]; }
  function zoom(e, k) { const a = squareAt(e); view.k = k; const b = squareAt(e); view.x += (a[2] - b[2]) * BUILDING.cell; view.y += (a[3] - b[3]) * BUILDING.cell; dirty = true; }
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('pointerdown', e => {
    canvas.focus(); canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    over = squareAt(e); dirty = true;
    drag = fingers.size > 1 ? { pinch: spread(), k: view.k } : { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, far: e.button === 1 || e.button === 2 };
  });
  canvas.addEventListener('pointermove', e => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (drag?.pinch && fingers.size > 1) { const [a, b] = [...fingers.values()]; return zoom({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }, Math.max(0.25, Math.min(12, drag.k * spread() / drag.pinch))); }
    if (drag && !drag.pinch) { const s = canvas.width / canvas.clientWidth / view.k, dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 6) drag.far = true; if (drag.far) { view.x = drag.vx - dx * s; view.y = drag.vy - dy * s; } }
    over = squareAt(e); dirty = true;
  });
  const up = e => {
    fingers.delete(e.pointerId);
    const tap = drag && !drag.far && !drag.pinch && e.type === 'pointerup';
    if (!fingers.size) drag = null; else if (drag) drag = { ...drag, pinch: drag.pinch ?? 1, far: true };
    dirty = true;
    if (!tap) return;
    over = squareAt(e);
    if (hand) place(held());
    else { const b = blockAt(plan, ...over); picked = b && b.i !== picked ? b.i : -1; if (picked >= 0) sounds.play('click'); drawBar(); drawSide(); }
    if (e.pointerType === 'touch') over = null;
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { if (!drag) { over = null; dirty = true; } });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => { e.preventDefault(); const k = view.k; zoom(e, e.deltaY < 0 ? (k >= 1 ? Math.min(12, Math.floor(k) + 1) : Math.min(1, k * 1.3)) : k > 1 ? Math.max(1, Math.ceil(k) - 1) : Math.max(0.25, k / 1.3)); }, { passive: false });
  addEventListener('keydown', e => {
    if (!active || e.target.matches?.('input, select, textarea')) return;
    const key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && key === 'z') back();
    else if (e.ctrlKey || e.metaKey || e.altKey) return;
    else if (key === 'r') turn(); else if (key === 'm') move(); else if (key === 'escape') drop(); else if (key === 'delete' || key === 'backspace') remove(); else return;
    e.preventDefault();
  });

  return {
    show(sub) { active = true; sounds.prepare(SOUNDS); open(sub ?? plan?.id); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); },
    hide() { active = false; cancelAnimationFrame(raf); }
  };
}
