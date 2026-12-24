// The debug menu over the running game: try music, another ship, how much of everything it has, biomes to visit, enemies to shoot at, and pilots who can be recruited. Opened by the button on the left or the key under Esc, the game does not stop.
// Players never get it, debug.players.js is in their page instead of this file. The button and the key are only in the developer mode, off by default and remembered in the browser. It is switched by Ctrl + Alt + the key under Esc anywhere in the Game view, or by the address: ?debug turns it on, ?debug=0 off. Without the editors (the developer mode of the engine is off) it cannot be opened at all.
// Create it before the stage, so that it gets its key first. on: { situations: [{ id, name }], the first one with the id '' leaves the choice to the game, enemies(): [{ id, name }], picture(id): canvas, tune(id), ship(), gauges: [{ name, min, max(), get(), set(v), text(v) }], refill(), unload(), outage(), grant(), robots(): the next level, after the last one none, crew(): the level, shard(): gives the next one, toShard(): flies to it, ending(): plays the last film, blueprints(): [{ id, name, on }], blueprint(id): learned or forgotten, '' = all are learned, abilities(): [{ id, name, on }], ability(id): given or taken, '' = all are given, materials(): [{ id, name }], ore(material): canvas, give(id, amount), biomes(): [{ id, name }], biome(id): flies to the nearest one, suns(): [{ id, name }], sun(id): flies in front of it, planets(): [{ id, name }], planetPicture(id): canvas, planet(id): puts one next to the ship, looks(): [{ id, name }], look(), setLook(id): of light speed, blasts(): [{ id, name }], blast(id): an explosion of a ship, enemy(id), clear(), outpost(), stronghold(), feed(), visit(), raze(), lairs(): [{ id, name }], lair(id): flies to the planet of a guardian, who is let in without what the ship lacks and is there again when beaten, allies(): [{ id, name }], allyPicture(id): canvas, ally(id), dismiss(), merchants: [{ id, name }], merchantPicture(id): canvas, merchant(id), decorations(), roaming(), roam(), armed(), arm(), after(), left(): the developer mode was switched off }
import { dev } from 'engine';
import { settings, setSetting } from '../ui/data.js';
import { tr } from '../lang/index.js';

const GIVE = 50;   // of a material by one click
const NOTED = 2000;   // ms, how long it says that the mode was switched

const asked = new URLSearchParams(location.search).get('debug');
if (asked !== null) setSetting('debug', asked === '0' ? 0 : 1);

