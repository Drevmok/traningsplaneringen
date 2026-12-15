# Slice 77 — 3D-bild per redskap (SHIPPED, PR)

Lås **A1 B1 C1 D1 E1 F1** enligt PO:s byggkort 2026-12-15. Christoffer valde själv A1 och B1 2026-12-15 (via PO); C1–F1 är rekommendationen (★), valda av PO. Push och PR godkända av Christoffer 2026-12-15 06:53 (via PO). Pack `slice-77-docs` @ `37230f4`, bas main `d341384`. SQL: ingen. Nya beroenden: inga. Nya `.glb`: inga.

## Ändringar
- **A1/B1:** `StationComposeSheet` (Redigera redskap, «Välj redskap» i Admin och eget formulär) visar `PieceThumb` i stället för `EquipmentIcon` i «Dina redskap» och «Lägg till». Statisk `<img alt="" aria-hidden>` 64×44 (bild 128×88), ingen canvas i listan. Tryck gör som i dag.
- **C1:** utan WebGL står `EquipmentIcon` kvar och chunken hämtas inte. Saknad eller felaktig `.glb` → grå låda (`PLACEHOLDER_COLOR`, `pieceSize`). Tappat sammanhang → ikonen står kvar för resten.
- **D1:** ett dolt `WebGLRenderer` (offscreen canvas, `preserveDrawingBuffer`) i chunken ritar en miniatyr i taget (`requestThumb` → kö `createThumbQueue` i `lib/station3d/thumbQueue.ts`), bara för rutor som syns (+100 px, IntersectionObserver), och släpps (`dispose` + `forceContextLoss`) när kön är tom. Bilderna cachas per id för sessionen (ObjectURL), även i ingången, så ett nytt öppnande visar dem direkt. `ActivityDetail` har ny prop `covered`; `HallBoard` skickar `covered={composeOpen}` så detaljens 3D-ruta vilar medan bygget är öppet.
- **E1:** renderaren ligger i den befintliga lazy chunken `Station3DSheet`; `SLICE_NUMBER` kommer som argument. `webglAvailable()` flyttad från `pilot.ts` till egen modul `lib/station3d/webgl.ts`: att importera `pilot.ts` från `PieceThumb` fick Rolldown att bryta ut en ny delad chunk (`stationLayout-*`, modulepreload) ur ingången.
- **F1:** `SLICE_NUMBER = '77'`, `?v=77`, footer-tester 76 → 77, nytt rent test `thumbQueue.test.ts` (ordning, en i taget, cache, avbryt, släpp).
- Feature-karta uppdaterad (`hall-redigera-redskap.md`).
