/* Filka – pojmy, část 1 (okruhy Počátky až Rozum a jistota)
   Pole: id, nazev, okruh, heslo (jedna věta), lehce (první tři věty = shrnutí),
   myslenky (nejvýš pět bodů, jen to, co říká text), hloubka, autori (id myslitelů),
   cteni (id knih). */
Filka.pridej("pojmy", [
{
  id: "arche", nazev: "Arché – počátek všeho", okruh: "pocatky", autori: ["herakleitos", "parmenides"],
  heslo: "První řečtí filozofové hledali jediný počátek, z něhož vše vzniká.",
  lehce: "Arché je řecké slovo pro počátek, princip nebo základ. První filozofové v Mílétu se ptali, z čeho všechno je, a nehledali odpověď v mýtech, ale v přírodě samé. Thalés řekl, že počátkem je voda, Anaximenés vzduch a Hérakleitos oheň. Anaximandros přišel s odvážnou myšlenkou, že počátek je „neomezené“ (apeiron), které nemá žádnou určitou podobu. Důležitější než jejich odpovědi je otázka: poprvé se hledalo vysvětlení, které lze rozumem prověřit.",
  myslenky: [
    "Arché znamená počátek, princip a zároveň vládu nad věcmi.",
    "Míléťané hledali vysvětlení v přírodě, ne v mýtech.",
    "Thalés: voda; Anaximenés: vzduch; Hérakleitos: oheň.",
    "Anaximandros: počátkem je neomezené (apeiron).",
    "Podstatná je nová otázka, která se dá rozumem prověřovat."
  ],
  hloubka: "Slovo arché má v řečtině dvojí význam: „začátek“ a „vláda“ (jako v slově monarchie). Počátek proto není jen to, co bylo na začátku, ale to, co věci stále nese a řídí. Zprávy o Thalétovi, Anaximandrovi a Anaximenovi máme hlavně od Aristotela, který je četl jako předchůdce své nauky o „látkové příčině“; jeho výklad je proto zbarvený jeho vlastní filozofií. Anaximandrův zlomek, podle něhož věci „platí pokutu a odčinění za své bezpráví podle pořádku času“, je nejstarší dochovanou větou evropské filozofie. Odborníci také upozorňují, že rozdíl mezi mýtem a logem nebyl tak ostrý: první filozofové používali obrazy a jazyk básníků.",
  cteni: ["diogenes-zivoty"]
},
{
  id: "logos", nazev: "Logos", okruh: "pocatky", autori: ["herakleitos", "epiktetos", "jezis"],
  heslo: "Slovo, řeč i rozumný řád světa – jeden z nejbohatších pojmů filozofie.",
  lehce: "Logos je řecké slovo, které znamená slovo, řeč, výpočet, důvod i rozum. U Hérakleita je logos skrytý řád, podle něhož se svět proměňuje a který je všem společný. Stoikové chápali logos jako božský rozum, který proniká celým vesmírem a je přítomen i v lidské mysli. Janovo evangelium začíná větou „Na počátku bylo Slovo“, kde řecký text říká logos. Křesťanští myslitelé tak spojili řeckou filozofii s vírou v Krista jako vtělené Slovo.",
  myslenky: [
    "Logos znamená slovo, řeč, důvod i rozum.",
    "U Hérakleita je logos společný řád světa.",
    "Stoikové: logos je božský rozum v celém vesmíru i v člověku.",
    "Janovo evangelium nazývá Krista Logem (Slovem).",
    "Z logu pochází slovo „logika“ a koncovka „-logie“."
  ],
  hloubka: "Hérakleitos si stěžuje, že lidé logos neslyší, ačkoli je stále přítomný – jako by žili ve snu, každý ve svém soukromém světě. Stoikové rozlišují „logos endiathetos“ (vnitřní myšlenku) a „logos proforikos“ (vyslovené slovo) a mluví o „semenných lozích“, z nichž rostou jednotlivé věci. Židovský filozof Filón Alexandrijský spojil logos s biblickou moudrostí a viděl v něm prostředníka mezi Bohem a světem; tento krok připravil cestu prologu Janova evangelia (Jan 1,1–14). Justin Mučedník pak učil, že semena logu byla přítomna i u pohanských filozofů, takže Sókratés byl v jistém smyslu „křesťanem před Kristem“. Moderní filozofie (Heidegger, Derrida) kriticky zkoumá, jak pojem logu ovlivnil západní důraz na rozum a řeč.",
  cteni: ["herakleitos-zlomky", "bible-kralicka"]
},
{
  id: "panta-rhei", nazev: "Panta rhei – vše plyne", okruh: "pocatky", autori: ["herakleitos", "platon"],
  heslo: "Svět je ustavičná proměna, v níž se protiklady navzájem podmiňují.",
  lehce: "Panta rhei znamená řecky „vše plyne“ a bývá spojováno s Hérakleitem. Myšlenka říká, že nic není stálé, vše se mění jako voda v řece. Hérakleitos zároveň zdůrazňoval, že protiklady k sobě patří: cesta nahoru a dolů je jedna a táž. Spor a napětí nejsou poruchou, ale tím, co svět udržuje v pohybu. Proto prý řekl, že válka je otcem všech věcí.",
  myslenky: [
    "Vše se mění; nic nezůstává stejné.",
    "Protiklady tvoří jednotu: cesta nahoru a dolů je táž.",
    "Napětí a spor udržují svět v pohybu.",
    "Obraz řeky: zůstává řekou, i když voda stále proudí.",
    "Samotné heslo „panta rhei“ je pozdější shrnutí, ne doslovný zlomek."
  ],
  hloubka: "Formulace „panta rhei“ se v dochovaných zlomcích nevyskytuje; je to pozdější shrnutí, které vychází mimo jiné z Platónova Kratyla (402a) a Aristotelových zpráv. Hérakleitův obraz luku a lyry ukazuje „protichůdné napětí“ (palintropos harmonié): struna drží jen proto, že táhne proti rámu. Platón vykládal Hérakleita radikálně, jako by tvrdil, že nic nemá ani chvilkovou stálost, a dovodil, že pak by nebylo možné poznání; proto stál smyslový svět proti světu idejí. Hegel v Hérakleitovi viděl předchůdce dialektiky a napsal, že není věty od Hérakleita, kterou by nepřijal do své logiky. Moderní badatelé jsou opatrnější a zdůrazňují, že Hérakleitos klade stejný důraz na změnu jako na jednotu a míru.",
  cteni: ["herakleitos-zlomky"]
},
{
  id: "byti", nazev: "Bytí a nebytí", okruh: "pocatky", autori: ["parmenides", "heidegger"],
  heslo: "Parmenidova otázka, co znamená „je“, se stala základní otázkou metafyziky.",
  lehce: "Parmenidés si všiml slovíčka „je“ a ptal se, co znamená, že něco je. Došel k tomu, že nebytí nelze ani myslet, ani vyslovit. Z toho vyvodil, že nic nevzniká ani nezaniká, protože by muselo vzniknout z nebytí. Pohyb a mnohost, které vidíme, prohlásil za klam smyslů. Tím položil otázku, s níž se pak museli vyrovnat všichni další filozofové.",
  myslenky: [
    "Totéž je myslet i být.",
    "Nebytí nelze myslet ani vyslovit.",
    "Co jest, nevzniká ani nezaniká.",
    "Smysly ukazují mnohost a pohyb, rozum jednotu.",
    "Heidegger se k otázce po bytí vrátil ve 20. století."
  ],
  hloubka: "Parmenidova báseň rozlišuje dvě cesty: „že jest a že nemůže nebýt“ a „že není a že nutně nebýt musí“. Druhá je podle bohyně neschůdná, protože nebytí nelze poznat. Třetí, nejhorší cesta je cesta smrtelníků, kteří zaměňují bytí a nebytí. Z tohoto základu Parmenidés odvozuje „znaky“ jsoucna: je nezrozené, nepomíjivé, celé, jedno, nehybné a podobné dobře okrouhlé kouli. Řecké „einai“ může znamenat existenci („je“), vlastnost („je bílý“) i pravdivost („je tomu tak“) a Parmenidés je možná záměrně nerozlišuje. Platón v Sofistovi navrhl řešení: „nebytí“ lze chápat jako „jiné než“, a ne jako absolutní nic. Heidegger o 2400 let později tvrdil, že západní filozofie bytí „zapomněla“, protože zkoumala jen jsoucna, tedy jednotlivé věci.",
  cteni: ["parmenides-basen"]
},
{
  id: "maieutika", nazev: "Sókratovská metoda: ironie a maieutika", okruh: "atheny", autori: ["sokrates", "platon"],
  heslo: "Pravdu nelze druhému nalít do hlavy – lze mu jen pomoci, aby ji v sobě porodil.",
  lehce: "Sókratés učil tak, že se ptal. Nejprve předstíral, že nic neví, a nechal partnera vyslovit jeho názor; tomu se říká sókratovská ironie. Pak dalšími otázkami ukázal, že názor vede k rozporu, a partner musel přiznat, že vlastně neví. Teprve potom mohli společně hledat lepší odpověď. Sókratés to přirovnával k řemeslu své matky, porodní báby, a říkal mu maieutika, porodnické umění duše.",
  myslenky: [
    "Ironie: Sókratés předstírá nevědomost a nechává mluvit druhého.",
    "Elenchos: otázkami ukáže rozpor v partnerově názoru.",
    "Uznání nevědomosti otvírá cestu k hledání.",
    "Maieutika: pomoci druhému „porodit“ vlastní poznání.",
    "Cílem není vyhrát spor, ale společně se přiblížit pravdě."
  ],
  hloubka: "Obraz porodnictví podává Platón v dialogu Theaitétos (149a–151d): Sókratés říká, že sám je „neplodný“ moudrostí, ale umí rozpoznat, zda myšlenka mladíka je zdravé dítě, nebo „větrné vejce“. Elenchos, vyvracení, funguje tak, že Sókratés nepoužívá vlastní teze, ale ukazuje rozpor mezi přesvědčeními, která partner sám zastává. Mnoho raných dialogů končí aporií, bezvýchodností: definice odvahy nebo zbožnosti se nenajde. To není neúspěch, ale „očištění“ od falešného vědění. Vlastnosti této metody se dodnes používají ve výuce práva, medicíny a v terapii (sókratovský dialog v kognitivní terapii). Kritici – už v antice – upozorňovali, že Sókratova ironie může působit povýšeně a že lidé, kterým zbořil jistoty, se cítili poníženi.",
  cteni: ["platon-obrana", "platon-theaitetos"]
},
{
  id: "ideje", nazev: "Platónovy ideje", okruh: "atheny", autori: ["platon", "aristoteles"],
  heslo: "Věčné, neměnné vzory, podle nichž jsou věci tím, čím jsou.",
  lehce: "Platón si všiml, že kruhů nakreslených rukou je mnoho a žádný není dokonalý, a přece víme, co je kruh. Tento dokonalý kruh, který nikdy nevidíme, je idea kruhu. Stejně tak existuje idea krásy, spravedlnosti nebo dobra. Ideje jsou věčné a neměnné, kdežto věci kolem nás vznikají a zanikají. Věci jsou krásné nebo spravedlivé jen díky tomu, že mají „podíl“ na idejích.",
  myslenky: [
    "Idea je neměnný vzor, podle něhož věci jsou tím, čím jsou.",
    "Ideje poznáváme rozumem, ne smysly.",
    "Věci mají na idejích „podíl“ (methexis).",
    "Nejvyšší je idea dobra.",
    "Aristotelés namítal, že ideje nemohou existovat odděleně od věcí."
  ],
  hloubka: "Řecké slovo „idea“ i „eidos“ souvisí se slovesem vidět a znamenají vzhled, podobu. Platón nikde nepodává ucelenou „teorii idejí“; představy se v dialozích liší. Ve Faidónu ideje slouží k důkazu nesmrtelnosti duše, v Ústavě k nauce o poznání (podobenství o úsečce), v Symposiu k nauce o lásce. V dialogu Parmenidés Platón sám předkládá vážné námitky – například argument „třetího člověka“: pokud je idea člověka a jednotliví lidé si jsou podobní, potřebujeme další ideu, která tuto podobnost vysvětlí, a tak do nekonečna. Aristotelés tento argument převzal. Nauka o idejích ovlivnila novoplatonismus, Augustina (ideje jako myšlenky v Boží mysli) i moderní filozofii matematiky (platonismus: čísla existují nezávisle na nás).",
  cteni: ["platon-ustava", "platon-faidon"]
},
{
  id: "jeskyne", nazev: "Podobenství o jeskyni", okruh: "atheny", autori: ["platon", "sokrates"],
  heslo: "Lidé jsou jako vězni, kteří pokládají stíny na stěně za skutečnost.",
  lehce: "V Platónově Ústavě vypráví Sókratés příběh o vězních, kteří jsou odmalička spoutaní v jeskyni a vidí jen stíny na stěně. Stíny vrhají předměty, které za nimi kdosi nese před ohněm. Vězni považují stíny za skutečnost, protože nic jiného neznají. Když je jeden osvobozen a vyjde ven, oslní ho slunce a teprve postupně vidí skutečný svět. Až se vrátí a vypráví to ostatním, vysmějí se mu, a kdyby mohli, zabili by ho.",
  myslenky: [
    "Vězni pokládají stíny za skutečnost, protože nic jiného neznají.",
    "Cesta ven je bolestná: oči si musí zvyknout na světlo.",
    "Slunce představuje ideu dobra, zdroj pravdy.",
    "Vzdělání není nalévání vědění, ale „obrácení duše“.",
    "Návrat do jeskyně naráží na odpor – narážka na Sókratův osud."
  ],
  hloubka: "Podobenství stojí na začátku 7. knihy Ústavy (514a–520a) a navazuje na podobenství o slunci a o úsečce. Jeskyně odpovídá viditelnému světu, oheň slunci, svět venku světu idejí. Platón výslovně říká, že výchova (paideia) neznamená vkládat vědění do duše jako zrak do slepých očí, ale obrátit celou duši od toho, co se mění, k tomu, co je. Osvobozený má povinnost vrátit se a vládnout, ačkoli by raději zůstal venku – proto mají vládnout filozofové, kteří o moc nestojí. Podobenství se vykládá epistemologicky (stupně poznání), eticky (proměna života) i politicky (kritika demokracie, která Sókrata odsoudila). Heidegger z něj vyvodil proměnu chápání pravdy z „neskrytosti“ na „správnost“; Patočka v něm viděl jádro péče o duši.",
  cteni: ["platon-ustava"]
},
{
  id: "arete", nazev: "Ctnost (areté)", okruh: "atheny", autori: ["sokrates", "platon", "aristoteles"],
  heslo: "Zdatnost člověka být dobrým člověkem – a otázka, zda se dá naučit.",
  lehce: "Řecké slovo areté překládáme jako ctnost, ale původně znamenalo zdatnost nebo výtečnost. Dobrý nůž ostře řeže, dobrý kůň rychle běží, a dobrý člověk má být zdatný v tom, co je lidské. Sókratés tvrdil, že ctnost je vědění, takže kdo ví, co je dobré, bude dobře jednat. Platón rozlišil čtyři hlavní ctnosti: moudrost, statečnost, uměřenost a spravedlnost. Aristotelés pak ukázal, že ctnost se získává cvikem a zvykem, jako se hra na lyru učí hraním.",
  myslenky: [
    "Areté je zdatnost, výtečnost v tom, co je nám vlastní.",
    "Sókratés: ctnost je vědění.",
    "Čtyři hlavní ctnosti: moudrost, statečnost, uměřenost, spravedlnost.",
    "Aristotelés: ctnost je střed mezi krajnostmi.",
    "Ctnost se získává cvičením a zvykem."
  ],
  hloubka: "Ve starých eposech (Homér) je areté hlavně ctnost válečníka a aristokrata – síla, odvaha, sláva. Sofisté tvrdili, že ji dovedou za peníze naučit; Sókratés v dialogu Prótagorás a Menón zkoumá, zda je ctnost vůbec naučitelná. Z jeho intelektualismu plyne, že nikdo nečiní zlo dobrovolně: kdo dělá zlo, mýlí se v tom, co je pro něj dobré. Aristotelés to zpochybnil: zná případy „akrasie“, slabé vůle, kdy člověk ví, co je lepší, a přece jedná jinak. Čtyři kardinální ctnosti převzala křesťanská tradice (Ambrož, Augustin, Tomáš) a doplnila je třemi „teologálními“: vírou, nadějí a láskou. Ve 20. století se k etice ctností vrátili např. Elizabeth Anscombe a Alasdair MacIntyre.",
  cteni: ["aristoteles-etika", "platon-ustava"]
},
{
  id: "latka-forma", nazev: "Látka a forma", okruh: "atheny", autori: ["aristoteles", "tomas-akvinsky"],
  heslo: "Každá věc je spojením toho, z čeho je, a toho, čím je.",
  lehce: "Aristotelés vysvětloval věci pomocí dvou pojmů: látky a formy. Bronzová socha je z bronzu (látka) a má tvar postavy (forma). Látka je to, z čeho věc je, forma je to, co z ní dělá právě tuto věc. U živých bytostí je formou duše, která tělo oživuje a dává mu jeho funkce. Tak Aristotelés nepotřeboval oddělené Platónovy ideje: forma je přímo ve věcech.",
  myslenky: [
    "Látka je to, z čeho věc je; forma to, čím je.",
    "Forma není oddělená od věci, ale je v ní.",
    "Duše je forma živého těla.",
    "Změna je přechod od možnosti k uskutečnění.",
    "Ke každé věci se lze ptát po čtyřech příčinách."
  ],
  hloubka: "Hylémorfismus (z řeckého hýlé – látka, morfé – tvar) je Aristotelova odpověď na Parmenida i Platóna. Látka je čistá možnost (dynamis) a forma uskutečnění (energeia, entelecheia). Semeno je v možnosti stromem a růst je jeho uskutečňování. Čtyři příčiny (aitiai) jsou látková (z čeho), formální (co to je), účinná (co to způsobilo) a účelová (k čemu to je); moderní věda si ponechala hlavně příčinu účinnou. Ve spise O duši Aristotelés říká, že duše je „první uskutečnění přirozeného těla, které má v možnosti život“. Proto se nemusí ptát, zda je duše a tělo jedno, stejně jako se neptáme, zda je jedno vosk a pečeť v něm. Tomáš Akvinský hylémorfismus převzal, ale tvrdil, že lidská duše, protože myslí, může existovat i bez těla – a tím vstoupil do sporu s některými aristoteliky (averroisty).",
  cteni: ["aristoteles-etika"]
},
{
  id: "ataraxie", nazev: "Ataraxie – klid mysli", okruh: "umeni-zit", autori: ["epikuros", "epiktetos"],
  heslo: "Stav, kdy mysl není zmítaná strachem a neklidem.",
  lehce: "Ataraxie znamená řecky „nezmítanost“ a označuje klid mysli. Pro Epikúra byla spolu s tělem bez bolesti nejvyšším cílem života. K ataraxii vede podle něj porozumění přírodě, které nás zbaví strachu z bohů a ze smrti. Také skeptici usilovali o ataraxii, ale jinou cestou: zdržet se soudů o tom, co nevíme. Stoikové mluvili spíše o apatheii, osvobození od vášní, které nás ovládají.",
  myslenky: [
    "Ataraxie je klid mysli, stav bez neklidu a strachu.",
    "Epikúros: cesta k ní vede přes porozumění přírodě.",
    "Smrt se nás netýká, a proto se jí nemusíme bát.",
    "Skeptici dosahují klidu zdržením se soudu.",
    "Stoikové mluví o podobném cíli – o osvobození od vášní."
  ],
  hloubka: "Epikúrův „čtyřnásobný lék“ (tetrafarmakos), jak ho zaznamenal Filodémos, shrnuje cestu k ataraxii: bohů se není třeba bát, smrti se není třeba bát, dobro lze snadno získat a zlo snadno snést. Argument proti strachu ze smrti zní: dobro a zlo spočívají ve vnímání, smrt je konec vnímání, a proto pro nás není ničím. Lucretius přidává „argument symetrie“: před naším narozením nás neděsila nekonečná doba, kdy jsme nebyli, tak proč by nás měla děsit doba po smrti. Pyrrhónští skeptici (Sextus Empiricus) líčí ataraxii jako náhodu: malíř Apellés nemohl namalovat pěnu u koňské huby, ve vzteku hodil houbu na obraz – a vznikla dokonalá pěna. Podobně skeptik, který se vzdá snahy rozhodnout, najde klid. Moderní psychologie a terapie (např. práce s úzkostí) se k těmto myšlenkám často vracejí.",
  cteni: ["epikuros-listy", "lucretius-o-prirode"]
},
{
  id: "v-nasi-moci", nazev: "Co je a co není v naší moci", okruh: "umeni-zit", autori: ["epiktetos", "marcus-aurelius"],
  heslo: "Stoické rozlišení, které je základem vnitřní svobody.",
  lehce: "Epiktétova Příručka začíná rozlišením: některé věci jsou v naší moci a jiné ne. V naší moci jsou naše úsudky, přání, odpor a rozhodnutí. Nejsou v naší moci tělo, majetek, pověst, úřady a vše, co dělají druzí. Když chceme ovládat to, co ovládat nemůžeme, jsme nešťastní a závislí. Když se soustředíme na své úsudky a jednání, jsme svobodní.",
  myslenky: [
    "V naší moci jsou úsudky, přání, odpor a rozhodnutí.",
    "Mimo naši moc je tělo, majetek, pověst a jednání druhých.",
    "Trápení vzniká, když chceme ovládat to, co nemůžeme.",
    "Neznepokojují nás věci, ale naše mínění o nich.",
    "Toto rozlišení je cesta k vnitřní svobodě."
  ],
  hloubka: "Rozlišení (řecky ta ef' hémin a ta uk ef' hémin) neznamená lhostejnost ke světu. Stoik se může snažit uzdravit, vydělat nebo přesvědčit, ale ví, že výsledek nemá v moci, a proto si jeho dosažení nedává za podmínku štěstí. Moderní autoři (např. William Irvine) mluví o „trichotomii“: něco ovlivňujeme částečně, a tam se máme soustředit na vlastní výkon, ne na výsledek. Cicero použil obraz lučištníka: udělá vše pro to, aby trefil, ale zda šíp trefí, už nezávisí jen na něm. Toto rozlišení je známé i z „modlitby za klid mysli“, připisované teologu Reinholdu Niebuhrovi, a kognitivně behaviorální terapie se ke stoikům výslovně hlásí (Albert Ellis, Aaron Beck).",
  cteni: ["epiktetos-prirucka", "marcus-hovory"]
},
{
  id: "kosmopolis", nazev: "Občan světa (kosmopolis)", okruh: "umeni-zit", autori: ["marcus-aurelius", "epiktetos"],
  heslo: "Všichni lidé sdílejí rozum, a proto patří do jedné světové obce.",
  lehce: "Když se kynika Diogena ptali, odkud je, prý odpověděl, že je občanem světa, kosmopolitou. Stoikové tuto myšlenku rozvinuli: všichni lidé mají podíl na rozumu, a proto tvoří jedno velké společenství. Rodiště, jazyk ani postavení nerozhodují o tom, kdo je člověk. Marcus Aurelius psal, že jako Antoninus je jeho obcí Řím, ale jako člověk celý svět. To neznamenalo opustit vlastní obec, ale rozšiřovat kruh, o který pečujeme.",
  myslenky: [
    "Diogenés: jsem občanem světa.",
    "Všichni lidé sdílejí rozum a tvoří jedno společenství.",
    "Na původu a postavení nezáleží, když jde o lidskou hodnotu.",
    "Marcus Aurelius: mou obcí je Řím i celý svět.",
    "Péče se rozšiřuje v kruzích od sebe k celému lidstvu."
  ],
  hloubka: "Stoik Hieroklés (2. století) popsal člověka jako střed soustředných kruhů: sebe, rodinu, příbuzné, spoluobčany a nakonec celé lidstvo. Úkolem je „stahovat kruhy k sobě“, tedy jednat s cizími jako s příbuznými. Seneca rozlišoval dvě obce: tu, do níž jsme se narodili, a tu velkou, „v níž jsou bohové i lidé“. Kosmopolitismus ovlivnil římské právo (ius gentium), křesťanský univerzalismus („není už Žid ani Řek“, Gal 3,28) i Kantův spis K věčnému míru, který mluví o „světoobčanském právu“ na pohostinnost. V současnosti ho rozvíjí např. Martha Nussbaumová; kritici se ptají, zda abstraktní láska k lidstvu nezanedbává konkrétní vztahy a kulturní příslušnost.",
  cteni: ["marcus-hovory", "diogenes-zivoty", "kant-mir"]
},
{
  id: "kazani-na-hore", nazev: "Kázání na hoře", okruh: "vira-rozum", autori: ["jezis", "augustin"],
  heslo: "Ježíšovo nejznámější etické učení, které obrací obvyklé hodnoty.",
  lehce: "Kázání na hoře je soubor Ježíšových výroků v Matoušově evangeliu (kapitoly 5–7). Začíná blahoslavenstvími: blahoslavení jsou chudí duchem, plačící, tiší, milosrdní a ti, kdo jsou pronásledováni pro spravedlnost. Ježíš v něm učí milovat nepřátele, neodplácet zlo zlem a nastavit druhou tvář. Klade důraz na vnitřní postoj: nestačí nezabít, je třeba se i nehněvat. Kázání obsahuje i modlitbu Otče náš a takzvané zlaté pravidlo.",
  myslenky: [
    "Blahoslavenství obracejí běžné představy o štěstí.",
    "Milujte své nepřátele a modlete se za ty, kdo vás pronásledují.",
    "Neodplácet zlo zlem – nastavit druhou tvář.",
    "Záleží na vnitřním postoji, ne jen na vnějším činu.",
    "Zlaté pravidlo: co chcete, aby lidé činili vám, čiňte i vy jim."
  ],
  hloubka: "Lukášovo evangelium má kratší paralelu, tzv. Kázání na rovině (Lk 6,17–49), a většina biblistů se domnívá, že obě vycházejí ze společného souboru výroků. Ježíš opakovaně říká „slyšeli jste, že bylo řečeno… ale já vám pravím“ – nejde ovšem o zrušení Zákona, ale podle Mt 5,17 o jeho „naplnění“. Vykladači se dlouho přou, jak má být kázání chápáno: jako příkaz pro všechny (anabaptisté, kvakeři, Tolstoj), jako ideál, který ukazuje, že člověk potřebuje milost (Luther), nebo jako etika pro učedníky v očekávání blízkého Božího království (Albert Schweitzer). Zlaté pravidlo existuje i v jiných tradicích (Konfucius, rabín Hillel), obvykle v záporné podobě: co nechceš, aby činili tobě, nečiň jiným. Kázání ovlivnilo nenásilný odpor Gándhího a Martina Luthera Kinga. Filozofové (Nietzsche, Max Weber) se ptali, zda je možné podle něj řídit stát – Weber rozlišil „etiku smýšlení“ a „etiku odpovědnosti“.",
  cteni: ["bible-kralicka", "tolstoj-kralovstvi"]
},
{
  id: "gnosticismus", nazev: "Gnosticismus", okruh: "vira-rozum", autori: ["augustin", "platon"],
  heslo: "Proudy raného křesťanského období, které hledaly spásu v tajném poznání.",
  lehce: "Gnosticismus je souhrnný název pro různá náboženská hnutí ve 2. a 3. století, která slibovala spásu skrze tajné poznání, řecky gnósis. Mnoho gnostiků věřilo, že hmotný svět nestvořil dobrý nejvyšší Bůh, ale nižší a nedokonalá bytost, demiurg. Lidská duše je podle nich jiskra světla uvězněná v těle a ve hmotě. Spasitel přináší poznání, které jiskře umožní vrátit se domů. Církevní otcové gnosticismus odmítli jako herezi, protože popíral dobrotu stvoření.",
  myslenky: [
    "Gnósis znamená poznání, které vysvobozuje.",
    "Hmotný svět je vnímán jako vězení, ne jako dobré stvoření.",
    "Svět stvořil nižší bůh, demiurg, ne nejvyšší Bůh.",
    "Duše je jiskra světla, která se má vrátit ke svému zdroji.",
    "Církevní otcové gnózi odmítli jako herezi."
  ],
  hloubka: "Dlouho jsme gnostiky znali jen z polemik jejich odpůrců, zejména z Ireneova spisu Proti herezím (asi 180). Roku 1945 byla u egyptského Nag Hammádí nalezena knihovna koptských rukopisů (mj. Tomášovo evangelium, Janova apokryfa, Evangelium pravdy), která umožnila číst gnostické texty přímo. Badatelé dnes zdůrazňují, že „gnosticismus“ je moderní souhrnná kategorie a že jednotlivá hnutí (valentiniáni, sethiáni, Markión, který se za gnostika někdy nepočítá) se velmi lišila; Michael Allen Williams navrhl tento pojem dokonce opustit. Gnostické myšlení čerpalo z platonismu (demiurg z Timaia), židovské apokalyptiky a raného křesťanství. Plótínos sepsal spis Proti gnostikům, protože pohrdali krásou kosmu. Augustin byl devět let manichejcem, stoupencem příbuzného dualistického náboženství. Moderní myslitelé (Hans Jonas, Eric Voegelin) používali „gnózi“ jako klíč k výkladu moderních ideologií, což je ale spíše analogie než historická souvislost.",
  cteni: ["irenej-proti-herezim"]
},
{
  id: "demiurg", nazev: "Demiurg", okruh: "vira-rozum", autori: ["platon"],
  heslo: "Božský řemeslník, který utváří svět – u Platóna dobrý, u gnostiků nedokonalý.",
  lehce: "Demiurg znamená řecky řemeslník, ten, kdo pracuje pro lid. V Platónově dialogu Timaios je to božský tvůrce, který uspořádal chaotickou hmotu podle věčných idejí. Je dobrý a nezávistivý, proto chtěl, aby svět byl co nejlepší. Netvoří však z ničeho, ale dává tvar tomu, co už je. V gnostických textech se demiurg stal záporným: nižší, nevědomý bůh, který stvořil vězení hmoty.",
  myslenky: [
    "Demiurg znamená řemeslník.",
    "U Platóna uspořádá hmotu podle věčných vzorů (idejí).",
    "Platónův demiurg je dobrý a chce, aby svět byl co nejlepší.",
    "Netvoří z ničeho, ale dává tvar.",
    "Gnostici z něj udělali nižšího, nevědomého boha."
  ],
  hloubka: "V Timaiu (29e–30a) Platón píše, že tvůrce byl dobrý, a „v dobrém nevzniká nikdy žádná závist“; proto chtěl, aby vše bylo co nejpodobnější jemu. Svět je proto „živá bytost s duší a rozumem“. Zda Platón myslel demiurga doslova, nebo jen jako způsob výkladu, se sporovali už jeho žáci v Akademii. Novoplatonici (Plótínos) demiurga zařadili do své hierarchie jako božský Rozum (nús). Křesťanská teologie převzala obraz Boha jako tvůrce, ale zdůraznila stvoření z ničeho (creatio ex nihilo), což Platón neučí. V gnostických textech nese demiurg často jméno Jaldabaóth a bývá ztotožňován s Bohem Starého zákona – proto církevní otcové gnózi ostře odmítli. Slovo se dnes užívá i obrazně pro tvůrce nebo autora, který „stvořil svět“ románu.",
  cteni: ["platon-timaios"]
},
{
  id: "milost", nazev: "Milost", okruh: "vira-rozum", autori: ["augustin", "tomas-akvinsky"],
  heslo: "Nezasloužený dar Boží lásky, bez něhož se podle Augustina člověk nemůže zachránit.",
  lehce: "Milost (latinsky gratia) znamená v křesťanské teologii nezasloužený dar od Boha. Augustin tvrdil, že člověk je hříchem tak oslaben, že nemůže sám chtít a dělat dobro. Potřebuje milost, která vůli uzdraví a pohne k dobru. Proti tomu mnich Pelagius učil, že člověk se může rozhodnout pro dobro vlastními silami. Spor o milost a svobodnou vůli se táhne dějinami až k reformaci.",
  myslenky: [
    "Milost je nezasloužený Boží dar.",
    "Augustin: bez milosti člověk nemůže chtít dobro.",
    "Pelagius: člověk se může rozhodnout pro dobro sám.",
    "Tomáš Akvinský: milost přírodu nepotlačuje, ale zdokonaluje.",
    "Spor o milost pokračoval v reformaci (Luther, Kalvín, Erasmus)."
  ],
  hloubka: "Augustinův spor s Pelagiem (po roce 411) se týkal dědičného hříchu: Augustin tvrdil, že Adamův hřích přechází na všechny lidi a oslabuje vůli, Pelagius to popíral. Koncil v Kartágu (418) Pelagiovo učení odsoudil. Augustin později došel k nauce o předurčení: Bůh ze své svobodné vůle vyvolil některé ke spáse; to vyvolalo otázku, zda je pak spravedlivé trestat ostatní. Tomáš Akvinský zdůrazňoval, že milost nepůsobí proti přirozenosti, ale spolupracuje s ní (gratia non tollit naturam, sed perficit). Martin Luther učil, že člověk je ospravedlněn „pouhou milostí skrze víru“; Erasmus Rotterdamský hájil svobodnou vůli a Luther mu odpověděl spisem O nesvobodné vůli (1525). Filozoficky souvisí spor s otázkou, jak je svoboda slučitelná s Boží prozřetelností. Mimo teologii pojem milosti zkoumali například Simone Weilová nebo Paul Ricœur.",
  cteni: ["augustin-vyznani"]
},
{
  id: "pet-cest", nazev: "Pět cest Tomáše Akvinského", okruh: "vira-rozum", autori: ["tomas-akvinsky", "aristoteles", "kant", "hume"],
  heslo: "Pět argumentů, jak od pozorování světa rozumem dojít k Bohu.",
  lehce: "Tomáš Akvinský předložil v Teologické sumě pět „cest“, jak dokázat Boží existenci. Všechny začínají u něčeho, co pozorujeme na světě: pohyb, příčiny, nahodilost věcí, stupně dokonalosti a uspořádanost. Například vše, co se pohybuje, je pohybováno něčím jiným, a tato řada nemůže jít do nekonečna. Musí tedy existovat první hybatel, který sám pohybován není. Tomu, říká Tomáš, všichni říkají Bůh.",
  myslenky: [
    "1. cesta: z pohybu k prvnímu hybateli.",
    "2. cesta: z řady příčin k první příčině.",
    "3. cesta: z nahodilých věcí k nutnému bytí.",
    "4. cesta: ze stupňů dokonalosti k nejdokonalejšímu.",
    "5. cesta: z uspořádanosti přírody k rozumnému řediteli."
  ],
  hloubka: "Pět cest najdeme v Teologické sumě (I, ot. 2, čl. 3). Tomáš odmítá Anselmův ontologický důkaz (z pojmu Boha), protože podle něj Boží podstatu neznáme; musíme začít od účinků. Cesty vycházejí z Aristotela (nehybný hybatel), z arabské filozofie (Avicennovo rozlišení nahodilého a nutného) a z platonismu (stupně dokonalosti). Důležité je, že „nekonečná řada“, kterou Tomáš odmítá, není nutně řada v čase, ale řada příčin, které působí teď – jako ruka, která hýbe holí, která hýbe kamenem. Hume ve svých Dialozích zpochybnil argument z uspořádanosti a Kant tvrdil, že všechny takové důkazy nakonec skrytě předpokládají důkaz ontologický a přesahují hranice zkušenosti. Darwinova teorie evoluce nabídla vysvětlení účelnosti v přírodě bez rozumného tvůrce. Současná filozofie náboženství (např. kosmologický argument Kalām, argument jemného vyladění) na Tomáše navazuje i ho kritizuje.",
  cteni: ["tomas-suma", "hume-dialogy"]
},
{
  id: "cogito", nazev: "Cogito, ergo sum", okruh: "rozum-jistota", autori: ["descartes", "augustin"],
  heslo: "Myslím, tedy jsem – jistota, která obstojí i v nejhlubší pochybnosti.",
  lehce: "Descartes chtěl najít něco, o čem nelze pochybovat, a proto začal pochybovat o všem. Smysly klamou, sen se nedá vždy odlišit od bdění, a možná nás klame i zlý démon. Ale i když se ve všem mýlím, musím existovat, abych se mohl mýlit. Myšlení je tedy jediné, co ode mě nelze oddělit. Odtud slavná věta „myslím, tedy jsem“, latinsky cogito, ergo sum.",
  myslenky: [
    "Metodická pochybnost: odmítnout vše, o čem lze pochybovat.",
    "Smysly i sny mohou klamat; možná i zlý démon.",
    "Kdo pochybuje, myslí – a kdo myslí, existuje.",
    "Cogito je první pevný bod poznání.",
    "Podobný argument podal už Augustin: „i když se mýlím, jsem“."
  ],
  hloubka: "V Rozpravě o metodě (1637) píše Descartes francouzsky „je pense, donc je suis“; latinskou podobu „cogito, ergo sum“ má v Principech filozofie (1644, I, 7). V Meditacích (1641) věta v této podobě vůbec není – tam říká, že výrok „jsem, existuji“ je nutně pravdivý, kdykoli ho vyslovím nebo pomyslím. Kritici se ptali, zda jde o úsudek (ze dvou premis) nebo o bezprostřední intuici; Descartes se klonil k intuici. Pierre Gassendi namítal, že by stejně dobře šlo říct „chodím, tedy jsem“; Descartes odpověděl, že jistotu má jen vědomí chůze, ne chůze sama. Georg Lichtenberg později poznamenal, že bychom měli říkat spíš „myslí se“, protože z myšlení nevyplývá, že existuje trvalé „já“. Augustinovo „si fallor, sum“ (O Boží obci XI, 26) předjímá stejný argument o 1200 let dříve.",
  cteni: ["descartes-rozprava", "descartes-meditace"]
},
{
  id: "sazka", nazev: "Pascalova sázka", okruh: "rozum-jistota", autori: ["pascal"],
  heslo: "Když nelze dokázat, zda Bůh existuje, je rozumné vsadit na to, že ano.",
  lehce: "Pascal tvrdil, že rozumem nedokážeme, zda Bůh existuje, ani že neexistuje. Přesto se musíme rozhodnout, jak žít, protože nerozhodnout se je také rozhodnutí. Pokud vsadíme na Boha a Bůh existuje, získáme nekonečně mnoho. Pokud neexistuje, ztratíme jen málo. Proto je podle Pascala rozumné vsadit na Boha.",
  myslenky: [
    "Rozumem nelze dokázat, zda Bůh je, nebo není.",
    "Nerozhodnout se nelze – už „jsme na lodi“.",
    "Kdo vsadí na Boha a vyhraje, získá nekonečně mnoho.",
    "Kdo prohraje, ztratí jen konečně mnoho.",
    "Kdo nemůže uvěřit, má začít jednat, jako by věřil."
  ],
  hloubka: "Sázka je ve fragmentu, který vydavatelé nazvali „Nekonečno – nic“ (Lafuma 418, Brunschvicg 233). Jde o jedno z prvních použití teorie rozhodování: porovnáváme očekávané hodnoty sázek. Pascal neříká, že sázka víru vytvoří; doporučuje, aby skeptik „bral svěcenou vodu a dával sloužit mše“, a tím se uvolnil pro víru. Kritici namítají: (1) argument „mnoha bohů“ – stejně dobře lze vsadit na jiné náboženství; (2) Bůh, který odměňuje víru z vypočítavosti, by nebyl dobrý; (3) víru nelze ovládat vůlí. Obránci odpovídají, že Pascal psal pro konkrétního čtenáře, který zvažoval křesťanství, a že sázka má hlavně ukázat, že lhostejnost k otázce Boha není rozumná. William James ji v eseji Vůle věřit kritizoval, ale navázal na ni myšlenkou „živé možnosti“.",
  cteni: ["pascal-myslenky"]
},
{
  id: "substance", nazev: "Bůh neboli příroda (Spinozova substance)", okruh: "rozum-jistota", autori: ["spinoza", "descartes", "leibniz"],
  heslo: "Existuje jen jedna substance, a všechny věci jsou její způsoby.",
  lehce: "Substance znamená ve filozofii to, co existuje samo o sobě a nepotřebuje k existenci nic jiného. Descartes uznával tři druhy substancí: Boha, mysl a hmotu. Spinoza řekl, že když substance nemá nic potřebovat, může být jen jedna, a to Bůh. Bůh tedy není mimo svět, ale je to sama příroda, latinsky Deus sive natura. Lidé, stromy i hvězdy jsou jen způsoby, jak se tato jedna substance projevuje.",
  myslenky: [
    "Substance je to, co je samo v sobě a nepotřebuje nic jiného.",
    "Spinoza: substance může být jen jedna – Bůh neboli příroda.",
    "Myšlení a rozprostraněnost jsou dva atributy téže substance.",
    "Jednotlivé věci jsou její způsoby (mody).",
    "Bůh nejedná podle účelů; vše plyne z jeho přirozenosti nutně."
  ],
  hloubka: "Spinoza rozlišuje „přírodu tvořící“ (natura naturans), tedy Boha jako příčinu, a „přírodu stvořenou“ (natura naturata), tedy souhrn modů. Kritizuje představu, že Bůh jedná jako člověk podle účelů: tato představa vzniká z nevědomosti a pověry. Bůh tak není osobní ani milosrdný v obvyklém smyslu a „nemiluje“ lidi zpět. Proto byl Spinoza po staletí označován za ateistu nebo panteistu; v 80. letech 18. století vypukl v Německu „spor o panteismus“, kdy Friedrich Heinrich Jacobi tvrdil, že Lessing se přiznal ke spinozismu. Goethe, Herder a později Hegel Spinozu obdivovali („buď spinozismus, nebo žádná filozofie“, řekl Hegel). Einstein na otázku, zda věří v Boha, odpověděl, že věří ve Spinozova Boha, který se zjevuje v harmonii světa. Leibniz naopak trval na mnohosti individuálních substancí – monád.",
  cteni: ["spinoza-etika"]
},
{
  id: "monady", nazev: "Monády", okruh: "rozum-jistota", autori: ["leibniz"],
  heslo: "Nejjednodušší duchovní jednotky, z nichž se skládá vesmír.",
  lehce: "Leibniz uvažoval, že vše složené se musí skládat z něčeho jednoduchého. Tyto nejjednodušší prvky nazval monády. Monády nemají části, tvar ani velikost, takže nejsou hmotné, ale podobají se duším. Každá monáda zrcadlí celý vesmír, ale ze svého úhlu a s různou jasností. Monády nemají „okna“, nepůsobí na sebe, a jejich soulad zajistil Bůh předem.",
  myslenky: [
    "Monády jsou jednoduché substance bez částí.",
    "Každá monáda zrcadlí celý vesmír ze svého pohledu.",
    "Monády nemají okna: nepůsobí přímo jedna na druhou.",
    "Jejich soulad je předzjednaná harmonie od Boha.",
    "Monády se liší jasností svých vjemů (od kamene po Boha)."
  ],
  hloubka: "Leibniz shrnul své učení v krátké Monadologii (1714) o 90 paragrafech. Monády mají „percepce“ (vjemy) a „apetice“ (snahu přecházet od jedné percepce k další). Ne všechny percepce jsou vědomé: Leibniz jako první soustavně mluví o „malých percepcích“, které si neuvědomujeme – například zvuk jednotlivých vln, z nichž slyšíme šumění moře. Tím předjímá pojem nevědomí. Předzjednanou harmonii vysvětluje obrazem dvou hodin, které jdou přesně stejně ne proto, že by se ovlivňovaly, ale protože je dokonale seřídil hodinář. Tím řešil karteziánský problém spojení duše a těla. Kritici (Voltaire, Kant) považovali monadologii za spekulaci bez opory ve zkušenosti; přesto inspirovala pozdější panpsychismus a některé úvahy ve filozofii fyziky.",
  cteni: ["leibniz-monadologie"]
}
]);
