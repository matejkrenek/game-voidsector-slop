// Names of things for the player in his language. Czech ones are here. Tables and sprites are named in English for the editors and that is the English name of a thing too, unless lang/en.js has a better one for the game.
// A thing that was renamed or added in an editor is shown under the name it has there
import { rowsOf, spriteOf } from 'engine';
import { language, ownName, tr } from '../lang/index.js';
import { NUMERALS, levelOf, movesOf, partOf } from '../ships/levels.js';
import { tables } from './tables.js';

const NAMES = {
  materials: { iron: 'Železo', crystal: 'Krystal', plasma: 'Plazma', dark: 'Temná hmota', titanium: 'Titan', uranium: 'Uran', gold: 'Zlato', amber: 'Krvavý jantar', heart: 'Srdce hvězdy' },
  goods: { plate: 'Plát', lens: 'Čočka', alloy: 'Slitina', cell: 'Plazmový článek', rod: 'Palivová tyč', wire: 'Zlatý vodič', fibre: 'Temné vlákno', resin: 'Jantarová pryskyřice', spark: 'Hvězdná jiskra', circuit: 'Obvod', frame: 'Rám', optics: 'Optika', reactor: 'Reaktor', processor: 'Procesor', armour: 'Pancíř', phase: 'Fázová cívka', starcore: 'Hvězdné jádro' },
  rarities: { common: 'Běžné', uncommon: 'Neobvyklé', rare: 'Vzácné', epic: 'Epické', legendary: 'Legendární' },
  ships: { arrow: 'Šíp', dart: 'Šipka', claw: 'Dráp', medium: 'Střední', hauler: 'Tahač' },
  sizes: { small: 'Lehká', middle: 'Výpravná', large: 'Kolos' },
  parts: {
    cannon: 'Kanón', twin: 'Dvojkanón', gatling: 'Gatling', rail: 'Railgun', missile: 'Střela', pod: 'Raketomet', torpedo: 'Torpédo',
    swept: 'Šípové křídlo', delta: 'Delta křídlo', forward: 'Dopředné křídlo', heavy: 'Bojové křídlo',
    cone: 'Kuželový motor', double: 'Dvojitý motor', booster: 'Posilovač', ion: 'Iontový motor', turret: 'Věžička', shield: 'Jádro štítu', radar: 'Radar', cargo: 'Nákladový box', scanner: 'Skener'
  },
  // With a numeral of the level behind them
  upgrades: { gun: 'Kanóny', rocket: 'Rakety', wing: 'Křídla', engine: 'Motory', shield: 'Štít', cargo: 'Nákladový box', scanner: 'Skener', shockwave: 'Rázová vlna', dash: 'Výpad', light: 'Rychlost světla', guard: 'Brzda před nárazem', beam: 'Těžička', magazine: 'Zásobníky' },
  weapons: { cannon: 'Kanón', twin: 'Dvojkanón', gatling: 'Gatling', rail: 'Railgun', turret: 'Věžička', missile: 'Střela', pod: 'Raketomet', torpedo: 'Torpédo' },
  blocks: { home: 'Sídlo', armory: 'Zbrojnice', garage: 'Malá garáž', tube: 'Chodba', hall: 'Dlouhá chodba', plaza: 'Křižovatka', multi: 'Víceúčelový modul', store: 'Sklad', hangar: 'Hangár', sensor: 'Senzor', lab: 'Výzkumné centrum', factory: 'Továrna', reactor: 'Skokové jádro', 'tower-gatling': 'Kulomet', 'tower-cannon': 'Dělo', 'tower-missile': 'Raketomet', 'tower-rail': 'Railgun' },
  robots: { 1: 'Robůtci', 2: 'Robůtci II', 3: 'Robůtci III' },
  sites: { ring: 'Těžební prstenec', outpost: 'Těžební stanice' },
  services: { repair: 'Oprava', fuel: 'Palivo', bullets: 'Střelivo', rockets: 'Rakety' },
  biomes: { mix: 'Modulární biom', rocks: 'Pole asteroidů', garden: 'Galaktická zahrada', scrap: 'Titanový pás', fallout: 'Radioaktivní mračno', vein: 'Zlatá žíla', graveyard: 'Hřbitov planet', cradle: 'Kolébka hvězd' },
  zones: { 1: 'Domov', 2: 'Pole asteroidů', 3: 'Titanový pás', 4: 'Radioaktivní mrak', 5: 'Hřbitov planet', 6: 'Kolébka hvězd' },
  landmarks: { freighter: 'Nákladní loď', garden: 'Výzkumná stanice', wreck: 'Kolonizační loď', circle: 'Kruh kamenů', pyramid: 'Pyramida', gate: 'Brána', spiral: 'Spirála', runway: 'Letiště', pit: 'Jáma', fortress: 'Pevnost', star: 'Sedm ramen', leviathan: 'Obr', serpent: 'Had' },
  suns: { ember: 'Výheň', king: 'Rudý král', lady: 'Bílá paní', sister: 'Modrá sestra', venom: 'Jedovaté slunce', eclipse: 'Černé slunce', cinder: 'Dohasínající' },
  planets: { jupiter: 'Jupiter', moon: 'Měsíc', forest: 'Lesní planeta', ice: 'Ledová planeta', lava: 'Lávová planeta', desert: 'Pouštní planeta', giant: 'Obr s prstencem', metal: 'Kovová planeta', toxic: 'Toxická planeta', golden: 'Zlatá planeta', shattered: 'Rozlomená planeta', 'dead-star': 'Mrtvá hvězda', coral: 'Korálová planeta', lagoon: 'Laguna', amethyst: 'Ametystová planeta', honey: 'Medová planeta', mint: 'Mátová planeta', 'hive-world': 'Planeta Úl', 'foundry-world': 'Planeta Slévárna', 'leviathan-world': 'Planeta Hlubina', 'cathedral-world': 'Planeta Chrám', 'twin-world': 'Zrcadlová planeta' },
  enemies: { mite: 'Roztoč', tick: 'Klíště', needle: 'Jehla', moth: 'Můra', shard: 'Střep', fang: 'Tesák', crab: 'Krab', scythe: 'Kosa', lancer: 'Kopiník', brute: 'Hromotluk', hive: 'Královna úlu', leviathan: 'Leviatan', foundry: 'Slévárna nula', cathedral: 'Katedrála', star: 'Poslední hvězda', twin: 'Dvojník' },
  blasts: { burst: 'Výbuch', chain: 'Řetěz výbuchů', core: 'Kolaps reaktoru', split: 'Rozlomení', tumble: 'Neřízený pád', dust: 'Rozpad na prach' },
  jumps: { lines: 'Hvězdné čáry', tunnel: 'Červí díra', bubble: 'Ohnutý prostor', grid: 'Mřížka', comet: 'Kometa' },
  merchants: { cosmic: 'Obyčejný obchodník', xmas: 'Vánoční obchodník', homie: 'Homie obchodník' },
  decorations: {
    hat: 'Santova čepice', antlers: 'Parohy', nose: 'Červený nos', wreath: 'Věnec', star: 'Hvězda', gifts: 'Dárky', bauble: 'Baňky', cane: 'Lízátka', bell: 'Zvonky', party: 'Barevná světýlka', warm: 'Teplá světýlka',
    tree: 'Vánoční stromek', snowman: 'Sněhulák', bigwreath: 'Velký věnec', bigstar: 'Velká hvězda', pile: 'Hromada dárků', candle: 'Svíčky', bigcane: 'Velká lízátka', garland: 'Barevná girlanda', candlelit: 'Teplá girlanda', snow: 'Sníh',
    antennae: 'Mimozemská tykadla', eye: 'Třetí oko', planet: 'Planeta s prstencem', hole: 'Kapesní černá díra', saucer: 'Talíř na hraní', comet: 'Komety', shard: 'Měsíční krystaly', stardust: 'Hvězdný prach', nebula: 'Světla mlhoviny',
    gnome: 'Astrotrpaslík', flamingo: 'Vesmírný plameňák', lava: 'Lávová lampa', galaxy: 'Galaxie ve sklenici', tentacle: 'Chapadlo v květináči', torch: 'Plazmové pochodně', monolith: 'Monolity', aurora: 'Girlanda z polární záře', runway: 'Přistávací světla', night: 'Hvězdné střechy', dust: 'Měsíční prach',
    lock: 'Kubánský řetěz', medal: 'Řetěz s dolarem', gem: 'Diamantový řetěz', cap: 'Kšiltovka', shades: 'Zlaté brýle', grill: 'Zlatý grillz', crown: 'Koruna', boombox: 'Boombox', rim: 'Chromová kola', dollar: 'Dolary', underglow: 'Podsvícení', ice: 'Samý diamant',
    stack: 'Věž repráků', bust: 'Zlatý homie', disco: 'Diskokoule', neon: 'Neonový dolar', sub: 'Subwoofery', bars: 'Zlaté cihly', links: 'Obří zlatý řetěz', strip: 'Fialový neon', ingot: 'Zlaté střechy', spray: 'Střechy s graffiti'
  },
  abilities: { shockwave: 'Rázová vlna', light: 'Rychlost světla', guard: 'Brzda před nárazem' },
  moves: { roll: 'Výkrut', dash: 'Výpad', loop: 'Půlpřemet' },
  // Situations of the music (sound/music.js), chosen in the debug menu
  music: {
    menu: 'Menu', exile: 'Úvod', ending: 'Závěr', dock: 'Mapa', drift: 'Průzkum', mourning: 'Po popravě', fight: 'Boj', storm: 'Nabíjení pohonu', light: 'Rychlost světla', arrival: 'Rychlost světla: přílet', mining: 'Těžba', boss: 'Boss', shop: 'Obchod', docked: 'V doku', upgrade: 'Vylepšení', deep: 'Hluboký vesmír',
    'boss-hive': 'Královna úlu', 'boss-leviathan': 'Leviatan', 'boss-foundry': 'Slévárna nula', 'boss-cathedral': 'Katedrála', 'boss-twin': 'Dvojče', 'boss-star': 'Poslední hvězda',
    betrayal: 'Poprava: řada', requiem: 'Poprava: kruh', mercy: 'Poprava: útěk', march: 'Poprava: ulička', descent: 'Poprava: nálet', blackout: 'Výpadek energie', rescue: 'Záchrana', limbo: 'Ztracená loď'
  }
};
const KINDS = { gun: 'Kanóny', rocket: 'Rakety', wing: 'Křídla', engine: 'Motory', extra: 'Vybavení', scanner: 'Skener' };
const PLACES = { nose: 'Nos', top: 'Hřbet', wing: 'Konce křídel', chain: 'Řetěz', around: 'Kolem lodi', module: 'Na modul', gate: 'U brány', walls: 'Podél zdí', roof: 'Střechy' };
// Kinds of parts, as the name over a group of them, and places of decorations, as the name over the goods that belong there
export const kindName = id => tr(KINDS[id]), placeName = id => tr(PLACES[id]);
// Mounts of ships by their English name
const MOUNTS = { 'Added deck': 'Přídavná paluba', 'Added mount': 'Přídavný úchyt', 'Back deck': 'Zadní paluba', Back: 'Záď', 'Claw gun': 'Zbraň v drápu', Engine: 'Motor', 'Side engine': 'Boční motor', 'Front deck': 'Přední paluba', 'Side gun': 'Boční zbraň', 'Main engine': 'Hlavní motor', 'Inner mount': 'Vnitřní úchyt', 'Middle mount': 'Střední úchyt', 'Outer mount': 'Vnější úchyt', 'Under wing': 'Pod křídlem', 'Middle deck': 'Střední paluba', 'Nose gun': 'Zbraň v nose', Scanner: 'Skener', 'Side mount': 'Boční úchyt', 'Wing tip': 'Konec křídla', Top: 'Hřbet', Wing: 'Křídlo' };

