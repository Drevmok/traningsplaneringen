# Slice 76 — Inbäddad 3D-vy i stationsdetaljen (SHIPPED, PR)

Lås **A1 B1 C1 D1 E1 F1** (alla ★) enligt PO:s byggkort 2026-12-13; Christoffers uttryckliga godkännande 2026-12-13 11:09 (via PO). Pack `slice-76-docs` @ `ab8face`, bas main `0716cd4`. SQL: ingen. Nya beroenden: inga. Nya `.glb`: inga.

## Ändringar
- **A1/B1:** `ActivityDetail` visar en 3D-ruta (`.view3d-inline`) i stället för skissen i varje stationsdetalj utom Golvklart (Passbyggarens bank, Hallöversikt, Admin). Knappen «Visa i 3D» och nyckeln `view3dOpen` är borta. Skissen är bara reserv.
- **C1:** `InlineStation3D` låser lutningen (≈35°), stänger zoom och panorering och sätter `canvas.style.touchAction = 'pan-y'` efter `new OrbitControls(...)` (konstruktorn sätter inline `none`, som slår CSS): sidled svepning vrider, lodrät skrollar bladet, hjulet skrollar bladet. Zoom och fri lutning finns i «Fullskärm» (bladet, oförändrat beteende).
- **E1:** högst ett WebGL-sammanhang. `full` i `ActivityDetail` avmonterar rutan i samma commit som bladet mountas; rutans cleanup (`controls.dispose`, dispose av egna geometrier/material, `renderer.dispose`, `forceContextLoss`) körs före bladets effekt. Rutan behåller sin höjd (tom) medan bladet är öppet och mountar om vid Stäng. `forceContextLoss` anropas inte på ett redan tappat sammanhang (undviker three-varningen).
- **Delad scen:** `StationViewer` (variant `inline` | `full`) i `Station3DSheet.tsx` används av både `InlineStation3D` och bladet (`default`): en lazy chunk, en `import()`, ett effekt-träd. UI-texter och `SLICE_NUMBER` kommer som props (ingen statisk `blockMeta`-import i chunken, så ingen delad chunk ur ingången).
- **D1:** `import('./Station3DSheet')` startas först när en station med redskap och WebGL öppnas (`useEffect` på `show3d`), aldrig annars.
- **F1:** `SLICE_NUMBER = '76'`, `?v=76`, footer-tester 75 → 76, nytt rent villkor `showInline3d(floor, slots, webgl)` i `pilot.ts` med test (g). Nya texter `view3dFullscreen`, `view3dHintInline`.
- Feature-karta uppdaterad (`hall-redigera-redskap.md`).
