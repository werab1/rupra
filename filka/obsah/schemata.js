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
