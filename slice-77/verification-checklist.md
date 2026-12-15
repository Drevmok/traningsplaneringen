# Slice 77 — verifieringschecklista (FÖRESLAGEN)

Status **FÖRESLAGEN**: kontrollerna gäller ★ A1 B1 C1 D1 E1 F1 och justeras om låset blir annat. Ingen SQL. **19 kontroller.** Bas main `d341384`. Körs i 390×844 och 844×390 (och 1280×800 där det står).

| # | Kontroll | Förväntat |
|---|---|---|
| 1 | Footer | «Slice 77». `SLICE_NUMBER = '77'`. Modell-URL:er har `?v=77`. |
| 2 | Bundle | Ingång (index-js + css) gzip (`gzip -9`) ≤ +512 B mot färsk build av `d341384` (154 124 B). 3D-chunk ≤ 220 KB gzip (i dag 158 170 B). Siffrorna var för sig i PR:en. Ingen ny delad chunk: `index-*.js` utan `WebGLRenderer`, ingen `modulepreload`. |
| 3 | Ingenting 3D på startsidan | Startsida, passlista, Golvklart, Delat pass, Hallöversikt utan öppnat bygge: nätverkslogg utan anrop till 3D-chunken eller `/models/` (utom detaljens egen 3D som i Slice 76), inga `equipment-thumb`. |
| 4 | Miniatyrer i stationsbygget (A1) | Hallöversikt → station → Redigera redskap: «Lägg till» visar 3D-miniatyr för alla 15, «Dina redskap» likaså. Bilderna är 64×44 px som ikonen, namnet står kvar. |
| 5 | Admin och eget formulär | «Välj redskap» i Admin (`AdminBankForm`) och eget formulär visar samma miniatyrer. |
| 6 | Alla 15 modeller | Varje miniatyr visar redskapets modell, inte grå låda, när alla `.glb` finns. Skärmdump av rutnätet. |
| 7 | Tryck oförändrat (B1) | Tryck på en ruta i «Lägg till» lägger till redskapet som i dag (+1 eller ny rad). Inget blad öppnas. −, +, × och Klart fungerar som i `d341384`. |
| 8 | Ett sammanhang, alla 15 (D1) | Instrumentera `getContext('webgl*'|'experimental-webgl')` och räkna kontexter där `isContextLost()` är false, varje bildruta medan man skrollar rutnätet med alla 15 från topp till botten: **aldrig fler än 1**. Gäller också när bygget öppnas från Hallöversikt-detaljen (detaljens 3D-ruta vilar). |
| 9 | Lat och i tur och ordning | Bara synliga redskap (+ marginal) hämtar sin `.glb` innan man skrollar. Högst en miniatyr ritas åt gången. Redan ritade bilder ritas inte om när man skrollar tillbaka eller öppnar bygget igen (inga nya `/models/`-anrop). |
| 10 | Detaljen efter bygget | Stäng Redigera redskap: detaljens 3D-ruta visas igen, samma höjd, 1 kontext, 0 sidfel. |
| 11 | Städning | Öppna och stäng stationsbygget 10 gånger: 0 varningar om för många WebGL-kontexter, 0 levande kontexter när inget 3D visas, inget växande minne. |
| 12 | Ingen WebGL (C1) | Chromium utan WebGL: dagens `EquipmentIcon` i bygget, inga `equipment-thumb`, ingen extra rad, 0 sidfel och inga konsolfel. |
| 13 | Saknad `.glb` (C1) | En fil 404 (t.ex. `eq-plint.glb`): Plint visas som grå låda i miniatyren, övriga som modell, ingen felbanner, 0 sidfel. |
| 14 | Layout stabil | Rutnätet och «Dina redskap» hoppar inte när bilderna kommer (rader flyttar sig ≤ 2 px). 390×844 och 844×390. |
| 15 | Övriga ytor oförändrade | Förrådslista, detaljens «Redskap», Golvklart, Delat pass, utskrift och Kör passet pixelidentiska med `d341384`. Delningslänken har samma format. |
| 16 | Detaljens 3D oförändrad | Stationsdetaljen visar 3D-rutan som i Slice 76, «Fullskärm» och «Återställ vy» fungerar, aldrig mer än 1 kontext vid Fullskärm in/ut. |
| 17 | Prestanda | Öppnat stationsbygge → sista synliga miniatyr ritad (390×844, 4× CPU, lokal preview): rapporterat värde; mål ≤ 1,5 s. Skroll i bladet hackar inte märkbart. |
| 18 | Tester och bygge | `bun test src` grön inkl. nytt kötest, `npm run build`, `tsc -b`, `npm run lint` gröna. Footer-literaler 76 → 77 i `feedback.test.ts` (rad 25, 45, 46), `clubTemplates.test.ts` (rad 316), `station3d.test.ts` (rad 12, 14, 15). |
| 19 | Gränser | Ingen SQL, inga `.glb`- eller `package.json`-ändringar, ingen hall-CAD. Inga ändringar i `app/` utanför HANDOFF-listan. Låsta termer orörda. |
