# Slice 80 — Golvklart och Förrådslista från Delat pass

**Status:** **UTKAST** — inte låst. Christoffer låser A–F via PO innan Byggare Bob får byggkort.  
**Bas:** `main @ c787532` (Slice 79, PR #96, live 2026-12-22, footer «Slice 79»). Gren: `slice-80-docs`.  
**Godkännande:** **#2** Golvklart och Förrådslista från Delat pass (Effort S), Approved 2026-12-28 10:24 (Christoffer, via PO).  
**SQL:** Ingen (0 SQL — Delat pass bär redan `hallTemplateId`, `hallPlacements`, `hallShowFlow` och `stationEquipment` per station).

---

## Mål

Den som får ett **Delat pass** (`#dela=`-länk, t.ex. en vikarie) ska kunna öppna **Golvklart** och **Förrådslista** direkt från länken, utan att logga in och utan att först spara passet på sin enhet.

## Varför det gör det lättare

- I dag måste mottagaren trycka «Spara på den här enheten» eller «Spara och kör» och sedan leta upp Golvklart. Sparandet kan dessutom ersätta ett eget utkast på enheten.
- Med slicen blir det ett tryck från sms-länken till hallkartan för golvet och ett tryck till listan över redskap att hämta.

## Ingår

1. **Två knappar på Delat pass:** **Golvklart** och **Förrådslista** i knappraden i `SharePass`, med befintliga etiketter.
2. **Golvklart från Delat pass:** befintliga `HallBoard` i golvläge (`initialFloor`), med samma 2D-karta, korta stationstitlar, redskap under markörerna, zoom, «Bygg hallen», **Förrådslista** och «Skriv ut passet» som i dag. «Avsluta golvklart» går tillbaka till Delat pass.
3. **Förrådslista från Delat pass:** befintliga `ForradslistaSheet` med samma summering (`aggregateStationEquipment`). «Stäng» går tillbaka till Delat pass.
4. **Bara läsning:** inget sparas, inget utkast ändras, inga redigeringsknappar («Redigera redskap», «Använd förslag», «Använd alla förslag», flytta/ta bort station).
5. **QM:s L4-städning:** `Hall3DView.tsx`, `contextGuard.ts` och `hall3dMath.ts` läggs in i `verifier/smoke-map.json` så att `pick-smokes.mjs` inte startar hela loopen när de ändras.
6. **Footer:** `SLICE_NUMBER = '80'`.

## Ingår inte

- **#3** Erfaren-varning + «Lättare» på Delat pass (nästa Approved-post).
- Spara eller redigera passet från Delat pass. «Spara på den här enheten» och «Spara och kör» fungerar som i dag.
- 3D i Golvklart eller på Delat pass (Golvklart är 2D som i dag).
- Bockrutor i Förrådslista (listan har inga i dag).
- Ändring av delningsformatet eller nya fält i länken.
- SQL.

## Filer i packen

- `README.md` — mål, omfattning och avgränsning.
- `decisions.md` — val A–F med ★; vilka som behöver Christoffer.
- `HANDOFF.md` — verifierade filer och rader, koppling för läsläge, smoke-map-tillägg, budget.
- `verification-checklist.md` — numrerade kontroller.
