# Slice 74 — .glb-kontrakt för Modellmakarn

**Status:** LÅST med D1 och F1 (2026-12-12). De fyra filerna är godkända av Christoffer 2026-12-12 22:14. Gäller fyra filer. Allt du behöver står här.

## 1. Filer och sökvägar

| Redskap | Fil (i repot) |
|---|---|
| Kilmatta | `app/public/models/eq-kilmatta.glb` |
| Madrass | `app/public/models/eq-madrass.glb` |
| Satsbräda | `app/public/models/eq-satsbrada.glb` |
| Plint | `app/public/models/eq-plint.glb` |

- Filnamnet är exakt redskapets id (ASCII, gemener). Inga andra filer i mappen.
- Leverans: egen PR mot `main` som bara rör `app/public/models/`. Inga ändringar i `app/src`.
- Appen hämtar dem som `${import.meta.env.BASE_URL}models/<id>.glb`. På GitHub Pages blir det `https://drevmok.github.io/traningsplaneringen/models/eq-plint.glb`. Vite kopierar `app/public/` oförändrat till `dist/`. Lägg aldrig in sökvägen `/models/…` i filen själv; filen har inga externa länkar.

## 2. Format och koordinater

- glTF 2.0, binär (`.glb`), version 2. Magic `glTF` i huvudet.
- Höger­hänt koordinatsystem, **Y upp**, **1 enhet = 1 meter**.
- **Origo (0, 0, 0)** = golvytan under redskapets mitt: bounding boxens mitt i X och Z, y = 0 där redskapet vilar. Ingen geometri under y = 0 (tolerans 0,005 m).
- **Framåt = +Z.** Löpriktningen, den väg en gymnast rör sig över redskapet. Per redskap nedan. X är åt höger sett framifrån (mot +Z).
- Alla transformer applicerade: en enda rotnod `eq-<id>` (t.ex. `eq-plint`) med translation (0,0,0), rotation (0,0,0,1) och skala (1,1,1). Barnnoder likaså identitet, eller inga barn alls.

## 3. Mått (meter, bounding box, tolerans ±10 %)

| Id | Bredd X | Höjd Y | Längd Z | Form och riktning |
|---|---:|---:|---:|---|
| `eq-kilmatta` | 1,00 | 0,30 | 1,50 | Triangulärt prisma. **Hög ände (0,30 m) vid −Z**, lutar ned till en tunn kant (≥ 0,01 m) vid **+Z**. Framåt +Z = nedför lutningen (äggrullning, Spindelmannen). |
| `eq-madrass` | 1,00 | 0,10 | 2,00 | Platt madrass, rundade kanter (radie ≈ 0,02 m). Långsidan längs Z. Framåt +Z = längs madrassen. |
| `eq-satsbrada` | 0,60 | 0,22 | 1,20 | Satsbräda (hopp-bräda). Lutar uppåt mot +Z: **0,08 m vid −Z, 0,22 m vid +Z**. Framåt +Z = mot plinten. Fjädrar eller ram synlig från sidan, ingen detalj under 0,02 m. |
| `eq-plint` | 1,20 | 0,90 | 0,60 | Plint **tvärställd**: långsidan (1,20 m) i X, tvärs löpriktningen; djupet (0,60 m) i Z. Tre sektioner à 0,27 m + vadderat lock 0,09 m = 0,90 m. Sektionerna smalnar något uppåt. Framåt +Z = löpriktningen mot plinten. |

Bounding boxen räknas på hela modellen. Mitten i X och Z ligger på 0 (±0,02 m).

## 4. Storlek och trianglar

| Id | Max trianglar | Mål filstorlek | **Hårt tak** |
|---|---:|---:|---:|
| `eq-kilmatta` | 400 | ≤ 20 KB | **150 KB** |
| `eq-madrass` | 800 | ≤ 30 KB | **150 KB** |
| `eq-satsbrada` | 1 500 | ≤ 60 KB | **150 KB** |
| `eq-plint` | 2 000 | ≤ 70 KB | **150 KB** |

Alla fyra tillsammans ≤ 400 KB. Över taket underkänns filen.

## 5. Kodning (så att Three.js `GLTFLoader` läser filen utan extra moduler)

- **Ingen Draco, ingen meshopt, ingen KTX2/Basis.** Ingen WASM-avkodare finns i appen. `extensionsRequired` ska saknas eller vara tomt. Inga `KHR_materials_*`-tillägg.
- Okomprimerade attribut: `POSITION`, `NORMAL`. Inga UV, inga tangenter, inga vertexfärger behövs (spar plats). Index som `UNSIGNED_SHORT`.
- En scen, en rotnod. Inga kameror, ljus, animationer, skinn eller morph targets.
- Meshnamn korta, ASCII, gemener, med understreck: `body`, `slope`, `lid`, `section_1`, `spring`.

## 6. Material (PBR)

- glTF **metallic-roughness**. Bara `baseColorFactor`. **Inga texturer, inga bilder, inga externa länkar** (inget `images`, inget `textures`).
- Högst **4 material** per fil, namn `mat_<del>`. `alphaMode` OPAQUE, `doubleSided` false.
- `metallicFactor` 0, `roughnessFactor` 0,7–0,9 för mattor, madrass och läder. Metalldelar (fjädrar, ram): `metallicFactor` 0,6, `roughnessFactor` 0,5.
- Färger (förslag, samma familj som 2,5D-skissen): kilmatta och madrass indigo `#5348e6`; satsbräda ram `#514cc0`, topp `#f3f0ea`, fjädrar `#e6c56a`; plint sektioner `#2f6f86`, lock `#5c3d2e`. Matta ytor, inga blanka reflexer.

## 7. Kontroll innan överlämning (per fil)

Modellmakarn lämnar en tabell i PR-texten: id, bytes, trianglar, bounding box (m), sha256, och bockar av:

1. Khronos glTF-Validator (`npx gltf-validator <fil>`): **0 fel**, helst 0 varningar.
2. Läses av Three.js `GLTFLoader` (`parse` på bytes) utan konsolvarning och utan extra loader.
3. Bounding box inom ±10 % av tabell 3 i X, Y och Z.
4. Lägsta y = 0 (±0,005 m). Mitten i X och Z = 0 (±0,02 m).
5. Framåt stämmer: kilmatta hög ände vid −Z; satsbräda hög ände vid +Z; plint långsida i X.
6. Filstorlek och trianglar enligt tabell 4. Inget `images`/`textures`/`extensionsRequired`.
7. Rotnodens namn = filnamnet utan `.glb`.

Ett fel i 1–7 = PR:en är inte klar. Måtten är pilotens. Behöver du avvika mer än 10 % (t.ex. en annan plinthöjd), skriv det i PR:en; Docs uppdaterar tabellen, ändra den inte tyst.
