# Rupra Studio – statický web pro Cloudflare

Složka `site/` je hotový web bez buildu:

| Adresa | Co ukáže |
|---|---|
| `/` | rozcestník se dvěma tlačítky: Zapisovatel a Režie |
| `/zapis` | jen pohled zapisovatele |
| `/rezie` | jen pohled režie |
| `/vystup` | jen průhledný výstup 1920×1080 pro vMix (Web Browser input) |
| `/studio` | oba pohledy s přepínačem (i „Vedle sebe“) |

Zapisovatel i režie mají vpravo nahoře tlačítko ⇄, které přepne na druhou roli. V režii tlačítko „⧉ Adresa pro vMix“ zkopíruje adresu `/vystup`.

`/zapis`, `/rezie` a `/vystup` jsou přes `_redirects` přepsané na `studio.html`, který roli pozná podle adresy. Lokálně bez Cloudflare jde totéž přes `studio.html?role=zapis` nebo `?role=rezie`.

## Statistiky

Základ je finální verze z artifactu „Rupra“ (větev `claude/awesome-galileo-d80ufj`, `625b7fd`): Fira Sans, černá, logo s ragbyovým míčem. Převzaté z verze cool-pascal (`24b5730`):

- Zapisovatel, záložka **Statistiky**: přepínače *Držení míče* a *Hraje se na polovině* (časovače běží jen při běžícím čase) a počítadla skládky, minuté skládky, získané míče, vlastní mlýny a auty (vyhrané/ztracené) a trestné kopy proti. Počítadla se zapisují hned bez schvalování, tlačítko − odebere poslední záznam.
- Pětky a úspěšnost kopů (konverze a trestné kopy) se počítají ze zápisu bodů.
- Režie, záložka **Grafiky**: grafika *Statistiky* s devíti řádky do vysílání.

## Nasazení

Nejjednodušší je zip: Cloudflare → Workers & Pages → Create → Pages → *Upload assets* a nahrát `rupra-cloudflare.zip` (obsah složky `site/` bez README). Zip vytvoříte:

```bash
cd site && zip -r ../rupra-cloudflare.zip index.html studio.html _redirects favicon.svg
```

Další možnosti:

Z kořene repozitáře (konfigurace je ve `wrangler.jsonc`):

```bash
npx wrangler deploy
```

Nebo Cloudflare Pages napojené na repozitář: build command nechte prázdný, output directory `site`.

Lokální vyzkoušení: `npx wrangler dev`, pak <http://localhost:8787>.

## Synchronizace

Mimo Claude běží sdílený stav nad `localStorage`, takže se synchronizují **jen záložky jednoho prohlížeče**. Zapisovatel na mobilu a režie na počítači se zatím nespojí – na to je potřeba backend (např. Durable Object nebo Supabase). Tlačítko „Vymazat uložený zápas“ na rozcestníku smaže uložený zápas v daném prohlížeči.

## Pohledy

- **Zapisovatel**: příprava týmů a soupisek, potom symetrická tlačítka (body, karty, střídání, ostatní). Zápisy jdou ke schválení, jen start/stop času jde rovnou.
- **Režie**: průhledný výstup na celou obrazovku a pod ním plovoucí pruh se stejnými tlačítky. Tlačítko se rozsvítí, když zapisovatel něco zadá. Klik pošle akci na výstup, pravé tlačítko (dlouhý stisk) změní hráče. Režie umí zapisovat i sama.
- **Vedle sebe**: oba pohledy najednou (od šířky 1100 px).

V Claude artifactu se stav sdílí přes capability `db` (kolekce `entries`, dokumenty `match/state` a `match/out`), bez ní běží jen lokálně. Čas se počítá z hodin zapisovatelova zařízení. Adresa pro vMix je zástupná, cílový program zatím není vybraný.
