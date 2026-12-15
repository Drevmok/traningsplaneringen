# Hallöversikt + Redigera redskap

**What:** Place Teknik stations on hall; compose equipment via **Redigera redskap** only (hall detail entry).

**Reach:** Pass with Teknik items → Hallöversikt → marker → Redigera redskap.

**Drive:**
1. Place or select a Teknik station marker.  
2. Open **Redigera redskap**; change recipe; exercise **Klar** (save) and dirty **Stäng** paths per current slice locks (in-sheet confirm, no `window.confirm`).  
3. Edit canvas: remove control ≥44×44; ett tryck öppnar detaljvyn, en dragning flyttar (one tap opens detail, a drag moves the marker; Slice 48 C1 pointer drag, 6 px threshold, Esc cancels; drag to the tray unplaces); no remove on Golvklart.  
4. Selective förslag / Använd alla förslag when those slices are in build.

**Prove:** Composition saves only via Klar; dirty Stäng matches locked copy; canvas remove edit-only; standing locks intact (Teknik-only placements; no Passbyggaren compose entry; fixed library).

**Slice 48 — station order (edit mode):**
1. Hallöversikt → **Ändra stationer** opens the station list (handle, rank number, name, ↑ ↓, **Ta bort**); **Klar** (or Esc) closes it and returns focus to «Ändra stationer».
2. Reorder by handle drag (touch: only the handle drags, the rest of the row scrolls; mouse on desktop the same) and by ↑ ↓; a drop line shows the target. Markers keep their positions; numbers on markers, Golvklart and Passbyggaren's Teknik block follow the new order.
3. **Ta bort** removes the station from the pass and hall; «Borttagen · Ångra» shows ~5 s; Ångra restores item, order and placement exactly. A new edit or a marker drag ends the toast.
4. **Lägg till station** opens «Lägg till övning» filtered to Teknik (filter locked); choosing closes the sheet, the new station is last and placed on a free spot without moving others.
5. Outside edit mode «Ta bort från hall» (chip ×) lifts the marker only.
**Prove:** no placement lost across reorder/add/remove/undo/reload, including old Blå/Vit passes made on main with hand placements.

**Slice 49:** one «Använd alla förslag» in the toolbar, only when ≥1 station has an unsaved förslag; the saknar row has no button; no «Inga förslag att spara». After Planera pass: no saknar row and no button.

**Stabila väljare** (Slice 50; roll + synlig svensk etikett först, sedan aria/id/klass som smokes redan använder; inga `data-testid`)

| Vad | Väljare | Källa |
|---|---|---|
| Hallöversikt | `.hall-board` | `App.css`, `components/HallBoard.tsx` |
| Hallytan | `.hall-canvas` | `App.css`, `components/HallBoard.tsx` |
| Redskapschip | `.hall-chip--canvas` | `App.css` |
| Saknas-banner | `.hall-saknar-banner` | `App.css`, `components/HallBoard.tsx` |
| Knapp «Redigera redskap» | `role=button «Redigera redskap»` | `components/ActivityDetail.tsx`, `data/blockMeta.ts` |
| Passinfo i hallen | `.hall-session-meta` | `App.css`, `components/HallBoard.tsx` |

**Slice 56:** Lägg till i Teknik (Biblioteket eller «Lägg till station») kör `applyAllSuggestedStationEquipment` på hela passet → ingen saknar-rad för nya stationen; rensad `[]` och egen lista står kvar. Tillägg i andra block ändrar inga redskap. Starta från mall utan tillägg: saknar-raden syns som förut.

**Slice 57:** Oförändrad. **Ingen** knapp «Ställ upp stationen», inget skissblad här. Ändrar ledaren redskap för passet ritas heuristiken (E1); «Använd förslag» → receptets layout igen.

**Slice 68 (C1 D2):** when the club has filled «Föreningens redskap», Redigera redskap marks missing pieces and Bygg hallen (screen + print) shows «Föreningen saknar: …» under the station’s redskap; the library is not filtered and no replacement is suggested.

**Slice 71 (A1 B1 C1 D1 E1 F1):** in Redigera redskap the status row «Föreningen saknar: …» is `#a50` like Bygg hallen (`.modal p.club-missing` beats `.modal p`); the recipe-row label is not coloured. A missing library button keeps its text and has `aria-label` «Lägg till X. Föreningen saknar X» (still clickable); an available one keeps «Lägg till X».

**Slice 74–76 (3D):** Stationsdetaljen (inte i Golvklart) visar sedan Slice 76 en 3D-ruta direkt (`.view3d-inline`, fast höjd 240/180 px) i stället för skissen när stationen har ett känt redskap och WebGL finns; knapparna «Fullskärm» och «Återställ vy» ligger under rutan. Sidled svepning vrider (canvas `touch-action: pan-y`, fast lutning, ingen zoom), lodrät svepning skrollar bladet. «Fullskärm» öppnar bladet «3D-vy» (`.view3d-sheet`, zoom + fri lutning) och städar rutan först (högst ett WebGL-sammanhang). Lazy chunk `Station3DSheet-*` laddar bara behövda `models/<id>.glb?v=76`; saknad fil → grå låda («Visas som låda: …»); fel/ingen WebGL → skissen (+ «3D-vyn kunde inte laddas. Skissen visas i stället.» vid fel).

**Slice 77 (A1 B1 C1 D1 E1 F1):** Redigera redskap («Lägg till» och «Dina redskap», även «Välj redskap» i Admin och eget formulär) visar en statisk 3D-miniatyr per redskap (`img.equipment-icon.equipment-thumb`, 64×44, bild 128×88) i stället för ikonen. `PieceThumb` (ingången) visar `EquipmentIcon` tills bilden finns; utan WebGL bara ikonen och ingen chunk. Bilderna ritas en i taget i ett dolt sammanhang i chunken (`requestThumb` i `Station3DSheet.tsx`, kö i `lib/station3d/thumbQueue.ts`), bara för rutor som syns (+100 px, IntersectionObserver), och cachas per id för sessionen (ingen omritning vid nytt öppnande). Sammanhanget släpps när kön är tom. Medan bygget är öppet ovanpå Hallöversikt-detaljen vilar detaljens 3D-ruta (`covered`): högst ett WebGL-sammanhang. Saknad/felaktig `.glb` → grå låda i miniatyren. Tryck gör som förut.
