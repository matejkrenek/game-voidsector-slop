// Cutscenes view: films of the game on the left, the picture in the middle, what can be changed on the right and a timeline at the bottom. Its look is that of the engine's Cutscenes view for 3D games (engine/cutscenes/cutscenes.css).
// A film is not a recording: it is played by the code of the game (set.js). Another moment is found by playing it from the beginning without the picture, chance is given by a seed, so that it is always the same film.
// How long parts take is saved in the tables Cutscenes and Building blocks (Database), so the game changes with it
import { SITUATIONS, createStage2d, onTable, openDialogues, openTables, random, row as line, rowOf } from 'engine';
import { tables as defaults } from '../data/tables.js';
import table from '../data/films.js';
import { GREEN } from '../ui/look.js';
import { effectsVolume, musicVolume, onSetting } from '../ui/data.js';
import { createSet } from './set.js';

const HTML = `
<nav class="lib" aria-label="Cutscenes"><h1>Cutscenes</h1><div id="cs-list" class="cs-scroll"></div></nav>
<main class="cs-stage"><div id="cs-host"></div><div id="cs-shield"></div></main>
<aside class="side" aria-label="Properties"><div class="head"><span id="cs-title"></span><button id="cs-reset" type="button">Restore original</button></div><div id="cs-props" class="cs-props"></div></aside>
<section class="time" aria-label="Timeline">
  <div class="bar">
    <span id="cs-clock"></span>
    <span class="group">
      <button id="cs-start" type="button" title="To the start (Home)" aria-label="To the start"><svg><use href="#i-start"/></svg></button>
      <button id="cs-play" class="round" type="button" title="Play (space)" aria-label="Play"><svg><use href="#i-play"/></svg></button>
      <button id="cs-full" type="button" title="Play in full screen (F)" aria-label="Play in full screen"><svg><use href="#i-whole"/></svg></button>
    </span>
    <span class="group clip"><span id="cs-state" role="status"></span></span>
  </div>
  <div class="film-time"><div id="cs-names"></div><div id="cs-lanes"><canvas id="cs-ruler" class="cs-ruler"></canvas><div id="cs-parts" class="film-lane"></div><div id="cs-moments" class="film-lane"></div><i id="cs-head" class="cs-head"></i></div></div>
</section>
<svg hidden><symbol id="i-whole" viewBox="0 0 16 16"><path d="M1.500 2.500h5v1.800H3.300v3.200H1.500zM9.500 2.500h5v5h-1.800V4.300H9.500zM1.500 8.500h1.800v3.200h3.200v1.800h-5zM12.700 8.500h1.800v5h-5v-1.800h3.200z"/></symbol></svg>`;
const SNAP = 7;   // pixels from which the edge of a part jumps to a beat of the music
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), label = f => f.label.replace(/ \(s\)$/, '');
const original = (id, row) => defaults.find(t => t.id === id).rows.find(r => r.id === row);
const fieldOf = p => defaults.find(t => t.id === p.table).fields.find(f => f.k === p.k);

