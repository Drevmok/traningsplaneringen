# Slice 78 — Stationsredigerare i adminläge

**App:** Träningsplaneraren
**Status:** **UTKAST** (inte låst — Christoffer låser A–F via PO). Bas: main @ `2844096` (Slice 77, PR #92, live 2026-12-15, footer «Slice 77»). Gren: `slice-78-docs`.
**Uppdrag:** Andra av tre steg som Christoffer godkände 2026-12-15 06:29 (via PO), ordagrant: «Kör på med enskilda redskapsbilder i 3D och sedan en stations redigerare i admin läge som gör att man kan arrangera om stationer på ett enkelt sätt för att stationen skall bli så enkel som möjligt. Det hade också varit coolt att få till en hallöversikt som var helt i 3D så man kan se den fulla planeringen i detalj från en översiktsbild och därifrån enkelt kunna flytta runt på stationerna.» Ordning: (a) Slice 77 Shipped, **(b) Slice 78 stationsredigerare i adminläge**, (c) hallöversikt helt i 3D.
**Effort:** **M**. Inga nya beroenden, inga nya `.glb`, **ingen SQL**. Större slice: kräver Christoffers lås (`PROJECT.md`).

## Varför

Efter Slice 74–77 ser tränare varje Teknik-station i 3D, men i adminläge går det i dag bara att arrangera redskap i den platta 2,5D-skissen (`StationLayoutSheet`, Slice 57/58) — gömd fyra steg in via «Ändra i banken» → «Ställ upp stationen» → «Klar» → «Spara i banken». Admin kan inte se hur 3D-modellerna faktiskt hamnar förrän allt är sparat och detaljvyn öppnas igen.

En enkel 3D-stationsredigerare i adminläge gör att admin kan arrangera om redskapen direkt i 3D, se resultatet med en gång och spara utan omvägar — med noll ändringar i databasschemat.

## Kod i dag (main @ `2844096`, läst, ingenting byggt)

- **Datamodell (klar, ingen SQL behövs):** `exercises.default_station_layout` (JSONB, Slice 57/58) sparar redan `StationLayout` (`app/src/types.ts` rad 19–34): `{ v: 1, poses: [{ pieceId, x, z, yaw, y? }], surface?: { w, h } }`. `sanitizeStationLayout` (`app/src/data/stationLayout.ts` rad 73–101) tillåter valfri ändlig `yaw` (wrappad till `[-π, π]`), `x/z` i `[0, 1]` och `y` i 1/8-lager (`MAX_LAYERS = 8`).
- **3D-placering:** `layoutToPlacements` (`app/src/lib/station3d/placement.ts` rad 26–48) läser redan `StationLayout` och placerar alla 15 `.glb`-modeller i meter (`SCALE_X = 9.1`, `SCALE_Z = 3`, `LAYER_M = 0.25`, `rotY = Math.PI / 2 - yaw`).
- **Admin-skrivning:** `writeRow` (`app/src/lib/admin/bankWrite.ts` rad 37–62) uppdaterar en rad med optimistisk låsning på `updated_at` och tar redan `Partial<BankPatch>`, inkl. `default_station_layout`.
- **Nuvarande redigerare:** `StationLayoutSheet.tsx` (260 rader) är en 2,5D-SVG som öppnas från `AdminBankForm.tsx` (rad 203, 260–270) och `OwnActivityForm.tsx` (rad 163, 195). `AdminDetailPanel.tsx` (122 rader) saknar genväg till uppställning.
- **WebGL-skydd att komplettera:** `ActivityDetail.tsx` (rad 61, 172) har redan `covered?: boolean` (Slice 77), men bara `HallBoard.tsx` skickar den i dag. `AdminArea.tsx` (rad 118–136) och `SessionBuilder.tsx` (rad 666–699, 808–819) monterar `AdminBankForm` ovanpå `ActivityDetail` utan `covered`.

## Mätt baslinje (`2844096`)

- `npm run build` (`tsc -b && vite build`): grön
- `npm run lint` (`oxlint`): 0 fel (8 befintliga varningar)
- `cd app && bun test src`: **376 pass, 0 fail** (45 filer)
- `bun test tools/bank`: 19 pass, 5 skip (stand-in av), 2 befintliga fail i `export-seed.test.ts` (från tidigare main, utanför Slice 78)
- **Ingång (index-js + index-css, gzip):** `140 786 + 14 080 = 154 866 B` (budget Slice 78: **≤ +512 B gzip** → max `155 378 B`)
- **Lazy 3D-chunk (`Station3DSheet-*.js`, gzip):** `159 505 B` (budget Slice 78: **≤ 220 KB gzip**)
- **Lazy admin-chunks (gzip):** `AdminBankForm` 2 296 B · `AdminArea` 4 052 B · `AdminDetailPanel` 3 544 B

## Vad slicen gör (rekommenderade val ★)

1. **Två vägar i adminläge (A1):** Direktknapp **«Arrangera station»** i `AdminDetailPanel` på Teknik-stationer med redskap (öppnar redigeraren direkt och sparar bara `default_station_layout` via `saveLayout`), plus befintliga **«Ställ upp stationen»** inne i `AdminBankForm` (och «Saknar skiss»-kön i `AdminArea`).
2. **Direkt 3D-redigerare (B1):** Helblad (`AdminStationEditorSheet`) i den befintliga lazy 3D-chunken. Peka på ett redskap i 3D (eller på dess chip under rutan) för att markera det; dra redskapet längs golvet (raycast mot `y = 0`) för att flytta det; dra på tomt golv/bakgrund för att vrida kameran. Utan WebGL används befintliga 2,5D-`StationLayoutSheet` som reserv.
3. **Enkel kontrollrad (C1):** **Vrid 45°**, **Höjd + / Höjd −** (0–8 lager), **Ångra** (steg för steg) och **Ställ i rad** (återställer standardrad). Mjukt rutnätssnap (`0,02` i x/z) vid dragning så redskapen lätt hamnar rakt. Tangentbordsstöd på desktop.
4. **Samma datamodell, 0 SQL (D1):** Sparar i befintliga `StationLayout` v1 (`exercises.default_station_layout`). 3D-vyn i `ActivityDetail`, 2,5D-skissen (Golvklart, Delat pass, utskrift) och ovanifrån-miniatyren (Slice 72) följer med automatiskt.
5. **Max 1 WebGL-kontext och smal ingång (E1):** `AdminArea` och `SessionBuilder` skickar `covered` till `ActivityDetail` när redigeraren eller `AdminBankForm` är öppen. Redigeraren ligger i lazy 3D-chunken; ingång ≤ +512 B gzip, 3D-chunk ≤ 220 KB gzip.

## Utanför scope

- Ingen SQL-migrering eller ändring i Supabase-schemat.
- Ingen ändring av vilka redskap en station har i redigeraren (det sköts av «Redigera redskap» / `StationComposeSheet`).
- Ingen ändring i `OwnActivityForm` (egna övningar behåller `StationLayoutSheet`).
- Ingen hallöversikt i 3D (det är nästa steg, (c)).
- Ingen fri skalning, inga nya `.glb`-modeller, inga nya npm-paket.
- Rör inte låsta termer i `PROJECT.md`.

## Öppna val

Se `decisions.md` (A–F). Christoffers beslut behövs främst på **A**, **B** och **C**; **D–F** är tekniska rekommendationer.
