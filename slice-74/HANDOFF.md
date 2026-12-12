# Slice 74 — HANDOFF till Builder (FÖRESLAGEN)

**Status:** **FÖRESLAGEN**. Bygg inte förrän Christoffer låst A–F (`decisions.md`) och PO skickat byggkortet. Bas main @ `7ec4cb8`, docs-gren `slice-74-docs`. **Ingen merge utan Christoffers OK.**
**SQL:** ingen. Delningsformatet och `StationLayout` är oförändrade.
**Bundle (★ D1):** ingången (index-js + css) ≤ **+512 B gzip** mot `7ec4cb8`. 3D-chunken ≤ **220 KB gzip**, mäts och rapporteras. Räkna ingång och chunk var för sig (`build-dists.sh` TOTAL räknar all JS).
**Egen worktree från `7ec4cb8`.** Huvudklonen `/workspace/gymnastics-planner` lämnas som den är.
Inte hall-CAD. Inte Kör passet, Golvklart, Delat pass eller utskrift. Inga nya redskap.

## 1. Beroende och chunk (D1)

- `app/package.json`: `three` (dependency) och `@types/three` (devDependency). `package-lock.json` följer med. Stäng versionen via lockfilen.
- Importera bara det som behövs: `WebGLRenderer`, `Scene`, `PerspectiveCamera`, ljus, `Mesh`/`BoxGeometry`/`MeshStandardMaterial`, `GLTFLoader` (`three/addons/loaders/GLTFLoader.js`), `OrbitControls` (`three/addons/controls/OrbitControls.js`). Inga `import * as THREE`.
- `Station3DSheet.tsx` (default export) importeras bara via `import('./Station3DSheet')` (`React.lazy` eller direkt `import()`). **Inget annat i ingången importerar three eller modul-koden under `lib/station3d/` utom `pilot.ts`** (se 2).
- Kontroll: `dist/index.html` och `index-*.js` nämner varken `WebGLRenderer` eller chunkens namn utom som dynamisk import-sträng.

## 2. Filer och logik

Ny mapp `app/src/lib/station3d/`:

- `pilot.ts` (i ingången, liten): `PILOT_GLB = ['eq-kilmatta','eq-madrass','eq-satsbrada','eq-plint']` och `hasPilotPiece(slots)`. Plus `webglAvailable()` (ett test-`canvas.getContext('webgl2') ?? 'webgl'`, memoiserat, kontexten släpps).
- `modelUrl.ts`: `modelUrl(id, base, v)` → `${base}models/${id}.glb?v=${v}`. `base` är en **parameter** (anrop: `import.meta.env.BASE_URL`, som slutar med `/`; `bun test` har ingen `import.meta.env`). `v` = `SLICE_NUMBER` (bryter Pages-cachen 10 min när filerna byts).
- `placement.ts` (ren, testas): `layoutToPlacements(layout | undefined, slots)` → `{ pieceId, x, y, z, rotY }[]` i meter.
  - Layout = `layoutForStation(...)` om giltig (`sanitizeStationLayout`), annars `defaultLayoutFrom(slots)`; då **omräknas `x` i meter** så att redskapen står i rad efter varandra med 0,3 m mellan, sorterade i `defaultLayoutFrom`-ordning, mitten på 0.
  - Sparad layout: `x_m = (x − 0,5) × 9,1` (1 skissenhet ≈ 1,5 cm, 608 enheter), `z_m = −z × 3,0`, `y_m = y × 8 × 0,25` (ett lager ≈ 0,25 m), `rotY = π/2 − yaw`. (Då pekar modellens +Z åt scenens +X vid yaw 0, samma riktning som skissens rad från vänster till höger, och positiv yaw vrider medsols sett ovanifrån.) `surface` ignoreras i piloten. Konstanterna är förslag: Bob justerar efter blick mot skissen och rapporterar siffrorna.
  - Dubbletter: `count` > 1 ger flera instanser av samma modell.
