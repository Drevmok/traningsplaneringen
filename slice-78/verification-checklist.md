# Slice 78 — Verifieringschecklista

**Status:** **UTKAST** (uppdateras om Christoffer ändrar något i A–F).
**Bas:** main @ `2844096` (Slice 77).
**Viewports:** 390×844 (mobil stående), 844×390 (mobil liggande), 1280×800 (desktop).
**Miljö:** lokal preview + egen stand-in-databas (`bank_<run>`). Ingen SQL mot live.

| # | Kontroll | Godkänt när |
|---|---|---|
| 1 | Storleksbudget | Ingång (`index-*.js` + `index-*.css`, gzip) ≤ **+512 B** mot `2844096` (`154 866 B` → max `155 378 B`). Lazy 3D-chunk (`Station3DSheet-*.js`, gzip) ≤ **220 KB** (`225 280 B`). |
| 2 | Direktväg i adminläge (A1) | Inloggad admin öppnar en Teknik-station med redskap (i Passbyggaren och i Admin): knappen **«Arrangera station»** syns i `AdminDetailPanel`. Syns **inte** för vanlig tränare, och **inte** på block utan Teknik-redskap. |
| 3 | Väg via formulär & kö (A1) | I `AdminBankForm` öppnar **«Ställ upp stationen»** 3D-redigeraren (med WebGL). Klick på en station i «Saknar skiss»-kön i `AdminArea` öppnar också 3D-redigeraren. |
| 4 | Markera & dra redskap i 3D (B1) | Peka på ett redskap i 3D (och testa via redskapschip): markeringsring syns. Dra redskapet längs golvet: redskapet flyttar sig jämnt med mjukt snap och kameran snurrar inte under draget. |
| 5 | Vrida kamera i 3D (B1) | Dra på tomt golv/bakgrund utanför redskapen: kameran roterar som vanligt utan att flytta något redskap. «Återställ vy» återställer kameran. |
| 6 | Vrid 45° & Höjd (C1) | Tryck **«Vrid 45°»** 8 gånger: redskapet vrids 45° per tryck och återgår efter 8 tryck. **«Höjd +»** / **«Höjd −»** lyfter och sänker i 1/8-lager (0–8) och visar `Lager N` när N > 0. |
| 7 | Ångra & Ställ i rad (C1) | Flytta ett redskap, vrid det, tryck **«Ångra»**: vridningen återställs; tryck «Ångra» igen: förflyttningen återställs i ett steg. Tryck **«Ställ i rad»**: alla redskap ställs i rak standardrad. |
| 8 | Direktsparning & omladdning (A1/D1) | Arrangera en station via «Arrangera station» → «Spara i banken»: toast visas, redigeraren stängs. Ladda om sidan och öppna stationen: den nya 3D-uppställningen ligger kvar från banken. |
| 9 | Formulärsparning (A1/D1) | Arrangera via «Ändra i banken» → «Ställ upp stationen» → «Klar» → «Spara i banken»: uppställningen sparas. Öppna och tryck «Klar» utan ändring: skickar inte onödig ändring (`doneLayout`). |
| 10 | Alla vyer följer med (D1) | Efter sparad uppställning visar både `ActivityDetail` (3D-vyn), Golvklart (2,5D-skiss) och Hallöversikt (ovanifrån-mini, Slice 72) samma nya uppställning, utan sidfel. |
| 11 | Konflikt och offline (D1) | Simulerad `updated_at`-konflikt i direktläge: felmeddelande (`role="alert"`), redigeraren stängs inte, ingenting skrivs över. Offline: «Spara i banken» inaktiverad / visar offline-text, 0 nätverksanrop. |
| 12 | Max 1 WebGL-kontext (E1) | Instrumenterad mätning: öppna `ActivityDetail` (1 kontext) → öppna «Arrangera station» (detaljen vilar via `covered`, fortsatt **≤ 1** kontext) → stäng redigeraren (detaljen återkommer, 1 kontext) → stäng detaljen (**0** kontexter). Testa i både `AdminArea` och `SessionBuilder`, 5 cykler i rad, 0 WebGL-varningar. |
| 13 | Reserv utan WebGL (B1) | Chromium utan WebGL: både «Arrangera station» och «Ställ upp stationen» öppnar befintliga 2,5D-`StationLayoutSheet` och kan spara utan konsolfel. |
| 14 | Tangentbord (desktop 1280×800) | Välj redskap, tryck piltangenter (flyttar), `R` (vrider 45°), `PageUp`/`PageDown` (höjd): redskapet rör sig i 3D. |
| 15 | Mobil & liggande (390×844, 844×390) | 3D-ruta, redskapschips, kontrollrad och «Spara i banken»/«Klar» syns och går att nå utan horisontell skroll eller kapade knappar. Fingerdrag på redskapet skrollar inte sidan. |
| 16 | Egna övningar & övriga ytor oförändrade | `OwnActivityForm` öppnar fortsatt `StationLayoutSheet`. Passbyggaren (utan admin), Förrådslista, Kör passet, Delat pass och utskrift är oförändrade mot `2844096`. |
| 17 | Tester, bygge och lint (F1) | `cd app && bun test src` grön inkl. nya `editorMath.test.ts` och `saveLayout`-test; `npm run build`, `tsc -b` och `npm run lint` (0 fel) gröna. Footer-literaler 77 → 78 i `feedback.test.ts` (rad 25, 45, 46), `clubTemplates.test.ts` (rad 316), `station3d.test.ts` (rad 12, 14, 15). |
| 18 | Gränser | Ingen SQL, inga ändringar i `package.json` eller `public/models/`, ingen hall-CAD. Inga ändringar utanför HANDOFF-filerna. Låsta termer i `PROJECT.md` orörda. |
