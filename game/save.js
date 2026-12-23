// The saved game, one: written by itself while the player flies, read by Continue in the menu. Like the edits of the editors it is in the artifact database, or in this browser until that is available.
// It is one document { id, v, time, game: text }, because what is in it is nobody else's business. A game saved by another version of the shape is not offered
import { openStore } from 'engine';

const ID = 'game', V = 1, EVERY = 20;   // seconds between two saves

// take() = plain data of the game now, or null when it cannot be saved. onChange(exists) = there is a saved game, or there is none any more
export function createSave(take, onChange) {
  let saved = null, left = EVERY;
  const store = openStore(list => { saved = list.find(s => s.id === ID) ?? null; onChange(!!saved); }, () => {}, 'saves', s => s?.v === V && typeof s.game === 'string');
  function now() { left = EVERY; const game = take(); if (game) store.save({ id: ID, v: V, time: Date.now(), game: JSON.stringify(game) }); return !!game; }
  return {
    read() { try { return JSON.parse(saved.game); } catch { return null; } },
    // Which one it is, 0 = none
    get time() { return saved?.time ?? 0; },
    // Returns if it could be saved
    now,
    // Once in a step of the game
    update(dt) { if ((left -= dt) <= 0) now(); },
    clear() { if (saved) store.remove(ID); }
  };
}
