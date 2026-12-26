# ARCHITEKTURA

## Vrstvy
`core → data → geo → sim → story → render/audio/ui → app`. Vrstvy do `story` včetně neznají Three.js ani DOM a běží v Node (testy, bot, validátor).

| Kde | Co |
|---|---|
| `src/core` | matematika, náhoda se semínkem, úložný tvar |
| `src/data` | hrdinové a schopnosti (`kits.ts`), nepřátelé, zbraně, zakončení, rekvizity |
| `src/geo` | `Geo` (tvary → trojúhelníky), styly povrchů, postavy z SDF, zbraně, fasády |
| `src/sim` | `LevelBuilder` → `LevelData` → `Site`; `World` (postavy, zásahy, zóny), `Mission` (skript dílu) |
| `src/levels` | úrovně; `kit.ts` = hotové kusy (ulice, byt, kancelář), `moods.ts` = nálady |
| `src/story` | stav příběhu, díly, základna, minihry, dialogy (`talk.ts`), stavební kusy skriptů (`kit.ts`) |
| `src/lang/cs` | všechny texty; `epNN.txt` = dialogy a texty dílu |
| `src/render` | Three.js: `Stage` (úroveň, světla, post), `View` (čte `World`), postavy, částice, krev, kamera |
| `src/audio` | `AudioEngine`, `Director` (události → zvuk, stavy hudby) |
| `src/ui` | HUD, obrazovky, minihry na plátně |
| `src/app` | `App` (smyčka), `Session` (jedna etapa), `Flow` (tok příběhu), vstup |
| `src/save` | uložené hry, nastavení, odemčené věci |

## Jak běží etapa
1. `Flow.episode` vybere `EpisodeDef` a etapu (`StageDef {level, run}`).
2. `App.play` postaví úroveň, `Session` spustí `Mission` se skriptem `run(m)`.
3. Skript je generátor: `yield číslo` čeká sekundy, `yield () => podmínka` čeká na podmínku, `yield* m.say('id')` přehraje rozhovor.
4. `World.step(1/60)` mění stav a sype události (`emit`); `View`, `Director` a `Hud` je jen čtou.

## Souřadnice
Y nahoru, metry; yaw 0 míří na +Z. Světové strany úrovní: sever = +Z, východ = +X.

## Nová etapa ve třech krocích
1. Úroveň v `src/levels/` (`new LevelBuilder(...)`, značky přes `marks`).
2. Skript v `src/story/episodes/eNN.ts`.
3. Texty v `src/lang/cs/epNN.txt`. Klíče hlídá `npm run validate`.

## Nástroje
- `node tools/play.cjs vystup.png "<js>@@<js>"` spustí hru v prohlížeči a udělá snímky.
- `node tools/shot.cjs vystup.png "<js nad V>"` fotí postavy, rekvizity, úrovně.
