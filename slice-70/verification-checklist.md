# Slice 70 — verifieringschecklista (SHIPPED: A1 B1 C1 D1 E1 F1)

Shipped PR #79, merge `aac95db`. A1 B1 C1 D1 E1 F1 = Docs ★ (PO, autonomt läge; inte Christoffers A–F-lås). Ingen SQL. **10 kontroller.**

| # | Kontroll | Förväntat |
|---|---|---|
| 1 | Footer | «Slice 70». `SLICE_NUMBER = '70'` |
| 2 | 844×390, Kör passet, placerad Teknik med skiss och mini | `.run-script` har verklig höjd (inte ~9 px). Mini och skiss är läsbara (märkesnummer går att läsa). Klocka, Avsluta och nav (Föregående / Nästa) syns i viewport utan att sidrulla. Bara `.run-script` rullar; minin själv rullar inte och nypzoomar inte |
| 3 | 390×844, samma steg | CSS-identiskt med main `68a8fe2`: `.run-pass` är fortfarande kolumn, klockans `font-size` är fortfarande `clamp(4.25rem, 18vw, 7.5rem)`, mini `max-height: 16svh`, skiss `24svh`. Ingen tvåkolumn. Visuellt lika mot main (klocka, titel, skript, nav). Bara `.run-script` rullar |
| 4 | Media query | Nya regler ligger bara i `(orientation: landscape) and (max-height: 500px)`. Ingen ändring utanför queryn |
| 5 | Uppvärmning / ingen karta | Skripttexten är läsbar i liggande. Klocka och nav syns. Ingen mini (Slice 69 C1 oförändrad) |
| 6 | Pausad och Tiden är ute, 844×390 | Statusraden syns, klocka och nav trängs inte ur viewport |
| 7 | Tryck | Klockan pausar/startar som förut. Tryck på minin gör ingenting. Kör passet lämnas inte |
| 8 | Nav och Avsluta | Nås och går att trycka i båda lägena, inklusive liggande med safe-area |
| 9 | Slice 64 / 69 | Skiss och mini behåller sin ordning (mini först, skiss under) och samma visningsregler (Teknik, placeringar, «Saknar plats») |
| 10 | `bun test src` | Grön, inkl. `feedback.test.ts` 70. Bundle inom +512 B gzip mot `68a8fe2` |
