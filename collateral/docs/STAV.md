# STAV

**Pokyn „pokračuj“:** přečti tento soubor, `ROZHODNUTI.md` a příslušný odstavec v `ZADANI.md` a jeď od prvního nehotového bodu.

## Hotové
- **Jádro:** geometrie, 179 rekvizit, 35 zbraní, stavitel úrovní, navigace, zapečené světlo, materiály z GLSL, počasí, postprocess.
- **Postavy:** 45 hrdinů, hosté, nepřátelé, chodci, animace (130 klipů), hadrové tělo, krev, rány a oddělování částí.
- **Simulace:** souboj zblízka i na dálku, 36 zakončení, schopnosti 45 hrdinů, AI, parta, rozkazy, zóny, smrti rukou hrdinů.
- **Běh misí:** skripty jako generátory, úkoly, dialogy s volbou, kamera, účet mrtvých, kontrolní body.
- **Obaly:** varování, nabídka, tok příběhu (reklama → etapy → účtenka → základna → další díl), pauza, uložené hry, nastavení, rekapitulace, konce.
- **Operace:** 17 odebrání Graftu jako minihra, hackování, čaj.
- **Zvuk:** syntéza všech zvuků, hudba podle stavu scény, hlasy.
- **Texty:** rozhraní, 40 reklam, rozhovory na základně, smrti.
- **Motor scén:** pohyblivé rekvizity (`site.mover`), náklon kamery (`m.sway`), měřidlo (`m.gauge`).

## Rozdělané
- díly 1–40 (`src/levels/eNN.ts`, `src/story/episodes/eNN.ts`, `src/lang/cs/epNN.txt`)

## Rozbité / dluhy
- zpráva `card` (trvalá smrt člena) se ještě nikde nekreslí
- chybí `tools/validate.ts`, `tools/bot.ts`, `tools/obsah.ts`, `tools/slova.ts`
- soubory nad 600 řádků po přeformátování: rozdělit v leštění
- známé vizuální vady jsou v `LESTENI.md` (založí se v leštění)

## Další krok
- díl 1 a jeho ověření v prohlížeči přes celý tok nové hry