- `placeholders.ts`: grov låda per övrigt redskap (X × Z × Y, m): trampett 1,20×1,50×0,40 · landningsmatta 2,00×3,00×0,30 · tumblingmatta 1,50×4,00×0,06 · airtrack 1,50×4,00×0,20 · mattberg 1,60×2,00×0,60 · flickiskudde 0,80×1,00×0,30 · skumblock 0,60×0,60×0,40 · bom 0,10×3,00×0,30 · räcke 1,50×0,60×1,10 · kon 0,25×0,25×0,30 · rockring 0,50×0,50×0,02. Färg `#b8b4ad`. Grova platshållare, inte mått.
- `loadModel.ts` (i chunken): `fetch` med 10 s timeout → `response.ok`, `content-type` inte `text/html`, `byteLength ≤ 250 KB`, första fyra byten = `glTF` → `GLTFLoader.parse(buffer)`. Fel av något slag → `null` (platshållare). **Använd inte `GLTFLoader.load`:** på Pages svarar `404.html` (kopia av `index.html`) med HTML och status 404. Cacha per id under sessionen; klona till instanser.
- `Station3DSheet.tsx`: blad som `StationLayoutSheet` (`useBodyScrollLock`, Esc stänger). `touch-action: none` på canvas. `renderer.setPixelRatio(min(dpr, 2))`. **Rita bara vid ändring** (`controls.addEventListener('change', render)`, resize). `OrbitControls`: `enablePan = false`, `maxPolarAngle` strax under π/2, `minDistance`/`maxDistance` efter redskapens samlade bredd. Fast hemisfär- + ett riktat ljus, ingen skugga. Golv = ljus platta (#e7e5e1). Start: ca 35° över golvet, snett framifrån. Stäng: `controls.dispose()`, dispose av geometrier/material, `renderer.dispose()`, `forceContextLoss()`. `webglcontextlost` → fallback-texten. `@media print` döljer bladet.
- `ActivityDetail.tsx`: knappen `UI.view3dOpen` under `StationSketch`, bara när `hasPilotPiece(sketchSlots) && webglAvailable()`. Tryck öppnar bladet (lazy).
- CSS: `App.css` eller `export.css` (befintligt mönster, kort).

## 3. Reserv (E1)

| Läge | Resultat |
|---|---|
| Inget WebGL | Ingen knapp |
| En `.glb` saknas/ogiltig | Den biten = grå låda. Ingen felbanner. Raden «Visas som låda: …» listar den |
| Alla pilot-`.glb` misslyckas, chunken kan inte hämtas, kontext tappad | Texten `UI.view3dFailed` + Stäng. Skissen ligger kvar bakom |
| Stationen har inget pilot-redskap | Ingen knapp |

## 4. Före Modellmakarns filer

- Planen (F1 ★): Modellmakarn lägger de fyra filerna på main i en egen PR före din kod-PR. Vänta på den, eller bygg mot egna testfiler.
- Egna testfiler: ett engångsskript **utanför repot** (Three `BoxGeometry` → `GLTFExporter`) som skriver fyra boxar med kontraktets mått till `app/public/models/` i din worktree. **Checka inte in dem.** Skriv i PR:en vilka filer du använde.
- Hela flödet ska fungera med noll filer (grå lådor, sedan fallback-texten), med fyra filer och med en saknad fil.
- Bob lägger aldrig egna `.glb` i repot och ändrar inte kontraktets mått.

## 5. Footer och tester (F1)

- `SLICE_NUMBER = '74'` i `blockMeta.ts` (rad 97). Footer-literaler: `feedback.test.ts` rad 25 (`Version: Slice 73`), rad 45 (`'73'`), rad 46 (`… Slice 73`); `clubTemplates.test.ts` rad 316: 73 → 74.
- Nya `UI`-nycklar i `blockMeta.ts` enligt README (`view3d…`).
- Nytt `app/src/lib/station3d/station3d.test.ts`: (a) `modelUrl` med `/traningsplaneringen/` och `/`; (b) `hasPilotPiece` för fyra id:n, för bara icke-pilot och för tom lista; (c) `layoutToPlacements` utan layout → rad, 0,3 m, mitten på 0; (d) med sparad layout → `x`, `z`, `y`, `rotY` enligt formlerna; (e) dubbletter ger `count` instanser; (f) `surface` ignoreras.
- Befintliga tester gröna. Ingen WebGL i `bun test`. `pick-smokes 7ec4cb8 <head>` styr; 3D-flödet drivs av Verifier i headless Chromium.
- Feature-karta: en mening i `verify-traningsplaneraren/features/` (stationsdetalj: «Visa i 3D»).

## 6. Bygg och PR

- `npm run build`, `npm run lint`, `bun test src` gröna. `npm run preview -- --host 127.0.0.1 --port 4173` och öppna `/traningsplaneringen/models/eq-plint.glb` (200). Bygg också med `VITE_BASE=/`.
- Rapportera: ingång gzip (index-js + css) mot `7ec4cb8`; 3D-chunk gzip; gzip-byte per `.glb`; tid tryck → första bild; vilka bank-layouter från Slice 67 som överlappar > 0,2 m.
- Gren `slice-74-code` från `7ec4cb8`, PR mot main med `SLICE74-SHIPPED.md`. Ingen merge. Head-SHA och bevis till PO.

## Filer som rörs (förväntat)

- `app/package.json`, `app/package-lock.json`
- `app/src/lib/station3d/{pilot,modelUrl,placement,placeholders,loadModel}.ts` + `station3d.test.ts` (nya)
- `app/src/components/Station3DSheet.tsx` (ny, lazy)
- `app/src/components/ActivityDetail.tsx` (knappen)
- `app/src/data/blockMeta.ts`, `app/src/lib/feedback.test.ts`, `app/src/lib/clubTemplates.test.ts`
- CSS: `app/src/App.css` eller `export.css`
- ev. en mening i `verify-traningsplaneraren/features/`
- `SLICE74-SHIPPED.md`

Rör inte `StationSketch.tsx`, `HallChip.tsx`, `HallBoard.tsx`, `RunPass.tsx`, `PassPrint.tsx`, `SharePass.tsx`, `stationLayout.ts` (bara import), `sharePass.ts`, `session.ts`, `equipmentPieces.ts`. Inga `.glb` i repot från Bob. Ingen SQL.

## Avvisat (byggs inte, om ★ låses)

A2, A3, B2, B3, C2, C3, D2, D3, D4, E2, E3, F2 och F3.
