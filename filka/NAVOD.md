# Filka – návod

Filka je statická webová aplikace bez sestavování (žádný build). Celá aplikace je tato složka `filka/`.

## Jak ji spustit u sebe

- Nejjednodušší: otevřete soubor `index.html` v prohlížeči (dvojklik). Funguje i offline.
- Nebo spusťte malý server a otevřete adresu, kterou vypíše:

```bash
python3 -m http.server 8000
```

## Jak ji nasadit na Netlify

1. Přihlaste se na <https://app.netlify.com>.
2. V části **Sites** zvolte **Add new site → Deploy manually**.
3. Přetáhněte do okna **celou složku `filka`**.
4. Netlify vypíše adresu (např. `https://neco.netlify.app`). Hotovo.

Aktualizace: v detailu webu zvolte **Deploys** a přetáhněte složku znovu.

Složky `nastroje/` a `navrhy/` aplikace nepotřebuje; nevadí, když se nahrají také.

## Kde je co

| Složka / soubor | Co obsahuje |
|---|---|
| `index.html` | Stránka aplikace a seznam datových souborů |
| `styly.css` | Vzhled (barvy jsou nahoře v proměnných) |
| `app/` | Program (nemusíte měnit) |
| `obsah/` | **Veškerý studijní obsah** – texty, otázky, knihy, vazby… |
| `obrazky/` | Obrázky (`*.jpg`), ilustrace (`ilustrace/*.svg`) a údaje o nich (`obrazky.js`) |
| `pozadi/` | Pozadí ve dne a v noci |
| `pisma/` | Písmo Open Sans (licence OFL) |
| `nastroje/` | Pomocné skripty pro stažení obrázků |

Datové soubory jsou JavaScript, ale píší se jako jednoduchý seznam. Měňte jen texty v uvozovkách
a dejte pozor, aby za každou položkou byla čárka a závorky zůstaly spárované.
Uvnitř textu používejte české uvozovky „takto“, ne rovné ".

## Jak přidat nového filozofa

1. Otevřete například `obsah/myslitele-6.js` a na konec seznamu (před `]);`) přidejte:

```js
{
  id: "novy-filozof", jmeno: "Jméno Příjmení", roky: "1900 – 1980",
  heslo: "Jedna věta, která vystihuje jeho myšlení.",
  lehce: "Jednoduchý výklad. První tři věty se ukážou jako Shrnutí. Další věty se přesunou do Hlubšího výkladu.",
  myslenky: ["Nejvýš pět hlavních myšlenek.", "…"],
  hloubka: "Pokročilý výklad.",
  zivot: "Krátce o životě.",
  dila: ["Dílo (rok)"],
  nejiste: "Co je nejisté, nebo prázdné uvozovky.",
  cteni: []
},
```

2. Do `obsah/okruhy.js` přidejte `"novy-filozof"` do pole `poradi` vybraného okruhu (pořadí = doporučené pořadí čtení).
3. Do `obsah/otazky-2.js` přidejte kontrolní otázku:

```js
"novy-filozof": { otazka: "…?", moznosti: ["správná odpověď", "špatná", "špatná"], spravne: 0, proc: "Krátké vysvětlení." },
```

   (Pořadí možností aplikace sama zamíchá; `spravne: 0` znamená první možnost.)
4. Volitelně: vazby v `obsah/vazby-2.js`, schéma v `obsah/schemata.js`, událost v `obsah/udalosti.js`.

## Jak přidat pojem

Stejně jako filozofa, jen v `obsah/pojmy-3.js`, s poli `id, nazev, autori, heslo, lehce, myslenky, hloubka, cteni`.
`autori` je seznam id myslitelů, kteří s pojmem pracovali.

## Jak přidat knihu

V `obsah/knihy.js` přidejte položku:

```js
{ "id": "autor-dilo", "nazev": "Český název", "vydani": "Původní název / překlad", "autor": "id-myslitele",
  "jazyk": "česky", "zdroj": "Wikisource (česká)", "url": "https://…", "overeno": true },
```

Pravidlo: `"overeno": true` jen tehdy, když jste odkaz sami otevřeli a vede přímo na dílo.
Pokud přímý odkaz nemáte, napište `"url": null, "overeno": false` a do pole `"kde"` popište, kde hledat.
Pak id knihy přidejte do pole `cteni` u tématu.

## Jak přidat nebo vyměnit obrázek

**Ručně:**
1. Najděte obrázek na <https://commons.wikimedia.org> s licencí Public domain, CC0, CC BY nebo CC BY-SA (nikdy NC ani ND).
2. Uložte ho jako `obrazky/<id-tématu>.jpg` (šířka kolem 800 px).
3. V `obrazky/obrazky.json` doplňte záznam (soubor, odkaz na stránku souboru na Commons, autor, licence, odkaz na licenci).
4. Spusťte `python3 nastroje/sestav_obrazky.py` – vytvoří `obrazky/obrazky.js` a odstraní nepotřebnou ilustraci.

**Automaticky:** do `nastroje/obrazky-kandidati.json` přidejte id tématu a název článku na anglické Wikipedii a spusťte:

```bash
python3 nastroje/stahni_obrazky.py
```

```bash
python3 nastroje/sestav_obrazky.py
```

Skript bere jen volné licence a zapisuje autora a licenci. Témata bez obrázku dostanou ilustraci Filky.

## Data uživatele

Pokrok, opakování, deník, stav knih a nastavení jsou v prohlížeči (localStorage, klíč `filka-v1`).
V Nápovědě je **Stáhnout zálohu** a **Nahrát zálohu**. Nahrát jde i záloha ze staré verze
(soubor s klíči `karty`, `denik`, `knihy`, `srs`, `dny`, `nast`).
