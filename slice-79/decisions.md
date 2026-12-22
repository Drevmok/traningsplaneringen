# Slice 79 — Beslut (A–F)

**Status:** **LÅST (`A1 B1 C1 D1 E1 F1`)** — Christoffer låste A1, B1, C1, D1 (2026-12-22 09:56 CET); PO låste E1, F1.

---

## A. Ingång och standardläge i Hallöversikt *(behöver Christoffer)*

- **A1 ★** **2D/3D-växel i Hallöversikt — öppnar i 3D när WebGL finns.** En enkel växel (`3D` / `2D`) i verktygsraden i **Hallöversikt**. När tränaren öppnar Hallöversikt visas 3D direkt på enheter med WebGL, med ett tryck tillbaka till 2D. **Golvklart**, utskrift och enheter utan WebGL använder alltid 2D.
- **A2** **2D som standard — växla till 3D med ett tryck.** Hallöversikt öppnar i 2D precis som i dag, och knappen `3D` växlar till 3D-översikten. Tryggare övergång, men kräver ett extra tryck varje gång.
- **A3** **Separat helskärmsmodal för 3D-hallen.** Öppnas via «Visa hallen i 3D» ovanpå 2D-vyn. Ger extra lager och klumpigare flytt från brickan på mobil. Avråds.

## B. Flytta stationer i 3D *(behöver Christoffer)*

- **B1 ★** **Dra stationen direkt på hallgolvet (samma känsla som stationsredigeraren i Slice 78).** Peka och dra en station längs golvet för att flytta den (kamerarotation låses medan man drar); släpp för att spara direkt i `hallPlacements`. Tryck utan drag öppnar stationsdetaljen (`ActivityDetail`). Oplacerade stationer i brickan kan placeras med befintliga «Placera här» + tryck på 3D-golvet.
- **B2** **Markera station + flytta med pilknappar.** Inget drag på canvasen. Långsammare att möblera om hela hallen.
- **B3** **Bara titta i 3D — flytta i 2D.** Bryter mot Christoffers önskemål («därifrån enkelt kunna flytta runt på stationerna»). Avråds.

## C. Detaljnivå i 3D-hallen *(behöver Christoffer)*

- **C1 ★** **Schematiskt 3D-hallgolv + varje stations riktiga 3D-redskap + tydlig stationssiffra.** Golvet följer `preset.plan` («Gymmix – Stora hallen» och «Gymmix – Grophallen») i `16:10`-proportioner (mattor, block, gropar/väggar och räcken som låga schematiska 3D-ytor, inga höga väggar/tak som skymmer). Varje placerad station visar sina 3D-redskap (`.glb`, grå låda om modell saknas) plus en tydlig siffra (`1`, `2`, …) och flödeslinje när «Visa ordning» är på. **Exakta hallmått förblir Parked.**
- **C2** **Bara 3D-puckar med siffra (inga redskapsmodeller).** Snabbare att bygga men ger inte «se den fulla planeringen i detalj».
- **C3** **Hela hallen med väggar, tak och verkliga meter.** Kräver de parkerade hallmåtten och skymmer vyn från sidan. Avråds.

## D. 3D-laddningsfixen (rapport 2026-12-22) *(behöver Christoffer)*

- **D1 ★** **Ta med 3D-stabilitetsfixen direkt i Slice 79.** Alla fyra verifierade orsaker (återanvänd canvas efter `forceContextLoss()`, `thumbQueue`-race, cachat `null` i `loadModel.ts`, saknat omförsök i `ActivityDetail`) bor i samma 3D-chunk och WebGL-livscykel som 3D-hallöversikten. Fixen är liten (~60–90 rader) och hindrar att 3D-hallen ärver samma krasch vid vybyte.
- **D2** **Skicka ut 3D-stabilitetsfixen som egen snabb fix-PR före Slice 79.** Snabbare lindring på live om Slice 79 ska vänta, men ger två PR:er och två verifieringsrundor i samma filer.

## E. Datamodell, WebGL-kontext och storlek *(teknisk rekommendation)*

- **E1 ★** **0 SQL, max 1 WebGL-kontext, allt i befintlig lazy 3D-chunk.**
  - Återanvänd befintliga `session.hallPlacements` (`x`, `y`, `zoneId`) och `preset.plan` — 0 SQL, 0 nya fält.
  - En gemensam WebGL-samordning ser till att `thumbQueue` alltid släpper sin kontext innan en synlig 3D-vy startar, och att `Hall3DView` avmonteras (`covered={true}`) när `ActivityDetail`, `StationComposeSheet` eller `ForradslistaSheet` öppnas ovanpå.
  - Varje 3D-vy skapar en ny `<canvas>` vid omstart av effekt så `forceContextLoss()` aldrig träffar en återanvänd canvas.
  - `Hall3DView` bor i befintliga lazy 3D-chunken (`Station3DSheet`). Ingång (`index-*.js` + `index-*.css`) ≤ **+512 B gzip** mot `ea8f30f` (156,95 kB Vite gzip / 155 193 B gz6 → max 155 705 B gz6). 3D-chunk ≤ **220 KB gzip** (i dag 165,23 kB Vite gzip / 163 197 B gz6).
  - Mjuk reserv: vid WebGL-fel eller misslyckad chunk-laddning faller hallen automatiskt tillbaka till 2D-`HallCanvas` med kort statusrad och «Försök igen».
- **E2** Egen ny lazy-chunk för 3D-hallen. Extra chunk utan nytta eftersom Three.js och `loadModel` redan bor i `Station3DSheet`. Avråds.

## F. Verifiering och footer *(teknisk rekommendation)*

- **F1 ★** `SLICE_NUMBER = '79'` i `app/src/data/blockMeta.ts` (rad 97). Uppdatera slice-literaler 78 → 79 i `feedback.test.ts`, `clubTemplates.test.ts` och `station3d.test.ts`. Nya rena enhetstester för 3D-hallens koordinatmappning (`hall3dMath.test.ts`) samt 3D-laddningsfixen (att `loadModel` inte cachar `null` och att kontext-guarden serialiserar). Verifier kör headless Chromium i 390×844, 844×390 och 1280×800 inklusive snabba vybyten utan `precision`-fel i konsolen.
- **F2** Bara manuell röktest, inga nya enhetstester. Avråds.

---

## Låsrad

**Låst:** `A1 B1 C1 D1 E1 F1` (2026-12-22 09:56 CET).
