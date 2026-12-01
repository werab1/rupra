/* Filka – schémata myšlenek (15). Klíč = id tématu.
   typ "tok": kroky za sebou (šipky). typ "dvojice": dva sloupce proti sobě.
   typ "trojice": dvě strany a to, co z jejich napětí vzejde. typ "vrstvy": stupně od nejnižšího. */
Filka.pridej("schemata", {
"hegel": { typ: "trojice", nadpis: "Dialektický pohyb", a: "Určení (např. pán)", b: "Jeho protiklad (rab)", c: "Vyšší podoba, která obojí ruší i uchovává", pozn: "Hegel sám schéma „teze – antiteze – syntéza“ jako metodu neužíval; je to pomůcka." },
"dialektika": { typ: "trojice", nadpis: "Bytí, nic a stávání se (Věda logiky)", a: "Čisté bytí", b: "Nic", c: "Stávání se", pozn: "Čisté bytí bez určení je totéž co nic; jejich pravdou je pohyb – stávání se." },
"pan-rab": { typ: "tok", nadpis: "Cesta k uznání", kroky: ["Touha po uznání", "Boj na život a na smrt", "Pán a rab", "Rab pracuje a formuje svět", "Rab poznává sám sebe"] },
"jeskyne": { typ: "vrstvy", nadpis: "Výstup z jeskyně", vrstvy: ["Stíny na stěně", "Předměty a oheň v jeskyni", "Odrazy a věci venku", "Slunce – idea dobra"] },
"ideje": { typ: "dvojice", nadpis: "Dva světy u Platóna", leva: { nazev: "Svět smyslů", body: ["mnoho krásných věcí", "mění se, vzniká a zaniká", "poznáváme smysly", "mínění (doxa)"] }, prava: { nazev: "Svět idejí", body: ["krása sama", "věčné a neměnné", "poznáváme rozumem", "vědění (epistémé)"] } },
"latka-forma": { typ: "dvojice", nadpis: "Socha podle Aristotela", leva: { nazev: "Látka", body: ["z čeho věc je", "bronz", "možnost"] }, prava: { nazev: "Forma", body: ["čím věc je", "tvar postavy", "uskutečnění"] } },
"v-nasi-moci": { typ: "dvojice", nadpis: "Epiktétovo rozlišení", leva: { nazev: "V naší moci", body: ["úsudky", "přání a odpor", "rozhodnutí", "jak jednám"] }, prava: { nazev: "Mimo naši moc", body: ["tělo a zdraví", "majetek", "pověst", "co dělají druzí"] } },
"cogito": { typ: "tok", nadpis: "Descartova cesta k jistotě", kroky: ["Smysly mohou klamat", "Možná sním", "Možná mě klame zlý duch", "I klamaný musí myslet", "Myslím, tedy jsem"] },
"sazka": { typ: "dvojice", nadpis: "Pascalova sázka", leva: { nazev: "Vsadím na Boha", body: ["Bůh je: nekonečný zisk", "Bůh není: malá ztráta"] }, prava: { nazev: "Vsadím proti", body: ["Bůh je: nekonečná ztráta", "Bůh není: malý zisk"] } },
"spolecenska-smlouva": { typ: "tok", nadpis: "Logika smlouvy", kroky: ["Přirozený stav bez vlády", "Problém: nejistota, konflikt", "Smlouva: lidé předají část svobody", "Vzniká stát a zákon", "Stát je oprávněn, dokud plní účel"] },
"vec-o-sobe": { typ: "tok", nadpis: "Jak podle Kanta vzniká zkušenost", kroky: ["Věc o sobě (nepoznatelná)", "Smyslovost: prostor a čas", "Rozvažování: kategorie", "Jev – předmět zkušenosti"] },
"imperativ": { typ: "tok", nadpis: "Test kategorického imperativu", kroky: ["Jakou zásadou se řídím?", "Mohl by takto jednat každý?", "Nezrušila by se zásada sama?", "Jednám s člověkem jako s cílem?", "Pokud ano – jednání je dovolené"] },
"materialismus": { typ: "vrstvy", nadpis: "Základna a nadstavba", vrstvy: ["Výrobní síly (nástroje, technika, práce)", "Výrobní vztahy (vlastnictví, třídy)", "Nadstavba: právo a stát", "Nadstavba: náboženství, umění, filozofie"] },
"existence-esence": { typ: "dvojice", nadpis: "Nůž a člověk", leva: { nazev: "Nůž", body: ["nejdřív návrh a účel", "pak výroba", "esence předchází existenci"] }, prava: { nazev: "Člověk", body: ["nejdřív existuje", "pak se utváří činy", "existence předchází esenci"] } },
"aristoteles": { typ: "vrstvy", nadpis: "Ctnost jako střed (příklady)", vrstvy: ["zbabělost – ODVAHA – opovážlivost", "lakota – ŠTĚDROST – rozhazovačnost", "netečnost – UMĚŘENOST – nevázanost", "malomyslnost – VELKORYSOST – nadutost"] }
});

/* Doplněná schémata (nová témata) */
Filka.pridej("schemata", {
"emanace": { typ: "vrstvy", nadpis: "Plótínovy stupně skutečnosti (shora dolů ubývá jednoty)", vrstvy: ["Hmota – téměř nebytí", "Příroda a těla", "Duše", "Rozum (nús) a ideje", "Jedno – nad bytím i myšlením"] },
"gnosticismus": { typ: "vrstvy", nadpis: "Gnostický obraz světa (typické rysy)", vrstvy: ["Hmotný svět – vězení", "Demiurg a jeho mocnosti (archonti)", "Pléróma – plnost eónů", "Nepoznatelný nejvyšší Bůh"] },
"atomismus": { typ: "tok", nadpis: "Jak podle atomistů vzniká věc", kroky: ["Atomy se pohybují v prázdnu", "Narážejí do sebe", "Zaklesnou se k sobě", "Vzniká věc", "Rozpojením věc zaniká, atomy trvají"] },
"zenonovy-paradoxy": { typ: "tok", nadpis: "Achilleus a želva", kroky: ["Želva má náskok", "Achilleus doběhne, kde byla", "Želva je už o kousek dál", "…a tak donekonečna", "Matematika: nekonečný součet je konečný"] },
"falzifikace": { typ: "tok", nadpis: "Postup vědy podle Poppera", kroky: ["Problém", "Odvážná domněnka", "Předpověď, která může selhat", "Test – pokus o vyvrácení", "Teorie obstála (zatím), nebo padá"] },
"zavoj-nevedomosti": { typ: "dvojice", nadpis: "Co víme za závojem nevědomosti", leva: { nazev: "Víme", body: ["obecná fakta o společnosti", "základy ekonomie a psychologie", "že chceme základní statky"] }, prava: { nazev: "Nevíme", body: ["zda budeme bohatí či chudí", "své schopnosti a zdraví", "své pohlaví, víru a hodnoty"] } },
"zivot-v-pravde": { typ: "dvojice", nadpis: "Zelinář u Havla", leva: { nazev: "Život ve lži", body: ["vyvěsí heslo", "chodí k volbám bez výběru", "má klid"] }, prava: { nazev: "Život v pravdě", body: ["heslo nevyvěsí", "řekne, co si myslí", "nese následky"] } }
});
