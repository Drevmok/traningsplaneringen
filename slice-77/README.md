# Slice 77 — 3D-bild per enskilt redskap

**App:** Träningsplaneraren
**Status:** **LÅST** A1 B1 C1 D1 E1 F1 (Christoffer valde A1 och B1 själv 2026-12-15; C1–F1 enligt ★, valt av PO, se `decisions.md`). Bas: main @ `d341384` (Slice 76 + fix M1+M2, PR #89 `2f5e3c1` och PR #90, live 2026-12-13, footer «Slice 76»). Gren: `slice-77-docs`.
**Uppdrag:** Första av tre steg som Christoffer godkände 2026-12-15 06:29 (via PO), ordagrant: «Kör på med enskilda redskapsbilder i 3D och sedan en stations redigerare i admin läge som gör att man kan arrangera om stationer på ett enkelt sätt för att stationen skall bli så enkel som möjligt. Det hade också varit coolt att få till en hallöversikt som var helt i 3D så man kan se den fulla planeringen i detalj från en översiktsbild och därifrån enkelt kunna flytta runt på stationerna.» Ordning: (a) Slice 77 3D-bild per redskap, (b) stationsredigerare i adminläge, (c) hallöversikt helt i 3D.
**Effort:** **M**. Inga nya beroenden, inga nya `.glb`, ingen SQL. Större slice: kräver Christoffers lås (PROJECT.md).

## Varför

3D finns i dag bara för hela stationen. Den som bygger en station väljer redskap ur ett rutnät med små 2,5D-ikoner. En 3D-bild per redskap gör att en ny ledare känner igen redskapet direkt, och återanvänder de 15 modeller som redan finns.

## Kod i dag (main @ `d341384`, läst, ingenting byggt)

- `app/public/models/`: 15 `.glb`, 203 020 B totalt. `lib/station3d/pilot.ts`: `hasModelGlb` = `isKnownPieceId` (alla 15). `loadModel.ts` cachar per URL och ger `null` vid fel (grå låda). `modelUrl` lägger på `?v=SLICE_NUMBER`.
- Lazy chunk: `ActivityDetail.tsx` rad 119 `import('./Station3DSheet')`, startas bara när `showInline3d` är sant (rad 114). `Station3DSheet.tsx` (290 rader) har den delade scenen `StationViewer` (variant `inline` | `full`) och exporterar `InlineStation3D` + default-bladet. En kontext per mount; cleanup rad 172–179 släpper den (`forceContextLoss`).
- `webglAvailable()` i `pilot.ts`: en testkontext, memorerad, släpps direkt.
- Ett sammanhang åt gången (Slice 76 E1): detaljens ruta avmonteras medan «Fullskärm»-bladet är öppet.
- **Redskapslistor med ikon** (`EquipmentIcon` i `equipmentMark.tsx`, 64×44 px):
  - `StationComposeSheet.tsx`: stationsbygget **Redigera redskap** (Hallöversikt-detaljen, `HallBoard.tsx` rad 895). Listan «Dina redskap» rad 202 och rutnätet «Lägg till» med alla 15 redskap rad 273. Samma blad används som «Välj redskap» i `AdminBankForm.tsx` (rad 272) och `OwnActivityForm.tsx` (rad 207).
  - `ActivityDetail.tsx`: sektionen «Redskap» rad 282 (förslag) och 307 (sparade).
  - `AdminBankForm.tsx` rad 194 och `OwnActivityForm.tsx` rad 148: små chip (28×22 px).
- **Utan ikon:** `ForradslistaSheet.tsx` (Förrådslista, bara text) och `ClubEquipmentAdmin.tsx` (Admin, «Föreningens redskap», kryssrutor).
- **Viktigt:** `StationComposeSheet` öppnas *ovanpå* Hallöversikt-detaljen, som ligger kvar monterad med sin inbäddade 3D-ruta (`HallBoard.tsx` rad 880–905). En egen 3D-kontext i väljaren blir då den andra.
- Bundle, färsk build av `d341384` (`gzip -9`): ingång 154 124 B (index-js 140 156 + css 13 968), 3D-chunk `Station3DSheet-*.js` 158 170 B (tak 220 KB). `index-*.js` innehåller inte `WebGLRenderer`.
- `bun test src`: 374 pass / 0 fail.

## Scope (★)

- En statisk 3D-miniatyr per redskap i stationsbygget `StationComposeSheet` («Lägg till» och «Dina redskap»), inklusive «Välj redskap» i Admin och eget formulär.
- Miniatyrerna ritas i tur och ordning i **ett** delat sammanhang utanför skärmen och sparas som bild per id för sessionen. I listan visas bara `<img>`, ingen canvas.
- Medan stationsbygget är öppet ovanpå detaljen vilar detaljens 3D-ruta: aldrig mer än ett sammanhang.
- Reserv: dagens `EquipmentIcon` när WebGL saknas; grå låda när en `.glb` saknas eller är felaktig.
- `SLICE_NUMBER = '77'`. Ingen SQL.

## Ej scope

- Stationsredigerare i adminläge (b) och hallöversikt i 3D (c): egna slices efter den här.
- Exakta hallmått för verkliga proportioner: Parked.
- Förrådslista, detaljens «Redskap», Golvklart, Delat pass, utskrift, Kör passet: oförändrade (★ A1).
- Inga nya `.glb`, ingen ändring av `.glb`-kontraktet, `StationLayout`, `Session` eller delningsformatet. Ingen hall-CAD.

## Mikrotext (sv)

Inga nya texter med ★. Miniatyren är dekorativ (`alt=""`), namnet står bredvid.

| Nyckel | Text | Not |
|---|---|---|
| `piece3dTitle` | 3D-vy | bara B2, bladets rubrik = redskapets namn |

## A–F (★ = Docs förslag)

De riktiga valen för Christoffer är **A** och **B**. C–F är tekniska: ta ★ om inget talar emot. Se `decisions.md`.

- **A** Var: ★ A1 stationsbygget `StationComposeSheet`.
- **B** Hur: ★ B1 statisk miniatyr, tryck gör som i dag.
- **C** Reserv: ★ C1 ikonen utan WebGL, grå låda vid saknad `.glb`.
- **D** Prestanda: ★ D1 ett sammanhang, kö med IntersectionObserver, inget 3D på startsidan.
- **E** Storlek: ★ E1 ingång ≤ +512 B, 3D-chunk ≤ 220 KB gzip.
- **F** Tester och footer: ★ F1 `SLICE_NUMBER = '77'`, bara berörda tester.

## Avvikelser mot kortet och repot

1. Backloggen på main sa fortfarande att Slice 76 är «Approved … väntar på lås» (6 ställen). PR #89 mergade paketet men uppdaterade inte status. Rättat till Shipped här.
2. Det fanns ingen post om exakta hallmått i backloggen. En rad är tillagd under Parked.
3. `slice-73/`, `slice-74/` och `slice-76/` säger **LÅST**, inte SHIPPED. `slice-75/` finns inte. Rörs inte här (inte på kortet).
4. Kortet nämner «Förrådet». I appen heter ytan **Förrådslista** (`ForradslistaSheet`), och den har inga ikoner i dag.
