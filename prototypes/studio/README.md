# Rupra Studio – prototyp rozhraní (verze cool-pascal)

> Tento popis patří k verzi `24b5730` na větvi `claude/cool-pascal-z8r1u7` (stránka je v historii gitu). Web v [`site/`](../../site/README.md) vychází z finální verze z artifactu „Rupra“ (`625b7fd`, větev `claude/awesome-galileo-d80ufj`) a z téhle verze převzal jen statistiky.

Jednosouborová ukázka pro Artifact (bez `<html>`/`<head>`). Tři pohledy:

- **Zapisovatel**: příprava týmů a soupisek, potom symetrická tlačítka (body, karty, střídání, ostatní). Zápisy jdou ke schválení, jen start/stop času jde rovnou.
- **Režie**: průhledný výstup na celou obrazovku a pod ním plovoucí pruh se stejnými tlačítky. Tlačítko se rozsvítí, když zapisovatel něco zadá. Klik pošle akci na výstup, pravé tlačítko (dlouhý stisk) změní hráče. Režie umí zapisovat i sama.
- **Vedle sebe**: oba pohledy najednou (od šířky 1100 px).

Stav se sdílí přes capability `db` (kolekce `entries`, dokumenty `match/state` a `match/out`), bez ní běží jen lokálně. Čas se počítá z hodin zapisovatelova zařízení. Adresa pro vMix je zástupná, cílový program zatím není vybraný.

## Pravidla rugby

Katalog všech 159 událostí je vložený přímo ve stránce a pochází z `rugby_pravidla.json` (kopie je tu vedle).

- Zapisovatel: záložky Body, Karty, Střídání a Vše (17 kategorií + hledání bez diakritiky). Čas a poločasy ovládají tlačítka Start/Stop a Konec poločasu.
- Režie: stejná tlačítka, záložka Fronta (schvalování čekajících zápisů) a Vše.
- Hlídaná pravidla: druhá žlutá → červená, sin bin s odpočtem, 20minutová červená a náhrada, kop po pětce jen po pětce (v sedmičkách drop kop), střídání jen z hřiště a z lavičky, dočasné výměny (krvácení, HIA), „Následuje“ podle polí `nasleduje` a `sankce`, varování pro režii.
- Nastavení soutěže v přípravě zápasu: patnáctky/sedmičky, délky, dvě žluté, 20min červená, prodloužení, tabulka s bonusy. Na konci zápasu se spočítají body do tabulky.
- Statistiky (29 událostí) se zapisují, ale nejdou na výstup do vysílání.
- Chybí: rugby league (potřebuje vlastní sadu událostí) a poloha na hřišti (x, y).
- V nabídce zůstává 84 běžných událostí. 29 statistik a 40 vzácných událostí je skrytých (konstanta `RARE` v kódu), v katalogu zůstávají.

### Zvýraznění

- Tlačítka, která podle pravidel následují (po pětce kop, po kopu výkop soupeře, po vypršení žluté návrat hráče), svítí modře se štítkem „DALŠÍ“. Záložka, na které se takové tlačítko skrývá, má modrou značku.
- V režii je nad ovládáním panel „Nové od zapisovatele“ s nejstarším čekajícím zápisem (Schválit / Zamítnout / Změnit hráče). Ve frontě je nejstarší zápis označený „DALŠÍ“.

### Statistiky

- Záložka Statistiky u zapisovatele: přepínače držení míče a polovina hřiště (časovače běží jen při běžícím čase) a počítadla bez výběru hráče a bez schvalování (skládky, turnover, mlýny, auty, trestný kop proti). Pětky a úspěšnost kopů se počítají z bodování.
- Grafika „Statistiky“ ve vysílání (záložka Grafiky v režii) s devíti řádky.
- Trestné kopy proti: „Trestný kop udělen“ soupeře plus přestupky s trestným kopem, ke kterým udělení nezapsali (nepočítá se dvakrát).

### Stará data

Zápisy uložené staršími verzemi (jiné názvy událostí) se při načtení přeloží, co nejde přeložit, se přeskočí. Stav hodin starší šesti hodin se ignoruje.

## Vzhled (provozní styl Palantir / Lockheed Martin)

Vychází z kolegovy verze `6ef676f` na větvi `claude/awesome-allen-jb5vqp`. Logika zápisu a schvalování je jeho, vzhled a pravidla jsou doplněné.

- Tmavé grafitové plochy, tenké linky, ostré hrany (2 px), bez přechodů, stínů a lesku.
- Jedna akcentní barva (ocelová modrá). Červená patří jen ON AIR a červené kartě, jantarová varování. Barvy týmů a karet nesou data.
- IBM Plex Sans pro text, IBM Plex Mono pro popisky, časy a čísla. Grafiky pro vMix zůstávají v Barlow Condensed, jak je navrhl kolega.
- Tlačítko „Adresa pro vMix“ je skryté, protože kopíruje jen zástupnou adresu.
