# Slice 70 — Liggande läge i Kör passet

**App:** Träningsplaneraren
**Status:** **SHIPPED** (PR #79, merge `aac95db`, 2026-12-01). A–F = Docs ★, valda av PO i autonomt läge; inte ett lås av A–F från Christoffer. Posten godkänd av Christoffer 2026-12-01 06:14. Bas: main @ `68a8fe2` (Slice 69 live, PR #78, footer «Slice 69»). Gren: `slice-70-71-docs`.
**Uppdrag:** Liggande läge i Kör passet. Godkänd av Christoffer 1 dec 2026 06:14 (Europe/Stockholm), via PO: «Godkänn liggande läge i Kör passet». Inte S5, S7 eller S8 (S5 är Approved, pack senare).
**Effort:** **S**. Ingen SQL. Bara CSS i liggande kort höjd. Stående 390×844 ska vara CSS-identiskt med main.
**Källa:** QM-rapport `/workspace/s69-verify/verifier/slice-69-verify-report.md` (28 nov, förbefintlig anmärkning — inte ett Slice 69-fel).

Slice 70 och 71 är **två separata slicar**, byggda i ordning (71 ovanpå 70). De slås inte ihop. Varje slice har eget `SLICE_NUMBER`.

## Varför

På 844×390 är skissen (Slice 64) och minikartan (Slice 69) i praktiken oläsliga. Ledaren ska kunna läsa båda i liggande läge, medan klocka och nav fortfarande syns.

## QM, ordagrant (förbefintlig anmärkning)

> **844×390, `.run-script` är 8,5 px hög (clientHeight 9 px) redan på main 83965f7.**

> Den synliga remsan räcker inte för att läsa märkesnummer. Att rulla den 9 px höga ytan gömmer minin (scrolledVis=0 i botten) — samma trånga yta döljer redan merparten av Slice 64-skissen på main.

> En liggande layout lagning (klockans `clamp(4.25rem, 18vw, 7.5rem)` + titel/Nästa/Kvar) vore ett separat beslut, inte ett krav för att merga 69.

QM mätte samma höjd på main och Slice 69-head (delta 0,0 px). Klocka 117,4–233,4 (116 px, i viewport), nav 322–374 (52 px, i viewport).

## Kod i dag (main @ `68a8fe2`, läst — ingenting byggt)

- Kör passet är `RunPass.tsx` + `export.css`: `.run-pass` är `position: fixed; inset: 0; display: flex; flex-direction: column; gap: 8px` med padding (safe-area). Barn i ordning: `.run-top` (kicker + Avsluta), `h1`, ev. «Erfaren tränare», `.run-clock` (`font-size: clamp(4.25rem, 18vw, 7.5rem)`, `line-height: 0,9`), ev. Pausad / Tiden är ute, `.run-next`, `.run-left`, `.run-script`, `.run-nav`.
- På 844 px bredd blir `18vw` 152 px, så klockan tar taket **7,5 rem ≈ 120 px** (QM: 116 px). Tillsammans med titel, Nästa, Kvar, kicker, nav, gap 8 px och padding fylls 390 px — skriptet får ~8,5 px.
- Bara `.run-script` rullar (Slice 38). Minikartan (`.run-hall-mini`, `max-height: 16svh`) ligger först i skriptet, skissen (`max-height: 24svh`) därunder. `16svh` av 390 px är bara ~62 px — även med mer skripthöjd är det trångt för märkesnummer (på stående 390×844 var synlig karta 135 px och läsbar).
- Ingen liggande-regel finns för `.run-pass`. Samma brytpunkt används redan för Bygg hallen (Slice 66) och modaler (Slice 48): `(orientation: landscape) and (max-height: 500px)`.
- `SLICE_NUMBER = '69'`.

## Scope (★)

- Skiss och minikarta läsbara i liggande 844×390. Klocka och nav syns fortfarande. Bara `.run-script` rullar.
- Stående 390×844 oförändrat (alla nya regler inne i liggande/kort-höjd-queryn).
- `SLICE_NUMBER = '70'`. Ingen SQL. Ingen ny copy.

## Ej scope (står tills Christoffer säger annat i A–F)

- Inte S5, S7 eller S8. Inte Slice 71 (QM-anmärkningar Slice 68).
- Inte en ny editor, inte CAD, inte den parkerade redskapsraden i Kör passet.
- Inte Bygg hallen, inte utskriften, inte Hallöversikt/Golvklart.
- Inte att ändra stående layout, klockans funktion (pausa/starta) eller Slice 69-beteendet (när kartan visas, `pointer-events: none`).

## A–F (★ = Docs förslag; låses av Christoffer)

### A. Media query
- **A1 ★** `(orientation: landscape) and (max-height: 500px)` — samma brytpunkt som Slice 66 / 48. Täcker 844×390. Träffar inte stående 390×844 och inte en vanlig liggande datorskärm med höjd över 500 px.
- A2 Bara `orientation: landscape`. Träffar även breda, höga fönster där skriptet redan har plats. Avråds.
- A3 Bara `max-height: 500px` (utan orientation). Träffar korta *stående* fönster (delad vy, webbläsarschakt) och ändrar då stående. Mot «stående får inte ändras». Avråds.

### B. Layout
- **B1 ★** Två kolumner, bara CSS, ingen ny JSX-wrapper: klocka, titel, kicker, Avsluta, Nästa, Kvar och nav i vänster kolumn; `.run-script` (mini + skiss + text) i höger kolumn och spänner höjden. Samma mönsteridé som Bygg hallen i Slice 66. Ger skriptet nästan hela 390 px — då ryms både karta och skiss. Bara skriptet rullar.
- B2 En kolumn som i dag, men mindre klocka och tätare rubriker. Enklare, men skriptet får typ 100–150 px; karta + skiss vill ha mer. Sämre läsbarhet. Reserv om B1 spräcker bunten.
- B3 Hopfällbar rubrikrad. Extra tryck och krom; risk att klocka eller nav försvinner. Avråds.

### C. Klockans storlek i liggande
- **C1 ★** Mindre men tydligt läsbar, t.ex. `clamp(2.5rem, 12vw, 4.5rem)` inne i queryn. Lämnar plats i vänsterkolumnen för titel, ev. Pausad/Tiden är ute och nav, utan att klockan försvinner.
- C2 Behåll `clamp(4.25rem, 18vw, 7.5rem)` även i liggande. Kan få plats i två kolumner, men ev. statusrad + safe-area riskerar att tränga nav.
- C3 Dölj klockan i liggande. Mot målet. Avråds.

### D. Skiss och minikarta
- **D1 ★** Höj taken *i queryn*: mini ca `36svh` (~140 px på 390, i nivå med stående 16svh av 844), skiss ca `40svh`. Porträttreglerna 16svh / 24svh orörda. Märkesnummer ska gå att läsa utan att nypzooma (minin har fortfarande `pointer-events: none`).
- D2 Behåll 16svh / 24svh även i liggande. 16svh av 390 är ~62 px — i kanten för märkesnummer.
- D3 Ännu större (t.ex. 50svh vardera). Tvingar mer rullning i skriptet. Onödigt.

### E. Rubrikrader
- **E1 ★** Alla rader syns fortfarande (kicker, titel, Avsluta, klocka, Nästa, Kvar, nav, ev. Erfaren/Pausad/Tiden är ute), men kompaktare i queryn: tätare gap (t.ex. 4 px) och mindre titel. Ingen rad döljs.
- E2 Dölj Nästa och Kvar i liggande. Sparar höjd men gömmer nyttig text mitt i passet. Avråds.
- E3 Dölj titel eller kicker. Ledaren ska se vilken station det är. Avråds.

### F. Footer, tester, bundle
- **F1 ★** `SLICE_NUMBER = '70'` (samma längd som 69). CSS bara i `export.css` inne i A1-queryn; `RunPass.tsx` orörd om B1 räcker utan wrapper. `feedback.test.ts` 69→70. Inget nytt enhetstest krävs för ren CSS. `pick-smokes 68a8fe2 <head>` styr — troligen hela loopen (`export.css` + `blockMeta.ts`). Bundle +512 B gzip mot `68a8fe2` (`build-dists.sh`, `gzip -9`, js+css TOTAL). Uppskattning före bantning **+0,15–0,35 kB** gzip. Går det över: korta den *nya* CSS:en (B2 som reserv), inte ta bort tvåkolumnslayouten, och rapportera — inget undantag utan Christoffers ja.
- F2 Höj det stående +512 B-taket. Kräver hans ja. Inte förstaval.
- F3 Lämna `SLICE_NUMBER` på 69, eller slå ihop 70 och 71 till ett nummer. Avråds.

## Öppna frågor (besvaras vid lås)

1. **Layout:** B1 (två kolumner, ★) eller B2 (en kolumn, mindre klocka)?
2. **Mini/skiss i liggande:** D1 (höj taken, ★) eller D2 (behåll 16/24svh)?

## Låsrad

Om alla ★: «Ja, lås A1 B1 C1 D1 E1 F1».
