# ROZHODNUTÍ (co a proč)

## Umístění a technika
- **Složka `collateral/`** je úplně samostatný projekt (vlastní package.json, build, testy). Z repozitáře rupra nic nepoužívá ani nemění; ve větvi leží jen proto, že kontejner je dočasný a jinam se práce uložit nedá.
- **Vše je procedurální.** Žádné stažené modely, textury ani zvuky: geometrie z kódu (postavy = SDF + surface nets), textury z GLSL, zvuk a hudba ze syntézy. Jediné cizí soubory jsou otevřené fonty (OFL/Apache).
- **Simulace nezná Three.js ani DOM.** `src/sim`, `src/data`, `src/story`, `src/core` jdou spustit v Node. Vykreslování čte stav a frontu událostí.
- **Skripty dílů jsou generátory** (korutiny), díl se dělí na etapy (`stages`). Checkpoint = začátek etapy. Ruční uložení uprostřed etapy tedy vrací na její začátek (hra to říká).
- **Dialogy jsou v jazykových souborech** `src/lang/cs/epNN.txt` v jednoduchém formátu; skript odkazuje na id rozhovoru, validátor hlídá existenci.
- **Osvětlení**: statické lampy se při načtení zapečou do 3D textury (objem světla se stíny z paprsků), takže počet lamp nic nestojí. Dynamická světla mají pevný počet.

## Rozpory zadání a jejich řešení
1. **Základna zanikne v 8. dílu, ale prádelna je základna a v 33. se brání.** Sezona 1 = zastavárna *Strand Pawn & Repo* (v 8. dílu zničena). Od 9. dílu = prádelna Nurse Apple se zbrojnicí, stolem, barem a zdí polaroidů. 18. díl = dočasný úkryt v lunaparku.
2. **„Do mise bereš dva“ × parta se teprve skládá.** V 1. dílu hraje Theo (druhý je řidič Zed), dál parta roste: Maggie 2, Danny 3, Ruth 3, Jo 5, Clause 6, Bishop 7. Volná volba dvojice od 5. dílu; některé díly mají ze scénáře pevného vedoucího.
3. **Trvalá smrt od 3. sezony × díly postavené na konkrétní postavě.** Role přebírá první žijící podle pořadníku (`m.pick`). Díl 29 je Bishopova minulost, hraje se i po jeho smrti (z jeho nahrávek). Díl 22/24 předpovídá smrt Ruth; je-li mrtvá, přechází role na dalšího.
4. **Díl 10 beze slov × 12 replik pro Sladea.** Slade „mluví“ psanými lístky a znakovou řečí, repliky jsou v titulcích jako psaný text; mluví až v závěru.
5. **Bratr v 1. dílu.** Sam Okafor je dospělý (19). Tělo je zakryté dekou, bez krve.
6. **Camille jako hrdinka (díl 15)** není 46. hrdina: je ve zkušební době pod značkou *Lifeline*; v archivu má záznam mezi vedlejšími postavami.
7. **Null přijde o Graft až ve 32. dílu**, ale osvobozen je ve 20.: mezitím žije na základně jako host.
8. **Heirloom v dílu 34 (rok 1931)**: rámec tvoří Beatrix Crane, která si „obléká“ předky a přehrává jejich paměť.
9. **Přímý útok na hlavního hrdinu = okamžitá smrt, pokaždé jiná.** Každý ze 17 má nejméně tři různé smrti, které se střídají podle počitadla v uložené hře.
10. **Jména a názvy anglicky, texty česky.** Díly, hrdinové a místa mají anglické názvy, vše ostatní česky.

## Herní rozhodnutí
- Hráč padá na zem („na kolenou“) a parťák ho může zvednout. Když padnou oba, opakuje se etapa. Od 17. dílu nezvednutý člen (kromě Maggie) zemře natrvalo. Vypnout jde ve volbách obtížnosti.
- Páskou a obvazy se léčí tělo, ne části těla: zraněná noha kulhá až do ošetření u stolu Nurse Apple nebo obvazem.
- Ukradený Graft se bere do mise jeden. Každé použití bere život hráči a přidá cizí jména na účet mrtvých.

## Zkrácení rozsahu (26. 12., uživatel: „klidně to trochu zkrať“)
Zkracuje se délka, ne seznam položek. Zůstává 40 dílů, 45 hrdinů, 17 odebrání, 5 konců, 10 zbraní, 40 reklam i všechny režimy.
- Díl má 2 až 3 etapy a míří na 4 až 7 minut místo 6 až 10.
- Dialogů bude zhruba 20 až 25 tisíc slov místo 45 tisíc. Jednodílná postava má nejméně 6 replik místo 12.
- Úrovně sezony sdílejí stavební bloky (ulice, chodby, haly), každý díl má ale vlastní místo a nápad.
- Skutečná čísla vypíše `npm run obsah` a budou v závěrečné zprávě.
