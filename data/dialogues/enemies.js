// What enemies say. Guardians speak in their arenas (game/arena.js), the rest are only places to write in.
// Guardians are doubles of the friends from the opening (data/opening.js), the Hive Queen of the first one, Foundry Zero of the second, the Leviathan of the third, the Cathedral of the fourth, the Twin is the player's own
const boss = (id, name, [arrives, fight, dies] = []) => ({ id: `enemy-${id}`, name, kids: [['arrives', 'Arrives', arrives], ['fight', 'In the fight', fight], ['dies', 'Destroyed', dies]].map(([k, name, line]) => ({ id: `enemy-${id}-${k}`, name, lines: line ? [line] : [] })) });
export default { id: 'enemy', name: 'Enemies', kids: [
  { id: 'enemy-small', name: 'Small ships', kids: [{ id: 'enemy-small-sees', name: 'Sees the player' }, { id: 'enemy-small-fight', name: 'In the fight' }, { id: 'enemy-small-dies', name: 'Destroyed' }] },
  { id: 'enemy-bosses', name: 'Bosses', kids: [boss('hive', 'Hive Queen', [
    'Řekla jsem, že se uvidíme na druhé straně. Čekala jsem tu na tebe.',
    'Držte se, děti! Ať se stane cokoli, nepouštějte se.',
    'Vezmi si střep. A tu svoji mě... pozdravuj doma.'
  ]), boss('leviathan', 'Leviathan', [
    'Konečně je tu dost místa. Nechceš plavat se mnou?',
    'Tohle bolelo. Pojď blíž, obejmu tě.',
    'Je ve mně ticho. Vezmi si střep a neohlížej se.'
  ]), boss('foundry', 'Foundry Zero', [
    'Přístroje blázní i tady. Tak si stavím vlastní.',
    'Rozbíjíš rychle. Já stavím rychleji!',
    'Konečně ticho. Vezmi si střep a dostav to za mě.'
  ]), boss('cathedral', 'The Cathedral', [
    'Vstup tiše. Tady se nestřílí, tady se vzpomíná.',
    'Zhasínáš jedno světlo po druhém. Já je zase rozsvítím.',
    'Teď už svítíš jen ty. Vezmi si střep a doleť domů.'
  ]), boss('star', 'Last Star'), boss('twin', 'Twin', [
    'Konečně. Už mě nebaví mluvit s vlastní ozvěnou.',
    'Kdo z nás tří jsi ty? Víš to jistě?',
    'Dobře. Leť domů ty. Vezmi si střep, já tu na ně počkám.'
  ])] }
] };
