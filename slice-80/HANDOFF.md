# Slice 80 — HANDOFF (Byggare Bob)

**Status:** **UTKAST** — börja inte bygga förrän PO skickar byggkort efter Christoffers lås av A–F i `decisions.md`.  
**Bas:** main @ `c787532` (Slice 79, PR #96).  
**Antagna val nedan:** rekommendationerna **A1 B1 C1 D1 E1 F1** (justera om Christoffer låser annat).  
**SQL:** Ingen (0 SQL).

---

## 1. Mätt baslinje på `main @ c787532`

Uppmätt i ren worktree på `c787532`:

- `cd app && bun test src`: **389 pass, 0 fail** (48 filer).
- `cd app && npm run build` (`tsc -b && vite build`): **grön**.
- `cd app && npm run lint` (`oxlint`): **0 fel**, 8 befintliga varningar.
- `bun test tools/bank` (repo-roten): **19 pass, 2 fail, 5 skip**. Se avvikelser.
- Bundle:
  - Ingång JS `index-DjeO4cnW.js`: 478 630 B raw · 143,18 kB Vite gzip · **141 447 B** gz6.
  - Ingång CSS `index-DNuQYTHa.css`: 71 961 B raw · 14,30 kB Vite gzip · **14 250 B** gz6.
  - **Ingång totalt: 157,48 kB Vite gzip (155 697 B gz6).**
  - Lazy 3D-chunk `Station3DSheet-IXMgzwut.js`: 694 006 B raw · 176,19 kB Vite gzip · 174 076 B gz6 (Slice 80 rör den inte).
  - `session-B_-zcRi_.js`: 1 147 B gz6. `dist-DvjAMUvs.js` (Supabase): 54 445 B gz6.

**Budget Slice 80:** ingång ≤ **+512 B gzip** mot `c787532` → max **156 209 B gz6**.

---

## 2. Så fungerar det på `c787532` (verifierat)

### Delat pass
- `app/src/App.tsx:101–125` läser `#dela=` via `shareTokenFromHash` + `decodeShare` och sätter `shared`. `App.tsx:370–371` renderar `<SharePass session={shared} onSave={saveShared} onRun={openRunFromShare} />`. Ingen inloggning krävs.
- `app/src/lib/sharePass.ts:39–51` (`SharePass`-format `v: 1`): `title`, `notes`, `hallTemplateId`, `hallShowFlow`, `hallPlacements`, `blocks` med `stationEquipment` per station, `targetMinutes`, `own`. `shareToSession` (rad 92–132) bygger en `Session` med `id: 'shared'`. Allt Golvklart och Förrådslista behöver finns alltså redan i länken.
- `app/src/components/SharePass.tsx`:
  - Rad 17–21: props `session`, `onSave`, `onRun`.
  - Rad 47–80: knappraden `.share-actions`: «Kör passet» (primär), «Spara och kör», «Spara på den här enheten», «Skriv ut passet» (rad 73–75), «Till planeringen» (rad 77–79, `leave()` sätter `hash = ''`, rad 29–31).
  - Rad 82: `<HandoverCard>` («Till vikarien»).
  - Rad 111–123: `HallCanvas` med `hallMode="floor"` och tomma callbacks. Tryck på en markör gör inget här.
- `saveShared` (`App.tsx:271–283`) gör `adoptAsDraft(shared)` och kan ersätta ett eget utkast (via `ReplaceDraftConfirm`). Det är just det steget slicen tar bort för Golvklart/Förrådslista.

### Golvklart
- Golvklart är `HallBoard` i `hallMode === 'floor'` (`HallBoard.tsx:104–106`, `156`). `App.tsx:397` skickar `initialFloor={hallStartFloor}`, som sätts av «Spara och kör» (`App.tsx:274`).
- Props (`HallBoard.tsx:82–92`): `session`, `onChange`, `onBack`, `tips`, `onDismissTip`, `initialFloor?`, `onEnterGolvklart?`, `saveStatus?`.
- Golvlägets huvud (`HallBoard.tsx:559–617`): «Avsluta golvklart» (rad 562–568, `exitFloor` rad 397–401 sätter `hallMode = 'edit'`), «Bygg hallen» (rad 569–579), **Förrådslista** (rad 580–587), «Skriv ut passet» (rad 588–594), rubrik «Golvklart · N min», titel och hall.
- Golvklart visar alltid 2D: `showHall3d = !isFloor && …` (rad 157). Ingen WebGL-kontext.
- Tryck på markör i golvläge öppnar `ActivityDetail` (`HallBoard.tsx:756–760`). `ActivityDetail` får `readOnly` och `floor={isFloor}` (rad 940–953), och `floor` stänger av 3D (`pilot.ts:14–16`). **Men** `onEditEquipment` och `onUseSuggestedEquipment` skickas alltid (rad 950–951), så «Redigera redskap» och «Använd förslag» syns även i Golvklart och skriver via `persist` → `saveDraft` (rad 248–250, 440–450).
- **Skrivrisk:** effekten på rad 199–214 kör `pruneHallPlacements` och, om inga placeringar finns, `autoPlaceUnplaced`, och anropar `onChange` + `saveDraft`. Den körs även i golvläge. `HallBoard` kan alltså inte monteras på ett Delat pass utan ändring: den skulle skriva det delade passet som utkast på mottagarens enhet.
- «Byggd»-bockar i «Bygg hallen» ligger i `useState` (rad 143–145, 795–801), bara i minnet.
- `HallBoard` läser `useClubEquipment()` (rad 144) för «saknas i föreningen»-raden i «Bygg hallen». Det är en läsande GET som redan görs vid appladdning, ingen skrivning.

### Förrådslista
- `app/src/components/ForradslistaSheet.tsx:5–10`: props `rows`, `eligibleSuggestedCount`, `onClose`, `onPointAtApplyAll`. Ingen egen lagring, inga bockrutor, ingen Supabase.
- `HallBoard.tsx:188–193`: `forradRows = aggregateStationEquipment(listSessionItems(session))` (`equipmentPieces.ts:172`) och `eligibleSuggestedCount`. `HallBoard.tsx:969–976` renderar bladet; `onClose` sätter `forradOpen = false`.
- Tomt läge (rad 52–70): «Inga redskap summerade ännu.» plus antingen mjuk väg med «Använd alla förslag på hallen» (om `eligibleSuggestedCount ≥ 1`) eller hinten «Ange redskap på Teknik-stationerna. Tryck en markör och välj Redigera redskap.» Båda pekar på redigering.
- `ForradslistaSheet` importeras statiskt av `HallBoard` (rad 66), som importeras statiskt av `App.tsx` (rad 2). Allt ligger i ingången.

---

## 3. Byggplan (A1 B1 C1 D1 E1 F1)

### 3.1 `SharePass.tsx`
- Nytt state `guestView: 'none' | 'floor' | 'forrad'`, start `'none'`.
- I `.share-actions` efter «Skriv ut passet» (efter rad 76) och före «Till planeringen»:
  - `<button className="btn-secondary">` **Golvklart** (`UI.hallFloorReady`) → `setGuestView('floor')`.
  - `<button className="btn-secondary" aria-label={UI.forradslistaOpenAria}>` **Förrådslista** (`UI.forradslistaOpen`) → `setGuestView('forrad')`.
- `guestView === 'floor'`: rendera `<HallBoard sharedGuest session={session} initialFloor onChange={noop} onBack={() => setGuestView('none')} … />` i stället för Delat pass-innehållet (eller ovanpå, men bara en vy åt gången). `onBack` används inte i golvläget; «Avsluta golvklart» ska anropa den (se 3.2).
- `guestView === 'forrad'`: Delat pass visas kvar och `<ForradslistaSheet readOnly rows={aggregateStationEquipment(listSessionItems(session))} eligibleSuggestedCount={0} onClose={() => setGuestView('none')} onPointAtApplyAll={noop} />` ovanpå.
- `tips`: `HallBoard` kräver `tips` och `onDismissTip`. Skicka `loadCoachTips()` (bara läsning) och en tom `onDismissTip`. I gästläge skickas inga tips vidare till `ActivityDetail`.
- Hash ändras inte. `#dela=` ligger kvar hela tiden.

### 3.2 `HallBoard.tsx` — ny valfri prop `sharedGuest?: boolean` (D1)
- `sharedGuest = true`:
  1. Hoppa över effekten på rad 199–214 helt (`if (sharedGuest) return` först i effekten). Inga `saveDraft`, inga `onChange`.
  2. `exitFloor` anropar `onBack()` i stället för att gå till redigeringsläget. Etiketten «Avsluta golvklart» behålls.
  3. `ActivityDetail`: skicka inte `onEditEquipment`, `onUseSuggestedEquipment`, `tips` eller `onDismissTip`. Rendera inte `StationComposeSheet` (rad 956–967).
  4. `ForradslistaSheet`: skicka `readOnly`. `pointAtApplyAllFromForrad` (rad 477–480) blir oåtkomlig.
  5. «Bygg hallen» visas (B1 ★) eller döljs (B2). Bockarna är i minnet.
  6. `persist` ska inte kunna nås; inga drag, brickor eller «Ändra stationer» visas i golvläge (rad 821, 847).
- Utan `sharedGuest` är `HallBoard` oförändrad, inklusive Golvklart från Hallöversikt.

### 3.3 `ForradslistaSheet.tsx` — ny valfri prop `readOnly?: boolean`
- `readOnly = true` och tom lista: visa bara `UI.forradslistaEmpty`. Ingen hint om «Redigera redskap», ingen «Använd alla förslag på hallen».
- Utan propen oförändrad.

### 3.4 QM:s L4-städning — `verifier/smoke-map.json`
På `c787532` finns ingen av filerna i någon `paths`-lista, så en ändring i dem ger «HELA LOOPEN (… finns inte i smoke-map.json)» i `pick-smokes.mjs`. Lägg till exakt dessa sökvägar:

| Fil (verifierad sökväg) | Lägg till i `paths` för |
|---|---|
| `app/src/components/Hall3DView.tsx` | `slice-40-builder-smoke`, `slice-43-builder-smoke`, `slice-48-builder-smoke` |
| `app/src/lib/station3d/contextGuard.ts` | `slice-40-builder-smoke`, `slice-43-builder-smoke`, `slice-48-builder-smoke` |
| `app/src/lib/station3d/hall3dMath.ts` | `slice-40-builder-smoke`, `slice-43-builder-smoke`, `slice-48-builder-smoke` |

Motivering: alla tre öppnar Hallöversikt och växlar till 2D sedan Slice 79 (`slice-40` och `slice-48` fick 2D-klick i PR #96). `slice-48` körs alltid (liggande 844×390). Bara `verifier/smoke-map.json` ändras, inga smoke-skript.

Kontroll efter ändring: `PICK_FILES=$'app/src/components/Hall3DView.tsx\napp/src/lib/station3d/contextGuard.ts\napp/src/lib/station3d/hall3dMath.ts' node verifier/tools/pick-smokes.mjs c787532 HEAD` ska **inte** skriva «HELA LOOPEN» och ska lista `slice-40`, `slice-43` och `slice-48`.

Obs: `blockMeta.ts` ändras för `SLICE_NUMBER`, och den är delad kärna, så Slice 80-PR:en själv ger ändå «HELA LOOPEN». Det är väntat.

### 3.5 `SLICE_NUMBER` och tester
- `app/src/data/blockMeta.ts:97`: `'79'` → `'80'`.
- 79 → 80 i `app/src/lib/feedback.test.ts:25, 45, 46`, `app/src/lib/clubTemplates.test.ts:316`, `app/src/lib/station3d/station3d.test.ts:12, 14, 15`. (`station3d.test.ts:14–15` skickar `'79'` som `v` till `modelUrl`; uppdatera till `'80'`.)
- Nytt rent test i `app/src/lib/sharePass.test.ts`: koda ett pass med `hallPlacements` och `stationEquipment`, avkoda, och kontrollera att `aggregateStationEquipment(listSessionItems(s))` ger samma rader som före kodning och att `hallPlacements` är oförändrade.
- Inga nya `UI`-texter. Låsta termer **Delat pass**, **Golvklart**, **Förrådslista** oförändrade.

---

## 4. Utanför slicen

- **#3** Erfaren-varning + «Lättare» på Delat pass (nästa Approved-post).
- Spara eller redigera från Delat pass; «Spara på den här enheten» och «Spara och kör» oförändrade.
- 3D i Golvklart eller på Delat pass.
- Bockrutor i Förrådslista.
- Bakåtknappen i webbläsaren stänger inte Golvklart (C1).
- Övriga filer som saknas i `smoke-map.json` (t.ex. `Station3DSheet.tsx`, `station3d/loadModel.ts`, `webgl.ts`, `thumbQueue.ts`, `HandoverCard.tsx`) ingår inte i QM:s L4 och lämnas.

---

## 5. Avvikelser noterade på `main @ c787532`

- `bun test tools/bank`: 2 fail i `export-seed --chunked` («committed parts equal a fresh run…» och «single-file output is unchanged…»). Den committade `tools/bank/out/` saknar «Medan du väntar»-raderna som en färsk körning skriver. Inte rört; utanför Slice 80.
- `slice-78/` står kvar som **UTKAST** trots att Slice 78 är Shipped. `slice-79/README.md`, `HANDOFF.md` och `verification-checklist.md` står som UTKAST medan `slice-79/decisions.md` är LÅST. Lämnade orörda enligt regeln om gamla packar.
- `smoke-map.json` saknar många `app/src`-filer (bl.a. alla `station3d/*` utom de tre i L4). Bara de tre L4-filerna tas med här.
