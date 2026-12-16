# Rupra Studio – statický web pro Cloudflare

Složka `site/` je hotový web bez buildu:

| Adresa | Co ukáže |
|---|---|
| `/` | rozcestník se dvěma tlačítky: Zapisovatel a Režie |
| `/zapis` | jen pohled zapisovatele |
| `/rezie` | jen pohled režie |
| `/studio` | oba pohledy s přepínačem (i „Vedle sebe“) |

`/zapis` a `/rezie` jsou přes `_redirects` přepsané na `studio.html`, který roli pozná podle adresy. Lokálně bez Cloudflare jde totéž přes `studio.html?role=zapis` nebo `?role=rezie`.

## Nasazení

Z kořene repozitáře (konfigurace je ve `wrangler.jsonc`):

```bash
npx wrangler deploy
```

Nebo Cloudflare Pages napojené na repozitář: build command nechte prázdný, output directory `site`.

Lokální vyzkoušení: `npx wrangler dev`, pak <http://localhost:8787>.

## Synchronizace

Mimo Claude běží sdílený stav nad `localStorage`, takže se synchronizují **jen záložky jednoho prohlížeče**. Zapisovatel na mobilu a režie na počítači se zatím nespojí – na to je potřeba backend (např. Durable Object nebo Supabase). Tlačítko „Vymazat uložený zápas“ na rozcestníku smaže uložený zápas v daném prohlížeči.

## Popis stránky

Pohledy, pravidla rugby, statistiky a vzhled popisuje [`prototypes/studio/README.md`](../prototypes/studio/README.md), kde je i katalog `rugby_pravidla.json`.
