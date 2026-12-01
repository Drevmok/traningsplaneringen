# Slice 70 — Liggande läge i Kör passet (SHIPPED, lokalt bygge)

Urval **A1 B1 C1 D1 E1 F1** = Docs ★. «PO valde Docs ★ i autonomt läge 2026-12-01; Christoffer godkände posten 06:14». Detta är **inte** ett lås av A–F från Christoffer. Pack: `slice-70-71-docs` @ `fcd6700`. Bas main `68a8fe2`. Head-SHA: se PR-texten.

SQL: ingen. Ingen publicering, banken orörd.

## Ändringar
- **A1:** alla nya regler i `@media (orientation: landscape) and (max-height: 500px)` sist i `app/src/export.css`. Ingenting utanför queryn ändrat.
- **B1:** `.run-pass` blir grid (`minmax(11rem, 36%) 1fr`), alla barn i kolumn 1, `.run-script` i kolumn 2 (`grid-row: 1 / span 10`, `width: auto`, `margin: 0`), `.run-nav` i rad 10 (`1fr`-rad, `align-self: end`). Ingen ny JSX, `RunPass.tsx` orörd. Bara `.run-script` rullar.
- **C1:** `.run-clock` `clamp(2.5rem, 12vw, 4.5rem)` i queryn.
- **D1:** mini `max-height: 36svh` (wrap-bredd `min(100%, 36svh × 1.6)`), skiss `max-height: 40svh`. 16svh / 24svh utanför queryn orörda.
- **E1:** `gap: 4px 16px`, mindre `h1` (`clamp(1.1rem, 3.2vw, 1.5rem)`). Inga rader dolda.
- **F1:** `SLICE_NUMBER = '70'`; `feedback.test.ts` och `clubTemplates.test.ts` (footer-literal) 69→70.
- Feature-karta: en mening i `kor-passet.md` och `liggande-844x390.md`.

## Bantning
Ingen behövdes.

## Bevis
- `cd app && npm ci && npm run build`: exit 0. `npm run lint`: exit 0 (varningar som på main).
- `bun test src`: 355 pass / 0 fail.
- Bundle (`build-dists.sh`, gzip -9, js+css TOTAL): **222371 → 222515 (+144 B)**, budget +512.
- Playwright 844×390 (branch vs main-dist): `.run-script` 504×362 (main: 640×9). Mini 225×140 och skiss 504×81 syns. Klocka, Avsluta och nav inom viewport i Teknik, Pausad, Tiden är ute, oplacerad Teknik och uppvärmning (ingen mini). Tryck på minin ändrar inget.
- 390×844: samma uppmätta layout (rects, font-size, max-height, flex-column) som main i alla läges-steg → identiskt.
