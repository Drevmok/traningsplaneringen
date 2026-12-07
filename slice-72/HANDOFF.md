# Slice 72 — HANDOFF till Builder (LÅST + SHIPPED: A1 B1 C1 D1 E1 F1)

**Status:** **LÅST + SHIPPED**. Låst 2026-12-03 21:23 (Christoffer, «Ja, lås A1 B1 C1 D1 E1 F1»). Shipped PR #81, merge `5f02ecc`, live 2026-12-04. QM PASS @ `31ba9b1`. Bas main @ `74d4cf7`, docs-gren `slice-72-docs`.
**SQL:** ingen.
**Bundle:** inom +512 B gzip mot `74d4cf7` (`verifier/tools/build-dists.sh`, `gzip -9`, js+css TOTAL). Uppskattning före bantning +0,20–0,45 kB. Går det över: korta den nya CSS:en, inte ta bort miniatyren, och rapportera — inget undantag utan Christoffers ja.
**Egen worktree från `74d4cf7`.** Huvudklonen `/workspace/gymnastics-planner` lämnas som den är. Städa den inte, och kör inte Doctor eller smokes därifrån.
Inte S7, S8. Inte hall-CAD. Inte ett andra märke eller stift. Inte en ny layoutmodell.

## 1. Hjälp (C1)

Ny hjälp, t.ex. `markerSketch(item)` i `app/src/lib/stationCards.ts` (inte importera `runPass` i `HallChip`):

- Slots = `item.stationEquipment ?? activity?.defaultStationEquipment`.
- Finns inga slots → `undefined`.
- Annars `{ slots, layout: layoutForStation(activity, item.stationEquipment) }`.

Samma regel som `runStationSketch` / `stationCards`. `HallChip` används bara för placerad Teknik.

## 2. Yta (A1, B1, D1, E1)

- `HallChip.tsx` (`variant="canvas"`): när hjälpen ger slots, bädda in `StationSketch` i t.ex. `.hall-chip-sketch` (aria från befintlig `UI.stationSketchCaption`). Ingen ny copy.
- CSS i `App.css`, samma mönster som titel/redskapsrader:
  - `.hall-chip--canvas .hall-chip-sketch { display: none; }` i redigering.
  - Visa under märket (efter den korta titeln) på `.hall-canvas.is-floor` och i utskriftsblocket. Ca 56–72 px bredd, contain, `pointer-events: none`, `min-height: 0`. Dölj `figcaption`.
  - B1: dölj `.hall-chip-equipment` när miniatyren finns (golv + utskrift).
- I `export.css`: `.run-hall-mini .hall-chip-sketch { display: none !important; }` (samma grepp som redskapsraderna i Slice 69).
- D1: lämna rang, övningsikon och titel. Inget extra stift. Montera inte en andra `HallCanvas`. Rör inte `HallBoard` utöver det `HallChip` redan ger.
- E1: ingen ny träffyta; befintlig `onClick` på märket orörd.

## 3. Footer och bantning (F1)

- `SLICE_NUMBER = '72'` i `blockMeta.ts`. `feedback.test.ts`: `'71'` → `'72'`. Ev. andra footer-literaler som i Slice 71.
- Rapportera exakta gzip-byte mot `74d4cf7` och vad som bantades.

## 4. Tester (`bun test src`)

- Tester för hjälpen (F1): osatt förslag med default-redskap → slots + ev. admin-layout; matchande sparad lista med layout → layout finns; egen lista ≠ förslag → slots, `layout` undefined; `[]` / inga redskap → undefined. Befintliga `runStationSketch`- och `stationLayout`-tester gröna.
- Ingen ny egen smoke (F1). `pick-smokes 74d4cf7 <head>` styr — troligen hela loopen p.g.a. `blockMeta.ts` och `App.css`.
- Feature-karta: en mening i `verify-traningsplaneraren/features/golvklart-forrad.md` (miniatyr vid märket på Golvklart/SharePass/utskrift, dold i redigering och Kör-mini, ett märke per station).
- `SLICE72-SHIPPED.md`: urval (A–F), bantning, bundle-byte, head-SHA.

## 5. Bygg och PR

- `npm run build`, `npm run lint`, `bun test src` gröna.
- Bundle gz mot main @ `74d4cf7` i PR; gå inte över +512 B (F1).
- Gren `slice-72-code` från `74d4cf7`, PR mot main med `SLICE72-SHIPPED.md`. Ingen merge. Head-SHA och bevis till PO, inte till Verifier direkt.

## Avvisat (byggs inte, om ★ låses)

A2, A3, B2, B3, C2, C3, D2, D3, E2, E3, F2 och F3.

## Filer som rörs (förväntat)

- `app/src/components/HallChip.tsx`
- `app/src/lib/stationCards.ts` (eller motsvarande hjälpfil) + test
- `app/src/App.css`, `app/src/export.css`
- `app/src/data/blockMeta.ts`, `app/src/lib/feedback.test.ts`
- ev. en mening i `verify-traningsplaneraren/features/golvklart-forrad.md`
- `SLICE72-SHIPPED.md`

Rör inte `HallBoard.tsx`, `PassPrint.tsx`, `RunPass.tsx`, `StationSketch.tsx` (utöver att återanvända den) eller `app/` utanför listan. Ändra inte skissen i Kör, Bygg hallen eller utskriftens stationskort.
