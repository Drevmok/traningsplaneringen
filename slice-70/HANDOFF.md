# Slice 70 — HANDOFF till Builder (SHIPPED: A1 B1 C1 D1 E1 F1)

**Status:** **SHIPPED** (PR #79, merge `aac95db`, 2026-12-01). A–F = Docs ★, valda av PO i autonomt läge; inte ett lås av A–F från Christoffer. Posten godkänd av Christoffer 2026-12-01 06:14. Bas main @ `68a8fe2`, docs-gren `slice-70-71-docs`.
**SQL:** ingen.
**Bundle:** inom +512 B gzip mot `68a8fe2` (`verifier/tools/build-dists.sh`, `gzip -9`, js+css TOTAL). Uppskattning före bantning +0,15–0,35 kB. Går det över: korta den nya CSS:en (B2 som reserv), inte ta bort tvåkolumnslayouten, och rapportera — inget undantag utan Christoffers ja.
**Egen worktree från `68a8fe2`.** Huvudklonen `/workspace/gymnastics-planner` lämnas som den är. Städa den inte, och kör inte Doctor eller smokes därifrån.
Slice 71 byggs **efter** 70, på 70:s head, med eget `SLICE_NUMBER`. Slå inte ihop packen.
Inte S5, S7, S8. Inte hall-CAD. Inte den parkerade redskapsraden i Kör passet.

## 1. Bara CSS (A1 B1 C1 D1 E1)

I `app/src/export.css`, en ny block-kommentar «Slice 70», **enbart** inne i:

```css
@media (orientation: landscape) and (max-height: 500px) { ... }
```

Förslag, B1 utan ny JSX-wrapper (flera barn i samma grid-area överlappar — undvik det):

- `.run-pass` blir rutnät: `grid-template-columns: minmax(11rem, 36%) 1fr`. Befintlig padding och bakgrund orörd.
- Alla barn utom `.run-script` i kolumn 1 (kicker, titel, ev. erfaren, klocka, ev. status, Nästa, Kvar, nav).
- `.run-script` i kolumn 2, `grid-row: 1 / span N` med N tillräckligt för ev. statusrader (t.ex. 10), `min-height: 0`, `overflow: auto`, `width: auto`, `margin: 0`. Bara skriptet rullar (Slice 38).
- C1: `.run-clock { font-size: clamp(2.5rem, 12vw, 4.5rem); }` bara i queryn.
- E1: tätare gap (t.ex. 4 px) och mindre `h1` bara i queryn. Dölj inga rader.
- D1: inne i queryn, `.run-hall-mini .hall-canvas { max-height: 36svh; }`, wrap-bredd i takt med det, `.run-script .station-sketch { max-height: 40svh; }`. Lämna 16svh / 24svh utanför queryn. `pointer-events: none` och `overflow: hidden` på minin orörda.

Rör inte `RunPass.tsx` om grid-span räcker. Lägg inte till en wrapper-div (onödig JS, större bunt).

## 2. Footer och bantning (F1)

- `SLICE_NUMBER = '70'` i `blockMeta.ts`. `feedback.test.ts`: `'69'` → `'70'`.
- Rapportera exakta gzip-byte mot `68a8fe2` och vad som bantades.

## 3. Tester

- Inget nytt enhetstest för ren CSS (F1). Befintliga `runPass` / `runHallMini` / `runStationSketch` gröna.
- Ingen ny egen smoke. `pick-smokes 68a8fe2 <head>` styr — troligen hela loopen p.g.a. `export.css` och `blockMeta.ts`.
- Feature-karta: en mening i `verify-traningsplaneraren/features/kor-passet.md` och i `liggande-844x390.md` (skiss + mini läsbara på 844×390, klocka/nav syns, stående oförändrat, bara `.run-script` rullar).
- `SLICE70-SHIPPED.md`: urval (A–F), bantning, bundle-byte, head-SHA.

## 4. Bygg och PR

- `npm run build`, `npm run lint`, `bun test src` gröna.
- Bundle gz mot main @ `68a8fe2` i PR; gå inte över +512 B (F1).
- Gren `slice-70-code` från `68a8fe2`, PR mot main med `SLICE70-SHIPPED.md`. Ingen merge. Head-SHA och bevis till PO, inte till Verifier direkt.

## Avvisat (byggs inte, om ★ låses)

A2, A3, B2, B3, C2, C3, D2, D3, E2, E3, F2 och F3.

## Filer som rörs (förväntat)

- `app/src/export.css`
- `app/src/data/blockMeta.ts`, `app/src/lib/feedback.test.ts`
- ev. en mening i `verify-traningsplaneraren/features/kor-passet.md` och `liggande-844x390.md`
- `SLICE70-SHIPPED.md`

Rör inte `RunPass.tsx` (om B1 utan wrapper håller), `HallBoard.tsx`, `PassPrint.tsx` eller `app/` utanför listan.
