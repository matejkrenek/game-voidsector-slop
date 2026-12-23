// What drawings of enemies share. Their parts have kinds of their own, so they never mix with those of the player. Letters are described in colors.js
import { RED, drawing, mirrored, socketList } from './colors.js';

export const ENEMY_KINDS = { 'enemy-hull': 'Enemy hull', 'enemy-gun': 'Enemy gun', 'enemy-rocket': 'Enemy rocket', 'enemy-wing': 'Enemy wing', 'enemy-engine': 'Enemy engine', 'enemy-extra': 'Enemy equipment' };
export const ARMS = ['enemy-gun', 'enemy-rocket'];
// half = the left half and the middle column, sockets see socketList, start = { path of a socket: id of a part }, nose = [x, y] of a gun built into the hull, its weapon is found by the id of the hull
export const enemyHull = (id, name, folder, half, sockets, start, nose) => ({ id: 'enemy-' + id, name, folder, part: 'enemy-hull', start, ...drawing(mirrored(half), RED), sockets: socketList(sockets), ...(nose && { marks: [{ name: 'muzzle', at: nose }] }) });
// joint = row where it is attached, marks: [[name, x, y]]
export const enemyPart = (kind, id, name, joint, marks, half) => { const d = drawing(mirrored(half), RED); return { id: 'enemy-' + id, name, folder: 'Enemy parts', part: 'enemy-' + kind, ...d, joint: [d.w >> 1, joint], marks: marks.map(([name, x, y]) => ({ name, at: [x, y] })) }; };
// The right wing, joint = pixel
export const enemyWing = (id, name, joint, sockets, rows) => ({ id: 'enemy-' + id, name, folder: 'Enemy parts', part: 'enemy-wing', ...drawing(rows.trim().split(/\s+/), RED), joint, sockets: socketList(sockets) });
