# Slice 72 — Ovanifrån-mini vid märket (SHIPPED, lokalt bygge)

Locks **A1 B1 C1 D1 E1 F1**. Christoffer, 3 dec 2026 21:23 (Europe/Stockholm), ordagrant: «Ja, lås A1 B1 C1 D1 E1 F1». Pack: `slice-72-docs` @ `725096b`. Bas main `74d4cf7`. Head-SHA: se rapport/PR-text.

SQL: ingen. Ingen publicering, banken orörd.

## Ändringar
- **C1:** `markerSketch(item)` i `lib/stationCards.ts` (slots = `stationEquipment ?? defaultStationEquipment`; inga slots → `undefined`; annars `layoutForStation`). Samma regel som `runStationSketch`.
- **A1/D1/E1:** `HallChip.tsx` (canvas) bäddar in `StationSketch` i `.hall-chip-sketch` (≈64 px, utan bildtext, `pointer-events: none`), klass `has-sketch` på märket. CSS i `App.css`: dold i redigering, synlig på `.hall-canvas.is-floor` (Golvklart, SharePass) och i utskrift. `export.css`: dold i `.run-hall-mini`. Märkets `onClick` orörd, ingen ny träffyta, inget extra stift.
- **B1:** `.hall-chip--canvas.has-sketch .hall-chip-equipment { display: none !important }`. Listan finns kvar i kort, Bygg hallen, Förrådslista.
- **F1:** `SLICE_NUMBER = '72'`; footer-literaler i `feedback.test.ts` och `clubTemplates.test.ts`. Nya tester `stationCards.test.ts` (3). Feature-karta: en mening i `golvklart-forrad.md`.

## Bantning
Ingen behövdes.

## Bevis
Se rapporten / PR-texten (build, tester, bundle, smokes, Playwright-kontroller).
