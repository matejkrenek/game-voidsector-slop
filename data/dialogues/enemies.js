// What enemies say. Only places to write in: enemies do not speak in the game yet
const boss = (id, name) => ({ id: `enemy-${id}`, name, kids: [{ id: `enemy-${id}-arrives`, name: 'Arrives' }, { id: `enemy-${id}-fight`, name: 'In the fight' }, { id: `enemy-${id}-dies`, name: 'Destroyed' }] });
export default { id: 'enemy', name: 'Enemies', kids: [
  { id: 'enemy-small', name: 'Small ships', kids: [{ id: 'enemy-small-sees', name: 'Sees the player' }, { id: 'enemy-small-fight', name: 'In the fight' }, { id: 'enemy-small-dies', name: 'Destroyed' }] },
  { id: 'enemy-bosses', name: 'Bosses', kids: [boss('hive', 'Hive Queen'), boss('leviathan', 'Leviathan'), boss('foundry', 'Foundry Zero'), boss('cathedral', 'The Cathedral'), boss('star', 'Last Star')] }
] };
