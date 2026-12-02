# Rupra Studio – prototyp rozhraní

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

## Vzhled (tmavý Frutiger Aero)

Vychází z kolegovy verze `6ef676f` na větvi `claude/awesome-allen-jb5vqp`. Logika zápisu a schvalování je jeho, vzhled a pravidla jsou doplněné.

- Hluboká modrá obloha, skleněné panely, lesklá „gel“ tlačítka, jedna akcentní barva (aqua). Barvy týmů a karet nesou data.
- Jedno písmo, Nunito.
- Tlačítko „Adresa pro vMix“ je skryté, protože kopíruje jen zástupnou adresu.
