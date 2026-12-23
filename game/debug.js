// The debug menu over the running game: try music, another ship and enemies to shoot at. Opened by the button on the left or the key under Esc, the game does not stop.
// Create it before the stage, so that it gets its key first. on: { situations: [{ id, name }], enemies(): [{ id, name }], picture(id): canvas, tune(id), ship(), enemy(id), clear(), after() }
export function createDebug(root, on) {
  const box = document.createElement('div');
  box.className = 'debug';
  box.hidden = true;
  box.innerHTML = '<button type="button" data-do="toggle" aria-expanded="false">DEBUG</button><div class="body" hidden><h2>Music</h2><div class="music"></div><h2>Ship</h2><button type="button" data-do="ship">Random ship</button><h2>Enemies, they stand still</h2><div class="enemies"></div><button type="button" data-do="clear">Remove all enemies</button></div>';
  root.append(box);
  const [toggle, body] = box.children, music = box.querySelector('.music'), enemies = box.querySelector('.enemies');
  const button = (attribute, id, name) => { const b = document.createElement('button'); b.type = 'button'; b.dataset[attribute] = id; b.append(name); return b; };
  music.append(...on.situations.map(s => button('music', s.id, s.name)));
  function open(yes) {
    body.hidden = !yes;
    toggle.setAttribute('aria-expanded', yes);
    if (yes) enemies.replaceChildren(...on.enemies().map(e => { const b = button('enemy', e.id, e.name); b.prepend(on.picture(e.id)); return b; }));   // they could have been changed meanwhile
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { do: what, music, enemy } = b.dataset;
    if (what === 'toggle') open(body.hidden);
    else if (music) on.tune(music);
    else if (enemy) on.enemy(enemy);
    else on[what]();
    on.after();
  });
  addEventListener('keydown', e => {
    if (box.hidden || !box.offsetParent || e.code !== 'Backquote' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    open(body.hidden);
  }, { capture: true });
  return {
    show(yes) { box.hidden = !yes; },
    playing(id) { for (const b of music.children) b.setAttribute('aria-pressed', b.dataset.music === id); }
  };
}
