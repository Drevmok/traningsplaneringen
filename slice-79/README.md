# Slice 79 — Hallöversikt helt i 3D (+ stabilare 3D-laddning)

**Status:** UTKAST — väntar på Christoffers lås av A–D (E–F tekniska rekommendationer).  
**Bas:** `main @ ea8f30f` (Slice 78, PR #94, live 2026-12-21).  
**Godkännande:** Approved 2026-12-15 06:29 (Christoffer, via PO, post (c) under «Nästa 3D-steg» i `backlog/IMPROVEMENTS.md`), plus felrapport 2026-12-22 09:46 om att 3D-vyn för stationer ibland misslyckas med att ladda.  
**SQL:** Ingen (0 SQL — återanvänder befintliga `hallTemplateId`, `preset.plan` och `hallPlacements`).

---

## Mål

Tränaren ska kunna se hela passets **Hallöversikt** i 3D — med varje placerad stations riktiga 3D-redskap på det schematiska hallgolvet — och enkelt dra stationerna till nya platser direkt i 3D-bilden.

Samtidigt täpper slicen till de fyra kodorsaker på `ea8f30f` som gör att 3D-vyn för stationer ibland misslyckas med att ladda eller kraschar med `Cannot read properties of null (reading 'precision')` vid vybyte.

## Varför det gör planeringen lättare

- En ny tränare ser hur hela hallen faktiskt ser ut med alla stationer på plats, inte bara färgade prickar.
- Stationer kan flyttas direkt på hallgolvet i 3D och sparas i samma `hallPlacements` som 2D-ritningen.
- Samma enkla flöde består: **Golvklart**, utskrift och Delat pass fortsätter använda 2D utan extra steg, och ett tryck växlar mellan 3D och 2D i Hallöversikt.

## Ingår

1. **Stabilare 3D-laddning och WebGL-livscykel (fix för 22 dec-felet):**
   - Nytt `<canvas>`-element vid omstart av 3D-scen så `forceContextLoss()` aldrig körs på en återanvänd canvas (eliminerar `reading 'precision'`).
   - Gemensam WebGL-samordning mellan synliga 3D-vyer och `thumbQueue` så max **1 WebGL-kontext** lever åt gången.
   - `loadModel.ts` cachar bara lyckade modeller, aldrig tillfälliga nätfel/timeouts (`null`).
   - Återställning vid aktivitetsbyte + «Försök igen»-knapp vid tillfälligt laddningsfel, och `webglAvailable()` fastnar inte permanent på `false`.
2. **Hallöversikt i 3D (`Hall3DView` i befintlig lazy 3D-chunk):**
   - 2D/3D-växel i verktygsraden i **Hallöversikt** (bara i redigeringsläge).
   - Schematiskt 3D-hallgolv i `16:10`-proportioner byggt ur befintliga `preset.plan` («Gymmix – Stora hallen» och «Gymmix – Grophallen»).
   - Varje placerad Teknik-station visas med sina 3D-redskap (`.glb`, grå låda vid saknad modell), tydlig stationssiffra (`1`, `2`, …) och flödeslinje när «Visa ordning» är på.
   - Dra en station direkt på golvet i 3D för att flytta den (sparar till `hallPlacements`); tryck utan drag öppnar stationsdetaljen (`ActivityDetail`); «Placera här» från brickan fungerar genom tryck på 3D-golvet.
   - Mjuk reserv: utan WebGL eller vid fel faller vyn tillbaka till 2D-`HallCanvas` med kort statusrad och «Försök igen».
3. **Budget och footer:**
   - Ingång (`index-*.js` + `index-*.css`) ≤ **+512 B gzip** mot `ea8f30f`.
   - Lazy 3D-chunk (`Station3DSheet`) ≤ **220 KB gzip**.
   - `SLICE_NUMBER = '79'` (footer «Träningsplaneraren · Slice 79»).

## Ingår inte

- **Exakta hallmått** i verkliga meter (fortsatt **Parked**).
- Redigera enskilda redskap inne i hallöversikten (görs i stationsredigeraren från Slice 78 eller via `Redigera redskap`).
- 3D i **Golvklart**, utskrift, Delat pass eller **Passbyggaren**s listor.
- Väggar, tak, skuggor eller tunga effekter som skymmer översikten eller spräcker mobilbudgeten.
- Ny SQL eller ändring av datamodellen.

## Filer i packen

- `README.md` — mål, omfattning och avgränsning.
- `decisions.md` — val A–F (A–D för Christoffer, E–F tekniska rekommendationer) med ★.
- `HANDOFF.md` — verifierad felsökning av 3D-laddningsfelet, mätt baslinje, byggplan och budget.
- `verification-checklist.md` — numrerade kontroller för Builder och Verifier.
