# Slice 79 — Verifieringschecklista

**Status:** UTKAST (låses tillsammans med A–F).  
**Viewports:** mobil stående `390×844`, mobil liggande `844×390`, desktop `1280×800`.  
**Inga console errors, inga uncaught page errors, inget `Cannot read properties of null (reading 'precision')`.**

---

## Del 1 — 3D-laddningsstabilitet (fix för 2026-12-22-felet)

1. **Snabba vybyten i stationsdetaljen (0 `precision`-fel):** Öppna 5 olika Teknik-stationer i följd i Passbyggaren och Hallöversikt, tryck «Fullskärm» → «Stäng» upprepade gånger. Varje 3D-vy laddar utan «Kunde inte ladda 3D-vyn» och med **0** `reading 'precision'` i konsolen.
2. **Omrendering på samma station (återanvänd canvas):** Öppna en station i Hallöversikt, klicka «Använd förslag» (eller ändra redskap via `Redigera redskap` → spara). Den inbäddade 3D-vyn uppdaterar sina redskap rent utan krasch eller «Kunde inte ladda 3D-vyn».
3. **`Redigera redskap` + miniatyrer → tillbaka till 3D-vy (max 1 WebGL-kontext):** Öppna `ActivityDetail` → `Redigera redskap` (låt 3D-miniatyrer ladda) → stäng `Redigera redskap` direkt mitt under laddning. `InlineStation3D` kommer tillbaka rent utan kontextförlust eller konsolfel.
4. **Admin-redigeraren (Slice 78) + detaljvy:** I adminläge, öppna `ActivityDetail` → «Arrangera station» → stäng → öppna igen. Max 1 WebGL-kontext åt gången, 0 konsolfel.
5. **Tillfälligt nätfel på `.glb` cachas inte permanent:** Blockera en `.glb`-URL tillfälligt (t.ex. offline/route-abort), öppna stationen → släpp blockeringen → tryck «Försök igen» (eller öppna stationen igen). 3D-modellen laddar nu utan sidomladdning.
6. **«Försök igen»-knapp vid fel:** När 3D-laddningen misslyckas visas reservskiss + `UI.view3dFailed` + «Försök igen»; ett tryck på «Försök igen» startar ny laddning.

## Del 2 — Hallöversikt helt i 3D

7. **3D-hallöversikt laddar i båda hallarna:** Öppna **Hallöversikt** med ett pass som har ≥ 3 placerade Teknik-stationer i «Gymmix – Stora hallen» och byt sedan till ett pass i «Gymmix – Grophallen». Båda visar schematiskt 3D-golv enligt `preset.plan`, riktiga 3D-redskap per station, tydliga siffror (`1`, `2`, `3`) och `UI.hallSchematicNote`.
8. **Växla 3D ↔ 2D:** Tryck på `2D`-knappen i Hallöversikt → befintlig 2D-`HallCanvas` visas med exakt samma stationspositioner. Tryck `3D` → tillbaka till 3D-hallen utan konsolfel.
9. **Dra och flytta station i 3D (desktop `1280×800`):** Dra station `1` över golvet i 3D och släpp. Kameran snurrar inte medan stationen dras. Växla till `2D` och ladda om sidan → station `1` ligger kvar på den nya positionen (sparad i `hallPlacements`).
10. **Dra och flytta station i 3D (mobil `390×844` och `844×390`):** Peka och dra en station med touch; sidan skrollar inte bort och kameran kämpar inte emot. «Återställ vy» återställer kameran till hela hallen.
11. **Tryck utan drag → stationsdetalj (max 1 WebGL-kontext):** Tryck på en placerad station i 3D-hallen utan att dra. `ActivityDetail` öppnas med sin egen 3D-vy medan 3D-hallen släppt sin kontext (`covered={true}`). Stäng `ActivityDetail` → 3D-hallen laddar tillbaka rent.
12. **Placera ny station från brickan:** Välj en oplacerad Teknik-station i brickan («Placera här») och tryck på en ledig yta på 3D-golvet. Stationen dyker upp där i 3D och sparas i `hallPlacements`.
13. **Flödeslinjer («Visa ordning»):** Slå på/av «Visa ordning» i Hallöversikt. Flödeslinjerna `1 → 2 → 3` i 3D-hallen tänds och släcks i takt med knappen.
14. **Mjuk 2D-reserv utan WebGL:** Simulera att WebGL saknas eller misslyckas. Hallöversikt visar 2D-`HallCanvas` utan krasch, alla stationsfunktioner fungerar, och 3D-chunken kraschar inte appen.
15. **Golvklart och utskrift orörda:** Tryck **Golvklart** i Hallöversikt → 2D-vyn med kort titel och redskap under varje markör visas som tidigare (ingen WebGL-kontext aktiv). **Förrådslista** och utskriftsläge oförändrade.

## Del 3 — Budget, kodkvalitet och baslinje

16. **Ingångsbudget:** `npm run build` grön; `index-*.js` + `index-*.css` ≤ **+512 B gzip** mot `ea8f30f` (155 193 B gz6 → max 155 705 B gz6).
17. **3D-chunk-budget:** `Station3DSheet-*.js` ≤ **220 KB gzip** (baslinje 163 197 B gz6).
18. **Enhetstester och lint:** `cd app && bun test src` alla gröna (inkl. nya tester för `hall3dMath`, `loadModel`-cache och `thumbQueue`-samordning); `npm run lint` 0 fel.
19. **Footer och version:** `SLICE_NUMBER === '79'`, footer visar «Träningsplaneraren · Slice 79», 0 SQL-filer tillagda.
