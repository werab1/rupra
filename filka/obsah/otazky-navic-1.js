/* Filka – další kontrolní otázky (starověk). Ke každému tématu 4 otázky navíc k té v otazky.js.
   Aplikace vždy nabídne 3 z 5. Formát: o = otázka, m = možnosti (PRVNÍ je správná, aplikace je zamíchá), p = vysvětlení. */
Filka.pridej("otazkyNavic", {
"thales": [
 { o: "Proč je Thalés důležitý, i když jeho odpověď „voda“ dnes neplatí?", m: ["Jako první hledal vysvětlení v přírodě, ne v mýtech", "Dokázal, že voda je chemický prvek", "Napsal první učebnici filozofie"], p: "Podstatná je nová otázka a způsob hledání, ne samotná odpověď." },
 { o: "Kdo podle tradice označil Thaléta za prvního filozofa?", m: ["Aristotelés", "Platón", "Hegel"], p: "Zprávu o Thalétovi máme hlavně od Aristotela." },
 { o: "Čím ještě byl Thalés kromě filozofa?", m: ["Matematikem, astronomem a rádcem svého města", "Římským císařem", "Kazatelem v Jeruzalémě"], p: "Spojoval teorii s praxí – geometrii, astronomii i rady obci." },
 { o: "Co Thalés podle zpráv tvrdil o magnetu?", m: ["Má duši, protože hýbe železem", "Je to zkamenělá voda", "Je důkazem atomů"], p: "Odtud jeho výrok, že „všechno je plné bohů“." }
],
"arche": [
 { o: "Co znamená řecké slovo arché?", m: ["Počátek, princip a zároveň vláda", "Konec a zánik", "Krása a umění"], p: "Arché je to, z čeho vše vzniká a co věci nese." },
 { o: "Kde působili první filozofové, kteří hledali arché?", m: ["V Mílétu", "V Římě", "V Alexandrii"], p: "Míléťané – Thalés, Anaximandros, Anaximenés." },
 { o: "Co označil za počátek Anaximenés?", m: ["Vzduch", "Oheň", "Číslo"], p: "Thalés vodu, Anaximenés vzduch, Hérakleitos oheň." },
 { o: "Co je na otázce po arché nejpodstatnější?", m: ["Poprvé se hledá vysvětlení, které lze rozumem prověřit", "Že vždy vede ke stejné odpovědi", "Že ji rozhodli kněží"], p: "Rozhodující je nový způsob tázání, ne konkrétní látka." }
],
"anaximandros": [
 { o: "Jak se jmenuje Anaximandrův počátek všeho?", m: ["Apeiron – neomezené", "Logos", "Atom"], p: "Neomezené nemá žádnou určitou podobu." },
 { o: "Co podle Anaximandra vzniká z neomezeného?", m: ["Protiklady jako teplé a studené", "Platónské ideje", "Čtyři Hérakleitovy řeky"], p: "Protiklady se z apeironu oddělují a do něj vracejí." },
 { o: "Co tvrdil Anaximandros o Zemi?", m: ["Volně visí uprostřed vesmíru a nic ji nedrží", "Stojí na zádech želvy", "Je plochá a plave na ohni"], p: "Byl to odvážný krok – Země nepotřebuje oporu." },
 { o: "Jakým praktickým dílem se Anaximandros proslavil?", m: ["Nakreslil první mapu světa", "Postavil první knihovnu", "Vynalezl knihtisk"], p: "Tradice mu připisuje první mapu i sluneční hodiny." }
],
"pythagoras": [
 { o: "Jakému poměru odpovídá oktáva?", m: ["2 : 1", "3 : 1", "5 : 4"], p: "Souzvuky odpovídají jednoduchým poměrům čísel." },
 { o: "Co věřili pythagorejci o duši?", m: ["Je nesmrtelná a stěhuje se do jiných těl", "Zaniká spolu s tělem", "Je složená z atomů ohně"], p: "Nauce se říká metempsychóza – stěhování duší." },
 { o: "Kde Pythagorás založil své společenství?", m: ["V jižní Itálii (Krotón)", "V Athénách", "V Egyptě"], p: "Společenství spojovalo filozofii, matematiku a náboženský život." },
 { o: "Čím byla filozofie pro pythagorejce?", m: ["Způsobem života, který duši očišťuje", "Placenou výukou řečnictví", "Pouze matematickou disciplínou"], p: "Proto měli i přísná životní pravidla." }
],
"herakleitos": [
 { o: "Jak se podle Hérakleita k sobě mají protiklady?", m: ["Patří k sobě a tvoří jednotu", "Navzájem se vyhlazují", "Nemají spolu nic společného"], p: "Nemoc dělá příjemným zdraví, hlad nasycení." },
 { o: "Jaký obraz světa Hérakleitos používal?", m: ["Oheň, který stále hoří a proměňuje se", "Nehybnou kouli", "Prázdnou nádobu"], p: "Oheň je obrazem neustálé proměny." },
 { o: "Co vyčítal Hérakleitos většině lidí?", m: ["Žijí, jako by měli soukromý rozum, a logos přehlížejí", "Že příliš studují matematiku", "Že nevěří v Dia"], p: "Logos je společný všem, ale lidé ho neslyší." },
 { o: "Co je podle Hérakleita stálost, kterou kolem sebe vidíme?", m: ["Jen zdání – vše se mění", "Jediná skutečnost", "Dílo bohů"], p: "Den přechází v noc, mládí ve stáří, teplé chladne." }
],
"panta-rhei": [
 { o: "Co znamená „panta rhei“?", m: ["Vše plyne", "Člověk je měřítkem", "Poznej sám sebe"], p: "Myšlenka, že nic nezůstává stejné." },
 { o: "Co podle Hérakleita udržuje svět v pohybu?", m: ["Napětí a spor", "Klid a nečinnost", "Vůle jednoho vládce"], p: "Proto prý řekl, že válka je otcem všech věcí." },
 { o: "Jak to, že řeka zůstává řekou, i když voda proudí?", m: ["Její totožnost tvoří právě stálé proudění", "Protože voda se nikdy nemění", "Řeka ve skutečnosti neexistuje"], p: "Stálost a změna nejsou protiklady, ale dvě stránky téhož." },
 { o: "Je „panta rhei“ doslovný Hérakleitův zlomek?", m: ["Ne, je to pozdější shrnutí", "Ano, je to jeho první věta", "Ano, stojí na jeho hrobě"], p: "V dochovaných zlomcích se tato formulace nevyskytuje." }
],
"logos": [
 { o: "Jak chápali logos stoikové?", m: ["Jako božský rozum v celém vesmíru i v člověku", "Jako náhodu", "Jako peníze"], p: "Stoikové převzali Hérakleitův pojem a rozvinuli ho." },
 { o: "Kde v Bibli se objevuje logos?", m: ["Na začátku Janova evangelia: „Na počátku bylo Slovo“", "V Žalmech o stvoření hvězd", "Ve Skutcích apoštolů o Pavlovi"], p: "Řecký text říká logos tam, kde český překlad Slovo." },
 { o: "Které české slovo z logu pochází?", m: ["Logika", "Lokomotiva", "Lóže"], p: "Z logu pochází i koncovka -logie (biologie, teologie)." },
 { o: "Co je logos u Hérakleita?", m: ["Skrytý řád proměny, společný všem", "Jméno boha moře", "Druh poezie"], p: "Svět se mění, ale podle logu." }
],
"parmenides": [
 { o: "Čemu dává Parmenidés přednost – smyslům, nebo rozumu?", m: ["Rozumu, smysly klamou", "Smyslům, rozum klame", "Snům"], p: "Pravdu chce najít čistým rozumem." },
 { o: "Jakou podobu má Parmenidovo dílo?", m: ["Báseň, v níž mu pravdu zjevuje bohyně", "Dialog se Sókratem", "Matematická učebnice"], p: "Báseň se tradičně nazývá O přírodě." },
 { o: "Co plyne z Parmenidova argumentu pro změnu a mnohost, které vidíme?", m: ["Jsou jen zdáním", "Jsou jedinou skutečností", "Vznikají z ohně"], p: "Skutečnost je jedna, celistvá a neměnná." },
 { o: "Které dvě cesty Parmenidés rozlišuje?", m: ["Cestu pravdy a cestu lidského mínění", "Cestu války a míru", "Cestu víry a skutků"], p: "Jen cesta pravdy vede k poznání." }
],
"byti": [
 { o: "Na které slovo se Parmenidés zaměřil?", m: ["„Je“", "„Proč“", "„Kdo“"], p: "Ptal se, co znamená, že něco je." },
 { o: "Co plyne z toho, že nebytí nelze myslet?", m: ["Nic nevzniká ani nezaniká", "Vše neustále vzniká", "Existuje jen nebytí"], p: "Vznik by musel začít v nebytí." },
 { o: "Kdo se k otázce po bytí vrátil ve 20. století?", m: ["Heidegger", "Russell", "Popper"], p: "Tvrdil, že filozofie na otázku po bytí zapomněla." },
 { o: "Jak Parmenidés hodnotí pohyb a mnohost, které ukazují smysly?", m: ["Jako klam smyslů", "Jako nejjistější poznání", "Jako dílo demiurga"], p: "Smysly ukazují mnohost, rozum jednotu." }
],
"zenon-elejsky": [
 { o: "Čí nauku hájil Zénón?", m: ["Parmenidovu – skutečnost je jedna a neměnná", "Hérakleitovu – vše plyne", "Démokritovu – vše jsou atomy"], p: "Byl Parmenidovým žákem." },
 { o: "Co tvrdí paradox o šípu?", m: ["Letící šíp v každém okamžiku stojí", "Šíp letí nekonečně rychle", "Šíp nikdy nevystřelí"], p: "V každém okamžiku je na jednom místě – tedy se nehýbe." },
 { o: "Jakou metodu Zénón používal?", m: ["Přijal předpoklad protivníka a ukázal, že vede k nesmyslu", "Hlasování v lidovém shromáždění", "Pokusy s vodou"], p: "Proto ho Aristotelés nazval vynálezcem dialektiky." },
 { o: "Jak dlouho Zénónovy paradoxy trápily matematiky?", m: ["Až do 19. století", "Jen několik let", "Matematiky nikdy nezajímaly"], p: "Trápily je dlouhá staletí, než vznikl pojem limity." }
],
"zenonovy-paradoxy": [
 { o: "Co tvrdí paradox dichotomie?", m: ["K cíli musím nejdřív urazit polovinu, pak polovinu zbytku… donekonečna", "Každá věc má dvě strany", "Dva běžci vždy doběhnou současně"], p: "Nekonečné dělení dráhy má ukázat, že pohyb nelze začít ani dokončit." },
 { o: "Proč Achilleus podle paradoxu nedohoní želvu?", m: ["Než doběhne, kde byla, ona popoleze dál – a tak donekonečna", "Protože je zraněný na patě", "Protože želva je rychlejší"], p: "Náskok se nikdy nevyčerpá – tak to aspoň vypadá." },
 { o: "O čem paradoxy nutí přemýšlet?", m: ["O nekonečnu, čase a pohybu", "O penězích a obchodu", "O lásce a přátelství"], p: "Proto jsou zajímavé i pro matematiky a fyziky." },
 { o: "Souhlasí všichni filozofové, že matematika paradoxy definitivně vyřešila?", m: ["Ne, někteří se ptají, zda je opravdu vyřešila", "Ano, otázka je uzavřená", "Ano, protože pohyb neexistuje"], p: "Například Bergson tvrdil, že matematika problém jen obchází." }
],
"empedokles": [
 { o: "Kolik „kořenů“ (živlů) Empedoklés uznával?", m: ["Čtyři: zemi, vodu, vzduch a oheň", "Jeden: vodu", "Nekonečně mnoho atomů"], p: "Kořeny jsou věčné a nemění se." },
 { o: "Co je podle Empedokla vznik a zánik?", m: ["Jen míšení a oddělování živlů", "Stvoření z ničeho", "Iluze smyslů"], p: "Tak uznal Parmenida a zároveň vysvětlil změnu." },
 { o: "Jak se svět podle Empedokla vyvíjí?", m: ["V cyklu mezi vládou Lásky a vládou Sváru", "Přímočaře k lepšímu", "Vůbec se nemění"], p: "Cyklus se opakuje donekonečna." },
 { o: "Kdo kromě filozofa byl Empedoklés?", m: ["Básník, lékař a prorok", "Římský voják", "Egyptský kněz"], p: "Mluvil i o putování duší." }
],
"demokritos": [
 { o: "Čím se podle Démokrita liší atomy?", m: ["Tvarem, velikostí a polohou", "Barvou a chutí", "Teplotou a vůní"], p: "Barvy a chutě vznikají až v našem vnímání." },
 { o: "Co je podle Démokrita cílem života?", m: ["Dobrá nálada – klid a míra", "Sláva ve válce", "Co největší bohatství"], p: "Řecky euthymia." },
 { o: "Jak se podle Démokrita věci dějí?", m: ["Z nutnosti, nic náhodou", "Podle vůle bohů", "Zcela náhodně"], p: "Atomy se pohybují podle nutnosti." },
 { o: "Jakou přezdívku Démokritos dostal?", m: ["Smějící se filozof", "Temný", "Božský"], p: "Byl vlídný moralista." }
],
"atomismus": [
 { o: "Co podle atomistů existuje?", m: ["Jen atomy a prázdno", "Jen ideje", "Jen voda"], p: "Vše ostatní vzniká z jejich spojování." },
 { o: "Kdo atomismus vymyslel?", m: ["Leukippos a Démokritos", "Platón a Aristotelés", "Thalés a Anaximandros"], p: "Převzal ho pak Epikúros." },
 { o: "Co se děje s atomy, když věc zanikne?", m: ["Rozpojí se, ale samy trvají věčně", "Zaniknou s ní", "Promění se v ideje"], p: "Atomy jsou věčné a nemění se." },
 { o: "Jak se atomismus vrátil v novověku?", m: ["Věda ho obnovila na základě pokusů", "Církev ho prohlásila dogmatem", "Zůstal zapomenut"], p: "Novověká chemie převzala jméno i myšlenku." }
],
"protagoras": [
 { o: "Kdo byli sofisté?", m: ["Placení učitelé řečnictví a veřejného života", "Kněží v Delfách", "Vojevůdci Sparty"], p: "Prótagorás byl nejslavnější z nich." },
 { o: "Co tvrdil Prótagorás o bozích?", m: ["Nemůže vědět, zda jsou, či nejsou", "Že jsou čtyři", "Že žijí v ohni"], p: "Tento postoj se nazývá agnosticismus." },
 { o: "Co je podle Prótagory možné o každé věci?", m: ["Vést dva protikladné výroky", "Říct jen jedinou pravdu", "Mlčet"], p: "To souvisí s uměním řečnického sporu." },
 { o: "Jak k Prótagorovi přistupuje Platón v dialogu Prótagorás?", m: ["Kritizuje ho, ale líčí ho s respektem", "Zesměšňuje ho jako hlupáka", "Vůbec ho nezmiňuje"], p: "Prótagorás je tam vážný partner Sókrata." }
],
"sokrates": [
 { o: "Jak Sókratés učil?", m: ["Vyptával se lidí na tržišti", "Psal rozsáhlé knihy", "Přednášel v římském senátu"], p: "Sám nic nenapsal." },
 { o: "Co bylo pro Sókrata nejdůležitější?", m: ["Péče o duši – jakým člověkem jsem", "Péče o majetek", "Vojenská sláva"], p: "Duše je důležitější než majetek a pověst." },
 { o: "Co je podle Sókrata horší: křivdu snášet, nebo páchat?", m: ["Páchat", "Snášet", "Obojí je stejné"], p: "Je lepší křivdu snášet než ji páchat." },
 { o: "Jak Sókratés přijal rozsudek smrti?", m: ["Přijal ho", "Utekl z Athén", "Odvolal své učení"], p: "Vypil číši bolehlavu." }
],
"maieutika": [
 { o: "Co je sókratovská ironie?", m: ["Sókratés předstírá nevědomost a nechá mluvit druhého", "Posměch druhým", "Vyprávění vtipů"], p: "Je to začátek jeho metody." },
 { o: "Čím bylo povolání Sókratovy matky?", m: ["Porodní bába", "Učitelka", "Kněžka"], p: "Odtud přirovnání k porodnictví duše." },
 { o: "Co se stane, když Sókratés otázkami ukáže rozpor v názoru?", m: ["Partner uzná, že vlastně neví, a mohou hledat dál", "Rozhovor končí hádkou a soudem", "Sókratés vyhlásí vítězství"], p: "Uznání nevědomosti otvírá cestu k hledání." },
 { o: "Je cílem sókratovské metody vyhrát spor?", m: ["Ne, společně se přiblížit pravdě", "Ano, porazit protivníka", "Ano, získat peníze"], p: "Nejde o vítězství, ale o pravdu." }
],
"platon": [
 { o: "V jaké podobě Platón psal?", m: ["Jako dialogy, v nichž obvykle mluví Sókratés", "Jako básně o bozích", "Jako zákoníky"], p: "Sókratés je hlavní postavou většiny dialogů." },
 { o: "Co je podle Platóna učení?", m: ["Rozpomínání na to, co duše už viděla", "Opakování po učiteli", "Sbírání smyslových dojmů"], p: "Duše ideje kdysi viděla." },
 { o: "Kdo má podle Platónovy Ústavy vést obec?", m: ["Filozofové, protože vidí dobro", "Nejbohatší občané", "Losem vybraní lidé"], p: "Jen ten, kdo zná dobro, má vládnout." },
 { o: "Jaké tři části duše Platón rozlišuje?", m: ["Rozum, srdnatost a žádostivost", "Tělo, krev a kosti", "Paměť, sny a smysly"], p: "Spravedlnost je jejich soulad." }
],
"ideje": [
 { o: "Proč víme, co je kruh, když žádný nakreslený není dokonalý?", m: ["Protože známe ideu kruhu", "Protože nám to řekli smysly", "Protože to nevíme"], p: "Dokonalý kruh nikdy nevidíme, ale myslíme ho." },
 { o: "Jak se věci podle Platóna vztahují k idejím?", m: ["Mají na nich „podíl“", "Jsou s nimi totožné", "Nemají s nimi nic společného"], p: "Věci jsou krásné díky podílu na kráse samé." },
 { o: "Která idea je nejvyšší?", m: ["Idea dobra", "Idea kruhu", "Idea koně"], p: "Je zdrojem pravdy a smyslu všeho." },
 { o: "Čím se ideje liší od věcí kolem nás?", m: ["Jsou věčné a neměnné", "Jsou menší", "Jsou barevnější"], p: "Věci vznikají a zanikají, ideje trvají." }
],
"jeskyne": [
 { o: "Co vidí vězni v jeskyni?", m: ["Jen stíny na stěně", "Celý svět venku", "Nic, je tma"], p: "Stíny považují za skutečnost." },
 { o: "Co se stane osvobozenému, když vyjde ven?", m: ["Oslní ho slunce a teprve postupně vidí", "Hned všemu rozumí", "Vrátí se okamžitě zpět"], p: "Cesta ven je bolestná." },
 { o: "Jak ostatní vězni přijmou toho, kdo se vrátí?", m: ["Vysmějí se mu, a kdyby mohli, zabili by ho", "Oslavují ho jako hrdinu", "Hned ho následují ven"], p: "Narážka na Sókratův osud." },
 { o: "Co je podle podobenství vzdělání?", m: ["Obrácení duše, ne nalévání vědění", "Učení se nazpaměť", "Získání titulu"], p: "Celá duše se musí obrátit ke světlu." }
],
"arete": [
 { o: "Co původně znamenalo slovo areté?", m: ["Zdatnost, výtečnost", "Bohatství", "Krásu těla"], p: "Dobrý nůž ostře řeže, dobrý člověk je zdatný v lidském." },
 { o: "Jaké čtyři hlavní ctnosti rozlišil Platón?", m: ["Moudrost, statečnost, uměřenost, spravedlnost", "Víru, naději, lásku, pokoru", "Sílu, rychlost, krásu, slávu"], p: "Křesťanství k nim později přidalo tři další." },
 { o: "Co tvrdil o ctnosti Sókratés?", m: ["Ctnost je vědění", "Ctnost je vrozená", "Ctnost neexistuje"], p: "Kdo opravdu ví, co je dobré, bude dobře jednat." },
 { o: "Kde podle Aristotela ctnost leží?", m: ["Ve středu mezi krajnostmi", "V co největší míře", "V úplném odříkání"], p: "Například odvaha mezi zbabělostí a opovážlivostí." }
],
"aristoteles": [
 { o: "S čím Aristotelés u Platóna nesouhlasil?", m: ["Že ideje existují odděleně od věcí", "Že existuje duše", "Že je třeba zkoumat přírodu"], p: "Podle něj je forma ve věcech samých." },
 { o: "Co je podle Aristotela štěstí (eudaimonia)?", m: ["Činnost duše podle ctnosti po celý život", "Okamžitá slast", "Bohatství a moc"], p: "Štěstí není chvilka, ale celý život." },
 { o: "Na jaké čtyři otázky se lze podle Aristotela ptát u každé věci?", m: ["Z čeho, jakým tvarem, čím a k čemu", "Kdo, kdy, kde a kolik", "Proč, jak, zda a kam"], p: "To je nauka o čtyřech příčinách." },
 { o: "Jakým tvorem je podle Aristotela člověk od přirozenosti?", m: ["Tvorem žijícím v obci", "Samotářem", "Divokým zvířetem"], p: "Člověk je od přirozenosti politický." }
],
"latka-forma": [
 { o: "Co je u živé bytosti formou?", m: ["Duše, která oživuje tělo", "Kůže", "Krev"], p: "Duše dává tělu jeho funkce." },
 { o: "Proč Aristotelés nepotřeboval oddělené Platónovy ideje?", m: ["Forma je přímo ve věcech", "Protože věřil jen smyslům", "Protože ideje zakázal stát"], p: "To je jádro jeho kritiky Platóna." },
 { o: "Jak Aristotelés vysvětluje změnu?", m: ["Jako přechod od možnosti k uskutečnění", "Jako klam smyslů", "Jako zázrak"], p: "Semeno je v možnosti stromem." },
 { o: "Co je látka věci?", m: ["To, z čeho věc je", "To, k čemu věc slouží", "To, kdo věc vyrobil"], p: "Forma je to, co z látky dělá právě tuto věc." }
],
"diogenes": [
 { o: "Kde podle legendy Diogenés bydlel?", m: ["V obrovském hliněném sudu", "V královském paláci", "V klášteře"], p: "Vlastnil jen plášť, hůl a misku." },
 { o: "Proč Diogenés chodil ve dne s lucernou?", m: ["Říkal, že hledá člověka", "Protože špatně viděl", "Aby zapálil chrám"], p: "Provokace – skutečných lidí je podle něj málo." },
 { o: "Na čem podle Diogena nezávisí štěstí?", m: ["Na věcech, majetku a slávě", "Na svobodě", "Na ctnosti"], p: "Štěstí je ve svobodě a ctnosti." },
 { o: "Jak Diogenés odpověděl na otázku, odkud je?", m: ["Jsem občanem světa", "Z Athén", "Odnikud, jsem bůh"], p: "Odtud slovo kosmopolita." }
],
"kynismus": [
 { o: "Co podle kyniků stačí ke štěstí?", m: ["Ctnost", "Bohatství", "Sláva"], p: "Vše ostatní je zbytečná zátěž." },
 { o: "Proč se kynici chovali provokativně?", m: ["Chtěli ukázat, jak jsou lidé otroky svých potřeb", "Chtěli se stát slavnými herci", "Byli za to placeni"], p: "Provokace byla jejich způsob učení." },
 { o: "Na který směr kynismus přímo navázal?", m: ["Stoicismus z kynismu vyrostl", "Atomismus", "Novoplatonismus"], p: "Zénón z Kitia byl žákem kynika Kratéta." },
 { o: "Jak se kynici dívali na zvyky a konvence?", m: ["Jako na zbytečnou zátěž", "Jako na posvátné", "Jako na zdroj štěstí"], p: "Chtěli žít podle přírody." }
],
"epikuros": [
 { o: "Jakou slast považoval Epikúros za nejvyšší?", m: ["Klid: tělo bez bolesti a mysl bez strachu", "Hostiny a pitky", "Moc nad druhými"], p: "Ne hlučná a výstřední slast." },
 { o: "Které dva strachy podle Epikúra nejvíc ruší klid?", m: ["Strach z bohů a strach ze smrti", "Strach z chudoby a ze psů", "Strach z moře a z hor"], p: "Oba jsou podle něj zbytečné." },
 { o: "Co stačí ke šťastnému životu?", m: ["Málo: přátelé, jednoduché jídlo a přemýšlení", "Velký majetek", "Politická kariéra"], p: "Přátelství je pro štěstí nejdůležitější." },
 { o: "Starají se podle Epikúra bohové o lidi?", m: ["Ne", "Ano, každý den", "Jen o krále"], p: "Proto se jich není třeba bát." }
],
"ataraxie": [
 { o: "Co vede k ataraxii podle Epikúra?", m: ["Porozumění přírodě", "Poslušnost kněžím", "Bohatství"], p: "Kdo rozumí přírodě, nebojí se bohů ani smrti." },
 { o: "Jak k ataraxii dospívají skeptici?", m: ["Zdržením se soudu", "Hledáním jisté pravdy", "Válkou"], p: "Netrvají na jistotách, a proto mají klid." },
 { o: "Jak se jmenuje podobný cíl u stoiků?", m: ["Apatheia – osvobození od vášní", "Hédoné – slast", "Gnósis – poznání"], p: "Stoikové mluví o osvobození od vášní." },
 { o: "Doslova přeloženo – co znamená ataraxie?", m: ["Nezmítanost", "Odvaha", "Moudrost"], p: "Mysl, kterou nic nezmítá." }
],
"pyrrhon": [
 { o: "Čím je Pyrrhón známý?", m: ["Jako zakladatel řeckého skepticismu", "Jako vynálezce atomů", "Jako římský císař"], p: "Tvrdil, že o žádné věci nevíme jistě." },
 { o: "Co je epoché?", m: ["Zdržení se soudu", "Druh básně", "Řecký svátek"], p: "Skeptik nerozhoduje, jak věci jsou." },
 { o: "Jak má skeptik žít, když nic neví jistě?", m: ["Podle jevů a zvyklostí, ale bez tvrzení o skutečnosti", "Vůbec nejednat", "Podle náhody"], p: "Nepopírá, co se jeví, jen to nepovažuje za jistotu." },
 { o: "S kým cestoval Pyrrhón až do Indie?", m: ["S Alexandrem Makedonským", "S Caesarem", "Se Sókratem"], p: "Setkal se tam s „nahými mudrci“." }
],
"epiktetos": [
 { o: "Kým byl Epiktétos původně?", m: ["Otrokem", "Králem", "Vojevůdcem"], p: "Stal se jedním z nejvlivnějších stoiků." },
 { o: "Co je podle Epiktéta příčinou trápení?", m: ["Chceme ovládat to, co ovládat nemůžeme", "Málo jídla", "Špatné počasí"], p: "Svoboda začíná rozlišením, co je v naší moci." },
 { o: "Kde se podle Epiktéta pozná filozofie?", m: ["Podle života, ne podle řečí", "Podle počtu knih", "Podle titulů"], p: "Filozofie je praxe." },
 { o: "Může být člověk podle Epiktéta svobodný i v okovech?", m: ["Ano, svoboda je vnitřní", "Ne, nikdy", "Jen když má peníze"], p: "Nikdo nemůže ovládnout tvůj souhlas." }
],
"v-nasi-moci": [
 { o: "Co z následujícího NENÍ v naší moci?", m: ["Pověst a to, co dělají druzí", "Naše úsudky", "Naše rozhodnutí"], p: "Tělo, majetek a pověst v naší moci nejsou." },
 { o: "Kde se rozlišení „co je v naší moci“ objevuje hned na začátku?", m: ["V Epiktétově Příručce", "V Platónově Ústavě", "V Bibli"], p: "Příručka tímto rozlišením začíná." },
 { o: "Co nás podle Epiktéta znepokojuje?", m: ["Naše mínění o věcech, ne věci samy", "Jen nemoci", "Jen chudoba"], p: "Úsudek „stalo se něco strašného“ je náš přídavek." },
 { o: "Na co se máme podle stoiků soustředit?", m: ["Na své úsudky a jednání", "Na názory ostatních", "Na budoucí slávu"], p: "Tam jsme svobodní." }
],
"seneca": [
 { o: "Komu Seneca psal dopisy o moudrém životě?", m: ["Příteli Luciliovi", "Císaři Augustovi", "Apoštolu Petrovi"], p: "Dopisy Luciliovi jsou jeho nejznámější dílo." },
 { o: "Jak Seneca popsal hněv?", m: ["Jako krátké šílenství", "Jako ctnost bojovníka", "Jako dar bohů"], p: "Hněv je třeba zkrotit rozumem." },
 { o: "Co Seneca doporučoval dělat každý večer?", m: ["Zkoumat, co jsem během dne udělal dobře a špatně", "Počítat peníze", "Číst věštby"], p: "Pravidelné sebezpytování." },
 { o: "Komu Seneca radil jako vychovatel?", m: ["Císaři Neronovi", "Alexandru Makedonskému", "Karlu IV."], p: "Byl Neronovým vychovatelem a rádcem." }
],
"marcus-aurelius": [
 { o: "Co si Marcus Aurelius v Hovorech často připomíná?", m: ["Jak je život krátký a vše pomíjí", "Jak dobýt nová území", "Jak zbohatnout"], p: "Z toho neplyne smutek, ale klid." },
 { o: "Kde Marcus Aurelius psal své poznámky?", m: ["Během válek na Dunaji", "V Athénské akademii", "V klášteře"], p: "Část vznikla „mezi Kvády“." },
 { o: "Jak se máme podle Marca dívat na lidi, kteří nám škodí?", m: ["Jednají z nevědomosti – nehněvat se, ale vychovávat nebo snášet", "Pomstít se jim", "Ignorovat je navždy"], p: "Patří k nám do jednoho společenství." },
 { o: "Co Marcus říká o překážce na cestě?", m: ["Může se stát cestou", "Je trestem bohů", "Musí se obejít"], p: "Překážku lze proměnit v příležitost." }
],
"kosmopolis": [
 { o: "Proč podle stoiků tvoří všichni lidé jedno společenství?", m: ["Všichni mají podíl na rozumu", "Mluví jedním jazykem", "Mají stejného krále"], p: "Rozum je společný všem." },
 { o: "Co napsal Marcus Aurelius o své obci?", m: ["Jako Antoninus je mou obcí Řím, jako člověk celý svět", "Mou obcí je jen Řím", "Nemám žádnou obec"], p: "Obojí platí zároveň." },
 { o: "Znamenal kosmopolitismus opustit vlastní obec?", m: ["Ne, rozšiřovat kruh, o který pečujeme", "Ano, odejít do ciziny", "Ano, zrušit všechny státy"], p: "Péče se rozšiřuje od blízkých ke všem." },
 { o: "Na čem podle stoiků nezáleží, když jde o lidskou hodnotu?", m: ["Na původu a postavení", "Na rozumu", "Na ctnosti"], p: "Rodiště ani jazyk nerozhodují, kdo je člověk." }
]
});
