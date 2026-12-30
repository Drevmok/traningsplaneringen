# Slice 81 — Verifieringschecklista

**Status:** **UTKAST** (uppdateras om PO ändrar något i A–F).  
**Viewports:** mobil stående `390×844`, mobil liggande `844×390`, desktop `1280×800`.  
**Inga console errors, inga uncaught page errors.**

Förbered: skapa ett pass med Teknik-stationerna «Rondat–flickis» och «Salto från höjd» plus minst en Teknik-station som inte är märkt «Erfaren ledare». Tryck Dela och kopiera `#dela=`-länken. Öppna länken i ett inkognitofönster (gäst, ingen inloggning). Skapa också en länk till ett pass utan Erfaren-station.

---

## Del 1 — Varning på Delat pass

1. **Blocket syns före «Kör passet» (A1):** I inkognito på `390×844` visar Delat pass ett block med rubriken «Erfaren ledare» mellan rubriken och knappraden. Blockets överkant ligger ovanför «Kör passet». Två rader, en per Erfaren-station, med stationsnummer och titel. Stationen som inte är märkt finns inte i blocket.
2. **Samma i andra vyer:** Samma block och placering på `844×390` och `1280×800`. Ingen sidledsskroll på någon av de tre.
3. **Pass utan Erfaren:** Öppna länken utan Erfaren-station. Inget block visas, och Delat pass ser ut som på `9d43450`.
4. **«Till vikarien» orört:** Kortet «Till vikarien» visar samma rader som på `9d43450`, inklusive «Erfaren ledare: …».

## Del 2 — Lättare

5. **Lättare byter (B1):** Tryck **Lättare** på raden «Rondat–flickis». Tidslinjen visar «Flickis med flickiskudde» på samma plats med samma minuter. Raden försvinner ur blocket.
6. **Andra raden:** Tryck **Lättare** på «Salto från höjd». Tidslinjen visar «Falla bakåt från höjd till rygg». Blocket försvinner när ingen Erfaren-station finns kvar (D1).
7. **Minuter och märke kvar:** Efter bytet är passets totala minuter och stationens minuter samma som före. Öppna Golvklart från Delat pass: markören står på samma plats och har samma nummer som före bytet.
8. **Utan länk:** Om en Erfaren-övning saknar lättare variant, eller målövningen inte finns hos mottagaren, visas raden utan Lättare. (Kan provas med en egen övning märkt «Erfaren ledare» utan länk.)
9. **Mobil 390 px:** På `390×844` är varje Lättare-knapp synlig bredvid eller under sin rad, går att trycka utan zoom, och sidan skrollar inte i sidled.

## Del 3 — Gästläge och bara läsning

10. **Inget sparas:** Före och efter Lättare, läs `localStorage` i inkognitofönstret. Utkastnyckeln `gymnastics-planner-draft-v1` saknas eller är oförändrad. Ingen fråga om att ersätta utkast visas.
11. **Eget utkast orört:** Ha ett eget sparat utkast, öppna länken i samma webbläsare, tryck Lättare, öppna Golvklart och gå tillbaka, sedan «Till planeringen». «Fortsätt passet» visar det egna utkastet oförändrat. Utkastnyckeln är identisk före och efter.
12. **Länken oförändrad:** Efter Lättare har adressen kvar samma `#dela=…`. Ladda om sidan: originalet visas igen, med båda Erfaren-raderna (D1).
13. **Slice 80-vyer i gästläge:** Efter Lättare visar Golvklart från Delat pass den bytta övningen, utan «Redigera redskap». Förrådslista från Delat pass öppnas och stängs som på `9d43450`. «Avsluta golvklart» går tillbaka till samma Delat pass med bytet kvar.

## Del 4 — Kör, spara och skriv ut (C1)

14. **Kör passet:** Efter Lättare på «Rondat–flickis», tryck «Kör passet». Steget visar «Flickis med flickiskudde» och inte «Erfaren ledare». Stäng Kör passet: Delat pass visas med bytet kvar.
15. **Spara på den här enheten:** Efter Lättare, tryck «Spara på den här enheten» (bekräfta om frågan visas). Passbyggaren visar den bytta övningen.
16. **Spara och kör:** Efter Lättare, tryck «Spara och kör». Golvklart öppnas med den bytta övningen.
17. **Utan byte:** Utan att trycka Lättare fungerar «Kör passet», «Spara och kör», «Spara på den här enheten», «Skriv ut passet», Golvklart, Förrådslista och «Till planeringen» som på `9d43450`.
18. **Utskrift:** Efter Lättare, tryck «Skriv ut passet» på Delat pass. Utskriften visar den bytta övningen, och «Till vikarien» i utskriften listar inte längre den stationen under «Erfaren ledare».
19. **Gammal länk:** Öppna en äldre `#dela=`-länk (t.ex. `verifier/fixtures/old-share-links.json`). Sidan öppnas utan fel. Har passet en Erfaren-station visas blocket.

## Del 5 — Budget och kvalitet

20. **Ingångsbudget:** `npm run build` grön. `index-*.js` + `index-*.css` ≤ **+512 B gzip** mot `9d43450` (155 895 B gz6, alltså max 156 407 B gz6).
21. **Enhetstester och lint:** `cd app && bun test src` alla gröna, inklusive nytt `slice81.test.ts`. `npm run lint` 0 fel.
22. **Footer och SQL:** `SLICE_NUMBER === '81'`, footer visar «Träningsplaneraren · Slice 81», 0 SQL-filer tillagda.
23. **Smoke slice-44:** `slice-44` AC10 för knapparna på Delat pass är PASS.
