# Slice 72 — verifieringschecklista (LÅST + SHIPPED: A1 B1 C1 D1 E1 F1)

Låst A1 B1 C1 D1 E1 F1 (2026-12-03 21:23, «Ja, lås A1 B1 C1 D1 E1 F1»). Shipped PR #81, merge `5f02ecc`, live 2026-12-04. QM PASS @ `31ba9b1`. Ingen SQL. **12 kontroller.**

| # | Kontroll | Förväntat |
|---|---|---|
| 1 | Footer | «Slice 72». `SLICE_NUMBER = '72'` |
| 2 | 390×844, Golvklart, placerad Teknik med osatt förslag (har skiss i Bygg hallen) | Miniatyr under märket. Rang, ikon och kort titel kvar. Inga redskapsrader under märket (B1). Ett märke, inga extra stift, ingen CAD |
| 3 | Samma yta, Teknik med sparad lista som matchar förslaget och har admin-layout | Miniatyr visar den sparade uppställningen (poser), inte bara en rad |
| 4 | Teknik med egen lista som skiljer sig från förslaget | Miniatyr visas som heuristisk rad (ingen admin-layout). Inget andra format |
| 5 | Teknik utan redskap, eller rensad lista `[]` | Ingen miniatyr. Märket som på main `74d4cf7` (nummer, ikon, titel) |
| 6 | Skriv ut passet | Miniatyr på hallkartans märken. Full `StationSketch` i stationskort och Bygg hallen finns kvar |
| 7 | SharePass, samma pass | Samma miniatyrer på hallplanen som i Golvklart |
| 8 | Hallöversikt, redigeringsläge | Ingen miniatyr under märket. Drag och tryck som på main |
| 9 | Kör passet, placerad Teknik med skiss | Ingen miniatyr på minikartans märken. Skissen i `.run-script` oförändrad. Klocka och nav når skärmen i 390×844 och 844×390 (Slice 70 orörd) |
| 10 | Tryck på märket i Golvklart | Stationsdetalj öppnas som i dag. Miniatyn är inte en egen träffyta. Klockan i Kör påverkas inte |
| 11 | Trång hall, många placerade Teknik | Fortfarande ett märke per station. Nummer förblir läsbara. Om miniatyrerna skymmer: rapportera, lägg inte till dölj-logik i den här slicen utan nytt ja |
| 12 | `bun test src` | Grön, inkl. nya `markerSketch`-tester (F1; namnet fritt). Bundle inom +512 B gzip mot `74d4cf7` |
