# Slice 76 — HANDOFF till Builder (FÖRESLAGEN)

**Status:** **FÖRESLAGEN**. Bygg inte före Christoffers lås av A–F, vidarebefordrat av PO. Det som står nedan förutsätter ★ (A1 B1 C1 D1 E1 F1). Bas main @ `0716cd4`, docs-gren `slice-76-docs`. **Ingen merge utan Christoffers OK.**
**SQL:** ingen. **Nya beroenden:** inga. **Nya `.glb`:** inga (alla 15 finns).
**Egen worktree från `0716cd4`.** Huvudklonen `/workspace/gymnastics-planner` lämnas som den är.

## 1. Bundle (D1)

- Mät **ingång** (index-js + css, `gzip -9`) mot en färsk build av `0716cd4`: tak **+512 B**. Mät **3D-chunken** (`Station3DSheet-*`) separat: tak **220 KB** gzip (i dag 157 843 B). `build-dists.sh` TOTAL räknar all JS och duger inte.
- Slice 74 landade på +494 B. Gör ingången mindre där det går: ta bort knappen och `view3d`-tillståndets `Sheet`-typ rad 80, och (★ A1) nyckeln `view3dOpen`.
- **En** dynamisk import: `import('./Station3DSheet')`. Både inbäddad ruta och fullskärmsblad exporteras ur den modulen (en chunk). Importera inte `blockMeta` statiskt i den (Slice 74: Rolldown bröt då ut en delad chunk, ≈+1,35 KB i ingången). Texter och `SLICE_NUMBER` kommer som props.
- `index-*.js` får inte nämna `WebGLRenderer`, och `index.html` ingen `modulepreload` till chunken.

## 2. Filer och logik

### `app/src/components/Station3DSheet.tsx` (lazy)
- Bryt ut scenen (effekten rad 54–177) till en delad komponent `StationViewer` med `variant: 'inline' | 'full'` och props `slots`, `layout`, `ui`, `v`, `onFailed`, `onBoxes`. Exportera `InlineStation3D` (rutan) och default `Station3DSheet` (bladet, som i dag: `useBodyScrollLock`, Esc, Stäng, Återställ vy, hint, «Visas som låda»).
- `inline` (★ C1): efter `new OrbitControls(...)` sätt `canvas.style.touchAction = 'pan-y'` (konstruktorn sätter `'none'`, three@0.187.0 `OrbitControls.js` rad 507, och skriver över CSS). `controls.enableZoom = false`, `enablePan = false`. Lås polarvinkeln: `minPolarAngle = maxPolarAngle = ` startlutningen (≈35° över golvet, som i dag). Vrid bara i azimut. `minDistance`/`maxDistance` behövs inte.
- `full`: oförändrat beteende (fri lutning, zoom, `maxPolarAngle = π/2 − 0,05`).
- Behåll: ritar bara vid ändring, `ResizeObserver`, `webglcontextlost` → `onFailed`, kamera-passning (smalaste synfältet) räknad på canvasens storlek vid laddning.
- Städning (oförändrad rad 168–177): `alive = false`, `ro.disconnect()`, ta bort lyssnare, `controls.dispose()`, dispose av `owned`, `renderer.dispose()`, `renderer.forceContextLoss()`. Cachade `.glb`-geometrier disposas inte (delas av båda varianterna).
- Inbäddad ruta visar «Visas som låda: …» under canvas (samma rad som bladet), och «Laddar 3D …» tills första bilden är ritad.

### `app/src/components/ActivityDetail.tsx`
- Rad 80: ersätt tillståndet med `mod` (`null` = laddar, modul, `false` = misslyckades), `full: boolean` och `inlineFailed: boolean`.
- `show3d = !floor && hasPilotPiece(sketchSlots) && webglAvailable()` (rad 152, flytta in i det rena testbara villkoret, se 4). När `show3d`: starta `import('./Station3DSheet')` vid mount (`useEffect`), aldrig annars.
- Rad 151–166: 
  - `!show3d || mod === false || inlineFailed` → `<StationSketch …/>` som i dag, plus (bara om `show3d`) en mjuk rad `UI.view3dFailed`.
  - annars en ruta `.view3d-inline` (fast höjd): om `full` eller `mod === null` en **tom** ruta med samma höjd (med «Laddar 3D …» när `mod === null`), annars `<mod.InlineStation3D …/>`. Under rutan knapparna «Fullskärm» (`setFull(true)`) och «Återställ vy». Knapparna ligger utanför canvas.
- Rad 367–382: portalen renderar `mod.default` (bladet) bara när `full`; `onClose={() => setFull(false)}`. Fallback-bladet för `Sheet === false` (rad 372–379) tas bort, reserven är nu skissen.
- (A2): lägg en knapp «Visa skiss (2D)» som sätter `sketchOnly`. Ingenting sparas mellan öppningar.

