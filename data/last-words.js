// What is said at an execution (game/execution.js). One line = one message: ours = last words of an ally, strangers = of a pilot who never joined, after = one of the others when it is done
const list = text => text.trim().split('\n');
export const ours = list(`
Celou cestu jsem letěl za tebou. Myslel jsem, že tam je bezpečno.
Kryl jsi mi záda. Nenapadlo mě zeptat se, co přitom držíš v ruce.
Takže tohle je ta formace. Já si říkal, proč jsou všichni čelem ke mně.
Udělal bych to sám, víš. Stačilo říct.
Držel jsem ti místo u stolu. Dej ho někomu hodnému.
Řekl jsem něco? Já toho napovídám tolik.
Dívej se na mě, až to uděláš. Aspoň to mi dlužíš.
Ten výkrut mám od tebe. Teď ho nepoužiju.
Řekni ostatním, že jsem byl statečný. Řekni jim to rychle, než přestanu.
Počítali jsme spolu hvězdy. Nechal jsem tě vyhrát.
Každý z těch motorů poznám po zvuku. I teď.
Zbraně mám studené. Na tebe bych je nikdy neotočil.
Odpouštím ti. Nic horšího ti udělat nemůžu.
Pořád mám tvůj náhradní klíč. Tak si pro něj asi pojď.
`);
export const strangers = list(`
Já se tu jen zastavil podívat na planetu.
Ani neznáš moje jméno. Je to hezké jméno.
V nákladu mám jen dopisy. Přečti prosím aspoň jeden.
Někdo na mě čeká. Nechá mi rozsvíceno.
Tolik prázdného místa a tys potřeboval zrovna to moje.
Ozval jsem se ti, protože jsi zněl osaměle.
Nejsem ničí nepřítel. Nikdy jsem se k tomu nedostal.
Počkej. Vypnu rádio. Tohle by slyšet neměla.
Byl jsem skoro doma. Je to odsud vidět, ta malá modrá.
Tak na tohle ty zbraně máš.
`);
export const after = list(`
Cestou domů nikdo nemluví.
Dlužil mi sendvič. Už ho nechci.
My jsme ti dobří. Řekněte to někdo.
Mířil jsem vedle. Myslím, že my všichni.
Kdo z nás je další?
Na chvíli si vypínám rádio.
Tohle nezapisujte.
To byl jeden z nás. To byl jeden z nás.
Držte formaci. Nedívejte se na tu mezeru.
Doufám, že víš něco, co my ne.
`);
export const joins = list(`
Tak jo. Stejně už mě nebavilo létat sám.
S tebou? Fajn. Ale hudbu vybírám já.
Řadím se za tebe. Je tam tepleji.
Na dnešek jsem měl plány. Nebyly to dobré plány.
Nebudeš litovat. Já možná jo, ale ty ne.
Konečně. Ksicht do formace trénuju už dlouho.
Počítej se mnou. Někdo by nás vážně měl spočítat.
Odteď letím za tebou. Prosím, věz kam.
`);
