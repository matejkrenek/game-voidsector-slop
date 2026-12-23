// The story of the five shards, all of it are proposals to be rewritten in the Story view. What is empty is not said.
// The game says it from here: the log of the player when a shard is found (game/view.js) and the lines of the last film (game/ending.js, when is in data/ending.js)
const line = (id, name, text, note) => ({ id, name, lines: [text], ...(note && { note }) });

export default { id: 'story', name: 'Příběh', note: 'Návrhy, klidně je celé přepiš. Prázdná hláška se neřekne', kids: [
  { id: 'story-shards', name: 'Pět střepů', note: 'Řekne si hráč, když střep sebere', kids: [
    line('story-shard-1', 'První střep', 'Kus energie z našeho skoku. Takže se dá poskládat zpátky.'),
    line('story-shard-2', 'Druhý střep', 'Dvojníci je hlídají. Bez nich se domů nedostanou ani oni.'),
    line('story-shard-3', 'Třetí střep', 'Slyším v něm hlasy. Ti čtyři na mě pořád čekají.'),
    line('story-shard-4', 'Čtvrtý střep', 'Ještě jeden. Domů může jen jedna pětice.'),
    line('story-shard-5', 'Pátý střep', 'Mám všechny. Jádro, pak skok, pak domů.')
  ] },
  { id: 'story-ending', name: 'Závěrečný film', kids: [
    line('ending-charge', 'Nabíjení', 'Pět střepů. Všechny svítí. Tak jo, letím domů.', 'Hráč, nad základnou'),
    line('ending-double', 'Dvojník v tunelu', 'Leť. Já tu na ně počkám.', 'Hráčův dvojník'),
    line('ending-tunnel', 'Spojení', 'Už jsem tu zase jen jednou.', 'Hráč, když se trhlina zavře'),
    line('ending-friend', 'Doma', 'To je on! Kde jsi byl celou tu dobu?', 'Havran'),
    line('ending-answer', 'Odpověď', 'To je na dlouho. Poletíme spolu, já vám to řeknu.', 'Hráč')
  ] }
] };