### WebGL-livscykel: ett sammanhang åt gången (E1)
- Inbäddad ruta och blad får **aldrig** leva samtidigt. `InlineStation3D` renderas bara när `!full`. `setFull(true)` ger i samma commit: inline avmountas (cleanup, `forceContextLoss`) och bladet mountas. React kör alla cleanup-funktioner före nya effekter i samma commit, så ordningen räcker. **Kolla med instrumentering** (checklista 11), lita inte på antagandet.
- Behåll rutans höjd medan bladet är öppet (tom ruta), så scrollpositionen inte hoppar när bladet stängs.
- Stäng av bladet → `full = false` → rutan mountas på nytt (ny kontext, kameran börjar om, `.glb` ur `loadModel`-cachen).
- Stäng detaljen med bladet öppet: bladet är barn till detaljen och avmountas med den. Ingen kontext kvar.
- Dev kör `StrictMode` (`main.tsx` rad 23): effekten mountas, städas och mountas igen. Städningen måste tåla det utan fel i konsolen.
- `webglcontextlost` i rutan → `onFailed` → `inlineFailed` → skissen + `view3dFailed`. Samma i bladet (visar sin befintliga text).

### `app/src/App.css` (efter rad 3223)
- `.view3d-inline` { `height: clamp(180px, 32svh, 240px)`; `margin: 8px 0 12px`; `border-radius: 8px`; `overflow: hidden`; `background: #f5f5f4` }, `.view3d-inline canvas` { `display: block; width: 100%; height: 100%` }, `.view3d-inline-actions` { `display: flex; gap: 8px; flex-wrap: wrap`, knappar `min-height: 44px` }.
- `touch-action: pan-y` sätts i koden (se ovan), inte bara i CSS.

### `app/src/data/blockMeta.ts`
- Rad 97: `SLICE_NUMBER = '76'`. Nycklar rad 343–351: lägg till `view3dFullscreen` och `view3dHintInline`; (★ A1) ta bort `view3dOpen`; (A2) lägg `view3dSketch`. Låsta termer orörda.

## 3. Tester (F1)

- `SLICE_NUMBER` 75 → 76 och footer-literaler:
  - `app/src/lib/feedback.test.ts` rad 25 (`'Version: Slice 75'`), rad 45 (`'75'`), rad 46 (`… Slice 75`)
  - `app/src/lib/clubTemplates.test.ts` rad 316 (`… Slice 75`)
  - `app/src/lib/station3d/station3d.test.ts` rad 12 (`describe('station3d (Slice 75)'`), rad 14 och 15 (`'75'` och `?v=75` → 76), rad 18 (testtiteln nämner «Slice 75»; behåll eller uppdatera)
- Nytt rent villkor i `lib/station3d/pilot.ts` (ingången, liten): `showInline3d(floor: boolean, slots, webgl: boolean): boolean`. Test i `station3d.test.ts`: `floor` → false; `webgl = false` → false; tom lista eller `count = 0` → false; ett känt redskap → true; okänt id → false.
- Befintliga tester gröna (373 pass på main). Ingen WebGL i `bun test`. `pick-smokes 0716cd4 <head>` styr. Verifier driver 3D i headless Chromium.
- Feature-karta: uppdatera raden för Slice 74 i `verify-traningsplaneraren/features/hall-redigera-redskap.md` rad 44 (3D-rutan direkt i detaljen, «Fullskärm», `.view3d-inline`).

## 4. Bygg och PR

- `npm run build`, `npm run lint`, `bun test src` gröna. Preview `npm run preview -- --host 127.0.0.1 --port 4173`. Bygg också med `VITE_BASE=/`.
- Rapportera: ingång gzip mot `0716cd4` (index-js + css), 3D-chunk gzip, tid tryck på station → första 3D-bild (390×844, 4× CPU, varm chunk).
- Gren `slice-76-code` från `0716cd4`, PR mot main med `SLICE76-SHIPPED.md`. Ingen merge. Head-SHA och bevis till PO.

## Filer som rörs (förväntat)

- `app/src/components/Station3DSheet.tsx`, `app/src/components/ActivityDetail.tsx`
- `app/src/lib/station3d/pilot.ts`, `app/src/lib/station3d/station3d.test.ts`
- `app/src/data/blockMeta.ts`, `app/src/App.css`
- `app/src/lib/feedback.test.ts`, `app/src/lib/clubTemplates.test.ts`
- `verify-traningsplaneraren/features/hall-redigera-redskap.md`
- `SLICE76-SHIPPED.md`

Rör inte: `StationSketch.tsx`, `HallChip.tsx`, `HallBoard.tsx`, `RunPass.tsx`, `PassPrint.tsx`, `SharePass.tsx`, `SessionBuilder.tsx`, `AdminArea.tsx`, `stationLayout.ts`, `lib/station3d/{loadModel,modelUrl,placement,placeholders}.ts`, `equipmentPieces.ts`, `app/public/models/`, `package.json`. Ingen SQL.

## Avvisat (byggs inte, om ★ låses)

A2, A3, B2, B3, C2, C3, D2, D3, E2, E3, F2.
