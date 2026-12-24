// What the game teaches a new player, one thing at a time and only when it is of use. When each one comes and what counts as having learned it is in game/lessons.js, which has a rule for every id here.
// keys: [key, what it does, the same on a gamepad], text: a line without a key, more: a smaller line under it. steer: other keys while the ship is not steered with the mouse
// on: the screen where it is taught, the flight without it
// touch: what a touch screen shows instead, a lesson that has only keys is left out there
// The order is the order of teaching: the first one that fits is shown
export const lessons = [
  // --- In a fight, nothing else is taught there
  { id: 'reload', keys: [['C', 'PŘEBIJ', 'R3']], more: 'ZÁSOBNÍK JE PRÁZDNÝ' },
  { id: 'fire', keys: [['MEZERNÍK', 'STŘÍLEJ', 'RT']], more: 'NEBO LEVÉ TLAČÍTKO MYŠI', touch: { text: 'PRAVÝ PALEC MÍŘÍ A STŘÍLÍ' } },
  { id: 'rockets', keys: [['PRAVÉ TL. MYŠI', 'ODPAL RAKETY', 'LT']], more: 'NEBO KLÁVESA F' },
  // These two also in peace, right after the ship got the wings or engines for them
  { id: 'roll', keys: [['SHIFT + A / D', 'VÝKRUT', 'RB + STRANA']], more: 'STŘELY TĚ PŘI NĚM MINOU' },
  { id: 'loop', keys: [['SHIFT + S', 'PŮLPŘEMET', 'RB + DOLŮ']], more: 'OTOČÍŠ SE ČELEM K TOMU, KDO TĚ HONÍ' },
  // --- What cannot wait
  { id: 'sun', text: 'SLUNCE PÁLÍ, LEŤ OD NĚJ', more: 'KDYŽ SE LOĎ PŘEHŘEJE, HOŘÍ TRUP' },
  { id: 'repair', text: 'TRUP JE POŠKOZENÝ', more: 'OPRAVÍŠ HO V SÍDLE' },
  { id: 'fuel', text: 'PALIVO UBÝVÁ LETEM', more: 'DOPLNÍŠ HO V SÍDLE' },
  { id: 'cargo', text: 'NÁKLAD JE PLNÝ', more: 'DALŠÍ RUDA SE NEVEJDE, ODVEZ JI DO SÍDLA' },
  // --- From the first flight to the scanner
  { id: 'fly', keys: [['MYŠ', 'MÍŘÍŠ', 'KŘÍŽEK'], ['W', 'LETÍŠ', 'KŘÍŽEK NAHORU']], steer: [['W', 'LETÍŠ', 'KŘÍŽEK NAHORU'], ['A  D', 'ZATÁČÍŠ', 'KŘÍŽEK']], touch: { text: 'LEVÝ PALEC ŘÍDÍ LOĎ' } },
  { id: 'brake', keys: [['S', 'BRZDÍŠ', 'KŘÍŽEK DOLŮ'], ['A  D', 'UHNEŠ DO STRANY', 'KŘÍŽEK']], steer: [['S', 'BRZDÍŠ', 'KŘÍŽEK DOLŮ']], more: 'LOĎ SAMA HNED NEZASTAVÍ' },
  { id: 'seek', text: 'NAJDI KÁMEN S RUDOU', more: 'RUDA V KAMENI BAREVNĚ SVÍTÍ', touch: {} },
  { id: 'mine', keys: [['R', 'DRŽ A TĚŽ', 'LB']], more: 'ULOMENÁ RUDA K LODI PŘILETÍ SAMA', touch: { text: 'ZŮSTAŇ U KAMENE, TĚŽÍ SE SAMO' } },
  { id: 'zoom', keys: [['KOLEČKO', 'PŘIBLIŽ NEBO ODDAL']], more: 'KDYŽ ODDÁLÍŠ, UVIDÍŠ DÁL KOLEM SEBE' },
  { id: 'gather', text: 'NASBÍREJ RUDU NA SÍDLO', more: 'CO JEŠTĚ CHYBÍ, VIDÍŠ NAHOŘE UPROSTŘED', touch: {} },
  { id: 'build', keys: [['B', 'POSTAV SÍDLO', 'START']], more: 'TVOJE ZÁKLADNA: PALIVO, OPRAVY, VÝROBA', touch: { text: 'ŤUKNI NA STAVĚT A POSTAV SÍDLO' } },
  { id: 'core', on: 'build', keys: [['LEVÉ TL. MYŠI', 'POLOŽ SÍDLO']], more: 'ZELENÉ MÍSTO JE VOLNÉ, NA ČERVENÉM NĚCO PŘEKÁŽÍ', touch: { text: 'ŤUKNI NA MÍSTO A PAK JEŠTĚ JEDNOU' } },
  { id: 'outline', on: 'build', text: 'TOHLE JE ZATÍM JEN OBRYS', more: 'POSTAVÍ SE Z RUDY, KTEROU K NĚMU DOVEZEŠ', touch: {} },
  { id: 'exit', on: 'build', keys: [['B', 'KONEC STAVĚNÍ', 'START']], touch: { text: 'ZPĚT DO LETU VEDE TLAČÍTKO ZPĚT' } },
  { id: 'deliver', text: 'PŘILEŤ S RUDOU K OBRYSU', more: 'ZBLÍZKA Z LODI PŘELETÍ SAMA', touch: {} },
  { id: 'land', text: 'VLEŤ DO SÍDLA ZESPODU', more: 'STŘECHA SE OTEVŘE SAMA', touch: {} },
  { id: 'pick', on: 'dock', text: 'VYBER MÍSTNOST NEBO LOĎ', more: 'KAŽDÁ MÍSTNOST UMÍ NĚCO JINÉHO', touch: {} },
  { id: 'next', on: 'dock', text: 'DALŠÍ CÍL JE VŽDY NAHOŘE UPROSTŘED', more: 'KDYŽ NEVÍŠ, CO DÁL, PODÍVEJ SE TAM', touch: {} },
  { id: 'pin', on: 'dock', keys: [['P', 'PŘIPNI SI RECEPT']], more: 'ZA LETU PAK UVIDÍŠ, CO NA NĚJ CHYBÍ' },
  { id: 'leave', on: 'dock', keys: [['W', 'ODLEŤ', 'KŘÍŽEK NAHORU']] },
  // --- Building the base further
  { id: 'choose', on: 'build', text: 'VYBER DOLE, CO POSTAVÍŠ', more: 'NAJEĎ NA IKONU A UVIDÍŠ, K ČEMU JE A CO STOJÍ', touch: { text: 'VYBER DOLE, CO POSTAVÍŠ' } },
  { id: 'room', on: 'build', keys: [['LEVÉ TL. MYŠI', 'POLOŽ MÍSTNOST']], more: 'CHODBA K ZÁKLADNĚ SE PŘIDÁ SAMA', touch: { text: 'ŤUKNI NA MÍSTO A PAK JEŠTĚ JEDNOU' } },
  { id: 'corridor', on: 'build', text: 'KLIKNI, KDE CHODBA ZAČNE A KDE SKONČÍ', more: 'PLATÍ SE ZA KAŽDÝ DÍLEK', touch: { text: 'ŤUKNI, KDE CHODBA ZAČNE A KDE SKONČÍ' } },
  { id: 'demolish', on: 'build', text: 'ZBOURÁŠ JEN TO, NA ČEM NIC NEZÁVISÍ', more: 'ČÁST CENY SE TI VRÁTÍ', touch: {} },
  { id: 'supply', on: 'build', text: 'SKLAD SÍDLA POSÍLÁ MATERIÁL SÁM', more: 'CO JEŠTĚ CHYBÍ, VIDÍŠ NAD OBRYSEM', touch: {} },
  { id: 'camera', on: 'build', keys: [['W A S D', 'POSUŇ POHLED', 'KŘÍŽEK'], ['KOLEČKO', 'PŘIBLIŽ']] },
  { id: 'rooms', keys: [['B', 'STAV DALŠÍ MÍSTNOSTI', 'START']], more: 'JDE TO ZA LETU I Z DOKU', touch: { text: 'DALŠÍ MÍSTNOSTI: ŤUKNI NA STAVĚT' } },
  { id: 'scan', keys: [['T', 'DRŽ A SKENUJ', 'BACK']], more: 'KAMENY, PLANETY, LODĚ I ÚLOMKY PLÁNŮ' },
  { id: 'fragments', text: 'ÚLOMKY PLÁNŮ HLEDEJ VE VRACÍCH', more: 'Z ÚLOMKŮ VÝZKUMNÉ CENTRUM ZJISTÍ, JAK VĚC VYROBIT', touch: {} },
  { id: 'archive', keys: [['I', 'DATABÁZE OBJEVŮ']], more: 'VŠECHNO, CO NASKENUJEŠ, NAJDEŠ TAM' },
  // --- New abilities of the ship
  { id: 'dash', keys: [['SHIFT', 'VÝPAD', 'RB']], more: 'KDYŽ HO DRŽÍŠ, LETÍŠ NA TURBO' },
  { id: 'pulse', keys: [['Q', 'RÁZOVÁ VLNA', 'Y']], more: 'ZASÁHNE VŠECHNO KOLEM LODI' },
  { id: 'light', keys: [['V', 'RYCHLOST SVĚTLA']], more: 'NA DALEKÉ CESTY' },
  { id: 'guard', text: 'BRZDA PŘED NÁRAZEM FUNGUJE SAMA', more: 'PŘED PŘEKÁŽKOU LOĎ ZPOMALÍ', touch: {} },
  // --- What can be met on the way
  { id: 'wreck', keys: [['R', 'DRŽ A ROZEBÍREJ VRAK', 'LB']], more: 'PO REAKTORU RYCHLE ULEŤ, VYBUCHNE', touch: { text: 'ZŮSTAŇ U VRAKU, ROZEBÍRÁ SE SÁM' } },
  { id: 'trader', keys: [['F', 'PROMLUV S OBCHODNÍKEM', 'BACK']], more: 'PRODÁVÁ OZDOBY A STOPY K ÚLOMKŮM' },
  { id: 'planet', keys: [['N', 'NAVŠTIV PLANETU']], more: 'VELKÁ LOŽISKA RUDY LEŽÍ AŽ NA POVRCHU', touch: { text: 'ŤUKNUTÍM NAVŠTÍVÍŠ PLANETU' } },
  { id: 'low', keys: [['X', 'SLEŤ NÍŽ']], more: 'TĚŽIT A SKENOVAT JDE JEN NÍZKO NAD ZEMÍ', touch: { text: 'ŤUKNI NA NÍŽ' } },
  { id: 'chart', text: 'VPRAVO NAHOŘE JE MAPA PLANETY', more: 'BAREVNÉ TEČKY JSOU LOŽISKA RUDY, JSI UPROSTŘED', touch: {} },
  { id: 'zones', text: 'DÁL OD DOMOVA JE LEPŠÍ RUDA', more: 'ALE I SILNĚJŠÍ NEPŘÁTELÉ', touch: {} }
];
