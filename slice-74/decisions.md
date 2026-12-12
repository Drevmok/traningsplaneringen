# Slice 74 — beslut

**Status:** **LÅST** A1 B1 C1 D1 E1 F1 (alla ★). Bas: main @ `7ec4cb8`. Gren: `slice-74-docs`. Detaljer i `README.md`, `glb-contract.md` och `HANDOFF.md`.

Godkänd som slice av Christoffer 2026-12-12 21:50 (via PO): «Kör på med essa data idag, så släpper 3D senare och godkänn storlek och kör på nu.» Det är **inte** ett A–F-lås.

**De riktiga valen:** A, B, D, F. C och E: ta ★ om inget talar emot.

## A. Var öppnar man 3D?
- **A1 ★** Knappen «Visa i 3D» i stationsdetaljen (`ActivityDetail`), under skissen. Bara när stationen har ≥ 1 pilot-redskap och WebGL finns. Ingen 3D i Golvklart, Delat pass, utskrift, Hallöversikt eller Kör passet.
- A2 Även i Kör passet. Mer synligt, men rör låsta ytor (Slice 64, 70) och ledaren har bråttom där. Avråds i piloten.
- A3 Byt skissen mot en 2,5D/3D-växel överallt. Rör Golvklart och utskrift. Avråds.

## B. Station med både pilot- och andra redskap
- **B1 ★** Pilot-redskap visas som `.glb`. Övriga visas som grå lådor i grova mått. Raden «Visas som låda: Trampett, Landningsmatta» under vyn.
- B2 Knappen visas bara när **alla** redskap på stationen har `.glb`. Då syns den nästan aldrig i piloten.
- B3 Visa bara pilot-redskapen och utelämna resten. Missvisande bild av stationen. Avråds.

## C. Hur vyn ser ut och styrs
- **C1 ★** Helskärmsblad (som `StationLayoutSheet`, kroppen låst). Ljust golv som skissens (#e7e5e1), fast ljus utan skuggor, kameran snett uppifrån (ca 35°). Dra = vrid, nyp/hjul = zooma, ingen panorering, kameran kan inte gå under golvet. Knappar: «Stäng», «Återställ vy». Posernas layout följer sparad `StationLayout`; utan layout står redskapen i rad (0,3 m mellan). Bara ritning vid ändring (ingen kontinuerlig loop).
- C2 Inbäddad i detaljen i stället för blad. Liten yta; dra för att vrida krockar med sidans scroll på mobil. Avråds.
- C3 Fri kamera med panorering och AR. Mer att bygga, mer att fela på. Avråds.

## D. Teknik och storlek
- **D1 ★** `three` (+ `@types/three` som devDependency) via dynamic `import()` i en egen chunk, med bara `WebGLRenderer`, `GLTFLoader` och `OrbitControls`. **Ingången** (index-js + css) växer ≤ **+512 B gzip** mot `7ec4cb8`. **3D-chunken** (Three + lastare + vy) ≤ **220 KB gzip**, uppskattning 150–200 KB, mäts i PR:en. Varje `.glb` ≤ **150 KB**, de fyra ≤ 400 KB tillsammans, ingen Draco. Undantaget som Christoffer godkände gäller bara 3D-chunken.
- D2 Egen liten WebGL-renderare utan Three. Mycket mindre, men eget underhåll och risk för fel. Avråds.
- D3 `<model-viewer>` (färdig webbkomponent). Snabbast att få igång, men stor och med eget UI. Avråds.
- D4 Högre tak än D1. Kräver Christoffers ja på ny siffra.

## E. Fel och reserv
- **E1 ★** Knappen visas bara när WebGL finns. Saknad `.glb` (404, ogiltig, > 250 KB, 10 s timeout) → den biten blir grå låda, inget felmeddelande. Ingen pilot-fil kan laddas, chunken hämtas inte eller kontexten tappas → bladet visar «3D-vyn kunde inte laddas. Skissen visas i stället.» och Stäng. Skissen ligger kvar. Appen fungerar som förut.
- E2 Knappen alltid synlig, fel först efter tryck. Fler döda tryck. Avråds.
- E3 Ingen WebGL-koll. Vit ruta på äldre enheter. Avråds.

## F. Leverans, footer, tester
- **F1 ★** Modellmakarns fyra `.glb` ligger på main (egen PR, bara `app/public/models/`) **före** Bobs kod-PR, eller följer med den (se F2). `SLICE_NUMBER = '74'` (samma längd som 73). Footer-literaler i `feedback.test.ts` och `clubTemplates.test.ts`: 73 → 74. Nya rena tester (modell-URL med `BASE_URL`, pilot-lista, pose → scenplacering, reservbeslut). Ingen WebGL i `bun test`; 3D körs av Verifier i headless Chromium på 390×844 och 844×390. Verifier mäter **ingång och 3D-chunk var för sig** (`build-dists.sh` TOTAL räknar all JS).
- F2 `.glb` och kod i samma PR (Bob checkar in Modellmakarns filer). En PR, men Bob rör binärfiler han inte gjort.
- F3 Kod först med reserv, `.glb` senare. Då visar piloten bara grå lådor tills filerna kommer. Avråds.

## Låsrad

Om alla ★: «Ja, lås A1 B1 C1 D1 E1 F1».

Avvisas om ★ låses: A2, A3, B2, B3, C2, C3, D2, D3, D4, E2, E3, F2, F3.

## Lås

Låst **A1 B1 C1 D1 E1 F1** enligt PO:s byggkort 2026-12-12 22:16. Christoffers godkännande 2026-12-12 22:14 (via PO), ordagrant: «Ja, godkänn de 4 modellerna och låt Byggare Bob lägga in dem och bygga Slice 74 (får pusha slice-74-code och öppna PR, ingen merge)». Avvisat: A2, A3, B2, B3, C2, C3, D2, D3, D4, E2, E3, F2, F3.

**Leverans av `.glb` (F1):** enligt samma godkännande lägger Bob in Modellmakarns fyra godkända filer i kod-PR:en (`app/public/models/`, oförändrade, inga egna modeller).
