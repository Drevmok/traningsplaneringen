# Slice 71 — Redigera redskap: saknas-färg och aria (SHIPPED, lokalt bygge)

Urval **A1 B1 C1 D1 E1 F1** = Docs ★. «PO valde Docs ★ i autonomt läge 2026-12-01; Christoffer godkände posten 06:14». Detta är **inte** ett lås av A–F från Christoffer. Pack: `slice-70-71-docs` @ `fcd6700`. Byggd ovanpå Slice 70 (`slice-70-code`). Head-SHA: se PR-texten.

SQL: ingen. Ingen publicering, banken orörd.

## Ändringar
- **A1/B1:** `app/src/App.css`: `.modal p.club-missing { color: #a50; }` (0,2,1 slår `.modal p` 0,1,1). Befintlig `.club-missing{color:#a50}` orörd (Bygg hallen, utskrift). Receptradens etikett ofärgad.
- **C1:** `UI.clubMissingAria` = «Lägg till {label}. Föreningen saknar {label}» (alternativet i HANDOFF: en nyckel). Knappen är klickbar. Tillgängligt redskap behåller «Lägg till {label}».
- **F1:** `SLICE_NUMBER = '71'` (+ footer-literaler 70→71). Nytt test `StationComposeSheet.test.ts` (2 tester). Feature-karta: en mening i `hall-redigera-redskap.md`.

## Avvikelse från HANDOFF-texten (spec-oklarhet)
HANDOFF säger «behåll samma `replace`». `String.replace('{label}', …)` byter bara **första** `{label}`, så den nya strängen med två `{label}` hade blivit «…Föreningen saknar {label}» bokstavligt. Därför `replaceAll` (en ändrad rad i `StationComposeSheet.tsx`; target ES2023). Testet fångar det.

## Bantning
Ingen behövdes.

## Bevis
- `cd app && npm ci && npm run build`: exit 0. `npm run lint`: exit 0.
- `bun test src`: 357 pass / 0 fail (355 + 2 nya).
- Bundle (`build-dists.sh`, gzip -9, js+css TOTAL): Slice 70-head **222515 → 222525 (+10 B)**; mot main `68a8fe2` (222371): +154 B.
- Computed färg (Playwright, 390×844 och 844×390): `.modal.station-compose-sheet p.club-missing` = `rgb(170, 85, 0)` (`#a50`); före fixen `rgb(68, 64, 60)`; `.hall-panel p.club-missing` oförändrat `#a50`; vanlig `.modal p` oförändrat `#44403c`.
