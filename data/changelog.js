// Versions of the game and what is new in each, for the player, the newest first. The first one is the version of the game: the main menu shows it and the screen Changes lists them all (ui/changes.js).
// Every change that a player can notice belongs here, the rule is in AGENTS.md. Texts are Czech, their English is in lang/en-changes.js. After a change run `npm run changelog`
export default [
  { version: '0.16.2', date: '2026-12-25', changes: [
    'Zvuk nezmlkne, ani když je najednou otevřeno víc her, a když vypadne, sám se vrátí'
  ] },
  { version: '0.16.1', date: '2026-12-24', changes: [
    'Na webu a v aplikaci je jen samotná hra bez vývojářských nástrojů a stahuje se o něco méně dat'
  ] },
  { version: '0.16.0', date: '2026-12-24', changes: [
    'Nové načítání: paprsek kreslí logo hry podle toho, kolik už je staženo, a plynule přejde do hry'
  ] },
  { version: '0.15.2', date: '2026-12-24', changes: [
    'Zvuk a hudba hrají hned po spuštění bez kliknutí, v aplikaci vždy a na webu všude, kde to prohlížeč dovolí'
  ] },
  { version: '0.15.1', date: '2026-12-24', changes: [
    'Na webu se hra stahuje v méně souborech a při načítání ukazuje, že se načítá'
  ] },
  { version: '0.15.0', date: '2026-12-24', changes: [
    'V hlavním menu vedle verze je zpětná vazba: ohodnoť hru, napiš názor nebo nahlas chybu',
    'Po splněném cíli se hra občas zeptá na tři krátké otázky, jdou odmítnout'
  ] },
  { version: '0.14.2', date: '2026-12-24', changes: [
    'V otázce na posílání postupu je Povolit vpravo'
  ] },
  { version: '0.14.1', date: '2026-12-24', changes: [
    'Verze v hlavním menu je bez zeleného okraje'
  ] },
  { version: '0.14.0', date: '2026-12-24', changes: [
    'Hlavní menu ukazuje verzi hry a po kliknutí seznam všech změn',
    'Hra se zeptá, jestli smí posílat, kam ses dostal, a v nastavení se to dá změnit'
  ] },
  { version: '0.13.0', date: '2026-12-24', changes: [
    'Hra umí anglicky i česky, jazyk se přepíná v nastavení',
    'Mapa planety ukazuje směr k místu, které jsi ještě nenašel',
    'Pilot řekne, že na planetě něco je a kde to hledat',
    'Nové titulky a nové logo před hrou'
  ] },
  { version: '0.12.0', date: '2026-12-24', changes: [
    'Vraky se dají rozebírat těžičkou II',
    'Na planetách jsou místa, která stojí za nalezení, každé je ve světě jen jednou',
    'Vylepšení místnosti vždy řekne, co přinese',
    'Připnuté recepty jdou sundat přímo za letu'
  ] },
  { version: '0.11.0', date: '2026-12-24', changes: [
    'Nápověda pro nové hráče, i pro stavění základny',
    'Kamera se za letu přibližuje a oddaluje kolečkem nebo klávesami + a -',
    'Mapa planety při letu nad jejím povrchem',
    'Značky kolem lodi ukazují cestu k základně, obchodníkovi, rudě, úlomkům a slunci',
    'Těžba, skenování, obchod a rozhovor se nabízejí uprostřed obrazovky',
    'Současný cíl je nahoře uprostřed',
    'Oranžové značky na místnostech základny, kde na tebe něco čeká',
    'Výkrut potřebuje lepší křídla a půlpřemet lepší motory',
    'Ruda na planetách leží ve velkých ložiscích',
    'Náklad zničené lodi zůstane ve vesmíru a dá se pro něj vrátit'
  ] },
  { version: '0.10.0', date: '2026-12-23', changes: [
    'Hra se dá hrát na webu',
    'Hra jako aplikace pro Windows a Linux',
    'Konec záseků za letu, v boji a při startu',
    'Přepínač celé obrazovky v hlavním menu',
    'Opravený výkrut a půlpřemet'
  ] },
  { version: '0.9.0', date: '2026-12-23', changes: [
    'Šest pásem vesmíru kolem startu, čím dál, tím nebezpečnější',
    'Skokový pohon, pět střepů a konec hry',
    'Pět strážců s vlastními arénami na planetách: Královna úlu, Slévárna nula, Leviatan, Katedrála a Dvojník',
    'Velká ložiska surovin na planetách'
  ] },
  { version: '0.8.0', date: '2026-12-23', changes: [
    'Recepty se dají připnout, aby byly vidět za letu',
    'Hra radí, co dělat dál',
    'Obchodníci mají pokaždé jiné zboží a chtějí za něj něco jiného',
    'Základna může mít víc továren a vyrábět pořád',
    'Dvakrát víc paliva, dok loď zdarma opraví a natankuje do poloviny'
  ] },
  { version: '0.7.0', date: '2026-12-23', changes: [
    'Nová hra začíná rovnou za letu, s holou lodí, a schopnosti se získávají jedna po druhé',
    'Plány, skener a výzkumné centrum',
    'Úlomky plánů leží ve vracích, stanicích a geodách',
    'Úrovně dílů a schopností, silnější motory zrychlí loď',
    'Továrna dělá z rudy součástky, za které se staví',
    'Databáze všeho, co jsi objevil',
    'Základna se staví vlastníma rukama, robůtci jsou její vylepšení',
    'Díly se dají z lodi sundat a část ceny se vrátí',
    'Bez paliva jde loď odpálit'
  ] },
  { version: '0.6.0', date: '2026-12-23', changes: [
    'Turety, senzor a úrovně místností základny',
    'Tři velikosti lodí',
    'Biomy, od pole plného asteroidů po Galaktickou zahradu',
    'Nepřátelské outposty a základny, které rostou z rudy',
    'Slunce s planetami na oběžných drahách a žárem, který pálí loď',
    'Přistání na planetách a let nad jejich povrchem',
    'Nové materiály a planety, některé hodně vzácné',
    'Brzda před nárazem, která rychlou loď včas zpomalí',
    'Lodě vybuchují šesti způsoby a rychlost světla má pět podob',
    'Za hlavním menu je vidět uložená hra'
  ] },
  { version: '0.5.0', date: '2026-12-23', changes: [
    'Obchodníci tří druhů s ozdobami na loď a základnu',
    'Těžební prstence, vlastní outposty a chodby',
    'Stavění s paletou ikonek a bourání',
    'Loď se řídí myší, klávesy jdou zapnout v nastavení',
    'Malí nepřátelé sami létají, bojují a těží',
    'Hudba se mění podle toho, co se děje',
    'Celá hra je česky'
  ] },
  { version: '0.4.0', date: '2026-12-23', changes: [
    'Základna s dokem, hangárem, sklady a místnostmi',
    'Díly a zbraně lodi se kupují v doku',
    'Logo studia, úvodní film, ukládání a Pokračovat',
    'Nárazy poškodí loď a můžou jí vypnout proud',
    'Robůtci odtáhnou loď bez paliva a staví základnu',
    'Zrychlení motory a rychlost světla',
    'Menu ve hře, přehled ovládání, statistiky a tvůrci'
  ] },
  { version: '0.3.0', date: '2026-12-23', changes: [
    'Těžba asteroidů a planetek paprskem',
    'Nepřátelé, kteří střílí zpátky',
    'Loď má váhu, trup, palivo, náboje a náklad',
    'Spojenci, kteří létají s tebou a povídají si ve vysílačce',
    'Piloty jde naverbovat, nebo popravit'
  ] },
  { version: '0.2.0', date: '2026-12-23', changes: [
    'Nekonečný vesmír s polárními zářemi, galaxiemi a mlhovinami',
    'Živý vesmír za hlavním menu',
    'Výkrut, výpad a půlpřemet',
    'Efekty a zvuky motorů, zbraní a rázové vlny',
    'Asteroidy, planetky a první nepřátelské lodě'
  ] },
  { version: '0.1.0', date: '2026-12-22', changes: [
    'První lodě v pixel artu, skládané z dílů',
    'Rozhraní ve stylu starého zeleného monitoru',
    'Hudba do menu, letu, boje a k bossům'
  ] }
];
