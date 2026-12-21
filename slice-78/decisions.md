# Slice 78 — Beslut (A–F)

**Status:** **UTKAST** — inte låst. Christoffer låser via PO innan Byggare Bob får byggkort.
**Bas:** main @ `2844096` (Slice 77).

## Vilka val behöver Christoffer?

| Val | Fråga | Behöver Christoffer? | Rekommendation |
|---|---|---|---|
| **A** | Var redigeraren öppnas i adminläge | **Ja** (arbetsflöde) | **A1 ★** Direkt i stationsdetaljen + inne i «Ändra i banken» |
| **B** | Hur man arrangerar redskapen | **Ja** (känsla på mobil/dator) | **B1 ★** Direkt 3D-redigerare (peka + dra på golvet) |
| **C** | Vridningssteg och snabbhjälp | **Ja** (precision vs enkelhet) | **C1 ★** Vrid 45° + mjukt snap + Ångra + Ställ i rad |
| **D** | Datamodell och sparning | Teknisk rekommendation | **D1 ★** Befintliga `StationLayout` v1, 0 SQL |
| **E** | WebGL-kontext och storleksbudget | Teknisk rekommendation | **E1 ★** Max 1 kontext, i lazy 3D-chunk, ingång ≤ +512 B gzip |
| **F** | Tester och footer | Teknisk rekommendation | **F1 ★** `SLICE_NUMBER = '78'` + rena enhetstester + Verifier |

---

## A. Var redigeraren öppnas i adminläge (behöver Christoffer)
- **A1 ★** **Två vägar till samma redigerare:**
  1. Direktknapp **«Arrangera station»** i `AdminDetailPanel` på varje Teknik-station med redskap (i både Passbyggaren och Admin). Sparar direkt till banken (`default_station_layout`) utan att öppna hela `AdminBankForm`.
  2. Befintliga **«Ställ upp stationen»** inne i `AdminBankForm` (och «Saknar skiss»-kön i `AdminArea`) öppnar samma redigerare och lämnar tillbaka layouten till formuläret vid «Klar».
  Egna övningar (`OwnActivityForm`) lämnas orörda med dagens 2,5D-`StationLayoutSheet`.
  *Varför ★:* Gör det faktiskt enkelt (2 steg i stället för 4) att rätta till en stations uppställning.
- **A2** Bara inne i `AdminBankForm` (ingen direktknapp i `AdminDetailPanel`). Minsta koden, men admin måste alltid gå via «Ändra i banken» → «Ställ upp stationen» → «Klar» → «Spara i banken».
- **A3** Ny egen «Stationsredigerare»-lista i `AdminArea`. Onödig ny vy när admin redan kan öppna valfri station i Passbyggaren eller Admin.

## B. Hur man arrangerar redskapen (behöver Christoffer)
- **B1 ★** **Direkt 3D-redigerare i eget helblad (`AdminStationEditorSheet`):**
  - Visar stationens riktiga 3D-modeller.
  - Tryck på ett redskap i 3D (eller på dess chip i raden under) → markeras med tydlig ring.
  - Dra markerat redskap längs golvet (raycast mot `y = 0`) för att flytta; dra på tomt golv/bakgrund för att vrida kameran som vanligt.
  - Kontrollrad under rutan: Vrid, Höjd +/−, Ångra, Ställ i rad.
  - Reserv utan WebGL: befintliga 2,5D-`StationLayoutSheet`.
  *Varför ★:* Du ser direkt hur 3D-stationen blir, och hela skärmhöjden på mobil (390×844) går till en enda tydlig vy.
- **B2** Delad vy: 3D-förhandsvisning överst + 2D-dra-yta underst. Lättare peklogik, men trångt på 390×844 mobil (två rutor slåss om höjden).
- **B3** Bara stegknappar (pilar), ingen dragning i 3D. Trögt när man vill möblera om hela stationen.

## C. Vridningssteg och snabbhjälp (behöver Christoffer)
- **C1 ★** **Vrid 45°** per tryck (8 riktningar, ryms direkt i `StationPose.yaw`), **mjukt rutnätssnap** (`0,02` i x/z vid dragning), **Ångra** (ett steg bakåt) och **Ställ i rad** (återställer rak standardrad).
  *Varför ★:* 45° räcker för sneda koner/mattor utan pillig vinkelratt, och rutnätssnap gör det lätt att rada upp redskap rakt.
- **C2** **Vrid 90°** per tryck (som dagens 2,5D-skiss). Enklare, men går inte att snedställa redskap.
- **C3** Fri vinkelratt (0–360°). Extra reglage och pilligt på mobil.

## D. Datamodell och sparning (teknisk rekommendation)
- **D1 ★** **Befintliga `StationLayout` v1 (`exercises.default_station_layout`), 0 SQL.** Samma `v: 1`, `poses` (`pieceId`, `x`, `z`, `yaw`, `y?`) och `surface?`. Befintlig `sanitizeStationLayout` och `layoutToPlacements` gäller rakt av — alla vyer (3D, 2,5D-skiss, Golvklart, Delat pass, utskrift, ovanifrån-mini) visar den sparade uppställningen direkt. Sparning sker via `writeRow` (`saveLayout`) med samma `updated_at`-lås, konflikt- och offlinehantering som övriga adminskrivningar.
- **D2** Nytt `v: 2`-format i meter och ny SQL-kolumn. Kräver SQL-migrering och bryter bakåtkompatibilitet. Avråds.

## E. WebGL-kontext, laddning och storlek (teknisk rekommendation)
- **E1 ★** **Max 1 WebGL-kontext samtidigt.** `AdminStationEditorSheet` läggs i den befintliga lazy 3D-chunken (`Station3DSheet`). `AdminArea` och `SessionBuilder` skickar `covered={true}` till `ActivityDetail` när redigeraren eller `AdminBankForm` är öppen ovanpå, så detaljens 3D-ruta släpper sin kontext innan redigeraren startar. Ingång (index-js + index-css) ≤ **+512 B gzip** mot `2844096` (154 866 B → max 155 378 B). 3D-chunk ≤ **220 KB gzip** (i dag 159 505 B).
- **E2** Egen lazy-chunk för redigeraren. Extra chunk utan vinst eftersom Three.js redan bor i 3D-chunken. Avråds.

## F. Verifiering och footer (teknisk rekommendation)
- **F1 ★** `SLICE_NUMBER = '78'` (`app/src/data/blockMeta.ts` rad 97). Footer-literaler 77 → 78 i `feedback.test.ts` (rad 25, 45, 46), `clubTemplates.test.ts` (rad 316) och `station3d.test.ts` (rad 12, 14, 15). Nya rena enhetstester i `app/src/lib/station3d/editorMath.test.ts` (ingen WebGL i `bun test`). Verifier kör headless Chromium i 390×844, 844×390 och 1280×800 mot lokal stand-in.
- **F2** Bara Verifier, inga nya enhetstester. Avråds.

## Låsrad

Om alla ★: «Ja, lås A1 B1 C1 D1 E1 F1».

Avvisas om ★ låses: A2, A3, B2, B3, C2, C3, D2, E2, F2.
