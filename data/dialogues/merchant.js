// What merchants say (game/merchants.js, game/trade.js). One child for each of them, id = that of data/merchants.js. lines: one is said at random, asks: what the player can ask, to any depth, do: what the game does after the answer. Ids must not change.
// <id>-hail: heard when one arrives, <id>-idle: said by themselves, <id>-talk: the talk, -wants: right after its first line, what they want to be paid with, -thanks: something was bought, -trail: a trail to a fragment of a blueprint was bought, -poor: the player cannot pay, -bye: the end.
// The game fills in {where} (na severovýchod…), {far} (a number, as in the HUD) and {what} (a material, always in the nominative: železo, temná hmota). <id>-ore is offered only with something to mine nearby and <id>-home only when the base stands
export default { id: 'merchant', name: 'Merchants', kids: [
  { id: 'zib', name: 'Zib', kids: [
    { id: 'zib-hail', name: 'Arriving', note: 'Heard when they come out of light speed. {where} = the direction, such as na severovýchod', lines: [
      'Zdravím, místní formo života. Zib je {where} od tebe a má naprosto normální zboží.',
      'Tady standardní obchodník, {where} od tebe. Zůstaň prosím taky standardní.',
      'Tady Zib, {where} od tebe. Vezu zahradní trpaslíky z devíti galaxií. Osm z nich vývoz schválilo.'
    ] },
    { id: 'zib-idle', name: 'On the radio', lines: [
      'V mojí galaxii má každý u dveří plameňáka. Odhání ostatní plameňáky.',
      'Zákazník se ptal, jestli je ta černá díra pravá. Řekl jsem, že ano. Chtěl k ní tašku. Taška už není.',
      'Jsem velice obyčejný obchodník. Moje matka je obyčejná. Všechny čtyři.',
      'Trpaslík se nehýbe, když se na něj díváš. Tak to má být.',
      'Ochutnal jsem ten váš lidský čaj. Už jsem viděl číslo sedm.',
      'Lávové lampy jsou ve dvou galaxiích zakázané. Prodávám je jenom v těch ostatních.',
      'Můj talíř nemá předek. Ze slušnosti jsem jeden vybral.',
      'Ráno jsem si přepočítal oči. Stejně jako včera. Dobrý den.',
      'Nekrmte prosím to chapadlo. Je v práci.',
      'Všechno je to hromadná výroba. Ta hromada byla dost překvapená.'
    ] },
    { id: 'zib-wants', name: 'The main currency', note: 'Said right after the first line of the talk. {what} = the material most prices are in, always as železo, krystal', lines: [
      'Dnešní platidlo je {what}. Včerejší jsem snědl.',
      'Měna dne: {what}. Rozhodla o tom tykadla.'
    ] },
    { id: 'zib-thanks', name: 'Something was bought', lines: [
      'Klasika! Má to v každé domácnosti. V každé tam, odkud jsem.',
      'Prodáno. Záruka platí jenom v téhle dimenzi.',
      'Nádhera. V doku ti to připevní. Kdyby to bručelo, bruč taky.'
    ] },
    { id: 'zib-trail', name: 'A trail was bought', note: 'The way to a fragment of a blueprint. {where} = the direction, {far} = how far', lines: [
      'Úlomek leží {where} odsud, vzdálenost {far}. Moje tykadla ho cítí. Voní jako spálený toustovač.',
      'Prodáno. Leť {where}, je to {far}. Když tam nebude, je v jiném vesmíru a to nereklamuju.'
    ] },
    { id: 'zib-poor', name: 'The player cannot pay', lines: [
      'Chybí ti hmota. U malých forem života je to běžné.',
      'Cenu určují fyzikální zákony. Ptal jsem se. Neustoupily.'
    ] },
    { id: 'zib-bye', name: 'Goodbye', lines: [
      'Sbohem. Zalévej trpaslíka.',
      'Nashledanou, místní formo života. Zůstaň obyčejná.'
    ] },
    { id: 'zib-talk', name: 'Talk', lines: [
      'Vítej v normálním obchodě. Tuhle větu jsem si nacvičil.',
      'Jen dál, jen dál. Všechny velikosti jsou přibližné a já taky.',
      'Á, zákazník se dvěma očima. Klasika. Klasiku mám rád.'
    ], asks: [
      { id: 'zib-ore', ask: 'Neviděl jsi nějakou dobrou rudu?', note: 'Offered with something to mine nearby. {what} = the material, always as železo, krystal, {where} = the direction, {far} = how far', lines: ['Moje tykadla hlásí {where} odsud tohle: {what}, zhruba {far}. Taky hlásí polévku. Polévky si nevšímej.', 'Něco odpočívá {where} odsud, vzdálenost {far}. Je to {what}. Ještě neví, že je ruda.'] },
      { id: 'zib-home', ask: 'Kudy na moji základnu?', note: 'Offered when the base stands. {where} = the direction, {far} = how far', lines: ['Tvoje hnízdo je {where} odsud, vzdálenost {far}. Nemá plameňáka. Dělá mi to starost.', 'Leť {where}, je to {far}. Prozkoumal jsem ji. Stavebně v pořádku, dekorativně prázdná.'] },
      { id: 'zib-from', ask: 'Odkud jsi?', lines: ['Devátá galaxie vlevo. Nemůžeš ji minout. Já ji cestou zpátky minul.', 'Z místa se šesti slunci a jedním stínem. Střídáme se v něm.'] },
      { id: 'zib-back', ask: 'Vede odsud cesta domů?', lines: ['Ano. Trvá čtyři miliardy let, ale je tam hezký výhled.', 'Mám mapu. Je to mapa jiného vesmíru, ale moc dobrá.'] },
      { id: 'zib-doubles', ask: 'Nepotkal jsi mého dvojníka?', lines: ['Vy mi připadáte všichni stejní. Takže ano. Neustále.', 'Já potkal svého. Na víkend jsme splynuli. Bylo to moc Ziba.'] },
      { id: 'zib-gnome', ask: 'K čemu je trpaslík?', lines: ['Hlídá zahradu. Když žádnou nemáš, hlídá tu představu.', 'To nikdo neví. Proto ho mají v každé galaxii.'] },
      { id: 'zib-danger', ask: 'Komu se mám vyhnout?', lines: ['Dvojčeti. Koupilo si ode mě jedno zrcadlo a od té doby se zlobí.', 'Všemu, co je větší než měsíc a blíží se to k tobě. To je obecná rada.'] },
      { id: 'zib-alone', ask: 'Není ti tu smutno?', lines: ['O hlavu se dělím se třemi názory. Je tam celkem živo.', 'Mám chapadlo. Hrajeme karty. Podvádí.'] },
      { id: 'zib-ship', ask: 'V čem to létáš?', lines: ['Rodinný talíř. Malá spotřeba a výhled na všechny strany.', 'Nejběžnější model, co existuje. Vážně jsi ho nikdy neviděl? Dívej se víc nahoru.'] },
      { id: 'zib-advice', ask: 'Poradíš mi něco?', lines: ['Nikdy se neotáčej zády ke kapesní černé díře. Ona žádná záda nemá, takže je to neslušné.', 'Když se ztratíš, leť do kruhu. Budeš pořád ztracený, ale sebejistě.'] }
    ] }
  ] },
  { id: 'osso', name: 'Osso', kids: [
    { id: 'osso-hail', name: 'Arriving', note: 'Heard when they come out of light speed. {where} = the direction, such as na severovýchod', lines: [
      'Ossova karavana, zrovna {where} od tebe. Všechno sváteční, nic kradené. Většinou.',
      'Ahoj, malá lodi! Tady velká loď, {where} od tebe. Pojď blíž a ozvi se, mám baňky.',
      'Obchodník Osso, {where} od tebe. Pro zákazníky brzdím.'
    ] },
    { id: 'osso-idle', name: 'On the radio', lines: [
      'Někdo tu prý tvrdí, že mu dlužím palivové čerpadlo. Lež. Dlužím mu dvě.',
      'Dírou jsem proletěl se čtyřmi sty bednami Vánoc. Nikdo tu o nich neslyšel. Čistý trh!',
      'V mojí galaxii teď sněží. Tady nic nepadá. Všechno se jen vznáší a kouká na tebe.',
      'Kontejner svíček je pořád kontejner ohně, říkávala moje matka.',
      'Do těžařské kolonie jsem prodal sněhuláka. Zkoušeli ho přetavit.',
      'Třetí bedna vlevo si zase brouká koledy. Tu bednu neprodávám.',
      'Víš, co pilot potřebuje? Zbraně, to jo. Ale taky čepici.',
      'Jen tudy projíždím. Už jedenáct let jen projíždím.',
      'Když světýlka bliknou dvakrát, je to normální. Když třikrát, hoď je po někom.',
      'Královna úlu si jednou koupila věnec. Moc zdvořilá. Fakturu snědla.'
    ] },
    { id: 'osso-wants', name: 'The main currency', note: 'Said right after the first line of the talk. {what} = the material most prices are in, always as železo, krystal', lines: [
      'Dneska u mě platí hlavně {what}. Kurz jsem určil sám, takže je poctivý.',
      'Měna dne: {what}. Příště zase něco jiného.'
    ] },
    { id: 'osso-thanks', name: 'Something was bought', lines: [
      'Prodáno! Nos to ve zdraví. Nebo s tím stylově havaruj.',
      'Vynikající vkus. Mizerné smlouvání. Můj nejoblíbenější druh zákazníka.',
      'Je to tvoje! V doku ti to nasadí. Já jen prodávám, po křídlech nelezu.'
    ] },
    { id: 'osso-trail', name: 'A trail was bought', note: 'The way to a fragment of a blueprint. {where} = the direction, {far} = how far', lines: [
      'Leť {where}, je to {far}. Viděl jsem to z karavany. Zvednout jsem to nemohl, mám plno baněk.',
      'Tady máš stopu: {where} odsud, vzdálenost {far}. A ode mě to nemáš.'
    ] },
    { id: 'osso-poor', name: 'The player cannot pay', lines: [
      'Kapsy ti zejí prázdnotou, příteli. Něco vykopej a vrať se.',
      'Za tohle ti můžu prodat tak prázdnou krabici.'
    ] },
    { id: 'osso-bye', name: 'Goodbye', lines: [
      'Šťastnou cestu! Řekni ostatním, že Osso má baňky!',
      'Leť, leť. A pozor na moje bedny.'
    ] },
    { id: 'osso-talk', name: 'Talk', lines: [
      'Á, zákazník! Nebo pirát. Tváříš se jako zákazník. Pojď se podívat.',
      'Vítej, vítej! Sahej na všechno. Jestli něco upadne, bylo to uvolněné už předtím.',
      'To jsi zase ty? Nebo někdo, kdo tak vypadá. V téhle galaxii člověk neví. Sleva pro oba!'
    ], asks: [
      { id: 'osso-ore', ask: 'Neviděl jsi nějakou dobrou rudu?', note: 'Offered with something to mine nearby. {what} = the material, always as železo, krystal, {where} = the direction, {far} = how far', lines: ['Leť {where}, tak {far} odsud. Je tam {what}. Kopal bych sám, ale podívej se na tyhle ruce.', 'Cukla mi váha, když jsem letěl {where} odsud. Je tam {what}, vzdálenost {far}. Zadarmo. Pro tentokrát.'] },
      { id: 'osso-home', ask: 'Kudy na moji základnu?', note: 'Offered when the base stands. {where} = the direction, {far} = how far', lines: ['Ta lampička {where} odsud, vzdálenost {far}? Ta je myslím tvoje. Girlanda by jí slušela.', 'Leť {where}, je to {far}. Málem jsem na ní zaparkoval.'] },
      { id: 'osso-from', ask: 'Odkud jsi?', lines: ['Z Port Lanterny. Dva měsíce, jeden trh, žádné parkování. Na zdejších mapách není. Hledal jsem.', 'Z druhé strany díry. Jako ty, řekl bych. Máš stejně unavené oči.'] },
      { id: 'osso-back', ask: 'Vede odsud cesta domů?', lines: ['Kdyby vedla cesta zpátky, už na ní vybírám mýto.', 'Díra bere, příteli. Že by vracela drobné, to jsem ještě neviděl.'] },
      { id: 'osso-doubles', ask: 'Nepotkal jsi mého dvojníka?', lines: ['Minulý týden. Lepší způsoby, horší loď. Nic si nekoupil.', 'Každý je tu jednou navíc. Ten můj prodává deštníky. Ve vesmíru! Ta ostuda.'] },
      { id: 'osso-christmas', ask: 'Co jsou Vánoce?', lines: ['Navěsíš všude světýlka a tři dny jsi na lidi hodný. Pak ta světýlka prodáš.', 'Svátek. Rozdáváš věci, které sis chtěl nechat. Hrůza pro kapsu, nádhera pro obchod.'] },
      { id: 'osso-danger', ask: 'Komu se mám vyhnout?', lines: ['Červeným lodím. Když je to červené a není to baňka, otoč se.', 'Slévárna nula nesmlouvá. Vyhni se každému, kdo nesmlouvá.'] },
      { id: 'osso-alone', ask: 'Není ti tu smutno?', lines: ['Smutno? Mám v nákladu čtyřicet sněhuláků. Skvěle umí poslouchat.', 'Občas. Pak rozsvítím světýlka a přejde to. Většinou.'] },
      { id: 'osso-ship', ask: 'V čem to létáš?', lines: ['V Karavaně! Půlka je loď a půlka zboží. Neptej se prosím která.', 'Je to nákladní bárka. Má dvě rychlosti: pomalu a ve slevě.'] },
      { id: 'osso-advice', ask: 'Poradíš mi něco?', lines: ['Nikdy ode mě nekupuj kompas. Zbytek je v pořádku.', 'Před bojem vylož náklad. Mrtvým je železo k ničemu.'] }
    ] }
  ] },
  { id: 'quill', name: 'Teta Quill', kids: [
    { id: 'quill-hail', name: 'Arriving', note: 'Heard when they come out of light speed. {where} = the direction, such as na severovýchod', lines: [
      'Konvice už se vaří, zlatíčko. Jsem {where} od tebe, ta kulatá s kopulí.',
      'Tady teta Quill, {where} od tebe. Vypadáš promrzle. Pojď se podívat na něco hezkého.',
      'Júhů! Jsem {where} od tebe, zlatíčko. Nestřílej, zrovna jsem utřela prach.'
    ] },
    { id: 'quill-idle', name: 'On the radio', lines: [
      'Pletu si v pásech asteroidů. Zahřeje to ruce a zmate piráty.',
      'Všichni přiletí s křikem a střelbou a všichni odletí s malým zvonečkem.',
      'Moje čajovna bývala na planetě, zlatíčko. Planetu přestěhovali. Nikdo nenechal vzkaz.',
      'Pověsila jsem na přechodovou komoru věnec a přestala vrzat. Mysli si o tom, co chceš.',
      'Jsi moc hubený. To v nákladu nemáš polévku? Ty tam máš jenom železo, viď.',
      'Když jsem byla malá, zdobili jsme komety. Vracely se každých sedmdesát let a pořád to měly na sobě.',
      'Katedrála touhle dobou zpívá trochu falešně. Už jsem jim psala.',
      'Na ty červené si dávej pozor, zlatíčko. Těm nikdy nikdo nic neupletl.',
      'Mně se tu líbí. Hvězdy jsou divné, ale cukr je stejný.',
      'Světlo v okně, nic víc domov není. A okno se dá přidělat na cokoli.'
    ] },
    { id: 'quill-wants', name: 'The main currency', note: 'Said right after the first line of the talk. {what} = the material most prices are in, always as železo, krystal', lines: [
      'Do kasičky se mi teď hodí hlavně {what}, zlatíčko.',
      'Dneska sbírám tohle, zlatíčko: {what}.'
    ] },
    { id: 'quill-thanks', name: 'Something was bought', lines: [
      'Jé, to ti bude moc slušet. Řekni v doku, ať to pověsí pořádně.',
      'Krásný výběr, zlatíčko. Přibalila jsem ti sušenku.',
      'Tak. Teď bude mít někdo radost, že letíš.'
    ] },
    { id: 'quill-trail', name: 'A trail was bought', note: 'The way to a fragment of a blueprint. {where} = the direction, {far} = how far', lines: [
      'Leží to {where} odsud, zlatíčko, tak {far}. A nesahej na ostré hrany.',
      'Leť {where}, je to {far}. Napsala jsem si to na ubrousek, abych nezapomněla.'
    ] },
    { id: 'quill-poor', name: 'The player cannot pay', lines: [
      'Nic se neděje, zlatíčko. Schovám ti to pod pultem.',
      'Kousek ti chybí? Něco si nakopej a vrať se. Čaj nevystydne.'
    ] },
    { id: 'quill-bye', name: 'Goodbye', lines: [
      'Leť opatrně, zlatíčko. A nos čepici.',
      'Tak už běž. A někomu napiš!'
    ] },
    { id: 'quill-talk', name: 'Talk', lines: [
      'Tady jsi! Posaď se. Teda, vznášej se. Čaj?',
      'Podívejme, ta tvoje loď je chuděra úplně holá. Najdeme jí něco na sebe.',
      'Ahoj, zlatíčko. Pozor na schod, žádný tam není.'
    ], asks: [
      { id: 'quill-ore', ask: 'Neviděla jsi nějakou dobrou rudu?', note: 'Offered with something to mine nearby. {what} = the material, always as železo, krystal, {where} = the direction, {far} = how far', lines: ['Něco se blýská {where} odsud, zlatíčko. Je to {what}, asi {far}. Já to oblétám, trhá mi to vlnu.', 'Myslím, že tam je {what}. Leť {where}, je to {far}. A vezmi si rukavice.'] },
      { id: 'quill-home', ask: 'Kudy na moji základnu?', note: 'Offered when the base stands. {where} = the direction, {far} = how far', lines: ['Leť {where}, zlatíčko, je to {far}. Mávala jsem, ale nikdo nebyl doma.', 'Ta tvoje je {where} odsud, vzdálenost {far}. Roztomilá maličkost. Potřebuje stromeček.'] },
      { id: 'quill-from', ask: 'Odkud jsi?', lines: ['Z městečka, kde šly hodiny vždycky pozdě. Odjela jsem načas a tady mě máš.', 'Ze staré strany nebe. Jednou jsem zahnula za roh a žádný roh tam nebyl.'] },
      { id: 'quill-back', ask: 'Vede odsud cesta domů?', lines: ['Hledala jsem ji roky, zlatíčko. Pak jsem si pověsila záclony.', 'Možná. Ale vždycky nech rozsvíceno, kdyby si ta cesta našla tebe.'] },
      { id: 'quill-doubles', ask: 'Nepotkala jsi mého dvojníka?', lines: ['Já potkala svoji. Sladí. Nemluvíme spolu.', 'Někdo mladý, celý ty, jenom zamračený. Dala jsem mu zvoneček. Nepomohlo to.'] },
      { id: 'quill-christmas', ask: 'Co jsou Vánoce?', lines: ['To je, když je největší tma, zlatíčko, a všichni se shodnou, že s tím něco udělají.', 'Dáš si domů strom a nikdo se neptá proč. Je to nejlepší den v roce.'] },
      { id: 'quill-danger', ask: 'Komu se mám vyhnout?', lines: ['Leviatanovi, zlatíčko. On to nemyslí zle. Právě proto je tak těžký.', 'Každému, kdo říká, že jenom plní rozkazy.'] },
      { id: 'quill-alone', ask: 'Není ti tu smutno?', lines: ['Mám zákazníky, zlatíčko. Někteří se dokonce vracejí.', 'Večer ano. Jenže kde tady najdeš večer? Takže skoro nikdy.'] },
      { id: 'quill-ship', ask: 'V čem to létáš?', lines: ['V čajovně s motory. Ty motory jsou ta míň spolehlivá část.', 'Kdysi to byla kopule na hotelu. Pořád si myslí, že má hosty.'] },
      { id: 'quill-advice', ask: 'Poradíš mi něco?', lines: ['Do doku leť, než se unavíš, zlatíčko, ne až potom.', 'Buď na svoje piloty hodný. Slyšela jsem, co někteří s těmi svými dělají.'] }
    ] }
  ] },
  { id: 'tamm', name: 'Bratr Tamm', kids: [
    { id: 'tamm-hail', name: 'Arriving', note: 'Heard when they come out of light speed. {where} = the direction, such as na severovýchod', lines: [
      'Pokoj s tebou, poutníku. Poutnice pluje {where} od tebe a veze světla do tmy.',
      'Jsem {where} od tebe. Nikam nespěchám. Nikdy jsem nespěchal.',
      'Bratr Tamm, {where} od tebe. Vezu svíčky, zvonky a jeden velmi starý vtip.'
    ] },
    { id: 'tamm-idle', name: 'On the radio', lines: [
      'Jednou jsem složil slib mlčení. Vydržel, dokud se nerozbilo rádio a nezačalo mi chybět.',
      'Dvě koule. V jedné je voda, ve druhé sníh. Neřeknu ti, která teče.',
      'Každým zvonkem jsem jednou zazvonil, abych věděl, že je poctivý.',
      'Zeptal jsem se černé díry proč. Ještě přemýšlí.',
      'Na jedné kometě je klášter. Stejnou modlitbou proletíme spolu každých devadesát let.',
      'Potkal jsem pilota, který chtěl domů. Prodal jsem mu hvězdu. Zdálo se, že rozumí.',
      'Tma není prázdná. Jen není rozsvícená. Uznávám, že mi to pomáhá v obchodu.',
      'Říká se, že tahle galaxie je ta špatná. Ona to neví. Buď na ni hodný.',
      'Spočítal jsem zdejší hvězdy. Jedna přebývá.',
      'Ten starý vtip? Robot, mnich a sněhulák zakotví u stanice. Zbytek jsem zapomněl. Pořád se směju.'
    ] },
    { id: 'tamm-wants', name: 'The main currency', note: 'Said right after the first line of the talk. {what} = the material most prices are in, always as železo, krystal', lines: [
      'Do misky dnes patří hlavně {what}. Příště něco jiného, všechno plyne.',
      'Dnes přijímám hlavně tohle: {what}.'
    ] },
    { id: 'tamm-thanks', name: 'Something was bought', lines: [
      'Ať svítí déle, než budeš potřebovat.',
      'Je to tvoje. Možná to tvoje bylo vždycky a já to jen nesl.',
      'Dobře. Někdo ztracený to tam venku uvidí.'
    ] },
    { id: 'tamm-trail', name: 'A trail was bought', note: 'The way to a fragment of a blueprint. {where} = the direction, {far} = how far', lines: [
      'Leží to {where} odsud, vzdálenost {far}. Kdysi to někomu patřilo. Zacházej s tím hezky.',
      'Leť {where}, je to {far}. Dlouho to čeká. Teď čeká na tebe.'
    ] },
    { id: 'tamm-poor', name: 'The player cannot pay', lines: [
      'Máš méně, než kolik to stojí. To není selhání, jenom číslo.',
      'Trpělivost. Kameny jsou plné a já jsem pomalý.'
    ] },
    { id: 'tamm-bye', name: 'Goodbye', lines: [
      'Leť zlehka.',
      'Ještě se potkáme. Nebe je kulaté, myslím.'
    ] },
    { id: 'tamm-talk', name: 'Talk', lines: [
      'Pokoj tvým motorům. Rozhlédni se. Nic tu nespěchá.',
      'Přišel jsi. Nebo jsem přišel já. Těžko říct, když se všechno hýbe.',
      'Vítej. Prodávám malé radosti za slušnou cenu.'
    ], asks: [
      { id: 'tamm-ore', ask: 'Neviděl jsi nějakou dobrou rudu?', note: 'Offered with something to mine nearby. {what} = the material, always as železo, krystal, {where} = the direction, {far} = how far', lines: ['V kameni {where} odsud něco čeká, {far} od nás. Je to {what}. Čeká to déle než ty.', 'Slyšel jsem {where} odsud zpívat kámen. Je v něm {what}, vzdálenost {far}. Poslouchej.'] },
      { id: 'tamm-home', ask: 'Kudy na moji základnu?', note: 'Offered when the base stands. {where} = the direction, {far} = how far', lines: ['Leť {where}, je to {far}. Věděl jsi to. Chtěl jsi jen slyšet, jak to někdo řekne.', 'Tvoje světlo je {where} odsud, vzdálenost {far}. Je to dobré světlo. Malé, ale svítí.'] },
      { id: 'tamm-from', ask: 'Odkud jsi?', lines: ['Z tichého světa. Začal být moc hlučný, když jsem začal chrápat.', 'Poslali mě hledat ticho. Našel jsem tohle místo. Skoro to stačí.'] },
      { id: 'tamm-back', ask: 'Vede odsud cesta domů?', lines: ['Domů vede každá cesta, když je člověk umíněný. Ta tvoje bude možná chtít velmi velký motor.', 'Díra rozdělila, co do ní spadlo. Co je rozdělené, jde možná spojit. Já jen prodávám svíčky.'] },
      { id: 'tamm-doubles', ask: 'Nepotkal jsi mého dvojníka?', lines: ['Ano. Ptal se mě na tebe úplně stejně.', 'Potkal jsem sám sebe. Den jsme seděli a mlčeli. Lépe jsem si v životě nepopovídal.'] },
      { id: 'tamm-christmas', ask: 'Co jsou Vánoce?', lines: ['Svíčka, kterou zapálil někdo, kdo mohl zůstat v posteli.', 'Připomínáme si, že malé věci přicházejí v zimě a že na nich záleží.'] },
      { id: 'tamm-danger', ask: 'Komu se mám vyhnout?', lines: ['Tomu s tvou tváří. Ostatní chtějí jenom tvoji loď.', 'Boj se těch tichých. Kromě mě. Já jsem jen pomalý.'] },
      { id: 'tamm-alone', ask: 'Není ti tu smutno?', lines: ['Sám jsem často. Smutno mi je v úterý.', 'Mám zvonky. Když jedním zazvoním, vždycky se někdo ozve. I kdyby to byl jen trup.'] },
      { id: 'tamm-ship', ask: 'V čem to létáš?', lines: ['V Poutnici. Bývala to cisterna. Vzdala se paliva, jako já bot.', 'Stará loď. Vrže, jako by se modlila.'] },
      { id: 'tamm-advice', ask: 'Poradíš mi něco?', lines: ['Odejdi dřív, než tě požádají, a ještě chvilku zůstaň, až tě požádají.', 'Když vypadne proud, dýchej pomalu. Vzduchu je víc než strachu.'] }
    ] }
  ] },
  { id: 'quasar', name: 'Velkej Quasar', kids: [
    { id: 'quasar-hail', name: 'Arriving', note: 'Heard when they come out of light speed. {where} = the direction, such as na severovýchod', lines: [
      'Jou jou, Velkej Quasar je v sektoru! Jsem {where} od tebe, kufr plnej basů, krk plnej zlata.',
      'To dunění, co cítíš, jsem já, brácho, {where} od tebe. Přileť a začni se blejskat.',
      'Lowrider pluje pomalu {where} od tebe. Tvoje loď je nahatá, kámo. To spravíme.'
    ] },
    { id: 'quasar-idle', name: 'On the radio', lines: [
      'Prej ve vesmíru není slyšet zvuk. Ty nikdy neseděli za mýma subwooferama.',
      'Jednou jsem dal na asteroid chromový kola. Nejhezčí šutr v celým pásu.',
      'Pravidlo jedna: sežeň železo. Dva: udělej z něj zlato. Tři: pověs ho na loď.',
      'Pustil jsem do černý díry mixtape. Padá dodneška, brácho.',
      'Někdo chtěl, ať to ztlumím. Takovej knoflík neznám.',
      'Diamanty jsou jen kameny, co si věřily.',
      'Můj řetěz je tak těžkej, že má vlastní měsíček. Říkáme mu Kevin.',
      'Včera si na mě přijeli piráti. Odjeli ve stejnejch grillzech. Byznys je byznys.',
      'Leť nízko, leť pomalu a štíty měj nahoře.',
      'V tomhle lowrideru lítala moje bábinka. A měla víc basů.'
    ] },
    { id: 'quasar-wants', name: 'The main currency', note: 'Said right after the first line of the talk. {what} = the material most prices are in, always as železo, krystal', lines: [
      'Dneska frčí {what}, brácho. Zbytek jsou drobný.',
      'Kurz dne, kámo: {what}.'
    ] },
    { id: 'quasar-thanks', name: 'Something was bought', lines: [
      'Ty jo, tak o tomhle mluvím! Hoď to na loď a pluj pomalu.',
      'Styl zajištěnej. V doku ti to namontujou, brácho.',
      'Koukej na sebe! Ten lesk uviděj o dva sektory dál.'
    ] },
    { id: 'quasar-trail', name: 'A trail was bought', note: 'The way to a fragment of a blueprint. {where} = the direction, {far} = how far', lines: [
      'Je to {where} odsud, tak {far} daleko, brácho. Žhavej tip, čerstvej jak můj lak.',
      'Leť {where}, je to {far}. Naskenuj to a pak se přijeď pochlubit.'
    ] },
    { id: 'quasar-poor', name: 'The player cannot pay', lines: [
      'Kapsy nějaký lehký, brácho. Jdi rozbít pár šutrů a vrať se.',
      'Já tě mám rád, ale zlato ne. Přines víc.'
    ] },
    { id: 'quasar-bye', name: 'Goodbye', lines: [
      'Blejskej se, brácho. Jedna láska.',
      'Mír! Kdyby se někdo ptal, kdo tě ověsil, řekni Quasar.'
    ] },
    { id: 'quasar-talk', name: 'Talk', lines: [
      'Jak je, brácho! Pojď dál, pozor na repráky, na lak nesahat.',
      'Vítej v kufru. Řetězy vlevo, basy všude.',
      'Tady je! Nebo tady to je. To je fuk. Tady je brácha každej.'
    ], asks: [
      { id: 'quasar-ore', ask: 'Neviděl jsi nějakou dobrou rudu?', note: 'Offered with something to mine nearby. {what} = the material, always as železo, krystal, {where} = the direction, {far} = how far', lines: ['Povídá se, že {where} odsud je {what}, tak {far} daleko. Běž si pro to.', 'Leť {where}, je to {far}. Čeká tam {what}. Vzal bych to sám, ale mám čerstvý nehty.'] },
      { id: 'quasar-home', ask: 'Kudy na moji základnu?', note: 'Offered when the base stands. {where} = the direction, {far} = how far', lines: ['Tvůj kvartýr je {where} odsud, vzdálenost {far}. Hezký místo. Chce to zlatou střechu.', 'Leť {where}, je to {far}, brácho. Je to ta tichá. O tom si budem muset promluvit.'] },
      { id: 'quasar-from', ask: 'Odkud jsi?', lines: ['Z jižní strany Quasarova pásu. Jedna ulice, čtyřicet repráků, nikdo nespí.', 'Ze stejný díry jako všichni, brácho. Jen jsem z ní vyjel na lepších kolech.'] },
      { id: 'quasar-back', ask: 'Vede odsud cesta domů?', lines: ['Domov je tam, kde duněj basy. Ale ne. Koukal jsem.', 'Jestli ji najdeš, zavolej. Nechal jsem zapnutou troubu.'] },
      { id: 'quasar-doubles', ask: 'Nepotkal jsi mého dvojníka?', lines: ['Jo, a neměl žádnej řetěz. Bylo mi ho tak líto, že dostal slevu.', 'Já potkal svýho. Prodává pojištění. Oba jsme brečeli.'] },
      { id: 'quasar-drip', ask: 'Jak získám víc stylu?', lines: ['Začni řetězem. Pak větším řetězem. Pak se můžem bavit.', 'Podsvícení, brácho. Když tě prázdnota nevidí, co tam vůbec děláš?'] },
      { id: 'quasar-danger', ask: 'Komu se mám vyhnout?', lines: ['Královně úlu. Žádnej vkus, žádný způsoby, moc sestřenic.', 'Každýmu, kdo sedí v červený lodi a nehraje mu hudba. To je vážnej člověk.'] },
      { id: 'quasar-alone', ask: 'Není ti tu smutno?', lines: ['S tolika basama? Na mojí párty je každej do vzdálenosti světelnýho roku.', 'Občas, brácho. Pak vyleštím Kevina a je zas dobře.'] },
      { id: 'quasar-ship', ask: 'V čem to létáš?', lines: ['V lowrideru na zakázku. Kapota je dlouhá, protože ten příběh je dlouhej.', 'Šest tun lodi, devět tun repráků. Spočítej si to. Já ne.'] },
      { id: 'quasar-advice', ask: 'Poradíš mi něco?', lines: ['Nejdřív zaplať posádku, pak palivo, pak svýho klenotníka. Mě. Tvůj klenotník jsem já.', 'Nikdy nezapínej turbo s pitím v ruce.'] }
    ] }
  ] }
] };
