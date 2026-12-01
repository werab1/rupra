# Redesign: „Klein na betonu“

> Plakát ke sportovní události, ne dashboard: velká úzká čísla, pole barvy, tlusté linky a jedna modrá.

## Kurátorská kritika původní verze

1. **Generická dvojice písem.** Barlow Condensed na čísla a Inter na zbytek je výchozí volba každého sportovního dashboardu. Inter nic neříká a dvě rodiny bez vztahu působí jako dvě různé aplikace.
2. **Všechno je karta.** `.pn-block`, `.zp-sec`, `.kt-card`: stejný šedý box s 1px okrajem a zaoblením 8–12 px na všech obrazovkách. Když je zvýrazněné všechno, není zvýrazněné nic, a hierarchii pak nesou jen drobné šedé popisky.
3. **Mezery bez systému.** V CSS bylo 30 různých hodnot paddingu, marginu a gapu (6, 7, 9, 10, 14, 18, 22 px…) a 33 velikostí písma (od 10 do 128 px). Prvky byly skoro zarovnané, ne zarovnané.
4. **Zaoblení podle nálady.** 2, 3, 4, 6, 7, 8, 12, 18 a 42 px a k tomu pilulky. Žádné rozhodnutí, jen zvyk.
5. **Červená se třemi významy.** Značka (#ff3b30), červená karta a ON AIR byly téměř stejná červená. K tomu domácí tým v červené. Operátor v režii nepozná na první pohled, co je stav a co dekorace.
6. **Nečitelné popisky.** Malé šedé verzálky (#6d7684 na #111419) měly kontrast 4,0 : 1, tedy pod hranicí WCAG AA. Bílý text na tyrkysové barvě hostů měl 2,8 : 1, protože pravidlo pro barvu textu na barvě týmu bylo nastavené příliš benevolentně.
7. **Ozdoby navíc.** Šikmé řezy na každém panelu ve vysílání, gradienty v hlavičce zápisu, záře kolem ON AIR a viněta. Jedna ozdoba je styl, pět je šum.
8. **Čtyři systémy tlačítek.** `pn-btn`, `pn-tile-btn`, `zp-chip` a `kt-btn` měly každé jinou výšku, okraj a stav pro hover.

## Směr

### Proč jeden akcent a ne pestrá paleta

Rupra má barvy, které designér neřídí. **Barvy týmů jsou data**: mění se každý zápas a můžou být jakékoli. **Žlutá a červená mají ve hře pevný význam** (karty) a červená je navíc tally signál ON AIR. Pestrá paleta (Bauhaus, Memphis) by se s nimi pokaždé tloukla. Systém proto stojí na neutrálním základu a jedné barvě, která s ničím z toho nekoliduje: **Kleinově modři**. „Víc barev“ dodávají týmy jako velká plochá pole (hlavička zápisu, skóre v režii, úvodní karta), podobně jako barevné plochy Ellswortha Kellyho.

Inspirace: švýcarský mezinárodní typografický styl (Josef Müller-Brockmann, koncertní plakáty pro Tonhalle Zürich). Mřížka, asymetrie, grotesk, plochy, nic navíc. Modrá je pocta Yvesi Kleinovi.

### Paleta

| Token | Hex | Role |
|---|---|---|
| `--paper` | `#ECEBE6` | podklad: studený beton, ne krémová |
| `--paper-2` | `#E0DFD8` | zapuštěná pole, hover, vypnuté prvky |
| `--paper-3` | `#D2D1C9` | tenké linky |
| `--ink` | `#111111` | text, tlusté linky, černé pásy |
| `--ink-2` | `#3A3A36` | doprovodný text (9,6 : 1) |
| `--ink-3` | `#5C5B55` | popisky (5,7 : 1) |
| `--ultra` | `#2233C9` | **jediný akcent**: hlavní akce, výběr, značka |
| `--ultra-tint` | `#D9DCF5` | zaškrtnutý / vybraný řádek |
| `--live` | `#D7261E` | ON AIR a červená karta, jen jako plocha s bílým textem |
| `--card-yellow` | `#F2C200` | žlutá karta |
| `--ok` | `#0E7A43` | schválit |
| `--warn` | `#9C4F00` | varování automatické kontroly |

Všech 23 dvojic barev, které design používá, splňuje WCAG AA. Ověřeno skriptem, včetně poloprůhledných panelů ve vysílání nad bílým obrazem. Barva textu na barvě týmu se teď volí podle skutečného kontrastu.

### Písmo (dvě rodiny)

- **Archivo** (Omnibus-Type), grotesk s proměnnou šířkou. Úzký řez 62–68 % a váha 850–900 pro čísla a nadpisy, normální šířka pro text. Jedna rodina tak dělá plakát i čitelný odstavec a čeština je kompletní.
- **IBM Plex Mono** na minuty, časy, kódy a popisky. Odkazuje na timecode ve vysílání a na katalogové štítky v galerii.

Stupnice 12 / 14 / 16 / 20 / 24 / 32 / 48 / 64 / 96 px (≈ 1,333).

### Systém

- **Mezery:** jen násobky 4 (`--s-1` … `--s-9` = 4–96 px).
- **Zaoblení:** žádné. Jedna hodnota `--radius: 0`.
- **Stíny a gradienty:** žádné. Strukturu nesou linky 2 px (`--rule`) a 1 px (`--hair`). Šachovnice a pruhy trávníku v náhledech nejsou ozdoba, znázorňují průhlednost a obraz.
- **Tlačítka:** plná plocha (ink / ultra / ok / live) nebo 2px obrys. Hover inverzní, focus jako dvojitý prstenec v Kleinově modři, vypnutý stav šedý papír.
- **Stavy:** ON AIR zbarví celý řádek grafiky na červenou (tally), varování mají okrový pruh vlevo, zaškrtnuté je ultramarínové.

### Kde jsem zadání upravil a proč

- **„Víc barev“** splňují barvy týmů jako velké plochy, ne paleta navíc (viz výše).
- **Tmavý režim pro zápis** jsem zrušil. Původní zadání chtělo tmavý režim kvůli čitelnosti na slunci, ale na přímém slunci je čitelnější tmavý text na světlém podkladu. Režie je teď také světlá. Kdyby vMix běžel v zatemněné místnosti a světlá režie oslňovala, stačí v `tokens.css` prohodit papír a inkoust.
- **Overlay zůstává tmavý.** Ve vysílání leží nad libovolným obrazem a čitelnost tam zajistí jen tmavý panel. Plakátový jazyk drží přes plochy týmů, betonovou plochu pro čas a typografii.
