# Slice 74 — verifieringschecklista (LÅST: A1 B1 C1 D1 E1 F1)

Status **LÅST** A1 B1 C1 D1 E1 F1 (PO:s byggkort 2026-12-12 22:16, se `decisions.md`): kontrollerna gäller A1 B1 C1 D1 E1 F1. Ingen SQL. **26 kontroller.** Bas main `7ec4cb8`. Körs i 390×844 och 844×390 (och 1280×800 där det står).

| # | Kontroll | Förväntat |
|---|---|---|
| 1 | Footer | «Slice 74». `SLICE_NUMBER = '74'` |
| 2 | Bundle: ingång | index-js + css gzip (`gzip -9`) ≤ +512 B mot `7ec4cb8`. 3D-chunken rapporteras separat och är ≤ 220 KB gzip. Siffrorna står i PR:en |
| 3 | Ingen Three.js i ingången | `dist/index.html` har ingen `modulepreload` till 3D-chunken; `index-*.js` innehåller inte `WebGLRenderer`. Startsidan hämtar varken chunken eller `/models/` (nätverkslogg) |
| 4 | Övriga ytor oförändrade | Golvklart, Delat pass, utskrift, Hallöversikt och Kör passet har ingen 3D-knapp. Delat pass och utskrift är pixelidentiska med `7ec4cb8`. Delningslänken har samma format |
| 5 | Knappen | Stationsdetalj för en station med ett pilot-redskap (t.ex. Satsbräda volt till rygg): «Visa i 3D» under skissen. Station utan pilot-redskap: ingen knapp |
| 6 | Ingen WebGL | Chromium utan WebGL: ingen knapp, inget fel i konsolen, detaljen som förut |
| 7 | Laddning på tryck | Före tryck: inga anrop till 3D-chunken eller `.glb`. Efter tryck: «Laddar 3D …», sedan vyn. Chunk och bara de behövda `.glb` hämtas |
| 8 | Fyra pilot-redskap | Station med bara `eq-kilmatta`, bara `eq-madrass`, bara `eq-satsbrada`, bara `eq-plint`: varje visar sin `.glb`, står på golvet, rätt riktning (kilmatta hög ände bakåt, satsbräda hög ände framåt, plint tvärs). Fyra delkontroller |
| 9 | Rotera och zooma | 390×844 (touch): dra vrider, nyp zoomar. 1280×800: dra och mushjul. Ingen panorering. Kameran går inte under golvet och stannar inom min/max-avstånd. «Återställ vy» går tillbaka till start |
| 10 | Blad och scroll | Sidan bakom scrollar inte medan bladet är öppet. «Stäng» och Esc stänger. Scroll fungerar igen efter stängning |
| 11 | Liggande | 844×390: vyn fyller bladet, «Stäng» nås, ingen sidled scroll |
| 12 | Blandad station | Kilmatta + trampett + landningsmatta: kilmattan som `.glb`, de två andra som grå lådor. Raden «Visas som låda: Trampett, Landningsmatta» syns |
| 13 | Sparad layout | Bank-station med layout och pilot-redskap: poserna (yaw, lager `y`) följer skissens ordning och riktning. Rapporterat: vilka av de 11 layouterna från Slice 67 som överlappar > 0,2 m |
| 14 | Utan layout | Pass-station med egen redskapslista: redskapen står i rad, 0,3 m mellan, mitten på 0. Ingen auto-ansats |
| 15 | Saknad `.glb` | En fil saknas (404 på Pages-bygge/preview): den biten blir grå låda, ingen felbanner, inget oväntat undantag i konsolen |
| 16 | Ogiltig `.glb` | Slumpbytes, HTML med status 200 och en fil > 250 KB: platshållare, ingen krasch |
| 17 | Alla filer saknas | Noll pilot-`.glb`: bladet visar «3D-vyn kunde inte laddas. Skissen visas i stället.» och Stäng. Skissen och appen fungerar |
| 18 | Chunken kan inte hämtas | Blockera chunken (offline efter laddning): samma text. Appen fungerar |
| 19 | Tappad kontext | `webglcontextlost` → samma text, ingen krasch |
| 20 | Städning | Öppna och stäng 5 gånger: inga varningar om för många WebGL-kontexter, ingen växande minnesanvändning |
| 21 | Base path | `npm run preview` på `/traningsplaneringen/`: `/traningsplaneringen/models/eq-plint.glb?v=74` ger 200. Bygge med `VITE_BASE=/` laddar `/models/…` rätt |
| 22 | Utskrift | Skriv ut med bladet öppet: ingen 3D på sidan. Skriv ut passet från Dela: som `7ec4cb8` |
| 23 | `.glb` enligt kontraktet | Fyra filer: ≤ 150 KB, trianglar, validator 0 fel, bounding box ±10 %, y = 0, rotnod = id, inga texturer/`extensionsRequired` (`glb-contract.md` §7). Verifier kör skriptet och bifogar tabellen |
| 24 | Prestanda | Tryck → första bild i emulerad mobil (390×844, 4× CPU-nedsaktning), varm chunk, lokal preview: rapporterat värde; mål ≤ 3 s. Startsidans laddning oförändrad mot `7ec4cb8` |
| 25 | Tester och bygge | `bun test src` grön inkl. nya rena tester (modell-URL, pilot-lista, placering, dubbletter, `surface`). `npm run build`, `tsc -b`, `npm run lint` gröna |
| 26 | Gränser | Ingen SQL, ingen hall-CAD, ett märke per station. Inga ändringar i `app/` utanför HANDOFF-listan. Låsta termer orörda. Bob har inte checkat in egna `.glb` |
