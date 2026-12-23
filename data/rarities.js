// Rarity of materials and planets. An asteroid is as rare as the rarest material in it. How it is counted is in game/chances.js. Ids are stored in edits, they must not change
const rarity = (id, name, color, odds) => ({ id, name, color, odds });
export const RARITIES = [rarity('common', 'Common', '#9fb3aa', 1), rarity('uncommon', 'Uncommon', '#5fe08a', 0.5), rarity('rare', 'Rare', '#5ab0ff', 0.25), rarity('epic', 'Epic', '#c07cff', 0.1), rarity('legendary', 'Legendary', '#ffb52e', 0.04)];
// Fields for tables with things that have a rarity
export const RARE = [
  { k: 'rarity', label: 'Rarity', type: 'select', options: RARITIES.map(r => [r.id, r.name]) },
  { k: 'from', label: 'Around other suns: never nearer to the start (px)', type: 'range', max: 30000, step: 100 }
];
export default {
  id: 'rarities', name: 'Rarities', one: 'Rarity', note: 'Materials and planets choose one of these five, a new one is not offered to them.',
  fields: [{ k: 'color', label: 'Colour', type: 'color' }, { k: 'odds', label: 'How often against the common ones', type: 'range', min: 0, max: 1 }],
  rows: RARITIES
};
