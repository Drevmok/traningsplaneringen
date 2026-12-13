# Slice 76 — verifieringschecklista (FÖRESLAGEN)

Status **FÖRESLAGEN**: kontrollerna gäller ★ (A1 B1 C1 D1 E1 F1) och ändras om Christoffer låser annat. Ingen SQL. **22 kontroller.** Bas main `0716cd4`. Körs i 390×844 och 844×390 (och 1280×800 där det står).

| # | Kontroll | Förväntat |
|---|---|---|
| 1 | Footer | «Slice 76». `SLICE_NUMBER = '76'`. Modell-URL:er har `?v=76`. |
| 2 | Bundle | Ingång (index-js + css) gzip (`gzip -9`) ≤ +512 B mot färsk build av `0716cd4`. 3D-chunk ≤ 220 KB gzip. Siffrorna var för sig i PR:en. Ingen ny delad chunk ur ingången (`index-*.js` utan `WebGLRenderer`, ingen `modulepreload`). |
| 3 | Noll 3D utanför detaljen | Startsida, Passbyggaren (lista), Golvklart, Delat pass, Hallöversikt (utan detalj): nätverkslogg utan anrop till chunken eller `/models/`, ingen `<canvas>`, instrumenterad `getContext('webgl*')` = 0 anrop. |
| 4 | Direkt i detaljen (A1) | 390×844, Hallöversikt-detalj för station med redskap: 3D-ruta syns utan tryck, ingen `.station-sketch` i detaljen, knapparna «Fullskärm» och «Återställ vy» ligger under rutan. Ingen knapp «Visa i 3D». |
| 5 | Alla 15 redskap | Station med ett av varje redskap, ett i taget (15 delkontroller): rutan visar modell, ingen rad «Visas som låda». |
| 6 | Laddning (D1) | Före öppning: 0 anrop. Vid öppning: chunken en gång och bara behövda `.glb`. Rutan har sin höjd redan under «Laddar 3D …»: texten under rutan flyttar sig ≤ 2 px när bilden kommer. |
| 7 | Höjd | 390×844: 240 px. 844×390: 180 px och ≤ 50 % av bladets synliga höjd. 1280×800: 240 px. |
| 8 | Scroll på telefon (C1) | 390×844, touch: lodrät svepning som börjar mitt på rutan ändrar bladets `scrollTop` och vrider inte. Sidled svepning vrider (kameran ändras) och bladet skrollar inte. Svepning ovanför och under rutan skrollar som förut. Bladet kan scrollas hela vägen ner med tummen på rutan. |
| 9 | Hjul på dator | 1280×800: hjulet över rutan skrollar bladet, zoomar inte. Dra med musen vrider. Lutningen ändras inte i rutan. |
| 10 | Återställ vy | Efter vridning ger «Återställ vy» samma bild som vid start. |
| 11 | Fullskärm (A1/E1) | «Fullskärm» öppnar bladet «3D-vy»: zoom med nyp/hjul, fri lutning, «Återställ vy», «Stäng», Esc. Stäng tillbaka: detaljens `scrollTop` är oförändrad, rutan visas igen. |
| 12 | Ett sammanhang (E1) | Instrumentera `getContext` och räkna kontexter där `isContextLost()` är false, varje animationsram i 2 s runt «Fullskärm» och Stäng: **aldrig fler än 1**. Före fullskärm 1, under 1, efter Stäng 1. |
| 13 | Städning | Öppna och stäng detaljen 10 gånger, och «Fullskärm» in/ut 10 gånger: 0 varningar om för många WebGL-kontexter, inga `ResizeObserver`-fel, 0 levande kontexter efter att detaljen stängts, ingen växande minnesanvändning. |
| 14 | Ingen WebGL | Chromium utan WebGL: skissen som i Slice 74, inga knappar, ingen extra rad, 0 sidfel och inga konsolfel. |
| 15 | Reserv vid fel | Blockera chunken, ta bort alla `.glb` och släpp kontexten (`webglcontextlost`), var för sig: skissen + «3D-vyn kunde inte laddas. Skissen visas i stället.», 0 sidfel. Fel i bladet: bladets egen text + Stäng, därefter rutan eller skissen. |
| 16 | Delvis saknad `.glb` | En fil 404: den biten blir grå låda, raden «Visas som låda: …» under rutan, ingen felbanner. |
| 17 | Golvklart (B1) | Detaljen öppnad från Golvklart (`floor`): skissen, ingen 3D-ruta, 0 kontexter. |
| 18 | Bank och Admin (B) | Passbyggarens bankdetalj och Admin: enligt låst B (B1 ★: 3D-ruta; B2: skissen + «Visa i 3D»). |
| 19 | Övriga ytor oförändrade | Delat pass, utskrift, Kör passet och Golvklart pixelidentiska med `0716cd4`. Skriv ut passet: ingen `<canvas>` i `.print-host`. Delningslänken har samma format. |
| 20 | Prestanda | Tryck på station → första 3D-bild i emulerad mobil (390×844, 4× CPU, varm chunk), lokal preview: rapporterat värde; mål ≤ 1 s. Startsidans laddning oförändrad mot `0716cd4`. |
| 21 | Tester och bygge | `bun test src` grön inkl. nytt `showInline3d`-test, `npm run build`, `tsc -b`, `npm run lint` gröna. Footer-literaler 75 → 76 i `feedback.test.ts` (rad 25, 45, 46), `clubTemplates.test.ts` (rad 316), `station3d.test.ts` (rad 12, 14, 15). |
| 22 | Gränser | Ingen SQL, inga `.glb`- eller `package.json`-ändringar, ingen hall-CAD. Inga ändringar i `app/` utanför HANDOFF-listan. Låsta termer orörda. |
