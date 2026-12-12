# Slice 74 — 3D-pilot för stationsbild (S8)

**App:** Träningsplaneraren
**Status:** **LÅST** A1 B1 C1 D1 E1 F1 (PO:s byggkort 2026-12-12 22:16, se `decisions.md`). Bas: main @ `7ec4cb8` (Slice 73 live, PR #84, footer «Slice 73»). Gren: `slice-74-docs`.
**Uppdrag:** Backlog S8 «3D-vy med Modellmakarns .glb per redskap». Godkänd av Christoffer 2026-12-12 21:50, via PO, ordagrant: «Kör på med essa data idag, så släpper 3D senare och godkänn storlek och kör på nu.»
**Det betyder (PO):** «3D senare»-låset från Slice 57 är släppt. Storleksundantag över +512 B gzip är godkänt **för 3D-delen**. Piloten gäller fyra redskap: `eq-kilmatta`, `eq-madrass`, `eq-satsbrada`, `eq-plint`.
**Effort:** **L**. Ny beroende (Three.js), nya filer, Modellmakarn levererar fyra `.glb`. Ingen SQL. Större slice: kräver Christoffers lås i Docs-chatten (PROJECT.md).

## Varför

En ny ledare som inte läser en 2,5D-skiss än ska kunna vrida stationen och se hur den står. Skissen (Slice 13, 57–59, 64, 72) är kvar som standard.

## Slice 57-låset (så som det står)

Slice 57 lästes: «Ja, lås A2 B1 C1 D1 E1 F1. OK över +512 B. SQL före merge. 3D senare.» F1 sa «ingen WebGL/Three.js» och svar 4 sa «3D-vyn blir en egen slice och läser samma layout». Båda gäller inte längre för **den här** slicen. 3D-vyn läser samma `StationLayout` som skissen.

## Kod i dag (main @ `7ec4cb8`, läst — ingenting byggt)

- Redskap: 15 fasta bitar i `data/equipmentPieces.ts`. De fyra pilot-id:na finns exakt så: `eq-kilmatta` Kilmatta, `eq-madrass` Madrass, `eq-satsbrada` Satsbräda, `eq-plint` Plint. Sketch-typ: `wedge`, `cushion`, `board`, `plint` (`equipmentMark.tsx`).
- `StationSketch` ritar sparad `StationLayout` (poser `x`, `z` 0–1, `yaw`, `y` 0–1 i 1/8 lager) eller värdet av `expand()`. Den används i `ActivityDetail`, `HallChip` (Golvklart, Delat pass, utskrift), `HallBoard`, `PassPrint` och `RunPass`. `layoutForStation()` väljer layout.
- Skissen är **inte skalenlig** (Madrass 78 enheter, Kilmatta 120). 3D använder verkliga mått och en grov skala för poserna. Se «Känd begränsning».
- Bygget: Vite 8, `base: /traningsplaneringen/`. `pages.yml` sätter `VITE_BASE` och kopierar `index.html` till `404.html`. En saknad fil på Pages ger därför **HTML med status 404**, inte en tom fil.
- `app/public/` har inga modeller i dag. Beroenden: react, react-dom, supabase-js. Ingen service worker.
- `SLICE_NUMBER = '73'` (`blockMeta.ts` rad 97).
- `verifier/tools/build-dists.sh` summerar **alla** js+css under `assets/` till TOTAL. En 3D-chunk hamnar då i TOTAL. Verifier rapporterar därför **ingång** (`index-*`) och **3D-chunk** var för sig. Se F.

## Scope (★)

- Knappen «Visa i 3D» under skissen i stationsdetaljen (`ActivityDetail`). Visas bara när stationen har minst ett pilot-redskap **och** webbläsaren har WebGL.
- Ett helskärmsblad «3D-vy»: rotera, zooma, Stäng, Återställ vy. Posernas layout följer sparad `StationLayout`; utan layout står redskapen i rad som i skissens redigerare.
- Pilot-redskap visas som `.glb`. Övriga redskap på stationen visas som grå lådor i grova mått, med en rad som säger vilka.
- Three.js och `.glb` laddas först när man trycker på knappen (dynamic `import()`).
- Fallback: skissen. Saknad `.glb`, ingen WebGL, chunken kan inte hämtas eller kontexten tappas → skissen finns kvar, ingen krasch.
- `.glb`-kontrakt för Modellmakarn: `glb-contract.md`. Sammanfattning nedan.
- `SLICE_NUMBER = '74'`. Ingen SQL.

## Ej scope

- Ingen hall-CAD. Ett märke per station gäller fortsatt. Ingen 3D i Hallöversikt, Golvklart, Delat pass, utskrift eller Kör passet.
- 2,5D-skissen blir inte ersatt. Den är standard och reserv.
- Inga nya redskap i `EQUIPMENT_PIECES`. Inga `.glb` för de 11 andra redskapen i den här slicen.
- Ingen redigering av layout i 3D. Ingen AR, inga skuggor, inga animationer.
- Ingen ändring av delningsformatet, `Session`, `StationLayout`-formatet eller banken.
- Ingen auto-ansats (de fyra kuddar som skissen lägger före trampett/satsbräda utan layout). 3D visar bara redskapen i listan.

## Känd begränsning

Skissens poser är inte skalenliga. Posernas `x` (0–1 över 608 skissenheter) översätts till meter med en fast skala (★ 1 enhet ≈ 1,5 cm, bredd ≈ 9 m). Några bank-layouter kan därför få redskap som överlappar något i 3D. Bob rapporterar vilka av de 11 layouterna från Slice 67 som överlappar mer än 0,2 m. Ingen kollisionslösning i piloten.

## `.glb`-kontrakt i korthet (full text: `glb-contract.md`)

| Id | Fil | Bredd X × höjd Y × längd Z (m) | Framåt +Z |
|---|---|---|---|
| `eq-kilmatta` | `app/public/models/eq-kilmatta.glb` | 1,00 × 0,30 × 1,50 | nedför lutningen (hög ände vid −Z) |
| `eq-madrass` | `app/public/models/eq-madrass.glb` | 1,00 × 0,10 × 2,00 | längs långsidan |
| `eq-satsbrada` | `app/public/models/eq-satsbrada.glb` | 0,60 × 0,22 × 1,20 | mot plinten (hög ände vid +Z) |
| `eq-plint` | `app/public/models/eq-plint.glb` | 1,20 × 0,90 × 0,60 | löpriktningen, plinten står tvärs |

glTF 2.0 binär, höger­hänt, Y upp, 1 enhet = 1 m, origo på golvet i mitten, ingen geometri under y = 0. Max **150 KB** per fil, trianglar enligt kontraktet, inga texturer, ingen Draco/meshopt/KTX2, PBR metallic-roughness med `baseColorFactor`. Serveras som `${import.meta.env.BASE_URL}models/<id>.glb` (på Pages `/traningsplaneringen/models/<id>.glb`).

## Mikrotext (sv)

Låsta termer orörda. «redskap», inte «utrustning».

| Nyckel (förslag) | Text |
|---|---|
| `view3dOpen` | Visa i 3D |
| `view3dTitle` | 3D-vy |
| `view3dLoading` | Laddar 3D … |
| `view3dHint` | Dra för att vrida. Nyp för att zooma. |
| `view3dReset` | Återställ vy |
| `view3dClose` | Stäng |
| `view3dBoxes` | Visas som låda: {lista} |
| `view3dFailed` | 3D-vyn kunde inte laddas. Skissen visas i stället. |
| `view3dCanvasAria` | 3D-vy av stationen |

`{lista}` = svenska redskapsnamn, kommaseparerade (`labelSv`).

## A–F (★ = Docs förslag; låses av Christoffer)

De riktiga valen för Christoffer är **A**, **B**, **D** och **F**. C och E är rimliga standardval.

Se `decisions.md`. Kort:

- **A** Var knappen finns: ★ A1 stationsdetaljen.
- **B** Station med både pilot och andra redskap: ★ B1 pilot som `.glb`, övriga som grå lådor.
- **C** Vyn: ★ C1 helskärmsblad, dra = vrid, nyp = zooma, fast ljus, ingen panorering.
- **D** Teknik och storlek: ★ D1 Three.js i egen chunk, ingången ≤ +512 B, 3D-chunk ≤ 220 KB gzip, varje `.glb` ≤ 150 KB.
- **E** Fel och reserv: ★ E1 knappen bara med WebGL, annars skissen, tydlig text vid fel.
- **F** Leverans och tester: ★ F1 Modellmakarns fyra `.glb` på main före koden, `SLICE_NUMBER = '74'`, bara berörda tester.

## Öppna frågor (besvaras vid lås)

1. **A:** knappen i stationsdetaljen (A1 ★) eller även i Kör passet (A2)?
2. **B:** grå lådor för övriga redskap (B1 ★) eller 3D bara när alla redskap har `.glb` (B2)?
3. **D:** taken 220 KB gzip för 3D-chunken och 150 KB per `.glb` (D1 ★), eller högre?
4. **F:** ska `.glb` vara på main före koden (F1 ★) eller följa med Bobs PR (F2)?

## Avvikelser mot kortet och repot

1. `slice-57/decisions.md` finns inte på main (bara `slice-57/content/schema-57.sql`). Låset är läst ur `SLICE57-SHIPPED.md`, `backlog/IMPROVEMENTS.md` (S8) och Slice 57-pack @ `658265e`.
2. `slice-73/` säger **LÅST** men inte SHIPPED. Rörs inte i den här PR:en.
3. Skissens mått är inte skalenliga. Verkliga mått kommer från kontraktet.
