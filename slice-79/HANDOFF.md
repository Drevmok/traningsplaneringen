# Slice 79 — HANDOFF (Builder)

**Status:** UTKAST — bygg inte förrän PO skickar låst byggkort efter Christoffers beslut på A–D.  
**Bas:** `main @ ea8f30f` (Slice 78, PR #94).  
**SQL:** Ingen (0 SQL).

---

## 1. Mätt baslinje på `main @ ea8f30f`

Uppmätt i ren worktree på `ea8f30f`:

- `cd app && bun test src`: **383 pass, 0 fail** (46 filer, 600 ms).
- `cd app && npm run lint` (`oxlint`): **0 fel** (8 befintliga varningar).
- `cd app && npm run build` (`tsc -b && vite build`): **grön** (384 ms).
- Bundle-storlek:
  - Entry JS `index-8cV_coUz.js`: **477,01 kB** raw · **142,65 kB** Vite gzip (**140 943 B** gz6).
  - Entry CSS `index-DNuQYTHa.css`: **71,96 kB** raw · **14,30 kB** Vite gzip (**14 250 B** gz6).
  - Entry totalt: **156,95 kB** Vite gzip (**155 193 B** gz6).
  - Lazy 3D-chunk `Station3DSheet-CBWWwE7w.js`: **656,99 kB** raw · **165,23 kB** Vite gzip (**163 197 B** gz6).

### Budget för Slice 79
- **Entry (JS + CSS):** ≤ **+512 B gzip** mot `ea8f30f` (max **155 705 B** gz6 / **157,46 kB** Vite gzip).
- **Lazy 3D-chunk (`Station3DSheet`):** ≤ **220 KB gzip** (marginal ~55 KB).
- **WebGL-kontexter samtidigt:** max **1** i hela appen.

---

## 2. Verifierad felsökning: 3D-laddningsfelet på `ea8f30f`

Christoffer rapporterade 2026-12-22 09:46 att «appen ibland misslyckas med att ladda 3D vyn för stationerna». QM såg också L2-spåret `TypeError: Cannot read properties of null (reading 'precision')` vid vybyte.

Granskning av koden på `ea8f30f` visar **fyra konkreta kodorsaker** (verifierade med radnummer):

### Orsak 1 (huvudorsak till `reading 'precision'`): `forceContextLoss()` på återanvänd `<canvas>`
- **Kod:**
  - `app/src/components/Station3DSheet.tsx:72, 193-196` (`StationViewer`)
  - `app/src/components/Station3DSheet.tsx:494, 778-781` (`AdminStationEditorSheet`)
  - `app/node_modules/three/build/three.module.js:2387` (`WebGLCapabilities`)
- **Vad som händer:** `useEffect` i `StationViewer` beror på `[slots, layout, v, variant, resetRef]` och anropar `renderer.forceContextLoss()` i cleanup (rad 194). När effekten körs om på **samma** `<canvas>`-element — t.ex. när `stationEquipment` ändras via «Använd förslag» / `Redigera redskap`, när `activity.defaultStationEquipment` är `undefined` och `sketchSlots` skapar en ny `[]`-referens vid omrendering (`ActivityDetail.tsx:115-118`), när `ActivityDetail` byter aktivitet utan `key`, eller i `<StrictMode>` (`main.tsx:24`) — är kontexten på den canvasen permanent förlorad. Nästa `new WebGLRenderer({ canvas })` får tillbaka den förlorade kontexten via `getContext('webgl2')`; Three.js anropar `gl.getShaderPrecisionFormat(gl.VERTEX_SHADER, gl.HIGH_FLOAT).precision` (rad 2387) där `getShaderPrecisionFormat` returnerar `null` → `Cannot read properties of null (reading 'precision')`.
- **Konsekvens:** `try/catch` i `StationViewer` (rad 71–76) anropar `onFailed()` → `ActivityDetail.tsx:173` sätter `inlineFailed = true` → 3D-vyn ersätts av «Kunde inte ladda 3D-vyn» och återhämtar sig inte.
- **Fix:**
  1. Skapa `<canvas>` imperativt inuti `useEffect` och montera den i en container-`<div>` (och ta bort den i cleanup efter `renderer.dispose()` + `forceContextLoss()`), så en ny `WebGLRenderer` **aldrig** får en redan kontextförlorad `<canvas>`. Gör samma i `StationViewer`, `AdminStationEditorSheet` och nya `Hall3DView`.
  2. Skydda `render()` med `if (!alive || renderer.getContext().isContextLost()) return`.
  3. Sätt `key={activity.id}` på `<ActivityDetail>` i `HallBoard.tsx:880`, `SessionBuilder.tsx:668` och `AdminArea.tsx:119`, och memoisa `sketchSlots` eller jämför värden i stället för ny `[]`-referens.

### Orsak 2 (kontextrace vid vybyte): `thumbQueue` samordnas inte med synliga 3D-vyer
- **Kod:**
  - `app/src/components/Station3DSheet.tsx:306-340, 342-373` (`thumbContext`, `releaseThumbContext`, `renderThumb`)
  - `app/src/lib/station3d/thumbQueue.ts:12-27, 47-51`
  - `app/src/components/HallBoard.tsx:891, 904` + `app/src/components/ActivityDetail.tsx:172`
- **Vad som händer:** När `StationComposeSheet` (`Redigera redskap`) stängs blir `covered` `false` i samma render och `InlineStation3D` skapar genast sin `WebGLRenderer`. Samtidigt kan `thumbQueue` fortfarande stå i `await loadModel(...)` eller `await canvas.toBlob(...)` för sitt pågående `current`-jobb (`thumbQueue.ts:47-51` avbryter bara köade jobb, inte `current`), och `releaseThumbContext()` körs först efter `await yieldNext()` (`setTimeout(r, 0)`). Då lever **2 WebGL-kontexter samtidigt**, vilket på mobil och vid snabba vybyten triggar kontexteviktering / `webglcontextlost` / `reading 'precision'`. Dessutom blir `thumbsDead = true` (`Station3DSheet.tsx:328`) permanent för hela sessionen.
- **Fix:**
  1. Lägg till en liten kontext-samordning i 3D-modulen: när en synlig 3D-vy (`StationViewer`, `AdminStationEditorSheet`, `Hall3DView`) monterar anropas `pauseThumbsAndRelease()` som direkt pausar `thumbQueue` och kallar `releaseThumbContext()` *innan* `new WebGLRenderer(...)` körs. När den synliga 3D-vyn avmonteras anropas `resumeThumbs()`.
  2. I `renderThumb()` (`Station3DSheet.tsx:343-345`): kontrollera att ingen synlig 3D-vy är aktiv *efter* `await loadModel(...)` innan `thumbContext()` skapas.
  3. Låt `thumbsDead` kunna återställas när en ny vy öppnar (eller efter lyckad kontextskapning) i stället för att vara permanent död hela sessionen.

### Orsak 3 (permanent `null`-cache): `loadModel.ts` cachar tillfälliga nätfel/timeouts för evigt
- **Kod:**
  - `app/src/lib/station3d/loadModel.ts:6, 13-20, 22-38`
  - `app/src/components/Station3DSheet.tsx:132-135`
- **Vad som händer:** `cache.set(url, p)` sparar `Promise<null>` även när `fetchModel()` misslyckas p.g.a. tillfälligt mobilnätfel, avbruten fetch eller 10 s timeout. Eftersom `StationViewer` (rad 132) kallar `onFailed()` när alla `pilotIds` i en station returnerar `null`, misslyckas **alla framtida försök** att öppna den stationen tills hela appen laddas om.
- **Fix:**
  1. Ta bort posten ur `cache` när `fetchModel()` returnerar `null` (cacha bara lyckade `Object3D`, eller skilj på definitiv 404/HTML vs tillfälligt nätfel/timeout och rensa `cache.delete(url)` vid tillfälligt fel — enklast och säkrast: `p.then((m) => { if (!m) cache.delete(url) })`).
  2. Behåll 10 s timeout och 250 KB-gräns.

### Orsak 4 (permanenta fel-flaggor utan återställning/omförsök)
- **Kod:**
  - `app/src/components/ActivityDetail.tsx:84, 86, 120-130, 170-191`
  - `app/src/lib/station3d/webgl.ts:2, 5-17`
- **Vad som händer:**
  - `inlineFailed` (rad 86) och `mod === false` (rad 84, 125) har ingen «Försök igen»-knapp och `inlineFailed` återställs inte om `activity.id` eller `stationEquipment` ändras.
  - `webglAvailable()` (`webgl.ts:2, 5-17`) memoiserar `gl = false` för hela sessionen även om testkontexten bara misslyckades tillfälligt (t.ex. när fliken låg i bakgrunden eller under kontextbyte).
- **Fix:**
  1. I `webgl.ts`: memoisera bara `true` (eller tillåt omprövning efter `false` när en ny 3D-vy försöker starta).
  2. I `ActivityDetail.tsx`: återställ `inlineFailed` vid byte av `activity.id`/`sketchSlots`, och visa en diskret «Försök igen»-knapp bredvid `UI.view3dFailed` som nollställer `inlineFailed` och (vid `mod === false`) försöker `import('./Station3DSheet')` igen.

---

## 3. Arkitektur för Hallöversikt i 3D (`Hall3DView`)

### 3.1 Datamodell och koordinater (0 SQL)
- Befintliga typer i `app/src/types.ts`:
  - `HallTemplateId = 'forening-bla' | 'forening-vit'` (rad 154) — «Gymmix – Stora hallen» och «Gymmix – Grophallen».
  - `HallPlacement = { sessionItemId, x, y, zoneId? }` (rad 159–168), normaliserat `0..1`.
  - `preset.plan` i `app/src/data/hallPresets.ts` — normaliserade `0..1`-former (`mat`, `block`, `wall`, `track`, `rail`, `bars`, `line`, `poly`).
- **Koordinatmappning** (ren modul `app/src/lib/station3d/hall3dMath.ts`, testbar i `bun test` utan WebGL):
  - 2D-hallens förhållande är `16:10` (`app/src/App.css:1485`).
  - Mappa `(x, y) ∈ [0, 1] × [0, 1]` till schematiskt 3D-golv `HALL_W = 24`, `HALL_D = 15` (centrerat kring `(0, 0)`):
    - `worldX = (x - 0.5) * HALL_W`
    - `worldZ = (y - 0.5) * HALL_D`
  - Inversen vid drag på golvplanet `y = 0`:
    - `x = clamp(worldX / HALL_W + 0.5, PAD_X, 1 - PAD_X)`
    - `y = clamp(worldZ / HALL_D + 0.5, PAD_Y, 1 - PAD_Y)`
  - Skala varje stations redskap (`layoutToPlacements`) med en enhetlig översiktsskala (t.ex. `STATION_SCALE = 0.55`) så redskapen syns tydligt i detalj men stationerna inte krockar på hallgolvet.
  - **Exakta hallmått är Parked:** visa fortsatt `UI.hallSchematicNote` under vyn så det framgår att ritningen är schematisk.

### 3.2 Scen och visuella element (`Hall3DView` i `Station3DSheet.tsx` eller submodul importerad av lazy-chunken)
- **Golv och hallritning (`preset.plan`):**
  - Ljust hallgolv (`HALL_W × HALL_D`) med tunn ram.
  - `preset.plan`-former renderas som låga, diskreta 3D-plattor/block (t.ex. `mat` `h = 0.03`, `track` `h = 0.04`, `block` `h = 0.18`, `wall` `h = 0.35`, `rail`/`bars` `h = 0.25`, `poly` via `ShapeGeometry`/`ExtrudeGeometry` eller platt yta för gropen i Grophallen) i lugna nyanser nära 2D-ritningen. Inga höga väggar/tak som skymmer översikten.
- **Stationer:**
  - En `Group` per placerad Teknik-station (`getPlacedItems(session)`) med `userData.sessionItemId`.
  - Innehåller stationens redskap (`loadModel` + `clone(true)`, grå låda vid saknad modell) placerade via `layoutToPlacements(layout, slots)` och skalade med `STATION_SCALE`.
  - Tydlig numrerad stationsmarkör (`1`, `2`, …) över/vid stationen (t.ex. liten canvas-textur-sprite eller 2D-overlay synkad mot projicerad 3D-position — undvik tunga font-laddningar). Vald/dragen station får tydlig markering (ring på golvet).
  - Flödeslinjer mellan station `1 → 2 → 3` när `showFlow` är `true` (`flowSegments(session)`, tunna linjer strax ovanför golvet `y = 0.05`).
- **Kamera och kontroller:**
  - `OrbitControls` med översiktsvinkel (~42° elevation), begränsad tilt (`maxPolarAngle = Math.PI / 2 - 0.12`, `minPolarAngle = 0.15`), zoom och mjuk pan så man kan se hela hallen eller zooma in på en station.
  - «Återställ vy»-knapp som återställer kameran till hela hallen.
  - Rendera bara vid förändring (on-demand `render()`, ingen konstant 60 fps-loop → låg batteri- och CPU-last på mobil).

### 3.3 Interaktion (mobil + desktop)
- **Dra station på golvet (B1 ★):**
  - `pointerdown` (capture-fas före `OrbitControls`, samma beprövade mönster som i Slice 78 `Station3DSheet.tsx:695`): raycast mot stationernas `Group` / golvring.
  - Om träff på station: lås `controls.enabled = false`, fånga pointer, vänta på rörelse över tröskel (~6 px) innan drag startar.
  - Under `pointermove`: raycast mot golvplanet `Plane(new Vector3(0, 1, 0), 0)`, flytta stationens `Group` mjukt i realtid (inget React-state per pixel — bara vid `pointerup`).
  - Vid `pointerup`:
    - Om dragen: anropa `onPlaceAt(itemId, x, y)` (befintlig `placeAt` i `HallBoard.tsx:340`, som sparar i `session.hallPlacements` och autosparar).
    - Om tryck utan drag: anropa `onStationTap(itemId)` → öppnar `ActivityDetail`.
  - **«Placera här» från brickan:** när `placeModeItemId` är aktivt, fångar ett tryck på tomt hallgolv golvkoordinaten `(x, y)` och anropar `onPlaceAt(placeModeItemId, x, y)` — samma flöde som i 2D-`HallCanvas`.
  - `canvas.style.touchAction = 'none'` på 3D-hallen så en-finger-drag/orbit och två-finger-zoom inte skrollar bort sidan.

### 3.4 Integrering i `HallBoard.tsx` (smal ingång ≤ +512 B gzip)
- Lägg till ett litet state `hallView: '3d' | '2d'` (standard `'3d'` när `webglAvailable()` och `!isFloor` vid A1 ★, annars `'2d'`).
- Växelknapp i `hall-header-actions` (`HallBoard.tsx:610`): `3D` / `2D` (bara när `!isFloor`).
- När `hallView === '3d' && !isFloor`:
  - Lazy-ladda `import('./Station3DSheet')` (samma chunk som redan finns).
  - Skicka `covered={Boolean(detailActivity) || composeOpen || forradOpen}` så `Hall3DView` **avmonterar sin WebGL-kontext** så fort stationsdetaljen (`ActivityDetail`), `Redigera redskap` eller `Förrådslista` öppnas ovanpå!
  - Vid chunk-fel eller `onFailed`: växla mjukt till 2D-`HallCanvas` med diskret statusrad (`UI.view3dFailed`) + «Försök igen»-knapp.
- **Oförändrat:** `Golvklart` (`isFloor`), utskrift (`@media print`), Delat pass (`SharePass.tsx`), `ForradslistaSheet`, `HallStationList` och `HallCanvas` (2D) lämnas funktionellt intakta.

---

## 4. Texter, `SLICE_NUMBER` och tester

- **`SLICE_NUMBER`:**
  - `app/src/data/blockMeta.ts:97` → `'79'`
  - Uppdatera literaler 78 → 79 i:
    - `app/src/lib/feedback.test.ts:25, 45, 46`
    - `app/src/lib/clubTemplates.test.ts:316`
    - `app/src/lib/station3d/station3d.test.ts:12, 14, 15`
- **Nya svenska texter i `UI` (`blockMeta.ts`, håll korta för ingångsbudgeten):**
  - `hallView3d: '3D'` · `hallView2d: '2D'` · `hallViewToggleAria: 'Växla mellan 3D- och 2D-hallöversikt'`
  - `view3dRetry: 'Försök igen'`
  - `hall3dHint: 'Dra en station för att flytta · dra på golvet för att snurra'`
- **Nya enhetstester (rena, körs i `bun test src` utan WebGL):**
  - `app/src/lib/station3d/hall3dMath.test.ts`: rundresa `normToHallWorld` ↔ `hallWorldToNorm`, clamping vid kanter, `16:10`-proportioner, `preset.plan`-ytor för både `forening-bla` och `forening-vit`.
  - `app/src/lib/station3d/loadModel.test.ts` (eller i `station3d.test.ts`): verifierar att misslyckad fetch (`null`) **inte** fastnar i cachen utan kan hämtas igen vid nästa anrop, samt att lyckad laddning cachas.
  - `app/src/lib/station3d/thumbQueue.test.ts`: utöka med paus/återuppta-test för kontext-samordningen så `thumbQueue` inte startar nytt render-jobb medan synlig 3D-vy är aktiv.

---

## 5. Avvikelser noterade på `main @ ea8f30f`

- Inga fel i `bun test src` (383/0), `npm run build` eller `npm run lint` (0 fel, 8 befintliga varningar).
- Äldre slice-packs (`slice-73/`–`slice-78/`) lämnas orörda enligt docs-regeln (PO/Builder låser och uppdaterar vid behov).
