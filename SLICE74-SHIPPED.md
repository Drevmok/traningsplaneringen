# Slice 74 — 3D-pilot för stationsbild (S8) (SHIPPED, PR)

Lås **A1 B1 C1 D1 E1 F1** enligt PO:s byggkort 2026-12-12 22:16. Christoffers godkännande 22:14 (via PO), ordagrant: «Ja, godkänn de 4 modellerna och låt Byggare Bob lägga in dem och bygga Slice 74 (får pusha slice-74-code och öppna PR, ingen merge)». Pack `slice-74-docs` @ `0d581cd`. Bas main `7ec4cb8`. Head-SHA: se PR-texten.

SQL: ingen. `Session`, `StationLayout` och delningsformatet är oförändrade.

## Ändringar
- **D1:** `three@0.187.0` (+ `@types/three`). `Station3DSheet.tsx` (default export) laddas bara via `import()` från `ActivityDetail`. Ingången nämner inte `WebGLRenderer` och har ingen `modulepreload` till chunken.
- **A1/E1:** «Visa i 3D» under skissen i stationsdetaljen när stationen har ett pilot-redskap och WebGL finns (`lib/station3d/pilot.ts`). Inte i Golvklart (`floor`). Medan chunken hämtas: «Laddar 3D …»; om den inte går att hämta: felraden + Stäng.
- **C1:** helskärmsblad, dra = vrid, nyp/hjul = zooma, ingen panorering, kameran över golvet, «Återställ vy», Esc/Stäng, ritar bara vid ändring, städar (dispose + `forceContextLoss`). Kameran passar redskapens omslutande sfär i det smalaste synfältet.
- **B1:** pilot-redskap som `.glb`, övriga och misslyckade filer som grå lådor (`placeholders.ts`) med raden «Visas som låda: …».
- **E1:** `loadModel.ts`: `fetch` + 10 s timeout, kräver ok-status, inte `text/html`, ≤ 250 KB, magic `glTF`, sedan `GLTFLoader.parseAsync`; fel → låda. Alla pilot-filer fel, chunkfel eller tappad kontext → «3D-vyn kunde inte laddas. Skissen visas i stället.».
- **Placering:** `placement.ts` enligt HANDOFF (x = (x − 0,5) × 9,1, z = −z × 3,0, y = y × 8 × 0,25, rotY = π/2 − yaw); utan layout en rad längs X, 0,3 m mellan, mitten på 0. Konstanterna är oförändrade.
- **F1:** Modellmakarns fyra godkända `.glb` i `app/public/models/` (oförändrade, sha256 som i kontrollen). `SLICE_NUMBER = '74'`, nya `UI.view3d…`, footer-tester 73 → 74, nytt `station3d.test.ts` (a–f).

## Avvikelse
- `Station3DSheet` får `UI` och `SLICE_NUMBER` som props i stället för att importera `blockMeta`. En statisk import gjorde att Rolldown bröt ut en delad chunk ur ingången (ingången + ca 1,3 KB gzip).
