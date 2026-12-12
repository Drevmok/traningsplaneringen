# Slice 73 — Till vikarien (överlämningskort) (SHIPPED, PR)

Lås **A1 B1 C1 D1 E1 F1**. Christoffer, 2026-12-07 19:14 (Europe/Stockholm), vidarebefordrat av PO, ordagrant: «Ja, lås A1 B1 C1 D1 E1 F1». Pack: `slice-73-docs` @ `55d2f16`. Bas main `a505c9c`. Head-SHA: se PR-texten.

SQL: ingen. Delningsformatet oförändrat (`notes` följde redan med). Ingen publicering, banken orörd.

## Ändringar
- **B1/C1/D1:** ny ren hjälp `app/src/lib/handoverCard.ts`: hall (`getPreset().label`), tid (`totalMinutes`), stationer (`placeableItems`), redskap (`aggregateStationEquipment` → `stationEquipmentLabelText`, ` · `; bara sparade listor), Erfaren ledare (titlar ur `stationCards`, passordning), anteckning (`notes.trim()`). `null` vid 0 Teknik och ingen anteckning.
- **C1/E1:** ny `HandoverCard.tsx` (`section.handover`, rubrik «Till vikarien», tomma rader renderas inte, anteckningen som text). I `SharePass.tsx` mellan `.share-actions` och tidslinjen, i `PassPrint.tsx` efter `.pass-sheet-head`.
- **A1/D1:** `ExportSheet.tsx` ny prop `onChange`; ny `.export-block` överst med hint, `textarea` (3 rader, `maxLength` 200, placeholder, `aria-label` = rubriken) som skriver `session.notes`. `SessionBuilder.tsx` skickar `onChange(withComputedTotal(s))`. Länken byggs om live.
- **F1:** `SLICE_NUMBER = '73'`; sex nya `UI`-nycklar; footer-literaler i `feedback.test.ts` och `clubTemplates.test.ts`. Nytt `handoverCard.test.ts` (a–g). Feature-karta: en mening i `passbyggaren.md`.
- CSS (`export.css`): `.handover` (ram som `.share-banner`-mönstret, neutral), textfältet återanvänder `.export-url` med `font-size: 16px` (ingen iOS-zoom).

## Bantning
Ingen behövdes: +492 B gzip mot `a505c9c` (tak 512).

## Bevis
- `cd app && npm ci && npm run build` exit 0; `npm run lint` exit 0; `bun test src` 367/0 (nya `handoverCard` a–g).
- Bundle (`build-dists.sh`, gzip -9, js+css TOTAL): 223133 mot 222641 på `a505c9c` = **+492 B** (rå +1616 B).
- Egen Playwright-kontroll av checklistans kontroller 1–13 i 390×844: alla OK, 0 sidfel, 0 externa anrop. Delat pass och utskrift utan Teknik och anteckning pixelidentiska med `a505c9c`.
- Smokes (`pick-smokes a505c9c HEAD` = hela loopen, 22 skript, 0 anrop till live-värden): 20 gröna; 4 kontroller i `slice-44` (AC2, AC3) och `slice-45` (AC19, AC21-desktop) underkänner Dela-bladet för att det nu har textfältet och är högre (A1). Smokerna är inte ändrade i den här slicen.
