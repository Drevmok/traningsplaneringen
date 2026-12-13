# Slice 76 — beslut

**Status:** **LÅST** A1 B1 C1 D1 E1 F1 (PO:s byggkort 2026-12-13, Christoffers godkännande 11:09). Bas: main @ `0716cd4`. Gren: `slice-76-docs`. Detaljer i `README.md` och `HANDOFF.md`.

Begärd via PO 2026-12-13. Låst 2026-12-13 11:09, se «Lås» nedan.

**De riktiga valen:** A, B, C. D, E och F: ta ★ om inget talar emot.

## A. Skissen i stationsdetaljen
- **A1 ★** 3D-rutan ersätter skissen. Skissen visas bara som reserv (ingen WebGL, laddning misslyckas). Ingen växel: skissen finns på Golvklart, Delat pass och utskrift ändå.
- A2 Behåll en knapp «Visa skiss (2D)» (och tillbaka till 3D) i detaljen. En knapp till på en yta som ska bli enklare. Val syns inte mellan öppningar.
- A3 Ingen ändring: knapp + blad som i Slice 74. Löser inte problemet (två tryck).

«Fullskärm» = dagens blad «3D-vy» med zoom och Stäng (inte webbläsarens Fullscreen API, som iPhone saknar för sidor).

## B. Var 3D-rutan finns, och var inte
- **B1 ★** I varje stationsdetalj utan `floor`: Passbyggarens bank, Hallöversikt-detaljen och Admin. **Aldrig** i: Golvklart (inkl. dess detalj), Delat pass (`SharePass`, `HallChip`), utskrift (`PassPrint`), Kör passet, listor och översikter. Där behålls skissen, noll WebGL och noll `.glb`.
- B2 Bara i Hallöversikt-detaljen (`showStationEquipment`). Bank och Admin behåller skissen + knappen «Visa i 3D» (laddar först på tryck). Sparar mobildata när man bläddrar i banken, men två beteenden.
- B3 Även i Kör passet. Rör låsta ytor (Slice 64, 70), ledaren har bråttom. Avråds.

## C. Mobil-scroll mot rotera
Detaljen scrollar inne i bladet och skissen sitter överst, där tummen börjar. `touch-action: none` på rutan (C2) gör att en svepning som börjar på rutan vrider i stället för att skrolla.
- **C1 ★** Fast ruta, höjd `clamp(180px, 32svh, 240px)`, `touch-action: pan-y` på canvas: **sidled** svepning vrider (bara runt stationen, fast lutning ≈35°), **lodrät** svepning skrollar bladet. Zoom och fri lutning bara i Fullskärm. Hjulet över rutan skrollar bladet (zoom av). Knapparna ligger **under** rutan, inte ovanpå. Kräver att Bob skriver över `OrbitControls`s inline `touch-action: none` och låser polarvinkeln. Fungerar inte `pan-y` på målenheten: Verifier rapporterar, och PO beslutar om C2.
- C2 Samma ruta men fri rotation, `touch-action: none` bara på canvas, hjul och nyp av. Enklast, men en lodrät svepning på rutan skrollar inte bladet. På 844×390 täcker rutan nästan halva bladet.
- C3 Statisk ruta (en bild) tills man trycker «Rotera» eller «Fullskärm». Noll oavsiktlig fångst, men ett tryck extra och ingen direktbild att vrida.

## D. Laddning och storlek
- **D1 ★** 3D-chunken (`import()`, en enda: både inbäddad ruta och blad ligger i samma modul) hämtas först när en station med redskap öppnas utan `floor`. Noll 3D och noll `.glb` på startsidan, passlistan, Golvklart, Delat pass och utskrift. **Ingången** (index-js + css) växer ≤ **+512 B gzip** mot `0716cd4`. **3D-chunken** ≤ **220 KB gzip** (i dag 157 843 B). Mäts var för sig.
- D2 Förladda chunken på tomgång. Snabbare första bild, men laddar 3D för alla. Avråds.
- D3 Högre tak. Kräver Christoffers ja på ny siffra.

## E. Reserv och ett WebGL-sammanhang
- **E1 ★** Saknas WebGL: skissen, ingen rad. Chunken kan inte hämtas, alla `.glb` misslyckas eller kontexten tappas: skissen + raden «3D-vyn kunde inte laddas. Skissen visas i stället.». Enstaka saknad `.glb`: grå låda + «Visas som låda: …». **Högst ett aktivt sammanhang:** när «Fullskärm» trycks städas den inbäddade rutan (`dispose` + `forceContextLoss`) *innan* bladet mountar. Rutan behåller sin höjd under tiden. Vid Stäng mountar rutan på nytt (kameran börjar om, `.glb` kommer ur cachen).
- E2 Ett delat renderarskal som flyttas mellan ruta och blad. Behåller kameran, men tung ombyggnad och risk för läckor. Avråds.
- E3 Låt båda leva. Mobil-Safari har låg gräns för kontexter. Avråds.

## F. Verifiering och footer
- **F1 ★** `SLICE_NUMBER = '76'` (samma längd). Footer-literaler 75 → 76 i `feedback.test.ts` och `clubTemplates.test.ts`, och `?v=76` i `station3d.test.ts`. Ett nytt rent test för villkoret «visa inbäddad 3D». Ingen WebGL i `bun test`. Verifier kör headless Chromium i 390×844, 844×390 och 1280×800: noll sidfel, scroll-kontroll, reserv, 10 öppna/stäng utan kontextvarning, Golvklart, utskrift och Delat pass oförändrade.
- F2 Bara Verifier, inga nya enhetstester. Avråds.

## Låsrad

Om alla ★: «Ja, lås A1 B1 C1 D1 E1 F1».

Avvisas om ★ låses: A2, A3, B2, B3, C2, C3, D2, D3, E2, E3, F2.

## Lås

Låst **A1 B1 C1 D1 E1 F1** (alla ★) enligt PO:s byggkort 2026-12-13. Christoffer godkände uttryckligen 2026-12-13 11:09 (via PO) att låsa A1 B1 C1 D1 E1 F1, bygga på `slice-76-code`, pusha och öppna PR mot `main`, ingen merge. Byggkortet återger godkännandet i sak; något ordagrant citat följde inte med kortet. Avvisat: A2, A3, B2, B3, C2, C3, D2, D3, E2, E3, F2.
