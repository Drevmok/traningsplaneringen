# Slice 80 — Verifieringschecklista

**Status:** **UTKAST** (uppdateras om Christoffer ändrar något i A–F).  
**Viewports:** mobil stående `390×844`, mobil liggande `844×390`, desktop `1280×800`.  
**Inga console errors, inga uncaught page errors.**

Förbered: skapa ett pass med ≥ 3 placerade Teknik-stationer och sparade redskap, tryck Dela och kopiera `#dela=`-länken. Öppna länken i ett inkognitofönster (ingen inloggning).

---

## Del 1 — Delat pass

1. **Knappar syns (A1):** I inkognito på `390×844` visar Delat pass **Golvklart** och **Förrådslista** i knappraden efter «Skriv ut passet» och före «Till planeringen». «Kör passet» är fortfarande primärknapp. Samma i `844×390` och `1280×800`; knapparna bryts snyggt utan sidledsskroll.
2. **Befintliga knappar orörda:** «Kör passet», «Spara och kör», «Spara på den här enheten», «Skriv ut passet» och «Till planeringen» fungerar som på `c787532`. «Till vikarien» visas som tidigare.

## Del 2 — Golvklart från Delat pass

3. **Golvklart öppnas utan att spara:** Tryck **Golvklart**. Golvklart visas med 2D-kartan, korta stationstitlar och redskap under markörerna, samma placeringar som hallkartan på Delat pass. Ingen fråga om att ersätta utkast.
4. **Bara läsning:** Tryck en markör. Stationsdetaljen öppnas utan «Redigera redskap» och utan «Använd förslag». Stäng detaljen → tillbaka i Golvklart. Inga drag flyttar markörer.
5. **«Bygg hallen» (B1):** Tryck «Bygg hallen», gå «Nästa» genom stationerna och bocka «Byggd». «Avsluta Bygg hallen» går tillbaka till Golvklart. (Vid B2: knappen «Bygg hallen» saknas.)
6. **Förrådslista inifrån Golvklart:** Tryck **Förrådslista** i Golvklart. Listan öppnas; «Stäng» går tillbaka till Golvklart från Delat pass.
7. **Tillbaka till Delat pass (C1):** Tryck «Avsluta golvklart». Samma Delat pass visas, adressen har kvar `#dela=…`, och inget utkast har skapats eller ändrats.
8. **Utkast orört:** Ha ett eget sparat utkast på enheten, öppna länken i samma webbläsare, gå in i Golvklart och Förrådslista och tillbaka, sedan «Till planeringen». «Fortsätt passet» visar det egna utkastet oförändrat. Kontrollera i `localStorage` att utkastnyckeln är identisk före och efter.
9. **Utskrift:** Tryck «Skriv ut passet» i Golvklart från Delat pass. Utskriften visar passet som från vanliga Golvklart; efteråt är man kvar i Golvklart från Delat pass.
10. **Ingen 3D:** Golvklart från Delat pass visar 2D och startar ingen WebGL-kontext och laddar inte 3D-chunken.

## Del 3 — Förrådslista från Delat pass

11. **Förrådslista öppnas:** Tryck **Förrådslista** på Delat pass. Samma rader och antal som Förrådslista för samma pass i Hallöversikt. «Stäng» och bakgrundstryck stänger och visar Delat pass.
12. **Tom Förrådslista:** Dela ett pass där ingen Teknik-station har sparade redskap. Förrådslista från Delat pass visar «Inga redskap summerade ännu.» utan hint om «Redigera redskap» och utan «Använd alla förslag på hallen».
13. **Pass utan stationer:** Dela ett tomt pass. Knapparna kraschar inte; Golvklart visar tom hall och Förrådslista visar tomt läge.
14. **Gammal länk:** Öppna en äldre `#dela=`-länk (t.ex. `verifier/fixtures/old-share-links.json`). Golvklart och Förrådslista öppnas utan fel.

## Del 4 — Vanliga vyer orörda

15. **Golvklart från Hallöversikt:** Öppna Golvklart som vanligt från Hallöversikt. «Avsluta golvklart» går tillbaka till Hallöversikt (redigering), och «Redigera redskap» finns kvar i stationsdetaljen som på `c787532`. Förrådslistans tomma läge visar samma hint som tidigare.

## Del 5 — Smoke-map, budget och kvalitet

16. **QM L4 smoke-map:** `verifier/smoke-map.json` innehåller `app/src/components/Hall3DView.tsx`, `app/src/lib/station3d/contextGuard.ts` och `app/src/lib/station3d/hall3dMath.ts`. `PICK_FILES` med de tre filerna mot `pick-smokes.mjs` ger inte «HELA LOOPEN» och listar `slice-40`, `slice-43` och `slice-48`.
17. **Ingångsbudget:** `npm run build` grön; `index-*.js` + `index-*.css` ≤ **+512 B gzip** mot `c787532` (155 697 B gz6 → max 156 209 B gz6).
18. **Enhetstester och lint:** `cd app && bun test src` alla gröna (inkl. nytt `sharePass`-test); `npm run lint` 0 fel.
19. **Footer och SQL:** `SLICE_NUMBER === '80'`, footer visar «Träningsplaneraren · Slice 80», 0 SQL-filer tillagda.
