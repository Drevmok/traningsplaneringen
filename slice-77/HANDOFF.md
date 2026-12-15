# Slice 77 — HANDOFF till Builder (LÅST)

**Status:** **LÅST** A1 B1 C1 D1 E1 F1 (Christoffer valde A1 och B1 själv 2026-12-15; C1–F1 enligt ★, valt av PO, se `decisions.md`). Bas main @ `d341384`, docs-gren `slice-77-docs`. **Ingen merge utan Christoffers OK.**
**SQL:** ingen. **Nya beroenden:** inga. **Nya `.glb`:** inga (alla 15 finns).
**Egen worktree från `d341384`.** Huvudklonen `/workspace/gymnastics-planner` lämnas som den är.

Skrivet för ★ A1 B1 C1 D1 E1 F1. Ändras A eller B vid lås, följ det låsta valet.

## 1. Bundle (E1)

- Mät **ingång** (index-js + css, `gzip -9`) mot en färsk build av `d341384`: i dag 154 124 B (140 156 + 13 968). Tak **+512 B**.
- Mät **3D-chunken** (`Station3DSheet-*.js`) separat: i dag 158 170 B gzip, tak **220 KB**.
- Ingången får bara: en liten komponent `PieceThumb` (`<img>` eller `EquipmentIcon`), en `IntersectionObserver`-registrering, tillstånd för «bygget är öppet» i `HallBoard`, och `import()` till chunken. Själva renderaren ligger i chunken.
- Importera inte `blockMeta` statiskt i chunken (Slice 74: då bröts en delad chunk ut ur ingången). `SLICE_NUMBER` kommer som prop eller `v`-argument.
- `index-*.js` får inte nämna `WebGLRenderer`; `index.html` ingen `modulepreload` till chunken.

## 2. Miniatyrrenderaren (i lazy-chunken)

Ny fil `app/src/lib/station3d/thumbnails.ts` (eller sist i `Station3DSheet.tsx`, exporterad), exporterad från chunkens modul:

- `renderThumbnails(ids, v, onDone(id, url | 'box' | null)) `: en kö, ett jobb i taget.
- **Ett** `WebGLRenderer` på en canvas utanför DOM (`document.createElement('canvas')`), 128×88 px (2× av 64×44), `antialias: true`, `alpha: true`, `preserveDrawingBuffer: true` (behövs för att läsa bilden efter `render`).
- Samma ljus och bakgrund `#f5f5f4` som `StationViewer`. Kamera som i dag: 35° lutning, 20° azimut, passad på redskapets `pieceSize` eller modellens sfär.
- `loadModel(modelUrl(id, base, v))`; `null` → grå låda ur `pieceSize`/`PLACEHOLDER_COLOR` och markera `box`.
- Bild: `canvas.toBlob` → `URL.createObjectURL`, eller `toDataURL('image/webp')`. Spara i en `Map<id, string>` på modulnivå (sessionen). ObjectURL:er återkallas inte förrän sidan laddas om (högst 15).
- Efter varje bild: lämna tillbaka till händelseloopen (`requestAnimationFrame` eller `setTimeout 0`) innan nästa.
- **Släpp** när kön är tom och inget blad väntar: `renderer.dispose()`, `forceContextLoss()`, egna geometrier/material disposas; cachade `.glb` disposas inte.
- `webglcontextlost` på offscreen-canvasen: stoppa kön, anmäl `null` för resten (ikonen står kvar).

## 3. Filer och logik

### `app/src/components/StationComposeSheet.tsx`
- Vid mount, om `webglAvailable()`: `import('./Station3DSheet')` (eller chunkens nya export) en gång.
- Ersätt `<EquipmentIcon pieceId=… />` rad 202 och 273 med `<PieceThumb pieceId=… />`. `PieceThumb` visar `EquipmentIcon` tills bilden finns, sedan `<img class="equipment-icon equipment-thumb" alt="" aria-hidden>`. Samma storlek 64×44, så inget hoppar.
- Registrera varje miniatyr hos en `IntersectionObserver` (`root` = bladets scrollande element, `rootMargin: 100px`). När den syns och inte finns i cachen: lägg id i kön.
- Vid avmontering: koppla bort observatören och töm kön; renderaren släpps.

