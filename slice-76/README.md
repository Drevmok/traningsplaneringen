# Slice 76 — Inbäddad 3D-vy i stationsdetaljen

**App:** Träningsplaneraren
**Status:** **LÅST** A1 B1 C1 D1 E1 F1 (PO:s byggkort 2026-12-13, Christoffers godkännande 11:09, se `decisions.md`). Bas: main @ `0716cd4` (Slice 75, PR #87, live 2026-12-13, footer «Slice 75»). Gren: `slice-76-docs`.
**Uppdrag:** Begärd via PO 2026-12-13 (kort 10:17): visa 3D direkt när man öppnar en station i `ActivityDetail`, i stället för 2,5D-skissen. Christoffer godkände och låste A1 B1 C1 D1 E1 F1 2026-12-13 11:09 (via PO:s byggkort, se `decisions.md`). Slice 74-godkännandet (2026-12-12 21:50, storleksundantag för 3D-delen) täcker inte den här slicen. Ingen ny storlekspost behövs: ingången ska ändå hålla +512 B.
**Effort:** **M**. Ingen ny beroende, inga nya `.glb`, ingen SQL. Större slice: kräver Christoffers lås i Docs-chatten (PROJECT.md).

## Varför

Sedan Slice 75 har alla 15 redskap en modell. Men 3D ligger bakom en knapp under skissen och ett andra blad: två tryck, och en ny ledare vet inte att knappen finns. Den som inte läser en 2,5D-skiss ser stationen direkt om 3D är det första som visas.

## Kod i dag (main @ `0716cd4`, läst, ingenting byggt)

- `ActivityDetail.tsx`: skissen rad 151 (`StationSketch` under rubrik och meta). Knappen «Visa i 3D» rad 152–166, villkor `!floor && hasPilotPiece(sketchSlots) && webglAvailable()`; `import('./Station3DSheet')` rad 158. Bladet renderas som portal rad 367–382.
- `ActivityDetail` är själv ett blad (`.modal.activity-detail`). ≤ 768 px: bottenblad, `max-height: min(92svh, 100%)`, `overflow: auto` (App.css rad 1307). Liggande (`max-height: 500px`): `max-height: calc(100svh - 16px)`, `overflow: auto` (rad 3125). Sidan scrollar alltså **inne i bladet**, och skissen sitter överst, där tummen börjar skrolla.
- Detaljen öppnas från Passbyggaren (`SessionBuilder.tsx` rad 666), Hallöversikt och Golvklart (`HallBoard.tsx` rad 880, `floor={isFloor}`) och Admin (`AdminArea.tsx` rad 118). `SharePass` öppnar ingen `ActivityDetail`.
- `Station3DSheet.tsx` (208 rader, lazy): scen, `OrbitControls` (`enablePan = false`), ritar bara vid ändring, `ResizeObserver`, `webglcontextlost`. Städning rad 168–177: `controls.dispose()`, dispose av egna geometrier och material, `renderer.dispose()`, `forceContextLoss()`. Canvas: `.view3d-canvas`, höjd `min(60svh, calc(100svh - 270px), 520px)`, `touch-action: none` (App.css rad 3213).
- `lib/station3d/pilot.ts` (i ingången): `hasModelGlb` = `isKnownPieceId` (alla 15), `hasPilotPiece`, `webglAvailable()` (testkontext som släpps direkt). Namnet «pilot» är kvar från Slice 74 och byts inte.
- `app/public/models/`: **15** `.glb`, 203 020 B totalt (Slice 74: 4, Slice 75: 11). `loadModel.ts` cachar per URL och klonar.
- Bundle (PR #87 mot `e8827ff`): ingång 153 882 B gzip, 3D-chunk 157 843 B gzip (≈154 KB, tak 220 KB). Slice 74 landade på +494 B av 512, så ingångens marginal är liten.
- `OrbitControls` (three 0.187.0) sätter inline `touch-action: none` i `connect()` (rad 507), så en CSS-klass räcker inte. Hjulet fångas bara när `enableZoom` är på (rad 1785).

## Scope (★)

- Station med minst ett känt redskap, WebGL finns och inte Golvklart (`!floor`): en **3D-ruta ersätter skissen** i `ActivityDetail`. Under rutan två knappar: «Fullskärm» och «Återställ vy».
- «Fullskärm» öppnar dagens blad «3D-vy» (`Station3DSheet`, zooma, Stäng). Ingen webbläsarens Fullscreen API.
- Skissen visas bara som reserv (ingen WebGL, chunken eller alla `.glb` misslyckas, kontext tappad).
- Rutan har fast höjd med luft ovanför och under. Vertikal svepning på telefon skrollar bladet (C).
- Ett aktivt WebGL-sammanhang åt gången. Inbäddad ruta städas innan fullskärmsbladet mountar (E).
- 3D-chunken laddas först när en station med redskap öppnas (D). `SLICE_NUMBER = '76'`. Ingen SQL.

## Ej scope

- Utskrift (`PassPrint`), Delat pass (`SharePass`, `HallChip`), Golvklart (även dess detalj), Kör passet och alla listor och översikter behåller skissen. Noll WebGL där.
- Ingen ny `.glb`, inga nya redskap, ingen ändring av `.glb`-kontraktet, `StationLayout`, `Session` eller delningsformatet.
- Ingen hall-CAD, ett märke per station gäller. Ingen redigering av layout i 3D, ingen AR, inga skuggor.
- `Station3DSheet`s scen, placering och kamera-passning ändras inte (utom att koden delas med den inbäddade rutan).

## Känd följd

Passbyggarens bankdetalj och Admin har också `!floor`. Första gången man öppnar en övning med redskap där hämtas 3D-chunken (≈154 KB gzip) och bara de `.glb` som behövs (≤ 28 KB råa styck, 203 KB för alla 15). Mobildata, inte prestanda: se B.

## Mikrotext (sv)

Låsta termer orörda. «redskap», inte «utrustning».

| Nyckel | Text | Not |
|---|---|---|
| `view3dFullscreen` | Fullskärm | ny |
| `view3dReset` | Återställ vy | finns |
| `view3dHintInline` | Dra sidled för att vrida. Fullskärm för att zooma. | ny (★ C1) |
| `view3dLoading` | Laddar 3D … | finns, visas i rutan medan chunken hämtas |
| `view3dFailed` | 3D-vyn kunde inte laddas. Skissen visas i stället. | finns, mjuk rad ovanför skissen |
| `view3dBoxes` | Visas som låda: {lista} | finns, under rutan |
| `view3dCanvasAria` | 3D-vy av stationen | finns |
| `view3dOpen` | Visa i 3D | ★ A1: tas bort. A2: kvar |
| `view3dSketch` | Visa skiss (2D) | bara A2 |

## A–F (★ = Docs förslag; låses av Christoffer)

De riktiga valen för Christoffer är **A**, **B** och **C**. D, E och F är tekniska: ta ★ om inget talar emot. Se `decisions.md`.

- **A** Skissen kvar som växel? ★ A1 nej, bara reserv.
- **B** Var 3D-rutan finns: ★ B1 i alla stationsdetaljer utom Golvklart.
- **C** Mobil-scroll: ★ C1 sidled vrider, lodrätt skrollar bladet.
- **D** Laddning och storlek: ★ D1 lazy, ingång ≤ +512 B, chunk ≤ 220 KB gzip.
- **E** Reserv och ett sammanhang: ★ E1 städa inbäddad före fullskärm.
- **F** Tester och footer: ★ F1 `SLICE_NUMBER = '76'`, bara berörda tester.

## Öppna frågor (besvaras vid lås)

1. **A:** ska skissen gå att växla tillbaka till (A2), eller bara vara reserv (A1 ★)?
2. **B:** 3D-ruta även i Passbyggarens bank och Admin (B1 ★), eller bara i Hallöversikt-detaljen (B2)?
3. **C:** sidled vrider och lodrätt skrollar (C1 ★), fri rotation i rutan (C2) eller låst tills man trycker (C3)?

## Avvikelser mot kortet och repot

1. Kortet av 10:17 hade inget ordagrant citat; godkännandet och låset kom 11:09 via PO:s byggkort (återgivet i sak, inte ordagrant).
2. `slice-75/` och `SLICE75-SHIPPED.md` finns inte på main. Slice 75 hade inget docs-pack. Rörs inte här.
3. `slice-74/` säger **LÅST** men inte SHIPPED, och `slice-73/` likaså. Rörs inte här.
4. Tak 220 KB gzip för 3D-chunken är oförändrat från Slice 74. Nuvarande 157 843 B ger ≈62 KB marginal.
