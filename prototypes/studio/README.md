# Rupra Studio – prototyp rozhraní

Jednosouborová ukázka pro Artifact (bez `<html>`/`<head>`). Tři pohledy:

- **Zapisovatel**: příprava týmů a soupisek, potom symetrická tlačítka (body, karty, střídání, ostatní). Zápisy jdou ke schválení, jen start/stop času jde rovnou.
- **Režie**: průhledný výstup na celou obrazovku a pod ním plovoucí pruh se stejnými tlačítky. Tlačítko se rozsvítí, když zapisovatel něco zadá. Klik pošle akci na výstup, pravé tlačítko (dlouhý stisk) změní hráče. Režie umí zapisovat i sama.
- **Vedle sebe**: oba pohledy najednou (od šířky 1100 px).

Stav se sdílí přes capability `db` (kolekce `entries`, dokumenty `match/state` a `match/out`), bez ní běží jen lokálně. Čas se počítá z hodin zapisovatelova zařízení. Adresa pro vMix je zástupná, cílový program zatím není vybraný.

## Vzhled (tmavá verze)

Vychází z kolegovy verze `6ef676f` na větvi `claude/awesome-allen-jb5vqp`. Změněný je jen vzhled, texty a ikony, logika je stejná.

- Tmavé plochy bez přechodů a stínů, jedna barva akcentu (oranžová `#ff6b2c`) pro hlavní akci a pro zápisy čekající na režii.
- Dvě písma (Barlow Condensed, Inter) místo tří.
- Sekce oddělené linkou místo karet, skóre a čas v jednom bloku nahoře.
- Pryč jsou dekorativní ikony (⏳ ✓ ⚙ ▸ ⇄ ✚ ⚕), štítek „GAMA“ a interní popisky.
- Tlačítko „Adresa pro vMix“ je skryté, protože kopíruje jen zástupnou adresu.