### `app/src/components/HallBoard.tsx`
- `StationComposeSheet` (rad 894) öppnas ovanpå `ActivityDetail` (rad 880), som har en levande inbäddad 3D-ruta. Skicka `composeOpen` till detaljen, t.ex. `covered={composeOpen}`.

### `app/src/components/ActivityDetail.tsx`
- Ny valfri prop `covered`. När `covered`: rendera den tomma `.view3d-inline` med samma höjd i stället för `InlineStation3D` (som när `full`), så rutans kontext släpps innan renderaren startar. När bygget stängs mountas rutan igen (kameran börjar om, `.glb` ur cachen).
- Ordning: React kör cleanup före nya effekter i samma commit. Kontrollera med instrumentering (checklistan), anta det inte.
- Admin (`AdminBankForm`) och eget formulär: där finns ingen 3D-ruta under, ingen ändring behövs utöver `StationComposeSheet`.

### `app/src/App.css` eller `export.css`
- `.equipment-thumb` ärver `.equipment-icon` (64×44, radie 8 px), `object-fit: contain`. Inga andra layoutändringar.

### `app/src/data/blockMeta.ts`
- Rad 97: `SLICE_NUMBER = '77'`. Inga nya texter med ★.

## 4. Tester (F1)

- `feedback.test.ts` rad 25 (`'Version: Slice 76'`), 45 (`'76'`), 46 (`… Slice 76`)
- `clubTemplates.test.ts` rad 316 (`… Slice 76`)
- `station3d.test.ts` rad 12 (`describe('station3d (Slice 76)'`), 14 och 15 (`'76'`, `?v=76`)
- Nytt rent test: kön i `thumbnails.ts` utan WebGL (injicera en falsk renderare): ids ritas en gång var, i köordning, cache träff ritas inte om, `null` från `loadModel` ger `box`.
- Befintliga 374 tester gröna. `pick-smokes d341384 <head>` styr.

## 5. Bygg och PR

- `npm run build`, `npm run lint`, `bun test src` gröna. Bygg också med `VITE_BASE=/`.
- Rapportera ingång gzip mot `d341384`, 3D-chunk gzip, tid från öppnat stationsbygge till sista synliga miniatyr (390×844, 4× CPU), och högsta antal levande kontexter.
- Gren `slice-77-code`, PR mot main med `SLICE77-SHIPPED.md`. Ingen merge.

## Filer som rörs (förväntat)

- `app/src/components/StationComposeSheet.tsx`, `app/src/components/HallBoard.tsx`, `app/src/components/ActivityDetail.tsx`
- `app/src/components/Station3DSheet.tsx` (export) och/eller ny `app/src/lib/station3d/thumbnails.ts`
- ny `app/src/components/PieceThumb.tsx` (liten, i ingången)
- `app/src/data/blockMeta.ts`, `app/src/App.css` eller `app/src/export.css`
- `app/src/lib/feedback.test.ts`, `app/src/lib/clubTemplates.test.ts`, `app/src/lib/station3d/station3d.test.ts`
- `verify-traningsplaneraren/features/hall-redigera-redskap.md`
- `SLICE77-SHIPPED.md`

Rör inte: `ForradslistaSheet.tsx`, `ClubEquipmentAdmin.tsx`, `equipmentMark.tsx`, `StationSketch.tsx`, `HallChip.tsx`, `RunPass.tsx`, `PassPrint.tsx`, `SharePass.tsx`, `lib/station3d/{loadModel,modelUrl,placement,placeholders}.ts`, `equipmentPieces.ts`, `app/public/models/`, `package.json`. Ingen SQL.

## Avvisat (byggs inte, om ★ låses)

A2, A3, A4, B2, B3, C2, C3, D2, D3, E2, E3, F2.
