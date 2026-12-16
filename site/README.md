# Rupra Studio – web pro Cloudflare

Složka `site/` je hotový web bez buildu. `site/_worker.js` je malý server (Cloudflare Worker): synchronizace mezi zařízeními a napojení na IS asociace.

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

## Sezónní statistiky z IS asociace

Dohoda s asociací (viz odpověď z 10. 12.): sezónní statistiky hráčů se stahují **jednou před zápasem**, po hráčích (≈ 46 dotazů), nejvýše 1 dotaz za sekundu. Po výkopu se z IS nestahuje, čísla z tohoto zápasu přičítáme sami ze zápisu.

- Příprava zápasu → karta **Data z IS asociace**: ID zápasu, sezóna, čas výkopu.
  - *Načíst soupisky z IS* vyplní týmy a soupisky i s ID hráčů (v soupisce jako `7 Jan Novák [p-871]`) a hned stáhne statistiky.
  - *Stáhnout sezónní statistiky* stáhne jen statistiky hráčů, kteří mají ID (ID jde dopsat do soupisky i ručně).
  - Když je vyplněný výkop, statistiky se stáhnou samy 90 minut předem (pokud je stránka otevřená).
- Režie → Grafiky → **Hráč…**: vybere hráče a ukáže kartu se sezónou + dneškem (zápasy, body, pětky, kopy, karty; „dnes +5“).
- Stránka volá jen náš Worker (`/api/is/...`), klíč k IS je v tajné proměnné Workeru, ne ve stránce:
  - `IS_BASE` – adresa API IS (dokud chybí, Worker vrací **ukázková data**),
  - `IS_KEY` – přístupový klíč (Secret), `IS_KEY_HEADER` – název hlavičky, pokud IS nechce `Authorization: Bearer`.
  - Volá `{IS_BASE}/v1/zapasy/{id}` a `{IS_BASE}/v1/hraci/{id}/statistiky?sezona=…`; odpovědi drží v mezipaměti (zápas 5 min, statistiky 6 h). Formát polí je náš návrh (JSON, `updatedAt`, `null` pro chybějící hodnoty); až IS pošle skutečný formát, upraví se `isLoadMatch`/`isLoadStats` ve `studio.html`.

## Nasazení

Server (synchronizace, IS) běží jen jako **Cloudflare Worker** nasazený přes wrangler nebo napojený na repozitář:

```bash
npx wrangler deploy
```

Konfigurace je ve `wrangler.jsonc` (Durable Object `Room` pro sdílený zápas). Klíč k IS: `npx wrangler secret put IS_KEY`, proměnnou `IS_BASE` nastavte v Cloudflare → Worker → Settings → Variables.

Zip (`rupra-cloudflare.zip`) nahraný ručně v dashboardu obsahuje jen statické soubory: web funguje, ale bez serveru se synchronizují jen záložky jednoho prohlížeče a IS se nenačte.

```bash
cd site && zip -r ../rupra-cloudflare.zip index.html studio.html _redirects favicon.svg
```

Lokální vyzkoušení: `npx wrangler dev`, pak <http://localhost:8787>.

## Synchronizace

- **Na Workeru:** zapisovatel, režie i `/vystup` (vMix) jsou spojení přes WebSocket `/api/sync` s Durable Objectem `Room`, na jakémkoli zařízení. Čas se počítá podle hodin serveru, takže všude ukazuje totéž. Po výpadku spojení se stránka sama připojí znovu. „Vymazat uložený zápas“ na rozcestníku smaže zápas pro všechny.
- **Bez serveru** (jen statické soubory): sdílený stav nad `localStorage`, synchronizují se jen záložky jednoho prohlížeče.
- Zatím bez hesla: kdo zná adresu, může zapisovat. Pro ostrý provoz přidat přístupový kód nebo Cloudflare Access.

## Pohledy

- **Zapisovatel**: příprava týmů a soupisek, potom symetrická tlačítka (body, karty, střídání, ostatní). Zápisy jdou ke schválení, jen start/stop času jde rovnou.
- **Režie**: průhledný výstup na celou obrazovku a pod ním plovoucí pruh se stejnými tlačítky. Tlačítko se rozsvítí, když zapisovatel něco zadá. Klik pošle akci na výstup, pravé tlačítko (dlouhý stisk) změní hráče. Režie umí zapisovat i sama.
- **Vedle sebe**: oba pohledy najednou (od šířky 1100 px).

V Claude artifactu se stav sdílí přes capability `db` (kolekce `entries`, dokumenty `match/state` a `match/out`), bez ní běží jen lokálně.
