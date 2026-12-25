# PLÁN

Stav jednotlivých položek je v `STAV.md`, obsah po položkách v `OBSAH.md`.

## Fáze
1. **Návrh**: dokumenty, scénářová bible, datové typy.
2. **Svislý řez**: jádro, simulace, vykreslování, zvuk, UI a díl 1 ve finální kvalitě.
3. **Bot, validátor, automatické snímky.**
4. **40 dílů dohratelných** od začátku do konce.
5. **Obsah načisto** po sezonách (dialogy, úrovně, bossové, odebrání).
6. **Režimy a editor**: Contracts, Prime Time, Slaughterhouse, Hunter/Hunted, Final Notice, Archiv, Tvůrce hrdiny, Tvůrce dílu.
7. **Tři a více lešticích průchodů** (zápis v `LESTENI.md`).
8. **Build, NAVOD.md, UPRAVY.md, NEDOSTATKY.md, závěrečná zpráva.**

## Vrstvy kódu
| Složka | Obsah | Smí používat |
|---|---|---|
| `src/core` | matematika, náhoda, korutiny, text | nic |
| `src/data` | typovaná data: hrdinové, postavy, zbraně, rekvizity, úrovně | core |
| `src/sim` | svět, pohyb, boj, AI, schopnosti, mise, bot | core, data |
| `src/story` | stav příběhu, díly 1–40, odebrání, konce | core, data, sim |
| `src/lang` | texty | – |
| `src/geo` | tvorba geometrie bez Three.js (rekvizity, postavy, úrovně) | core, data |
| `src/render` | Three.js, materiály, efekty, kamera | vše výše |
| `src/audio` | syntéza, hudba, hlasy | core, data |
| `src/ui` | obrazovky, HUD, editor | vše |
| `src/modes`, `src/save`, `src/app` | režimy, ukládání, smyčka hry | vše |
