// Places on planets that are worth finding: remains of people, monuments, bases of the enemy and bones. Each of them is only once in the whole world, on a planet that the player has come across (game/landmarks.js). What they look like is in art/landmarks/, what the player says there in data/dialogues/landmarks.js, all by the same id.
// A new one is a drawing, a row here, its name in data/names.js and lines. Ids are stored in saved games, they must not change
import zones from './zones.js';

export const KINDS = { human: 'Remains of people', monument: 'Monument', enemy: 'Enemy base', bones: 'Bones' };
export default {
  id: 'landmarks', name: 'Landmarks', one: 'Landmark', note: 'Those that already have a planet in a saved game stay there.',
  fields: [
    { k: 'kind', label: 'What it is', type: 'select', options: Object.entries(KINDS) }, { k: 'zone', label: 'From this zone on', type: 'select', options: zones.rows.map(z => [z.id, z.name]) },
    { k: 'planets', label: 'Only on these planets, none = on any', type: 'mix', table: 'planets' },
    { k: 'ships', label: 'Ships that defend it, in all', type: 'range', max: 40, step: 1, when: r => r.kind === 'enemy' }, { k: 'once', label: 'At once in the air', type: 'range', min: 1, max: 8, step: 1, when: r => r.kind === 'enemy' }
  ],
  rows: [
    { id: 'freighter', name: 'Freighter', kind: 'human', zone: '1', planets: {} },
    { id: 'garden', name: 'Garden', kind: 'human', zone: '2', planets: { forest: 1, lagoon: 1, mint: 1, coral: 1 } },
    { id: 'wreck', name: 'Colony ship', kind: 'human', zone: '3', planets: {} },
    { id: 'circle', name: 'Stone circle', kind: 'monument', zone: '2', planets: {} },
    { id: 'pyramid', name: 'Pyramid', kind: 'monument', zone: '3', planets: {} },
    { id: 'gate', name: 'Gate', kind: 'monument', zone: '4', planets: {} },
    { id: 'spiral', name: 'Spiral', kind: 'monument', zone: '5', planets: {} },
    { id: 'runway', name: 'Runway', kind: 'enemy', zone: '2', planets: {}, ships: 8, once: 3 },
    { id: 'pit', name: 'Pit', kind: 'enemy', zone: '3', planets: {}, ships: 12, once: 4 },
    { id: 'fortress', name: 'Fortress', kind: 'enemy', zone: '4', planets: {}, ships: 16, once: 4 },
    { id: 'star', name: 'Seven arms', kind: 'bones', zone: '2', planets: {} },
    { id: 'leviathan', name: 'Giant', kind: 'bones', zone: '3', planets: {} },
    { id: 'serpent', name: 'Serpent', kind: 'bones', zone: '4', planets: {} }
  ].map(r => ({ ships: 0, once: 1, ...r }))
};
