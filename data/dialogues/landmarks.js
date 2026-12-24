// What the player says about places on planets (game/landmarks.js), one child for each of them, id = that of data/landmarks.js. Everything is a proposal to be rewritten in the Story view.
// Before a place is found, place-hint and place-hint-again tell where to look, any of their lines.
// lines are said in this order, the first one when the place is found and the others while the ship stays there. Of a base of the enemy: it is found, half of its ships are gone, all of them are
const place = (id, name, ...lines) => ({ id: 'place-' + id, name, lines });

export default { id: 'place', name: 'Místa na planetách', note: 'Říká je hráč popořadě: první, když místo najde, další, když u něj zůstane', kids: [
  { id: 'place-hint', name: 'Ještě nenalezené', note: 'Chvíli po příletu. {where} = strana obrazovky, třeba vpravo nahoře', lines: [
    'Hele, {where} něco je.',
    'Něco se tam zablesklo. Bylo to {where}.',
    'Tamhle {where} se něco rýsuje. Mohl bych se tam podívat.',
    'Počkat, {where} něco stojí. Kámen to není.'
  ] },
  { id: 'place-hint-again', name: 'Pořád nenalezené', note: 'Když tam dlouho neletí, nejvýš dvakrát za návštěvu. {where} jako výše', lines: [
    'To {where} mi nejde z hlavy. Zaletím tam?',
    'Pořád nevím, co je {where}. Stálo by to za pohled.',
    'Vážně odletím a nezjistím, co je {where}?',
    'Pořád na mě {where} něco čeká.'
  ] },
  { id: 'place-human', name: 'Pozůstatky lidí', kids: [
    place('freighter', 'Nákladní loď', 'Nákladní loď. Kontejnery jsou všude kolem.', 'Přistávala na břicho. Pilot to skoro dal.', 'Na bednách jsou jména. Nikdo si pro ně nepřiletěl.'),
    place('garden', 'Výzkumná stanice', 'Výzkumná stanice. A celá zarostlá.', 'Vezli sem pár semínek. Teď to tu patří jim.', 'Jedno světlo ještě bliká. Haló? Nikdo.'),
    place('wreck', 'Kolonizační loď', 'Kolonizační loď. Tohle měl být něčí nový domov.', 'Rozlomilo ji to ještě ve vzduchu.', 'Nevidím ani jeden záchranný člun. Snad to stihli.')
  ] },
  { id: 'place-monument', name: 'Monumenty', kids: [
    place('circle', 'Kruh kamenů', 'Tohle žádný člověk nepostavil.', 'Svítí jen půlka kamenů. Na co čekají?', 'Nad středem mi bzučí celá loď.'),
    place('pyramid', 'Pyramida', 'Pyramida. Kolik jí je asi ještě pod zemí?', 'Ty schody jsou moc velké. Pro lidi to nebylo.', 'Uvnitř něco svítí. Radši tam nestrkám nos.'),
    place('gate', 'Brána', 'Kruh větší než celá moje základna.', 'Vypadá to jako brána. Kam asi vedla?', 'Kus jí chybí. Možná naštěstí.'),
    place('spiral', 'Spirála', 'Ta koule se ničeho nedotýká.', 'Jehly vedou dovnitř. Nebo ven?', 'Nic se v ní neodráží. Ani já.')
  ] },
  { id: 'place-enemy', name: 'Nepřátelské základny', note: 'První při nálezu, druhá, když je půlka lodí pryč, třetí po vítězství', kids: [
    place('runway', 'Letiště', 'Nepřátelské letiště. A už startují!', 'Hangáry se vyprazdňují. Dobré znamení.', 'Dráha je volná. Odsud už nikdo nevzlétne.'),
    place('pit', 'Jáma', 'Díra plná lodí. To nevypadá dobře.', 'Pořád lezou ven. Kolik jich tam ještě je?', 'Prázdno. Zbylo jen světlo na dně.'),
    place('fortress', 'Pevnost', 'Pevnost. A už o mně vědí.', 'Půlka jich je dole. Ještě vydržet.', 'Ticho. Tahle pevnost už nikoho nepošle.')
  ] },
  { id: 'place-bones', name: 'Kostry', kids: [
    place('star', 'Sedm ramen', 'Sedm ramen a uprostřed tlama. Hezké.', 'Jedno rameno má utržené. Takže něco bylo silnější.', 'Děr na oči má víc, než je slušné.'),
    place('leviathan', 'Obr', 'To jsou žebra? Vždyť pod nimi proletím!', 'Tohle kdysi dýchalo. Celé údolí naráz.', 'Co ho asi zabilo? Nechci to potkat.'),
    place('serpent', 'Had', 'Had. A neskutečně dlouhý.', 'Stočil se do klubka a už se nerozmotal.', 'Tlamu má dokořán. Proletím radši bokem.')
  ] }
] };
