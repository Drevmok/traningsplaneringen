# Slice 73 — verifieringschecklista (FÖRESLAGEN: A1 B1 C1 D1 E1 F1)

Föreslaget A1 B1 C1 D1 E1 F1 — uppdateras vid lås. Ingen SQL. **14 kontroller.** Bas main `a505c9c`.

| # | Kontroll | Förväntat |
|---|---|---|
| 1 | Footer | «Slice 73». `SLICE_NUMBER = '73'` |
| 2 | 390×844, Passbyggaren → Dela | Sektionen «Till vikarien» med hint «Följer med länken och utskriften. Skriv inga namn på barn.» och ett textfält ovanför Kopiera länk. Kopiera länk och Skriv ut passet finns kvar |
| 3 | Skriv «Nyckeln finns hos vaktmästaren», Kopiera länk, öppna länken i ny flik | Delat pass visar kortet «Till vikarien» med den raden. Länken har byggts om utan extra steg |
| 4 | Pass med 3 placerade Teknik, 60 min, Gymmix – Stora hallen | Kortet: `Hall: Gymmix – Stora hallen`, `Tid: 60 min`, `Stationer: 3` |
| 5 | Samma pass på Gymmix – Grophallen | `Hall: Gymmix – Grophallen` |
| 6 | Teknik med sparad redskapslista | Raden `Redskap` med samma namn och antal som `Förrådslista` i utskriften |
| 7 | Pass från Starta från mall med bara osatta förslag | Ingen `Redskap`-rad (B1). Kortet visas ändå med Hall, Tid, Stationer |
| 8 | Pass med en Erfaren-övning / utan | Rad `Erfaren ledare` med stationens titel / ingen rad |
| 9 | Fältet: skriv över 200 tecken, klistra in 300 tecken, skriv bara mellanslag | Stannar på 200. Bara mellanslag ger ingen anteckningsrad. Text med `<b>x</b>` visas som text |
| 10 | Stäng Dela och öppna igen, ladda om appen | Texten finns kvar (utkastet sparas) |
| 11 | Pass utan Teknik och utan anteckning (Delat pass och utskrift) | Inget kort. Sidan som på `a505c9c` |
| 12 | Delat pass, 390×844 | Ordning: banner, rubrik + minuter, knappar, kortet, tidslinje, hallkarta. Kör passet syns utan scroll även med fullt kort |
| 13 | Skriv ut passet (från Dela och från Delat pass) | Kortet efter rubrik + tid, före tidslinjen. Stationskort, hallkarta, Förrådslista och Bygg hallen oförändrade. Gammal länk utan anteckning (och utan `notes`) öppnas utan fel. Kör passet, Hallöversikt och Passbyggarens huvud oförändrade |
| 14 | `bun test src` | Grön, inkl. nya `handoverCard`-tester (F1). Bundle inom +512 B gzip mot `a505c9c`. Ny vecka behåller anteckningen som i dag; nytt pass och Starta från mall börjar tomt |
