/* Filka – myslitelé, část 1 (okruhy Počátky, Athény, Umění žít, Víra a rozum)
   Jak upravovat: měňte jen texty v uvozovkách. Každá položka má stejná pole:
   id (bez diakritiky, nemění se), jmeno, roky, okruh, heslo (jedna věta),
   lehce (jednoduchý výklad; první tři věty se ukážou jako shrnutí),
   myslenky (nejvýš pět bodů), hloubka (pokročilý výklad), zivot, dila,
   nejiste (co je nejisté), cteni (id knih z knihy.js). */
Filka.pridej("myslitele", [
{
  id: "herakleitos", jmeno: "Hérakleitos z Efesu", roky: "asi 540 – asi 480 př. n. l.", okruh: "pocatky",
  heslo: "Svět je neustálá proměna, kterou drží pohromadě skrytý řád – logos.",
  lehce: "Hérakleitos si všiml, že nic nezůstává stejné: den přechází v noc, mládí ve stáří, teplé chladne. Přesto svět není chaos, protože proměna má svůj řád, který nazval logos. Protiklady k sobě podle něj patří a jeden bez druhého nedává smysl. Nemoc dělá zdraví příjemným, hlad dělá příjemným nasycení. Kdo chce porozumět světu, musí se naučit vidět jednotu v protikladech.",
  myslenky: [
    "Všechno se mění; stálost je jen zdání.",
    "Proměna není náhodná, řídí ji logos – rozumný řád světa.",
    "Protiklady tvoří jednotu: bez noci není den.",
    "Většina lidí žije, jako by měla vlastní soukromý rozum, a logos přehlíží.",
    "Oheň je obrazem světa: stále hoří a stále se proměňuje."
  ],
  hloubka: "Z Hérakleitova díla se dochovaly jen zlomky, citované pozdějšími autory, a mnohé jsou záměrně mnohoznačné – už antika mu říkala „Temný“. Známý obraz řeky, do které nelze vstoupit dvakrát, známe hlavně z Platónova podání v dialogu Kratylos; některé badatelky a badatelé se domnívají, že původní zlomek zněl jemněji: do týchž řek vstupujícím přitékají stále jiné vody. Pak by nešlo o tvrzení, že nic netrvá, ale o myšlenku, že řeka zůstává řekou právě díky tomu, že voda proudí. Stálost a změna by tu nebyly protiklady, ale dvě stránky téhož. Tato myšlenka se vrací u stoiků, kteří převzali pojem logu, a v novověku u Hegela, který Hérakleita výslovně považoval za předchůdce své dialektiky.",
  zivot: "Pocházel z významného rodu v Efesu na pobřeží Malé Asie (dnešní Turecko). Antické zprávy ho líčí jako samotáře, který pohrdal davem i uznávanými autoritami, ale tyto zprávy jsou zčásti legendární.",
  dila: ["Spis, kterému pozdější tradice říká O přírodě (dochovaly se jen zlomky)"],
  nejiste: "Přesné znění většiny zlomků i jejich pořadí jsou nejisté. Data narození a úmrtí jsou jen přibližná. Životopisné historky (např. o jeho smrti) pocházejí od Díogena Laertia a jsou spíše anekdoty.",
  cteni: ["herakleitos-zlomky"]
},
{
  id: "parmenides", jmeno: "Parmenidés z Eleje", roky: "asi 515 – po 450 př. n. l.", okruh: "pocatky",
  heslo: "Je jen to, co jest; nebytí myslet nelze, a proto je skutečnost jedna a neměnná.",
  lehce: "Parmenidés šel proti zkušenosti smyslů a ptal se, co lze o skutečnosti říct čistě rozumem. Došel k tomu, že „nic“ nemůže být, protože o ničem nelze nic myslet. Pokud ale není nic, pak nemůže nic vzniknout ani zaniknout, protože by muselo vzniknout z ničeho. Změna a mnohost, které vidíme, jsou proto podle něj jen zdání. Svou myšlenku podal jako báseň, v níž mu pravdu zjevuje bohyně.",
  myslenky: [
    "Rozum má přednost před smysly, které klamou.",
    "Nebytí nelze myslet ani vyslovit.",
    "Co jest, nevzniká ani nezaniká.",
    "Skutečnost je jedna, celistvá a neměnná.",
    "Rozlišuje cestu pravdy a cestu lidského mínění."
  ],
  hloubka: "Parmenidés je často považován za zakladatele metafyziky a ontologie – nauky o bytí jako takovém. Poprvé v dějinách myšlení postavil argument, který vede od jednoduchého předpokladu k překvapivému závěru, a donutil tak další filozofy reagovat. Jeho žák Zénón hájil učitele paradoxy (Achilleus a želva), které měly ukázat, že pohyb a mnohost vedou k rozporům. Pozdější myslitelé – Empedoklés, atomisté, Platón – hledali cestu, jak uznat Parmenidův argument a přitom zachránit svět změny. Platón mu v dialogu Parmenidés vzdal úctu a v Sofistovi se pokusil ukázat, že nebytí lze chápat jako „jinakost“. Druhá část básně, cesta mínění, obsahuje i kosmologii; jak přesně souvisí s cestou pravdy, je dodnes sporné.",
  zivot: "Žil v Eleji, řecké osadě v jižní Itálii. Podle Platónova dialogu Parmenidés navštívil jako starý muž Athény a setkal se s mladým Sókratem; zda se to opravdu stalo, není jisté.",
  dila: ["Báseň, tradičně nazývaná O přírodě (dochovaly se velké části úvodu a cesty pravdy)"],
  nejiste: "Data jeho života se odvozují hlavně z Platónova dialogu, takže jsou přibližná. Vztah mezi „cestou pravdy“ a „cestou mínění“ vykládají odborníci různě.",
  cteni: ["parmenides-basen"]
},
{
  id: "sokrates", jmeno: "Sókratés", roky: "469 – 399 př. n. l.", okruh: "atheny",
  heslo: "Moudrost začíná přiznáním vlastní nevědomosti a život bez zkoumání nestojí za to.",
  lehce: "Sókratés nic nenapsal; chodil po athénském tržišti a vyptával se lidí na to, co je spravedlnost, odvaha nebo dobro. Rozhovory obvykle končily zjištěním, že tazatel ani on sám odpověď neznají. Podle něj je moudřejší ten, kdo ví, že neví, než ten, kdo si vědění jen namlouvá. Nejdůležitější bylo pečovat o duši, tedy o to, jakým člověkem jsem. Athéňané ho nakonec odsoudili k smrti a on rozsudek přijal.",
  myslenky: [
    "Vím, že nic nevím – přiznaná nevědomost je začátek moudrosti.",
    "Ptaní a zkoumání pojmů je cesta k pravdě (sókratovská metoda).",
    "Ctnost je vědění: kdo opravdu ví, co je dobré, bude dobře jednat.",
    "Péče o duši je důležitější než péče o majetek a pověst.",
    "Je lepší křivdu snášet než křivdu páchat."
  ],
  hloubka: "Sókrata známe ze tří hlavních zdrojů: z Platónových dialogů, ze spisů Xenofóntových a z Aristofanovy komedie Oblaka, která si z něj tropí posměch. Obrazy se liší, a proto mluvíme o „sókratovské otázce“ – co z myšlenek připisovaných Sókratovi patří jemu a co Platónovi. Obvykle se má za to, že rané Platónovy dialogy (Obrana, Euthyfrón, Lachés, Kritón) jsou historickému Sókratovi nejblíže. Jeho metoda, elenchos, spočívá v tom, že partner vysloví definici, Sókratés z jeho vlastních přesvědčení odvodí rozpor a definice padá. Smyslem není ponížit, ale očistit od zdánlivého vědění. Sókratés tvrdil, že ho provází daimonion, vnitřní hlas, který ho varuje před špatným krokem. Byl obviněn z bezbožnosti a kažení mládeže; politické pozadí procesu (vztah k oligarchům po athénské porážce) se dodnes zkoumá.",
  zivot: "Syn sochaře a porodní báby, žil v Athénách, bojoval jako hoplíta v peloponéské válce. V roce 399 př. n. l. byl odsouzen a vypil číši bolehlavu. Jeho poslední dny líčí Platón v dialozích Kritón a Faidón.",
  dila: ["Nenapsal nic; jeho myšlení známe z Platóna, Xenofónta a Aristofana"],
  nejiste: "Nevíme jistě, které myšlenky patří historickému Sókratovi a které Platónovi. Slavná věta „vím, že nic nevím“ v této doslovné podobě u Platóna není; v Obraně říká, že si nemyslí, že ví, co neví.",
  cteni: ["platon-obrana", "platon-faidon"]
},
{
  id: "platon", jmeno: "Platón", roky: "427 – 347 př. n. l.", okruh: "atheny",
  heslo: "Za proměnlivým světem smyslů stojí věčné ideje, které poznáváme rozumem.",
  lehce: "Platón byl Sókratův žák a své myšlenky psal jako dialogy, v nichž obvykle mluví Sókratés. Všiml si, že krásných věcí je mnoho a mění se, ale „krása sama“ zůstává stejná. Takové neměnné vzory nazval ideje a věřil, že jsou skutečnější než věci, které vidíme. Lidská duše podle něj ideje kdysi viděla, a učení je proto rozpomínání. Ve spisu Ústava navrhl obec, kterou by vedli filozofové, protože jen oni vidí dobro.",
  myslenky: [
    "Svět smyslů je proměnlivý; skutečné poznání se týká věčných idejí.",
    "Nejvyšší je idea dobra – zdroj pravdy a smyslu všeho.",
    "Poznávat znamená rozpomínat se na to, co duše už viděla.",
    "Duše má tři části: rozum, srdnatost a žádostivost; spravedlnost je jejich soulad.",
    "Obec má vést ten, kdo zná dobro – filozof."
  ],
  hloubka: "Platónova nauka o idejích se v dialozích vyvíjí a sám ji podrobuje kritice (v dialogu Parmenidés), takže nejde o hotový systém. Podobenství o jeskyni, o slunci a o úsečce v Ústavě (knihy VI–VII) ukazují cestu od stínů k pravdě jako proměnu celého člověka, nejen jeho názorů. Ve Faidónu Platón předkládá důvody pro nesmrtelnost duše, v Symposiu líčí lásku (erós) jako výstup od krásného těla ke kráse samé. Timaios nabízí kosmologii, v níž svět utváří božský řemeslník – demiurg – podle věčných vzorů; tento obraz silně ovlivnil pozdější novoplatonismus, gnózi i křesťanskou teologii. Kromě dialogů se mluví o Platónově „nepsané nauce“, kterou měl přednášet v Akademii; její obsah je sporný. Alfred North Whitehead později řekl, že evropská filozofie je sledem poznámek pod čarou k Platónovi – je to nadsázka, ale vystihuje jeho vliv.",
  zivot: "Pocházel z urozené athénské rodiny. Po Sókratově smrti cestoval, třikrát navštívil Syrakusy na Sicílii a neúspěšně se tam pokoušel ovlivnit vládce. Kolem roku 387 př. n. l. založil v Athénách Akademii, školu, která fungovala staletí.",
  dila: ["Obrana Sókrata", "Faidón", "Symposion", "Ústava (Politeia)", "Timaios", "Theaitétos", "Zákony"],
  nejiste: "Pořadí vzniku dialogů je jen přibližné. Pravost některých dialogů a dopisů (např. Sedmého listu) je sporná. Obsah „nepsané nauky“ je předmětem odborných sporů.",
  cteni: ["platon-obrana", "platon-faidon", "platon-ustava", "platon-symposion"]
},
{
  id: "aristoteles", jmeno: "Aristotelés", roky: "384 – 322 př. n. l.", okruh: "atheny",
  heslo: "Podstata věcí není v oddělených idejích, ale ve věcech samých – a dobrý život je život ctností.",
  lehce: "Aristotelés studoval dvacet let u Platóna, ale nesouhlasil s tím, že by ideje existovaly odděleně od věcí. Podle něj má každá věc v sobě látku a tvar (formu), a tvar určuje, čím věc je. Zkoumal přírodu, živočichy, logiku, politiku i umění a mnoho oborů vlastně založil. V etice učil, že štěstí je činnost duše podle ctnosti po celý život. Ctnost hledal ve středu mezi dvěma krajnostmi, například odvaha leží mezi zbabělostí a opovážlivostí.",
  myslenky: [
    "Každá věc je spojením látky a formy.",
    "Ke všemu se lze ptát po čtyřech příčinách: z čeho, jakým tvarem, čím, k čemu.",
    "Štěstí (eudaimonia) je dlouhodobá činnost podle ctnosti.",
    "Ctnost je správný střed mezi nedostatkem a přebytkem.",
    "Člověk je od přirozenosti tvor žijící v obci."
  ],
  hloubka: "Aristotelés vytvořil první soustavnou logiku – nauku o úsudku (sylogismu) – která se učila téměř beze změny až do 19. století. V Metafyzice zkoumá „bytí jako bytí“ a ptá se, co je substance (úsia); dospívá k tomu, že primární substancí je forma, která dělá z látky určitou věc. Pojmy možnosti a uskutečnění (dynamis a energeia) mu umožnily vysvětlit změnu bez Parmenidova rozporu: věc se nemění z ničeho, ale z toho, čím je v možnosti. Na vrcholu kosmu stojí „nehybný hybatel“, čisté myšlení, které vše pohybuje jako cíl, o nějž vše usiluje. Jeho etika není soubor pravidel, ale nauka o výchově charakteru: ctnost se získává zvykem a praktická moudrost (fronésis) rozhoduje v konkrétní situaci. Přes arabské a židovské myslitele (Avicenna, Averroes, Maimonides) se jeho dílo vrátilo do latinské Evropy ve 12.–13. století a Tomáš Akvinský z něj vystavěl křesťanskou filozofii.",
  zivot: "Narodil se ve Stageiře v severním Řecku, syn lékaře na makedonském dvoře. Byl vychovatelem mladého Alexandra Makedonského. V Athénách založil vlastní školu Lykeion; jeho žákům se říkalo peripatetici, snad podle krytého sloupořadí, kde se vyučovalo.",
  dila: ["Organon (logické spisy)", "Fyzika", "Metafyzika", "O duši", "Etika Níkomachova", "Politika", "Poetika", "Rétorika"],
  nejiste: "Dochované spisy jsou z velké části poznámky k přednáškám, které uspořádali pozdější vydavatelé (zejména Andronikos z Rhodu v 1. století př. n. l.). Jeho vydané dialogy pro veřejnost se ztratily.",
  cteni: ["aristoteles-etika", "aristoteles-politika", "aristoteles-poetika"]
},
{
  id: "epikuros", jmeno: "Epikúros", roky: "341 – 270 př. n. l.", okruh: "umeni-zit",
  heslo: "Cílem života je klidná slast: zdraví těla a mysl bez strachu.",
  lehce: "Epikúros učil, že dobrý život je život slasti, ale ne té hlučné a výstřední. Za nejvyšší slast považoval stav, kdy tělo nebolí a mysl nic nesouží. Největšími zdroji neklidu jsou podle něj strach z bohů a strach ze smrti. Oba jsou zbytečné: bohové se o lidi nestarají a smrt se nás netýká, protože když je ona, nejsme my. K šťastnému životu stačí málo – přátelé, jednoduché jídlo a přemýšlení.",
  myslenky: [
    "Slast je počátek a cíl šťastného života.",
    "Nejvyšší slast je klid: tělo bez bolesti a duše bez neklidu (ataraxie).",
    "Smrt se nás netýká: kde je smrt, tam nejsme my.",
    "Svět se skládá z atomů a prázdna; bohové do něj nezasahují.",
    "Přátelství je z věcí, které moudrost připravuje ke šťastnému životu, největší."
  ],
  hloubka: "Epikúros rozlišuje žádosti přirozené a nutné (jídlo, přístřeší), přirozené a nenutné (vybrané jídlo) a ty, které nejsou přirozené ani nutné (sláva, bohatství). Moudrý člověk uspokojuje první, s druhými zachází opatrně a třetí odmítá. Slast „v klidu“ (katastématická) má přednost před slastí „v pohybu“. Fyzika, převzatá od Démokrita a upravená, má terapeutický účel: kdo ví, že vše vzniká z atomů, nebojí se zázraků a trestu po smrti. Do atomismu přidal myšlenku nepatrné odchylky atomů (u Lucretia clinamen), která má ponechat místo svobodě. Jeho škola Zahrada přijímala ženy i otroky, což bylo neobvyklé. Slovo „epikurejec“ dostalo později význam požitkáře, který s Epikúrovým učením nesouvisí.",
  zivot: "Narodil se na ostrově Samos v athénské rodině. Kolem roku 306 př. n. l. koupil v Athénách dům se zahradou a založil tam společenství přátel. Trpěl dlouhou nemocí ledvin; podle dochovaného dopisu prožil poslední den v bolestech, ale s radostí ze vzpomínek na rozhovory.",
  dila: ["List Menoikeovi (o štěstí)", "List Hérodotovi (o přírodě)", "Hlavní myšlenky (Kyriai doxai)", "O přírodě (jen zlomky)"],
  nejiste: "Z asi tří set spisů se dochovaly jen tři listy, soubory výroků a zlomky. Mnoho víme z římského básníka Lucretia, který mohl Epikúra místy upravovat.",
  cteni: ["lucretius-o-prirode", "epikuros-listy"]
},
{
  id: "epiktetos", jmeno: "Epiktétos", roky: "asi 50 – asi 135", okruh: "umeni-zit",
  heslo: "Něco je v naší moci a něco ne; svoboda začíná tím, že to rozlišíme.",
  lehce: "Epiktétos se narodil jako otrok a stal se jedním z nejvlivnějších učitelů stoické filozofie. Jeho hlavní myšlenka je jednoduchá: některé věci jsou v naší moci (naše úsudky, přání, rozhodnutí) a jiné ne (tělo, majetek, pověst, co dělají druzí). Trápení vzniká, když chceme ovládat to, co ovládat nemůžeme. Lidi neznepokojují věci samy, ale jejich mínění o věcech. Kdo to pochopí, je svobodný i v okovech.",
  myslenky: [
    "Rozlišuj, co je v tvé moci a co ne.",
    "Neznepokojují nás věci, ale naše úsudky o nich.",
    "Svoboda je vnitřní: nikdo nemůže ovládnout tvůj souhlas.",
    "Každý den si připomínej, co může přijít, a nebudeš zaskočen.",
    "Filozofie se pozná podle života, ne podle řečí."
  ],
  hloubka: "Stoická etika stojí na tom, že jediným skutečným dobrem je ctnost a jediným zlem neřest; vše ostatní – zdraví, bohatství, smrt – je „lhostejné“, i když něco z toho je přirozeně „upřednostňované“. Epiktétos to převádí do praxe: náš úkol je správně zacházet s „představami“ (fantasiai), tedy nedávat souhlas ukvapeným úsudkům. Když umře někdo blízký, je bolest přirozená, ale soud „stalo se mi něco strašného“ už je naším přídavkem. Mluví o „prohairesis“ – volbě či vůli – jako o jádru člověka, které nikdo nemůže zotročit. Nejde o necitelnost: Epiktétos zdůrazňuje i povinnosti, které plynou z našich vztahů (být synem, otcem, občanem). Jeho žák Arriános zapsal přednášky do Rozprav a výtah z nich do krátké Příručky, kterou četl Marcus Aurelius a později mnoho novověkých čtenářů.",
  zivot: "Narodil se v Hierapoli ve Frýgii (dnešní Turecko) jako otrok a sloužil v Římě. Studoval u stoika Musonia Rufa a po propuštění učil v Římě. Kolem roku 93 vyhnal císař Domitianus filozofy z Itálie; Epiktétos pak založil školu v Nikopoli v Řecku. Byl chromý.",
  dila: ["Rozpravy (zapsal Arriános)", "Příručka (Encheiridion, výtah z Rozprav)"],
  nejiste: "Sám nic nenapsal; jeho slova známe z Arriánova záznamu. Data narození a smrti jsou přibližná a příčina jeho chromoty není jistá.",
  cteni: ["epiktetos-prirucka", "epiktetos-rozpravy"]
},
{
  id: "marcus-aurelius", jmeno: "Marcus Aurelius", roky: "121 – 180", okruh: "umeni-zit",
  heslo: "Císař, který si do soukromých zápisků psal, jak zůstat dobrým člověkem.",
  lehce: "Marcus Aurelius byl římský císař a zároveň stoický filozof. Během válek na Dunaji si psal soukromé poznámky, kterým dnes říkáme Hovory k sobě. Neučí v nich ostatní, ale napomíná sám sebe: buď trpělivý, dělej svou práci, nepřikládej váhu slávě. Často si připomíná, jak je život krátký a jak všechno pomíjí. Z toho neplyne smutek, ale klid a vděčnost za přítomnou chvíli.",
  myslenky: [
    "Žij teď: máš jen přítomný okamžik.",
    "Všechno pomíjí – sláva, bohatství i lidé, kteří o nás mluví.",
    "Lidé, kteří nám škodí, jednají z nevědomosti; nehněvej se, ale vychovávej nebo snášej.",
    "Jsme součástí jednoho celku a máme pracovat pro společné dobro.",
    "Překážka na cestě se může stát cestou."
  ],
  hloubka: "Hovory k sobě nejsou systematický spis, ale cvičení (askésis): opakované přeformulování stoických zásad, aby se vryly do mysli. Pierre Hadot ukázal, že se v nich vrací tři „disciplíny“ – souhlasu (správné úsudky), touhy (přijímat osud) a jednání (spravedlnost k druhým). Marcus často kolísá mezi stoickou vírou v rozumnou prozřetelnost a možností, že svět je jen náhodná směs atomů; i pro ten případ si radí zachovat klid. Jeho vláda byla poznamenána válkami a morem. Za jeho vlády docházelo i k pronásledování křesťanů (např. v Lyonu roku 177); jakou roli v tom hrál sám císař, je sporné.",
  zivot: "Narodil se v Římě, byl adoptován do císařské rodiny a od mládí se učil filozofii. Císařem byl v letech 161–180, dlouho bojoval proti Markomanům a Kvádům na Dunaji – část Hovorů vznikla „mezi Kvády u Granuy“, snad na území dnešního Slovenska. Zemřel na tažení, pravděpodobně ve Vindoboně (Vídeň) nebo v Sirmiu.",
  dila: ["Hovory k sobě (řecky Ta eis heauton)"],
  nejiste: "Původní název díla neznáme; dnešní název pochází z rukopisné tradice. Místo jeho smrti není jisté.",
  cteni: ["marcus-hovory"]
},
{
  id: "jezis", jmeno: "Ježíš z Nazareta", roky: "asi 4 př. n. l. – asi 30/33", okruh: "vira-rozum",
  heslo: "Učitel z Galileje, jehož etika lásky k bližnímu i nepříteli zásadně ovlivnila evropské myšlení.",
  lehce: "Ježíš z Nazareta byl židovský učitel, kterého jeho následovníci vyznávají jako Krista, tedy Mesiáše. Filozofie se jím zabývá hlavně kvůli jeho etickému učení, které známe z evangelií. Vyzýval k lásce k Bohu a k bližnímu a šel dál: učil milovat i nepřátele a neodplácet zlo zlem. Obracel obvyklé hodnoty: blahoslavení jsou chudí, plačící a ti, kdo touží po spravedlnosti. Učil v podobenstvích, krátkých příbězích, které nutí posluchače přemýšlet.",
  myslenky: [
    "Největší přikázání: milovat Boha a bližního jako sebe.",
    "Milujte své nepřátele a modlete se za ty, kdo vás pronásledují.",
    "Blahoslavenství obracejí hodnoty: přednost mají chudí, tiší a pronásledovaní.",
    "Na vnitřním postoji záleží stejně jako na vnějším činu.",
    "Království Boží je blízko – výzva k proměně smýšlení (metanoia)."
  ],
  hloubka: "Pro filozofii je důležité rozlišit tři roviny: historického Ježíše, jak ho rekonstruují historikové; Krista víry, jak ho vyznávají církve; a vliv jeho učení na dějiny myšlení. Historikové se většinou shodují, že Ježíš skutečně žil, byl pokřtěn Janem Křtitelem, učil v Galileji a byl ukřižován za prefekta Pontia Piláta; o mnohém dalším se vedou spory. Jeho etika navazuje na židovskou tradici (přikázání lásky je citací z Tóry – Dt 6,5 a Lv 19,18), ale radikalizuje ji. Nietzsche v ní viděl „otrockou morálku“ slabých, Tolstoj naopak program nenásilí, který ovlivnil Gándhího a Martina Luthera Kinga. Kierkegaard zdůrazňoval, že s Kristem nelze jednat jen jako s učitelem morálky, ale že staví člověka před rozhodnutí víry. Filozofie náboženství se ptá, zda lze etiku Kázání na hoře žít v politice, a jak se má víra k rozumu. Tyto otázky zde zůstávají otevřené.",
  zivot: "Podle evangelií se narodil v Betlémě a vyrůstal v Nazaretu v Galileji. Kolem třicátého roku věku začal veřejně učit, shromáždil kolem sebe učedníky a po několika letech (nebo jen jednom roce – evangelia se liší) byl v Jeruzalémě zatčen a ukřižován. Jeho učedníci hlásali, že vstal z mrtvých; to je předmětem víry, ne historického důkazu.",
  dila: ["Sám nic nenapsal; jeho učení zachycují evangelia (Matouš, Marek, Lukáš, Jan)"],
  nejiste: "Přesný rok narození i smrti nejsou známy. Jak přesně evangelia zachycují jeho slova, je otázkou biblické kritiky. Zprávy o zázracích a vzkříšení jsou věcí víry a historik je nemůže potvrdit ani vyvrátit.",
  cteni: ["bible-kralicka", "tolstoj-kralovstvi"]
},
{
  id: "augustin", jmeno: "Aurelius Augustinus", roky: "354 – 430", okruh: "vira-rozum",
  heslo: "Hledal pravdu v nitru člověka a spojil platónskou filozofii s křesťanskou vírou.",
  lehce: "Augustin byl severoafrický učitel řečnictví, který po dlouhém hledání přijal křesťanství a stal se biskupem. Ve Vyznáních otevřeně popisuje svůj neklidný život a cestu k víře. Pravdu podle něj nenajdeme venku, ale když se obrátíme do vlastního nitra. Zlo podle něj není samostatná síla, ale nedostatek dobra. Člověk se nemůže zachránit sám, potřebuje Boží milost.",
  myslenky: [
    "Nepokojné je naše srdce, dokud nespočine v Bohu.",
    "Pravda přebývá ve vnitřním člověku.",
    "Zlo není věc, ale nedostatek dobra (privatio boni).",
    "Věřím, abych porozuměl – víra a rozum se doplňují.",
    "Dějiny jsou zápasem dvou „obcí“: lásky k Bohu a lásky k sobě."
  ],
  hloubka: "Augustin prošel manicheismem, dualistickým náboženstvím, které učilo o dvou rovnocenných principech dobra a zla, a pak skepsí. Z ní ho vyvedl novoplatonismus Plótínův: ukázal mu, že zlo může být chápáno jako chybění bytí, a ne jako druhá síla. Proti skeptikům předložil argument „si fallor, sum“ – i když se mýlím, jsem – který předjímá Descartovo cogito. V 11. knize Vyznání zkoumá čas: minulost už není, budoucnost ještě není a přítomnost nemá trvání, a přece čas měříme; čas tedy chápe jako „roztažení duše“ (distentio animi). V polemice s Pelagiem zdůrazňoval dědičný hřích a nezbytnost milosti, což vedlo k těžkým otázkám o svobodě vůle a předurčení; na ně později navazovali Luther i Kalvín. Obec Boží, psaná po vyplenění Říma roku 410, je první velkou křesťanskou filozofií dějin.",
  zivot: "Narodil se v Thagaste v římské severní Africe (dnešní Alžírsko), matka Monika byla křesťanka, otec pohan. Studoval v Kartágu, učil rétoriku v Římě a Miláně. V Miláně ho ovlivnil biskup Ambrož; roku 386 se obrátil a roku 387 přijal křest. Od roku 395 byl biskupem v Hippo Regius, kde zemřel během obléhání města Vandaly.",
  dila: ["Vyznání", "O Boží obci", "O Trojici", "O svobodném rozhodování"],
  nejiste: "Vyznání jsou literárně stylizovaná, takže některé epizody (např. scéna „vezmi a čti“ v zahradě) nelze brát jako doslovný záznam.",
  cteni: ["augustin-vyznani", "augustin-obec"]
},
{
  id: "tomas-akvinsky", jmeno: "Tomáš Akvinský", roky: "1225 – 1274", okruh: "vira-rozum",
  heslo: "Víra a rozum si neodporují: rozum může dojít daleko a víra ho dovršuje.",
  lehce: "Tomáš Akvinský byl dominikánský mnich a profesor, který spojil křesťanskou teologii s Aristotelovou filozofií. Tvrdil, že pravda je jen jedna, a proto se pravdy víry a pravdy rozumu nemohou vyvracet. Rozumem lze podle něj poznat, že Bůh existuje, ale například Trojici známe jen ze zjevení. Ve svém hlavním díle předložil pět „cest“, jak od pozorování světa dojít k Bohu. Svět chápal jako uspořádaný celek, v němž má každá věc svůj cíl.",
  myslenky: [
    "Víra a rozum jsou dva zdroje poznání, které si neodporují.",
    "Existenci Boha lze rozumem odvodit z pozorování světa (pět cest).",
    "U Boha jsou bytí a podstata totéž; u stvořených věcí se liší.",
    "Přirozený zákon je účast lidského rozumu na věčném zákoně.",
    "Milost přírodu neruší, ale zdokonaluje."
  ],
  hloubka: "Tomáš psal ve formě „quaestio“: nejprve uvede námitky proti svému stanovisku, pak autoritu pro ně, pak vlastní odpověď a nakonec odpoví na každou námitku. Tato metoda nutí brát vážně protivníka. Rozlišení bytí (esse) a podstaty (essentia) je jádrem jeho metafyziky: u stvořené věci podstata říká, čím věc je, ale ne, že je; existence je dar. Jen v Bohu splývají – Bůh je „samo bytí“ (ipsum esse subsistens). Jeho etika přirozeného zákona tvrdí, že rozum pozná základní dobra (život, poznání, společenství) a z nich odvozuje pravidla. Tomáš o nás nemluví jen jako o rozumových bytostech: zdůrazňuje i ctnosti, vášně a jednotu duše a těla. V roce 1277, tři roky po jeho smrti, pařížský biskup odsoudil řadu tezí, mezi nimiž byly i některé Tomášovy; v roce 1323 byl prohlášen za svatého a od 19. století je jeho filozofie (tomismus) v katolické církvi silně doporučována.",
  zivot: "Pocházel ze šlechtického rodu z Aquina v jižní Itálii. Proti vůli rodiny vstoupil k dominikánům – rodina ho dokonce asi rok držela doma. Studoval u Alberta Velikého v Kolíně, učil v Paříži a v Itálii. Koncem roku 1273 přestal psát; podle tradice po zážitku při mši prohlásil, že vše, co napsal, je jako sláma. Zemřel cestou na koncil do Lyonu.",
  dila: ["Teologická suma (Summa theologiae, nedokončená)", "Suma proti pohanům", "O bytí a podstatě", "Komentáře k Aristotelovi"],
  nejiste: "Rok narození je přibližný (1224 nebo 1225). Výrok o „slámě“ známe z pozdějších svědectví při procesu svatořečení.",
  cteni: ["tomas-suma"]
}
]);