// The name of a row { id, name } of a table or a list above
export function nameOf(table, row) {
  if (table === 'upgrades' && row?.of) return upgradeName(row.of, Number(row.level));
  const was = tables.find(t => t.id === table)?.rows.find(r => r.id === row?.id);
  if (was && was.name !== row.name) return row.name;
  return ownName(table, row?.id) ?? (language.tables && was ? was.name : tr(NAMES[table]?.[row?.id] ?? row?.name));
}
// A modular biome is named after its modules: how space looks there (for a noun of each gender, the third one for neuter and plural too), what kind of place it is and what is in it
const LOOKS = { polar: ['Polární', 'Polární', 'Polární'], violet: ['Fialový', 'Fialová', 'Fialové'], rose: ['Růžový', 'Růžová', 'Růžové'], storm: ['Bouřlivý', 'Bouřlivá', 'Bouřlivé'], steel: ['Ocelový', 'Ocelová', 'Ocelové'], acid: ['Zelený', 'Zelená', 'Zelené'], amber: ['Zlatavý', 'Zlatavá', 'Zlatavé'], inferno: ['Rudý', 'Rudá', 'Rudé'], rainbow: ['Duhový', 'Duhová', 'Duhové'], newborn: ['Tyrkysový', 'Tyrkysová', 'Tyrkysové'] };
const GROUNDS = { deep: ['hlubina', 1], belt: ['pás', 0], whirl: ['vír', 0], cliffs: ['útesy', 2], maze: ['bludiště', 2], isles: ['souostroví', 2] };
const RICHES = { iron: 'železa', crystal: 'krystalů', titanium: 'titanu', plasma: 'plazmy', uranium: 'uranu', gold: 'zlata', dark: 'temné hmoty', amber: 'krvavého jantaru', heart: 'hvězdných srdcí' };
export function biomeName(row) {
  if (!row.parts) return nameOf('biomes', row);
  if (language.tables) return row.name;
  const [look, ground, riches] = row.parts.map(m => m.id.split('-')[1]), known = LOOKS[look] && GROUNDS[ground] && RICHES[riches];
  return known ? `${LOOKS[look][GROUNDS[ground][1]]} ${GROUNDS[ground][0]} ${RICHES[riches]}` : row.name;
}
// What a room of the base is for, by its role. The core has none
const ROOMS = {
  '': 'Srdce základny. Dok, sklad materiálu, výroba skeneru a robůtci.', armory: 'Osazuje loď zbraněmi a doplňuje střelivo a rakety.', hangar: 'Opravuje loď, doplňuje palivo a vylepšuje ji.', storage: 'Přidá místo na materiál v základně.', sensor: 'Hledá v okolí suroviny a signály blueprintů.',
  research: 'Zkoumá nalezené blueprinty, pak je můžeš stavět.', factory: 'Zpracuje rudu na fabrikáty a z nich dělá polotovary.', turret: 'Sama střílí na nepřátele v dosahu.', multi: 'Jen na parádu, nic nedělá.', drive: 'Cesta domů. Každá etapa chce jeden střep.', corridor: 'Spojuje místnosti se základnou.'
}, SITES = { ring: 'Těží rudu z planety a vozí ji do základny.', outpost: 'Těží asteroidy v okolí a vozí rudu do základny.' };
export const roomHelp = row => tr(SITES[row?.id] ?? ROOMS[row?.role ?? '']);
export const rarityName = id => { const row = rowsOf('rarities').find(r => r.id === id); return row ? nameOf('rarities', row) : ''; };
export const named = (table, rows) => rows.map(r => ({ ...r, name: nameOf(table, r) }));
// The name of a part of a ship by the id of its sprite. One drawn in the editor may have no row
export function partName(id) { const plain = partOf(id), level = levelOf(id), row = rowsOf('parts').find(r => r.part === plain); return (row ? nameOf('parts', row) : spriteOf(plain)?.name ?? '') + (level > 1 ? ' ' + NUMERALS[level] : ''); }
// What a level of a part teaches the ship: 'Naučí výkrut', undefined = nothing
export const teaches = (line, level) => { const all = movesOf(line, level); return all.length ? tr('Naučí {0}', all.map(r => nameOf('moves', r).toLowerCase()).join(', ')) : undefined; };
// What a row of Upgrades is called: 'Kanóny II'
export const upgradeName = (of, level) => lineName(of) + ' ' + NUMERALS[level];
const lineName = of => ownName('upgrades', of) ?? tr(NAMES.upgrades[of] ?? of);
export const mountName = name => language.tables ? name : tr(MOUNTS[name] ?? name);
// The blueprint of a turret, so that it is not taken for a weapon of the ship
export const turretName = name => tr('Tureta {0}', name.toLowerCase());
// A mining site remembers the name of its planet as it was when the site was built
export const siteName = ({ kind, name }) => kind === 'ring' ? nameOf('planets', rowsOf('planets').find(r => r.name === name) ?? { name }) : nameOf('sites', rowsOf('sites').find(r => r.id === 'outpost') ?? { id: 'outpost' });
// The same name in the language that is on now, for names that were kept when another one was: what a pinned recipe is called ('Kanóny II', 'Tureta kulomet', 'Obvod 2')
export function renamed(name) {
  const all = language.each(() => [
    ...tables.flatMap(t => t.rows.map(r => nameOf(t.id, r))), ...Object.keys(NAMES.upgrades).map(lineName), ...Object.keys(NAMES.robots).map(id => tr(NAMES.robots[id])),
    ...tables.find(t => t.id === 'blocks').rows.map(r => turretName(nameOf('blocks', r)))
  ]);
  const now = language.each(id => id).indexOf(language.id), find = text => { for (const list of all) { const i = list.indexOf(text); if (i >= 0) return all[now][i]; } };
  const [, stem, level] = name.match(/^(.*?)( I+| \d+)$/) ?? [];
  return find(name) ?? (stem && find(stem) ? find(stem) + level : name);
}
