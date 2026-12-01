/* Filka – sókratovské dialogy (6 pevných scénářů, bez AI).
   Každý dialog je sled kroků. Krok má "sokrates" (co říká Sókratés) a "volby".
   Každá volba má text odpovědi, "dalsi" (id dalšího kroku) a nepovinné "poznamka".
   Krok bez voleb je závěr. */
Filka.pridej("dialogy", [
{
  id: "spravedlnost", nazev: "Co je spravedlnost?", tema: "platon",
  uvod: "Podle začátku Platónovy Ústavy. Sókratés se tě ptá, co je spravedlnost.",
  kroky: {
    start: { sokrates: "Řekni mi, příteli, co je podle tebe spravedlnost?", volby: [
      { text: "Mluvit pravdu a vracet, co jsem si vypůjčil.", dalsi: "kefalos" },
      { text: "Dělat dobře přátelům a zle nepřátelům.", dalsi: "polemarchos" },
      { text: "To, co prospívá silnějšímu.", dalsi: "thrasymachos" } ] },
    kefalos: { sokrates: "Dobře. Ale představ si, že ti přítel půjčil meč a pak se zbláznil a chce ho zpět. Bylo by spravedlivé mu ho vrátit?", volby: [
      { text: "To asi ne – mohl by někomu ublížit.", dalsi: "polemarchos", poznamka: "Pravidlo „vracej, co sis půjčil“ tedy neplatí vždy. Definice padá." },
      { text: "Ano, slib je slib.", dalsi: "kefalos2" } ] },
    kefalos2: { sokrates: "I kdyby tím meči zabil sebe nebo jiného? Skutečně bys to nazval spravedlivým?", volby: [
      { text: "Ne, to by spravedlivé nebylo.", dalsi: "polemarchos", poznamka: "Přiznal jsi rozpor: spravedlnost nemůže být jen vracení dluhů." } ] },
    polemarchos: { sokrates: "Zkusme tedy jinou myšlenku: dělat dobře přátelům a zle nepřátelům. Ale je dobrý člověk ten, kdo činí druhé horšími?", volby: [
      { text: "Ne, dobrý člověk druhé nekazí.", dalsi: "zaver1" },
      { text: "Nepřátelům ublížit smíme.", dalsi: "polemarchos2" } ] },
    polemarchos2: { sokrates: "Když ublížíš koni, stane se lepším, nebo horším koněm? A když ublížíš člověku – stane se spravedlivějším?", volby: [
      { text: "Horším. Ublížení nikoho spravedlivějším neudělá.", dalsi: "zaver1", poznamka: "Spravedlivý tedy nikomu neškodí – ani nepříteli." } ] },
    thrasymachos: { sokrates: "Říkáš, že spravedlivé je to, co prospívá silnějšímu. Ale nemohou se vládci mýlit v tom, co jim prospívá?", volby: [
      { text: "Mohou se mýlit.", dalsi: "thrasymachos2" },
      { text: "Pravý vládce se nemýlí.", dalsi: "thrasymachos3" } ] },
    thrasymachos2: { sokrates: "Pak když poddaní poslechnou chybný zákon, udělají, co silnějšímu neprospívá – a přesto je to podle tebe spravedlivé. Nevidíš rozpor?", volby: [
      { text: "Vidím. Definice nesedí.", dalsi: "zaver1" } ] },
    thrasymachos3: { sokrates: "Dobře, mluvme o „pravém vládci“ jako o lékaři. Pečuje lékař o svůj prospěch, nebo o prospěch nemocného?", volby: [
      { text: "O prospěch nemocného.", dalsi: "zaver1", poznamka: "Každé umění pečuje o to, čemu slouží. I vládnutí by tedy mělo sloužit ovládaným." } ] },
    zaver1: { sokrates: "Vidíš, žádná z definic nevydržela. Ale nejsme na tom hůř: víme, co spravedlnost není. A to je začátek hledání. Platón v dalších knihách Ústavy zkouší spravedlnost najít jako soulad částí duše a obce." }
  }
},
{
  id: "odvaha", nazev: "Co je odvaha?", tema: "sokrates",
  uvod: "Podle Platónova dialogu Lachés. Zkoumáte, co je statečnost.",
  kroky: {
    start: { sokrates: "Generál Lachés říká, že odvážný je ten, kdo neutíká z bitevní řady. Souhlasíš?", volby: [
      { text: "Ano, to je přece odvaha.", dalsi: "utek" },
      { text: "Odvaha je asi něco širšího.", dalsi: "sirsi" } ] },
    utek: { sokrates: "A Skythové, kteří bojují tak, že ustupují a pak útočí? Nejsou odvážní? A co člověk, který statečně snáší nemoc nebo chudobu?", volby: [
      { text: "Jsou odvážní také.", dalsi: "sirsi", poznamka: "Definice byla příliš úzká: popisovala jeden příklad, ne odvahu samu." } ] },
    sirsi: { sokrates: "Zkusme tedy: odvaha je vytrvalost duše. Ale je každá vytrvalost dobrá? Co když někdo tvrdohlavě vytrvá v hlouposti?", volby: [
      { text: "Ta dobrá není.", dalsi: "rozumna" },
      { text: "I ta je odvážná.", dalsi: "hloupa" } ] },
    hloupa: { sokrates: "A přece jsme se shodli, že odvaha je něco krásného a dobrého. Může být dobrá vytrvalost, která škodí?", volby: [
      { text: "Nemůže.", dalsi: "rozumna" } ] },
    rozumna: { sokrates: "Pak odvaha je rozumná vytrvalost – spojená s věděním. Ale věděním čeho? Snad vědění o tom, čeho se bát a čeho ne?", volby: [
      { text: "To zní dobře.", dalsi: "vedeni" } ] },
    vedeni: { sokrates: "Jenže vědění o tom, co je dobré a zlé, by bylo celou ctností, ne jen odvahou. Hledali jsme část a našli jsme celek.", volby: [
      { text: "Takže nevíme, co je odvaha?", dalsi: "zaver" } ] },
    zaver: { sokrates: "Zatím ne. Ale zjistili jsme, že odvaha nejde oddělit od moudrosti. To je cenné. Tak končí i Platónův Lachés – v aporii, s chutí hledat dál." }
  }
},
{
  id: "stesti", nazev: "Co je štěstí?", tema: "aristoteles",
  uvod: "Dialog inspirovaný Aristotelovou Etikou Níkomachovou.",
  kroky: {
    start: { sokrates: "Všichni chceme být šťastní. Ale co je štěstí? Co bys řekl?", volby: [
      { text: "Mít hodně slasti.", dalsi: "slast" },
      { text: "Být bohatý.", dalsi: "bohatstvi" },
      { text: "Být uznávaný.", dalsi: "cest" } ] },
    slast: { sokrates: "Slast mají i zvířata. Je tedy lidské štěstí totéž, co štěstí dobytka na pastvě?", volby: [
      { text: "Ne, člověk potřebuje víc.", dalsi: "funkce" } ] },
    bohatstvi: { sokrates: "Chceš bohatství kvůli němu samému, nebo kvůli něčemu dalšímu?", volby: [
      { text: "Kvůli něčemu dalšímu – co si za něj koupím.", dalsi: "funkce", poznamka: "Bohatství je prostředek. Štěstí hledáme jako cíl." } ] },
    cest: { sokrates: "Uznání ale závisí na druhých. Může štěstí záviset hlavně na tom, co nemáme v moci?", volby: [
      { text: "To by bylo nejisté štěstí.", dalsi: "funkce" } ] },
    funkce: { sokrates: "Zkusme jinak. Dobrý flétnista je ten, kdo dobře hraje. Co je vlastní činnost člověka?", volby: [
      { text: "Myslet a jednat rozumně.", dalsi: "ctnost" },
      { text: "Jíst a růst.", dalsi: "rust" } ] },
    rust: { sokrates: "To dělají i rostliny. Co dělá jen člověk?", volby: [
      { text: "Žije podle rozumu.", dalsi: "ctnost" } ] },
    ctnost: { sokrates: "Pak štěstí bude činnost duše podle rozumu a ctnosti. A to jednou, nebo po celý život?", volby: [
      { text: "Po celý život – jedna vlaštovka jaro nedělá.", dalsi: "zaver" } ] },
    zaver: { sokrates: "Výborně, to je téměř Aristotelova definice: štěstí (eudaimonia) je činnost duše podle ctnosti v celém životě. Slast, bohatství i přátelé k němu patří jako pomocníci, ne jako jeho podstata." }
  }
},
{
  id: "poznani", nazev: "Můžeme si být něčím jistí?", tema: "descartes",
  uvod: "Sókratés tě provází Descartovou cestou pochybnosti.",
  kroky: {
    start: { sokrates: "Víš jistě, že teď držíš v ruce telefon nebo sedíš u stolu?", volby: [
      { text: "Ano, vidím to.", dalsi: "smysly" },
      { text: "Asi to nevím úplně jistě.", dalsi: "sen" } ] },
    smysly: { sokrates: "Neklamaly tě někdy oči? Hůl ve vodě vypadá zlomená, vzdálená věž kulatá.", volby: [
      { text: "Ano, to se stává.", dalsi: "sen" } ] },
    sen: { sokrates: "A ve snu jsi nikdy nebyl přesvědčen, že sedíš u stolu, ačkoli jsi ležel v posteli?", volby: [
      { text: "Bylo to tak.", dalsi: "matematika" } ] },
    matematika: { sokrates: "Ale ve snu i v bdění jsou dvě a tři pět. Nebo by nás mohl nějaký mocný klamný duch mýlit i v tom?", volby: [
      { text: "Teoreticky by mohl.", dalsi: "cogito" },
      { text: "To je přece nesmysl.", dalsi: "metoda" } ] },
    metoda: { sokrates: "Je to přehnané, ano. Ale Descartes chce najít to, co odolá i té nejpřehnanější pochybnosti. Zkus to se mnou.", volby: [
      { text: "Dobře, připusťme klamného ducha.", dalsi: "cogito" } ] },
    cogito: { sokrates: "Dobře. A když tě klame – musíš přitom existovat, nebo ne?", volby: [
      { text: "Musím existovat, abych byl klamán.", dalsi: "zaver" } ] },
    zaver: { sokrates: "A to je Descartova první jistota: myslím, tedy jsem. Z ní pak chtěl odvodit Boha a svět. Zda se mu to podařilo, je jiná otázka – kritici upozorňují na „karteziánský kruh“." }
  }
},
{
  id: "svoboda", nazev: "Jsme svobodní?", tema: "sartre",
  uvod: "Sókratés zkoumá s tebou Sartrovu myšlenku svobody.",
  kroky: {
    start: { sokrates: "Rozhodl ses dnes ráno vstát. Byl jsi k tomu donucen, nebo jsi to zvolil?", volby: [
      { text: "Musel jsem – škola, práce.", dalsi: "musel" },
      { text: "Zvolil jsem to.", dalsi: "zvolil" } ] },
    musel: { sokrates: "A kdybys nevstal, co by se stalo? Svět by se nezastavil – jen bys nesl důsledky. Mohl jsi tedy volit?", volby: [
      { text: "Vlastně ano, jen se mi důsledky nelíbily.", dalsi: "zvolil", poznamka: "Sartre by řekl: „musel jsem“ je často výmluva – mauvaise foi, špatná víra." } ] },
    zvolil: { sokrates: "Pokud volíš, odpovídáš za svou volbu. Neexistuje-li žádná předem daná přirozenost, kdo určuje, kým jsi?", volby: [
      { text: "Já sám svými činy.", dalsi: "odpovednost" },
      { text: "Výchova, geny, společnost.", dalsi: "situace" } ] },
    situace: { sokrates: "Sartre by uznal, že žijeme v „situaci“, kterou jsme si nevybrali. Ale co s ní uděláš, je na tobě. Nebo ne?", volby: [
      { text: "Do jisté míry ano.", dalsi: "odpovednost" } ] },
    odpovednost: { sokrates: "A neděsí tě ta odpovědnost? Že nemůžeš ukázat na Boha ani na přírodu a říct: oni za to mohou?", volby: [
      { text: "Trochu ano.", dalsi: "zaver" },
      { text: "Spíš mě to osvobozuje.", dalsi: "zaver" } ] },
    zaver: { sokrates: "Obojí je pravda. Sartre mluví o úzkosti, která svobodu provází, ale také o tom, že člověk je to, co ze sebe udělá. Kritici namítají, že podceňuje sílu okolností – a sám Sartre to později v marxistickém období připustil." }
  }
},
{
  id: "moc", nazev: "Co je v mé moci?", tema: "epiktetos",
  uvod: "Sókratés si s tebou zkouší Epiktétovo rozlišení.",
  kroky: {
    start: { sokrates: "Představ si, že ti ujel autobus a přijdeš pozdě. Co tě trápí?", volby: [
      { text: "Že jsem nestihl autobus.", dalsi: "autobus" },
      { text: "Co si o mně pomyslí ostatní.", dalsi: "ostatni" } ] },
    autobus: { sokrates: "Je odjezd autobusu v tvé moci?", volby: [
      { text: "Teď už ne.", dalsi: "usudek" } ] },
    ostatni: { sokrates: "Je to, co si myslí ostatní, v tvé moci?", volby: [
      { text: "Ne.", dalsi: "usudek" } ] },
    usudek: { sokrates: "A co v tvé moci je? Tvůj úsudek o tom, co se stalo, a tvé příští jednání?", volby: [
      { text: "Ano, to mám v moci.", dalsi: "jednani" } ] },
    jednani: { sokrates: "Co tedy uděláš?", volby: [
      { text: "Napíšu, že přijdu později, a příště vyrazím dřív.", dalsi: "zaver" },
      { text: "Budu se zlobit na řidiče.", dalsi: "zlost" } ] },
    zlost: { sokrates: "Pomůže ti zlost dorazit dřív? Nebo je to jen další trápení navíc?", volby: [
      { text: "Nepomůže. Napíšu a příště vyrazím dřív.", dalsi: "zaver" } ] },
    zaver: { sokrates: "To je Epiktétova lekce: nemáme v moci události, ale své soudy o nich a své jednání. Neznamená to lhostejnost – jen to, že energii vkládáme tam, kde něco zmůže." }
  }
}
]);
