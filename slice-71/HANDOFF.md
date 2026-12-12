# Slice 71 — HANDOFF till Builder (SHIPPED: A1 B1 C1 D1 E1 F1)

**Status:** **SHIPPED** (PR #80, merge `74d4cf7`, 2026-12-01). A–F = Docs ★, valda av PO i autonomt läge; inte ett lås av A–F från Christoffer. Posten godkänd av Christoffer 2026-12-01 06:14. Bas: Slice 70:s mergade main (eller 70:s code-head om 70 inte är main än). Docs-gren `slice-70-71-docs`.
**SQL:** ingen.
**Bundle:** inom +512 B gzip mot 70:s head (`verifier/tools/build-dists.sh`, `gzip -9`, js+css TOTAL). Uppskattning före bantning +0,02–0,10 kB. Går det över: korta CSS, inte släppa ett fynd, och rapportera — inget undantag utan Christoffers ja.
**Egen worktree.** Huvudklonen `/workspace/gymnastics-planner` lämnas som den är. Städa den inte, och kör inte Doctor eller smokes därifrån.
Byggs **ovanpå Slice 70**. Slå inte ihop packen. Inte S5, S7, S8. Inte filter, inte ersättningsförslag, inte Slice 47.

## 1. Färg (A1 B1)

I `app/src/App.css`, höj specificiteten så statusraden i bladet blir `#a50`. Minimal form:

```css
.modal p.club-missing { color: #a50; }
```

Lämna den befintliga `.club-missing{color:#a50}` (Bygg hallen, utskrift). Ändra inte `.modal p` i stort. Färga inte receptradens etikett (B1).

Orsak, så att fixen inte rivs: `.modal p { color: #44403c; }` (0,1,1) slår `.club-missing` (0,1,0) i `StationComposeSheet` (`className="modal station-compose-sheet"`).

## 2. Aria (C1)

I `StationComposeSheet.tsx`, saknad biblioteksknapp: `aria-label` ska vara handling + saknas, t.ex. sätt ihop `UI.composeAddPiece` och `UI.clubMissingAria` med «. » emellan (båda nycklarna har `{label}`). Alternativ: uppdatera `clubMissingAria` till «Lägg till {label}. Föreningen saknar {label}» och behåll samma `replace`. Knappen förblir klickbar (`addPiece`). Tillgängliga redskap behåller bara «Lägg till {label}».

Mikrotext: `slice-71/content/microcopy.sv.md`.

## 3. Footer och bantning (E1)

- `SLICE_NUMBER = '71'` i `blockMeta.ts`. `feedback.test.ts`: `'70'` → `'71'`.
- Rapportera exakta gzip-byte mot 70:s head och vad som bantades.

## 4. Tester (F1)

- Nytt test (t.ex. i `clubEquipment.test.ts` eller ett tunt render-test av bladet): saknad knapps `aria-label` börjar med «Lägg till» och innehåller «Föreningen saknar»; tillgänglig knapp har bara «Lägg till {label}». Befintliga 68-tester gröna.
- Ingen ny egen smoke. `pick-smokes <70-head-eller-main> <head>` styr.
- Feature-karta: en mening i `verify-traningsplaneraren/features/hall-redigera-redskap.md` (samma orange rad, aria behåller «Lägg till»).
- `SLICE71-SHIPPED.md`: urval (A–F), bantning, bundle-byte, head-SHA.

## 5. Bygg och PR

- `npm run build`, `npm run lint`, `bun test src` gröna.
- Bundle gz mot 70:s head i PR; gå inte över +512 B (E1).
- Gren `slice-71-code` från 70:s head, PR mot main med `SLICE71-SHIPPED.md`. Ingen merge. Head-SHA och bevis till PO, inte till Verifier direkt.

## Avvisat (byggs inte, om ★ låses)

A2, A3, B2, B3, C2, C3, D2, D3, E2, E3, F2 och F3.

## Filer som rörs (förväntat)

- `app/src/App.css`
- `app/src/components/StationComposeSheet.tsx`
- ev. `app/src/data/blockMeta.ts` (footer + ev. `clubMissingAria`)
- `app/src/lib/feedback.test.ts`, ev. `app/src/lib/clubEquipment.test.ts` eller nytt tunt render-test
- ev. en mening i `verify-traningsplaneraren/features/hall-redigera-redskap.md`
- `SLICE71-SHIPPED.md`

Rör inte `HallBoard.tsx`, `PassPrint.tsx`, `export.css` (Slice 70) eller `app/` utanför listan, utöver footer i `blockMeta.ts`.
