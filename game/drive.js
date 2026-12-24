// The jump drive, a room of the player's base with five stages, the goal of the game. Each takes the shard of its zone (shards.js) and goods (the table Jump drive), a stage is a level of the room (levels.js). With the last one comes the way home (ending.js).
// The HUD reads data.drive: { built: how many stages stand, stages: [{ color, has: is its shard there }] }, drawn by ui/drive.js
import { rowsOf } from 'engine';
import { tr } from '../lang/index.js';

export const stageName = n => tr('Etapa {0}/{1}', n, rowsOf('drive').length);

export function createDrive({ data }, { base, shards }) {
  const module = () => base.modules.find(m => m.row.role === 'drive') ?? null;
  const api = {
    get module() { return module(); },
    get built() { return (module()?.row.level ?? 1) - 1; },
    get whole() { const all = rowsOf('drive').length; return all > 0 && api.built >= all; },
    // The row of the next stage, null = all stand
    get next() { return rowsOf('drive')[api.built] ?? null; },
    update() { const { built } = api; data.drive = { built, stages: rowsOf('drive').map((s, i) => ({ color: s.color, has: i < built || shards.has(s.zone) })) }; }
  };
  return api;
}