export function createFilmsView(root, onHash) {
  root.innerHTML = HTML;
  root.classList.add('films');
  const $ = id => root.querySelector('#cs-' + id);
  let set = null, film = null, now = 0, starts = [0], length = 1, playing = false, quiet = false, stale = true, active = false, want = null, wanted = '', drag = null, turn = 0;   // stale: the film has to begin again; want: the moment asked for by dragging
  const options = { hull: '', who: 'ally', crew: 4, take: 1 }, store = openTables();
  openDialogues();

  // Before the stage, whose keys belong to the game
  addEventListener('keydown', e => {
    if (!active || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return;
    if (e.target.matches?.('input, select, textarea')) return;
    e.stopImmediatePropagation();
    const step = e.shiftKey ? 1 : 0.1, keys = { ' ': toggle, Home: () => go(0), End: () => go(length), ArrowLeft: () => go(now - step), ArrowRight: () => go(now + step), f: cinema, F: cinema, Escape: () => root.classList.contains('cinema') && cinema() };
    if (keys[e.key]) { e.preventDefault(); if (!e.repeat || e.key.startsWith('Arrow')) keys[e.key](); }
  }, true);

  const stage = createStage2d($('host'), {
    height: 270, background: GREEN.back, bloom: 0.5, live: ['execution', 'talk', 'rescue', 'opening', 'ending'], muffled: ['talk'], hearing: { reach: 900 }, sticks: false,
    update(dt) {
      if (!film || !set) return;
      if (now >= length - 0.02) { if (!quiet) pause(); return; }
      seeded(() => film.update(dt, now));
      now += dt / stage.loop.speed;   // in slow motion a step is a longer time of the film
    },
    draw(g, alpha) {
      if (!film || !set) return;
      if (want !== null) { const t = want; want = null; seek(t); }
      set.draw(g, alpha); clock();
    },
    onUse: () => false
  });
  for (const k of ['play', 'loop']) { const plain = stage.sfx[k], silent = { set() {}, stop() {} }; stage.sfx[k] = (...a) => quiet ? silent : plain(...a); }
  stage.uiSounds.volume(0);

  // Chance is the same every time the film is played to the same moment
  let chance = null;
  function seeded(fn) { const real = Math.random; Math.random = chance; try { return fn(); } finally { Math.random = real; } }
  function begin() { chance = random('film', film.id); now = 0; stale = false; seeded(() => set.begin(film, options)); }
  // Plays without the picture and sounds while more() is true
  function run(more) {
    const { loop, camera } = stage;
    quiet = true;
    try { while (more()) { loop.advance(loop.step, false); camera.update(loop.step); } }
    finally { quiet = false; loop.paused = !playing; }
  }
  function seek(t) {
    t = clamp(t, 0, length);
    stage.sfx.stop(); stage.fx.clear();
    if (stale || t < now - 0.001) { quiet = true; try { begin(); } finally { quiet = false; } }
    run(() => now < Math.min(t, length - 0.03) - 0.005);
    stage.loop.paused = !playing;
  }
  // The film from its data: where its parts begin. Those nobody knows ahead are measured
  function measure() {
    const last = p => p.k ? rowOf(p.table, p.row)[p.k] : p.time, at = [0];
    length = Infinity;
    if (film.parts.some(p => p.until)) { quiet = true; try { begin(); } finally { quiet = false; } }
    for (const p of film.parts) {
      const from = at.at(-1);
      if (p.until) { run(() => now < from || !p.until() && now < from + 20); at.push(now); } else at.push(from + last(p));
    }
    length = at.pop(); starts = at; stale = true;
  }
  const lengthOf = i => (starts[i + 1] ?? length) - starts[i];

  // --- Playing
  async function play() {
    if (playing || !set) return;
    const mine = ++turn;
    playing = true; drawPlay();
    if (now >= length - 0.05) seek(0);
    stage.loop.paused = true;
    stage.tune(film.song);
    await stage.music.prepare([film.song]);   // the picture waits for the music, it is cut to it
    if (mine !== turn || !playing) return;
    sing();
    stage.loop.paused = false;
  }
  function sing() { stage.music.stop(); stage.music.from(now); stage.music.play().catch(e => console.error(e)); }
  function pause() { turn++; playing = false; stage.loop.paused = true; stage.music.stop(); stage.sfx.stop(); stage.fx.clear(); drawPlay(); if (root.classList.contains('cinema') && now >= length - 0.05) cinema(); }
  function toggle() { if (playing) pause(); else play(); }
  function go(t) { if (playing) pause(); want = clamp(t, 0, length); }
  function cinema() {
    const on = root.classList.toggle('cinema');
    if (on) { root.requestFullscreen?.().catch(() => {}); if (playing) pause(); want = null; seek(0); play(); }
    else { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (playing) pause(); requestAnimationFrame(drawTime); }
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && root.classList.contains('cinema')) cinema(); });

  // --- Panels
  function open(id) {
    if (playing) pause();
    film = set.films.find(f => f.id === id) ?? set.films[0];
    if (active) onHash(film.id);
    refresh(0);
  }
  // After a change of data or options, the same moment again
  function refresh(t = now) {
    if (playing) pause();
    wanted = signature();
    measure();
    want = null; seek(t);
    $('list').replaceChildren(...set.films.map(f => line(f.name, f === film, () => { if (f !== film) open(f.id); })));
    $('title').textContent = film.name;
    drawProps(); drawTime();
  }
  const rowId = () => film.row ?? film.id;
  const rowsUsed = () => [...new Map([...film.parts.filter(p => p.k).map(p => [p.table + p.row, [p.table, p.row]]), ...(rowOf('films', rowId()) ? [['films' + rowId(), ['films', rowId()]]] : [])]).values()];
  const signature = () => film && JSON.stringify([film.id, options, rowsUsed().map(r => rowOf(...r))]);
  const write = (t, id, k, v) => store.save(t, { ...rowOf(t, id), [k]: v });
  function slider(name, f, value, set) {
    const show = v => `${+(+v).toFixed(2)}${/\(s\)$/.test(f.label ?? '') ? ' s' : ''}`, input = el('input', { type: 'range', min: f.min ?? 0, max: f.max, step: f.step, value }), out = el('output', { textContent: show(value) });
    input.addEventListener('input', () => { out.textContent = show(input.value); });
    input.addEventListener('change', () => set(+input.value));
    return el('label', { className: 'film-slider' }, el('span', { textContent: name }), out, input);
  }
  function choose(name, value, list, set) {
    const s = el('select', {}, ...list.map(([v, n]) => new Option(n, v)));
    s.value = value;
    s.addEventListener('change', () => { set(s.value); s.blur(); });
    return el('label', { className: 'cs-field' }, el('span', { textContent: name }), s);
  }
  const opt = k => v => { options[k] = v; refresh(); };
  // What can be changed: lengths of parts, then the rest of the row
  const knobs = () => { const parts = film.parts.filter(p => p.k), own = rowOf('films', rowId()); return [...parts.map(p => ({ ...p, row: p.row, f: fieldOf(p) })), ...(own ? table.fields.filter(f => f.when(own) && !parts.some(p => p.k === f.k)).map(f => ({ name: label(f), table: 'films', row: rowId(), k: f.k, f })) : [])]; };
  function drawProps() {
    const all = knobs(), hulls = set.hulls();
    $('props').replaceChildren(
      ...all.map(p => slider(p.name, p.f, rowOf(p.table, p.row)[p.k], v => write(p.table, p.row, p.k, v))),
      el('h2', { textContent: 'Who plays in it' }),
      choose('Your ship', options.hull || hulls[0].id, hulls.map(h => [h.id, h.name]), opt('hull')),
      ...(film.options.includes('who') ? [choose('Pilot', options.who, [['ally', 'Recruited ally'], ['stranger', 'Stranger']], opt('who'))] : []),
      ...(film.options.includes('crew') ? [slider('Other allies', { min: 0, max: 10, step: 1 }, options.crew, opt('crew'))] : []),
      ...(film.options.includes('take') ? [slider('Variation', { min: 1, max: 20, step: 1 }, options.take, opt('take'))] : []));
    $('reset').disabled = all.every(p => rowOf(p.table, p.row)[p.k] === original(p.table, p.row)?.[p.k]);
  }
  $('reset').addEventListener('click', () => {
    for (const [t, id] of rowsUsed()) { const back = Object.fromEntries(knobs().filter(p => p.table === t && p.row === id).map(p => [p.k, original(t, id)[p.k]])); if (t === 'films') store.remove(t, id); else store.save(t, { ...rowOf(t, id), ...back }); }
  });
  onTable(() => { if (!active || !film || drag) return; if (signature() !== wanted) refresh(); });

  // --- Timeline, always the whole film
  const lanes = $('lanes'), scale = () => lanes.clientWidth / Math.max(1, length + 0.3);
  const beats = () => { return film.row === 'execution' ? 60 / 72 : film.row === 'rescue' ? 60 / 96 : 0; };
  function drawPlay() { $('play').querySelector('use').setAttribute('href', playing ? '#i-pause' : '#i-play'); $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play'); }
  function clock() {
    const f = v => v.toFixed(2).padStart(5, '0');
    $('clock').innerHTML = `${f(Math.min(now, length))}<small>/ ${f(length)}</small>`;
    $('head').style.left = Math.min(now, length) * scale() + 'px';
  }
  function drawTime() {
    if (!film || !lanes.clientWidth) return;
    const k = scale(), c = $('ruler'), g = c.getContext('2d'), dpr = devicePixelRatio || 1, w = lanes.clientWidth, beat = beats();
    c.width = w * dpr; c.height = 24 * dpr; c.style.width = w + 'px';
    g.scale(dpr, dpr); g.font = '11px Inter, sans-serif'; g.fillStyle = '#a3a3a3';
    const every = [0.5, 1, 2, 5].find(s => s * k > 46) ?? 10;
    for (let t = 0; t * k < w; t += every) { g.fillRect(t * k, 15, 1, 9); g.fillText(+t.toFixed(1) + ' s', t * k + 4, 13); }
    $('names').replaceChildren(el('span'), el('span', { textContent: 'Parts' }), el('span', { textContent: 'Moments' }));
    // Bars of the music are stripes behind both lanes
    lanes.style.setProperty('--bar', beat ? beat * 4 * k + 'px' : '100%');
    lanes.classList.toggle('bars', !!beat);
    $('parts').replaceChildren(...film.parts.map((p, i) => {
      const b = el('div', { className: 'cs-clip ' + (p.k ? 'k-camera' : 'k-text'), title: p.k ? `${p.name}, drag its right edge` : p.name }, el('span', { textContent: p.name }));
      Object.assign(b.style, { left: starts[i] * k + 'px', width: Math.max(4, lengthOf(i) * k - 2) + 'px' });
      if (p.k) { const edge = el('i', { className: 'right' }); edge.addEventListener('pointerdown', e => stretch(e, i, edge)); b.append(edge); }
      return b;
    }));
    let end = [-1, -1, -1];   // names that would cover each other go to a lower line
    $('moments').replaceChildren(...film.moments(starts).map(([t, name]) => {
      const x = t * k, wide = name.length * 7 + 18, low = Math.max(0, end.findIndex(e => e <= x));
      end[low] = x + wide;
      const b = el('button', { type: 'button', className: 'film-moment', textContent: name, title: `${name}, ${t.toFixed(2)} s` });
      Object.assign(b.style, x + wide > w ? { right: w - x + 'px', top: 3 + low * 21 + 'px' } : { left: x + 'px', top: 3 + low * 21 + 'px' });
      if (x + wide > w) b.classList.add('left');
      b.addEventListener('click', () => go(t));
      return b;
    }));
    clock();
  }
  // Drags the end of a part, everything after it moves too
  function stretch(e, i, edge) {
    e.stopPropagation(); e.preventDefault();
    if (playing) pause();
    const p = film.parts[i], f = fieldOf(p), k = scale(), was = lengthOf(i), x0 = e.clientX, beat = beats(), at = starts, whole = length;
    let v = was;
    drag = true; edge.setPointerCapture(e.pointerId);
    const move = m => {
      v = was + (m.clientX - x0) / k;
      const end = at[i] + v, near = beat && Math.round(end / beat) * beat;
      v = near && Math.abs(near - end) * k < SNAP ? near - at[i] : Math.round(v * 20) / 20;
      v = clamp(v, f.min, f.max);
      // Only the picture of the timeline, at the scale it had
      [...$('parts').children].forEach((b, j) => { b.style.left = (at[j] + (j > i ? v - was : 0)) * k + 'px'; if (j === i) b.style.width = Math.max(4, v * k - 2) + 'px'; });
      $('state').textContent = `${p.name} ${v.toFixed(2)} s, film ${(whole + v - was).toFixed(2)} s`;
    };
    const done = up => {
      edge.removeEventListener('pointermove', move); edge.removeEventListener('pointerup', done); edge.removeEventListener('pointercancel', done);
      drag = null; $('state').textContent = '';
      if (up.type === 'pointerup' && v !== was) write(p.table, p.row, p.k, v); else drawTime();
    };
    edge.addEventListener('pointermove', move); edge.addEventListener('pointerup', done); edge.addEventListener('pointercancel', done);
  }
  lanes.addEventListener('pointerdown', e => {
    if (e.button || !film || e.target.closest('.film-moment')) return;
    const to = m => go((m.clientX - lanes.getBoundingClientRect().left) / scale());
    e.preventDefault(); lanes.setPointerCapture(e.pointerId); to(e);
    const end = () => { lanes.removeEventListener('pointermove', to); lanes.removeEventListener('pointerup', end); lanes.removeEventListener('pointercancel', end); };
    lanes.addEventListener('pointermove', to); lanes.addEventListener('pointerup', end); lanes.addEventListener('pointercancel', end);
  });
  $('play').addEventListener('click', toggle); $('shield').addEventListener('click', toggle);
  $('start').addEventListener('click', () => go(0)); $('full').addEventListener('click', cinema);
  new ResizeObserver(() => { if (active) drawTime(); }).observe(lanes);
  const volume = () => { stage.music.volume(musicVolume()); stage.sfx.volume(effectsVolume()); };
  volume(); onSetting.add(volume);

  return {
    show(sub) {
      active = true;
      stage.start().then(() => {
        if (!active) return stage.stop();
        stage.loop.paused = true;
        set ??= createSet(stage);
        open(sub ?? film?.id);
      });
    },
    hide() { if (playing) pause(); active = false; stage.stop(); }
  };
}