export function createDebug(root, on) {
  const box = document.createElement('div');
  box.className = 'debug';
  box.hidden = true;
  box.innerHTML = '<button type="button" data-do="toggle" aria-expanded="false">LADĚNÍ</button><div class="body" hidden><h2>Hudba</h2><div class="music"></div><h2>Loď</h2><button type="button" data-do="ship">Náhodná loď</button><div class="gauges"></div><button type="button" data-do="levels"></button> <button type="button" data-do="refill">Doplnit vše</button> <button type="button" data-do="unload">Vysypat náklad</button> <button type="button" data-do="outage">Výpadek energie</button> <button type="button" data-do="grant">Materiál na základnu</button> <button type="button" data-do="ask">Krátké otázky</button> <button type="button" data-do="robots">Robůtci</button> <button type="button" data-do="shard">Další střep</button> <button type="button" data-do="toShard">K dalšímu střepu</button> <button type="button" data-do="ending">Závěrečný film</button><h2>Schopnosti lodi</h2><div class="abilities choices"></div><h2>Blueprinty</h2><div class="blueprints choices"></div><h2>Rychlost světla (V)</h2><div class="looks choices"></div><h2>Výbuch kopie lodi</h2><div class="blasts choices"></div><h2>Přenést k biomu</h2><div class="biomes"></div><h2>Planeta sem, N = navštívit</h2><div class="planets crafts"></div><h2>Přenést ke slunci</h2><div class="suns"></div><h2>Přidat materiál</h2><div class="materials crafts"></div><h2>Nepřátelé</h2><button type="button" data-do="arm" aria-pressed="false">Nepřátelé létají a střílejí</button><div class="enemies crafts"></div><button type="button" data-do="clear">Odstranit nepřátele</button><h2>Stavby nepřátel</h2><button type="button" data-do="outpost">Outpost sem</button> <button type="button" data-do="stronghold">Báze s outposty sem</button> <button type="button" data-do="feed">Suroviny nejbližší bázi</button> <button type="button" data-do="visit">Přeletět k nejbližší bázi</button> <button type="button" data-do="seek">Přeletět k nejbližšímu nálezu</button> <button type="button" data-do="raze">Odstranit stavby</button><h2>Strážci střepů, N = do arény</h2><div class="lairs crafts"></div><h2>Planeta s místem sem, N = navštívit</h2><div class="landmarks choices"></div><h2>Piloti, F u nich = rozhovor</h2><button type="button" data-do="roam" aria-pressed="false">Spojenci mají rozchod (G)</button><div class="allies crafts"></div><button type="button" data-do="dismiss">Odstranit piloty</button><h2>Obchodníci</h2><div class="merchants crafts"></div><button type="button" data-do="decorations">Všechny ozdoby +1</button></div>'.replace(/>([^<>]+)</g, (all, text) => '>' + tr(text) + '<');
  const note = Object.assign(document.createElement('div'), { className: 'debug-note', hidden: true });
  note.setAttribute('role', 'status');
  root.append(box, note);
  let wanted = false, noted = 0;   // wanted: the game is on a screen where the menu can be used
  const [toggle, body] = box.children, music = box.querySelector('.music'), materials = box.querySelector('.materials'), biomes = box.querySelector('.biomes'), lairs = box.querySelector('.lairs'), landmarks = box.querySelector('.landmarks'), suns = box.querySelector('.suns'), planets = box.querySelector('.planets'), looks = box.querySelector('.looks'), abilities = box.querySelector('.abilities'), blueprints = box.querySelector('.blueprints'), blasts = box.querySelector('.blasts'), enemies = box.querySelector('.enemies'), allies = box.querySelector('.allies'), merchants = box.querySelector('.merchants'), arm = box.querySelector('[data-do=arm]'), roam = box.querySelector('[data-do=roam]');
  const button = (attribute, id, name) => { const b = document.createElement('button'); b.type = 'button'; b.dataset[attribute] = id; b.append(name); return b; };
  music.append(...on.situations.map(s => button('music', s.id, s.name)));
  const crafts = (what, list, picture) => list.map(e => { const b = button(what, e.id, e.name); b.prepend(picture(e.id)); return b; });
  const gauges = on.gauges.map(gauge => {
    const line = document.createElement('label'), text = document.createElement('span'), input = Object.assign(document.createElement('input'), { type: 'range', step: 1 });
    line.append(gauge.name, text, input);
    input.addEventListener('input', () => { gauge.set(+input.value); refresh(); });
    input.addEventListener('change', () => on.after());
    return { gauge, line, text, input };
  });
  box.querySelector('.gauges').append(...gauges.map(g => g.line));
  // The sliders follow the game
  function refresh() {
    if (box.hidden || body.hidden) return;
    arm.setAttribute('aria-pressed', on.armed()); roam.setAttribute('aria-pressed', on.roaming());
    box.querySelector('[data-do=robots]').textContent = tr('Robůtci: ') + (on.crew() || tr('žádní'));
    box.querySelector('[data-do=levels]').textContent = tr('Úroveň dílů a schopností: ') + on.level();
    for (const [list, all, key] of [[abilities, on.abilities(), 'ability'], [blueprints, on.blueprints(), 'blueprint']]) for (const b of list.children) b.setAttribute('aria-pressed', all.every(a => a.on || b.dataset[key] && a.id !== b.dataset[key]));
    for (const b of looks.children) b.setAttribute('aria-pressed', b.dataset.look === on.look());
    for (const { gauge, line, text, input } of gauges) { const max = gauge.max(), v = gauge.get(); line.hidden = !max; input.min = gauge.min ?? 0; input.max = max; input.value = v; text.textContent = gauge.text(v); }
  }
  function open(yes) {
    body.hidden = !yes;
    toggle.setAttribute('aria-expanded', yes);
    if (yes) { abilities.replaceChildren(button('ability', '', tr('Všechny')), ...on.abilities().map(a => button('ability', a.id, a.name))); blueprints.replaceChildren(button('blueprint', '', tr('Všechny')), ...on.blueprints().map(b => button('blueprint', b.id, b.name))); looks.replaceChildren(...on.looks().map(l => button('look', l.id, l.name))); blasts.replaceChildren(...on.blasts().map(b => button('blast', b.id, b.name))); }
    refresh();
    if (!yes) return;   // the ships could have been changed meanwhile
    materials.replaceChildren(...on.materials().map(m => { const b = button('give', m.id, `${m.name} +${GIVE}`); b.prepend(on.ore(m)); return b; }));
    biomes.replaceChildren(...on.biomes().map(b => { const one = button('biome', b.id, b.name); if (b.rarity) { one.style.color = b.rarity.color; one.title = b.rare; } return one; }));
    suns.replaceChildren(...on.suns().map(s => button('sun', s.id, s.name)));
    planets.replaceChildren(...crafts('planet', on.planets(), on.planetPicture));
    landmarks.replaceChildren(...on.landmarks().map(s => button('landmark', s.id, s.name)));
    lairs.replaceChildren(...crafts('lair', on.lairs(), on.picture));
    enemies.replaceChildren(...crafts('enemy', on.enemies(), on.picture));
    allies.replaceChildren(...crafts('ally', on.allies(), on.allyPicture));
    merchants.replaceChildren(...crafts('merchant', on.merchants, on.merchantPicture));
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { do: what, music, enemy, ally, give, merchant, biome, sun, look, blast, planet, ability, blueprint, lair, landmark } = b.dataset;
    if (what === 'toggle') open(body.hidden);
    else if (music !== undefined) on.tune(music);
    else if (look !== undefined) on.setLook(look);
    else if (ability !== undefined) on.ability(ability);
    else if (blueprint !== undefined) on.blueprint(blueprint);
    else if (blast) on.blast(blast);
    else if (give) on.give(give, GIVE);
    else if (biome) on.biome(biome);
    else if (lair) on.lair(lair);
    else if (landmark) on.landmark(landmark);
    else if (sun) on.sun(sun);
    else if (planet) on.planet(planet);
    else if (enemy) on.enemy(enemy);
    else if (ally) on.ally(ally);
    else if (merchant) on.merchant(merchant);
    else on[what]();
    refresh();
    on.after();
  });
  const place = () => { box.hidden = !(wanted && settings.debug && dev.on); };
  dev.watch(yes => { if (!yes) { open(false); if (settings.debug) on.left(); } place(); });
  function switchMode() {
    setSetting('debug', settings.debug ? 0 : 1);
    if (!settings.debug) { open(false); on.left(); }
    place();
    note.textContent = settings.debug ? tr('LADĚNÍ ZAPNUTO') : tr('LADĚNÍ VYPNUTO');
    note.hidden = false;
    clearTimeout(noted);
    noted = setTimeout(() => { note.hidden = true; }, NOTED);
  }
  addEventListener('keydown', e => {
    if (e.code !== 'Backquote' || !e.ctrlKey || !e.altKey || e.repeat || !dev.on || !root.getClientRects().length) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    switchMode();
  }, { capture: true });
  addEventListener('keydown', e => {
    if (box.hidden || !box.offsetParent || e.code !== 'Backquote' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    open(body.hidden);
  }, { capture: true });
  return {
    show(yes) { wanted = yes; place(); },
    refresh,
    // id = picked by hand, '' = none, now = what is heard then
    playing(id, now) {
      const name = on.situations.find(s => s.id === now)?.name;
      for (const b of music.children) { b.setAttribute('aria-pressed', b.dataset.music === id); if (!b.dataset.music) b.textContent = on.situations[0].name + (id || !name ? '' : ': ' + name); }
    }
  };
}
