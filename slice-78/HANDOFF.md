# Slice 78 — HANDOFF (Byggare Bob)

**Status:** **UTKAST** — börja inte bygga förrän PO skickar byggkort efter Christoffers lås av A–F i `decisions.md`.
**Bas:** main @ `2844096` (Slice 77, PR #92).
**Antagna val nedan:** rekommendationerna **A1 B1 C1 D1 E1 F1** (justera om Christoffer låser annat).

---

## 1. Datamodell (ingen SQL)

Allt sparas i befintliga `exercises.default_station_layout` som `StationLayout` v1 (`app/src/types.ts` rad 19–34):
```ts
{ v: 1, poses: [{ pieceId, x, z, yaw, y? }], surface?: { w, h } }
```
- `x, z ∈ [0, 1]`, `yaw ∈ [-π, π]` via `normalizeYaw`, `y` i steg om `1 / MAX_LAYERS` (`1/8`, utelämnas när `0`).
- Bevara ev. befintlig `surface` när man bara flyttar/vrider/höjer redskap (om inte «Ställ i rad» trycks, då `doneLayout` returnerar `undefined`).
- Direktsparning från `AdminDetailPanel` anropar ny enradsexport i `app/src/lib/admin/bankWrite.ts`:
  ```ts
  export const saveLayout = (entry: AdminEntry, layout: StationLayout | null) =>
    writeRow(entry, { default_station_layout: layout })
  ```
  Detta använder befintlig `updated_at`-spärr, konflikt-omläsning (`refreshAdminRow`), offline-skydd och `loadAdminBank()`, och rör inte `status`, `tags`, `needs_coach_review` eller `updated_by`.

---

## 2. Ren geometri och redigerarlogik (testbar utan WebGL)

Ny ren modul: `app/src/lib/station3d/editorMath.ts` + test `app/src/lib/station3d/editorMath.test.ts`.

Konstanter importeras från `placement.ts` (`SCALE_X = 9.1`, `SCALE_Z = 3`) och `stationLayout.ts` (`MAX_LAYERS = 8`, `normalizeYaw`).

- **`SNAP_STEP = 0.02`** (≈ 18 cm i X, 6 cm i Z).
- **`worldToPose(worldX: number, worldZ: number, snap = true): { x: number; z: number }`:**
  - Invers av `layoutToPlacements` (`placement.ts` rad 34–36):
    - `rawX = worldX / SCALE_X + 0.5`
    - `rawZ = -worldZ / SCALE_Z`
  - Kläms till `[0, 1]`. När `snap`: avrunda till närmaste `SNAP_STEP` (t.ex. `Math.round(v / SNAP_STEP) * SNAP_STEP`, avrundat till 3 decimaler så JSON hålls ren).
- **`rotatePose(pose: StationPose, stepRad = Math.PI / 4): StationPose`:** returnerar kopia med `yaw: normalizeYaw(pose.yaw + stepRad)`.
- **`liftPose(pose: StationPose, delta: 1 | -1): StationPose`:** samma regel som `StationLayoutSheet.tsx` rad 88–95 (klämd `0..MAX_LAYERS`, `y` utelämnas när `0`).
- **`nudgePose(pose: StationPose, dx: number, dz: number): StationPose`:** flyttar i steg om `SNAP_STEP`, klämd `[0, 1]` (för tangentbordspilar).
- **Ångra-stack:** enkel ren hjälpare (t.ex. max 30 steg, `pushHistory` / `popHistory`) — pusha bara när ett drag avslutas (eller före knapptryck Vrid/Höjd/Ställ i rad) så ett helt fingerdrag ångras i ett tryck, inte pixel för pixel.

---

## 3. Filer att ändra eller lägga till

### `app/src/components/Station3DSheet.tsx` (befintlig lazy 3D-chunk)
Exportera ny komponent `AdminStationEditorSheet` i samma modul (undvik ny chunk och undvik statisk `blockMeta`-import — skicka `ui: typeof UI` och `v: string` som props, precis som rad 194 i `Station3DSheet.tsx` redan kommenterar).

**Props:**
- `slots: readonly StationEquipmentSlot[]`
- `initialLayout?: StationLayout`
- `title: string` (stationsnamnet i rubrik/aria)
- `ui: typeof UI`
- `v: string`
- `mode: 'direct' | 'form'` (`'direct'` visar «Spara i banken» och hanterar `saving`/`error`/`offline`; `'form'` visar «Klar» och skickar tillbaka `StationLayout | undefined` till `AdminBankForm`)
- `saving?: boolean`, `error?: 'conflict' | 'failed' | 'offline' | null`, `online?: boolean`
- `onDone: (layout?: StationLayout) => void`
- `onClose: () => void`

**3D-scen och peklogik:**
- Återanvänd scen-uppsättning (ljus, kamera, golv, `loadModel`, `pieceSize`, grå låda vid saknad `.glb`, `ResizeObserver`, `webglcontextlost`, full `dispose()` + `forceContextLoss()` vid unmount) — **max 1 WebGL-kontext**.
- **Golvreferens:** tydlig, diskret golvplatta med svag kant och riktning (ansats till vänster → landning till höger) så admin direkt känner igen orienteringen.
- **Markering:** håll en `Map<number, Object3D>` (pose-index → grupp). Runt markerat redskap visas en enkel markeringsring/ram på golvet (eget mesh som följer `x, z`).
- **Peka & dra på golvet:**
  - `Raycaster` från `pointerdown` mot redskapens meshar.
  - Träff på ett redskap: markera dess index, pausa `OrbitControls` (`controls.enabled = false`), spara dragets startläge för Ångra, och vid `pointermove` skär strålen mot golvplanet `Plane(new Vector3(0, 1, 0), 0)` → `worldToPose(hit.x, hit.z)` → uppdatera mesh-position direkt och rendera (ingen full scen-ombyggnad vid varje move!).
  - Vid `pointerup`/`pointercancel`: aktivera `controls.enabled = true` och synka till React-state (så Ångra/Klar vet läget).
  - Träff på tomt golv/bakgrund: låt `OrbitControls` rotera/zooma kameran som vanligt.
  - Håll `canvas.style.touchAction = 'none'` inne i redigeraren (helbladet har egen `useBodyScrollLock(true)`), så fingerdrag på mobil aldrig råkar skrolla sidan.
- **UI under 3D-rutan (kompakt för 390×844):**
  1. **Redskapschips** (horisontell/brytande rad, t.ex. «1. Satsbräda», «2. Plint», «3. Madrass»): tryck markerar redskapet i 3D — viktigt när två redskap står tätt eller på varandra.
  2. **Kontrollrad för markerat redskap:** `Vrid 45°` · `Höjd +` · `Höjd −` (visar `Lager N` när > 0) · `Ångra` (disabled när tom) · `Ställ i rad` · `Återställ vy`.
  3. **Åtgärdsrad:** `Avbryt` + `Spara i banken` (i `direct`-läge, disabled om offline/saving/oförändrad) eller `Klar` (i `form`-läge). Vid `conflict`/`failed`/`offline` i `direct`-läge: visa `role="alert"` med befintliga `UI.adminSaveConflict` / `UI.adminSaveFailed` / `UI.adminOffline`.
- **Tangentbord (tillgänglighet på desktop):** på canvas/redigerargruppen: piltangenter flyttar valt redskap (`nudgePose`), `R` vrider 45°, `PageUp`/`PageDown` höjd, `Tab` byter markerat redskap via chip-raden.
- **Reserv:** om `!webglAvailable()` eller om `WebGLRenderer` kastar/tappar kontext, rendera befintliga `StationLayoutSheet` i stället (admin låses aldrig ute).

### `app/src/lib/admin/bankWrite.ts`
- Lägg till rad 70: `export const saveLayout = (entry: AdminEntry, layout: StationLayout | null) => writeRow(entry, { default_station_layout: layout })`.
- Lägg till ett litet test i `app/src/lib/admin/bankWrite.test.ts` som bekräftar att `saveLayout` bara skickar `default_station_layout` (inte `status`, `tags` eller `needs_coach_review`).

### `app/src/components/AdminDetailPanel.tsx`
- Ny valfri prop `onArrange?: () => void`.
- Visa knappen **«Arrangera station»** (`UI.adminArrangeStation`) när `onArrange` finns och raden är en Teknik-station med minst 1 redskap (`entry.activity.blockType === 'techniques' && (entry.activity.defaultStationEquipment?.length ?? 0) > 0`).

### `app/src/components/AdminBankForm.tsx`
- När `placing === true` (rad 260–270): om `webglAvailable()`, ladda lazy `import('./Station3DSheet')` och rendera `AdminStationEditorSheet` i `mode="form"`; annars (eller om chunken faller) rendera befintliga `StationLayoutSheet`.
- Vid `onDone(layout)`: samma `set('layout', layout); setPlacing(false)` som i dag.

### `app/src/components/AdminArea.tsx` och `app/src/components/SessionBuilder.tsx`
- **Viktigt (WebGL-regel E1):**
  - `AdminArea.tsx` (rad 118): skicka `covered={form !== null || arrangeId !== null}` till `ActivityDetail`.
  - `SessionBuilder.tsx` (rad 666): skicka `covered={Boolean(bankEditId) || Boolean(arrangeId)}` till `ActivityDetail`.
- Koppla `onArrange={() => setArrangeId(id)}` till `AdminDetailPanel`.
- När `arrangeId` är satt: ladda lazy `AdminStationEditorSheet` i `mode="direct"` (eller `StationLayoutSheet` om WebGL saknas). Vid «Spara i banken»: anropa `saveLayout(entry, layout ?? null)`; vid `'ok'` stäng redigeraren och visa toast (`UI.adminSaved`); vid `'conflict'`/`'failed'`/`'offline'` håll redigeraren öppen med feltext.
- **Obs om bundlestorlek i `SessionBuilder.tsx`:** lägg inte till ny statisk kod i ingången i onödan — `AdminDetailPanel` och `AdminBankForm` är redan lazy, och `Station3DSheet` importeras redan dynamiskt i `ActivityDetail`.

### `app/src/data/blockMeta.ts`
- Rad 97: `export const SLICE_NUMBER = '78'`.
- Lägg till korta svenska texter (inga nya termer som krockar med låsta termer i `PROJECT.md`):
  - `adminArrangeStation: 'Arrangera station'`
  - `stationEditorTitle: 'Arrangera station'`
  - `stationEditorHint: 'Tryck på ett redskap och dra för att flytta. Dra bredvid för att vrida vyn.'`
  - `stationEditorRotate45: 'Vrid 45°'`
  - `stationEditorUndo: 'Ångra'`

### `app/src/App.css`
- Kompakt layout för `.station-editor-sheet`, `.station-editor-canvas` (t.ex. `height: min(48dvh, 360px)` på mobil så chips + kontroller + knappar ryms utan krångel), `.station-editor-chips` och `.station-editor-controls`.

### Footer-tester att uppdatera (77 → 78)
- `app/src/lib/feedback.test.ts` (rad 25, 45, 46)
- `app/src/lib/clubTemplates.test.ts` (rad 316)
- `app/src/lib/station3d/station3d.test.ts` (rad 12, 14, 15)

---

## 4. Budgetar och gränser

- **Ingång (index-js + index-css, gzip):** ≤ **+512 B** mot `2844096` (`154 866 B` → max `155 378 B`).
- **Lazy 3D-chunk (`Station3DSheet-*.js`, gzip):** ≤ **220 KB** (`225 280 B`, i dag `159 505 B`).
- **WebGL-kontexter:** aldrig fler än **1** samtidig kontext, och **0** levande kontexter efter att redigeraren och detaljen stängts.
- **SQL:** 0 filer, 0 schemaändringar.
- **Beroenden / modeller:** 0 ändringar i `package.json`, 0 ändringar i `public/models/`.
- **Låsta termer (`PROJECT.md`):** orörda.
