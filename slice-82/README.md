# Slice 82 — «Ny vecka» direkt på startsidan

**Status:** **UTKAST**, inte låst. Effort S: PO låser A–E innan Byggare Bob får byggkort. Inget val kräver Christoffer.  
**Bas:** `main @ 4a285eb` (Slice 81, PR #100, live 2026-12-30, footer «Slice 81»). Gren: `slice-82-docs`.  
**Godkännande:** **B1** «Ny vecka» direkt på startsidan (Effort S), Approved 2026-12-28 10:24 (Christoffer, via PO).  
**SQL:** Ingen (0 SQL). Ingen inloggning. Ingen ny skärm.

---

## Mål

En ledare som har ett sparat pass på enheten ska kunna göra «Ny vecka» från startsidan, utan att först öppna Passbyggaren. Det blir två tryck från startsidan till kopian: «Ny vecka» och «Skapa kopia».

Scout-förslaget B1 (outside sweep 2026-12, del B): «När ett pass finns: en knapp "Ny vecka" bredvid "Fortsätt passet" på startsidan. Den öppnar samma bekräftelse (Skapa kopia) och landar i kopian. Ingen ny logik.»

Målet i PROJECT.md är att en ny ledare planerar och ställer upp ett pass på under 10 min, och att enkelhet kommer först. «Ny vecka» kortar vägen för den som vill köra samma pass som förra veckan. Den får inte göra det svårare för en ny ledare att hitta «Planera pass».

## Vad «Ny vecka» gör i dag

- Knappen finns bara i Passbyggaren, i knappraden under passen (`app/src/components/SessionBuilder.tsx:439–448`). Den är avstängd när passet är tomt (rad 443).
- Tryck öppnar bekräftelsen `NewWeekConfirm` (rad 794–798): «Ny vecka från det här passet?», texten «Förra passet sparas som mall om det inte redan finns. Du jobbar i en kopia och kan byta stationer. Utkastet här ersätts av kopian.», «Avbryt» och «Skapa kopia».
- «Skapa kopia» kör `handleNewWeek` (rad 312–317): `startNewWeek(session)` (`app/src/lib/savedTemplates.ts:129–132`) sparar passet som mall i «Mina mallar» om det inte redan finns, och gör en kopia med nya id och titeln «Ny vecka — …» (`duplicateSession`, `app/src/lib/session.ts:434–461`). Kopian sparas som utkast och blir det öppna passet.
- Slice 63: kopian får erbjudandet «Gör Teknik ett steg svårare» (`SessionBuilder.tsx:315`, `596`).

## Slice 46 och startsidan

Slice 46 A1 (`slice-46/README.md`, «A — Where Tomt pass and Starta från mall go»): «The start page has one "Planera pass" button.» Med ett utkast gäller: «"Fortsätt passet" stays the primary button, and "Planera pass" sits under it as a secondary button, then "Rensa passet".» Scout flaggade att en extra knapp kan krocka med den designen.

Så här ser startsidan ut på `4a285eb` (`app/src/components/Home.tsx:69–99`):
- Utan utkast: bara «Planera pass», som primärknapp (rad 82–89).
- Med utkast: «Fortsätt passet» som primärknapp (rad 70–81), «Planera pass» som sekundärknapp (rad 82–89) och «Rensa passet» som textknapp (rad 90–98).

Lösning (A1 ★):
- **Utan utkast ändras ingenting.** «Planera pass» är fortfarande startsidans enda startknapp, så en ny ledare möter samma startsida som efter Slice 46.
- **Med utkast** läggs «Ny vecka» till som textknapp efter «Planera pass» och före «Rensa passet». «Fortsätt passet» är kvar som primärknapp och «Planera pass» som den enda sekundärknappen. «Ny vecka» får samma vikt som «Rensa passet», så den syns men drar inte blicken från startknapparna.
- «Ny vecka» startar inget nytt pass. Den kopierar det pass som redan finns, så den är ingen ny startväg bredvid «Planera pass».

## Ingår

1. **Knapp på startsidan:** «Ny vecka» (`UI.newWeek`, `aria-label` `UI.newWeekAria`) visas bara när ett utkast med minst en övning finns.
2. **Samma bekräftelse:** `NewWeekConfirm`, oförändrad. «Avbryt» stänger den och lämnar startsidan och utkastet som de var.
3. **Samma kopiering:** «Skapa kopia» gör samma sak som i Passbyggaren och öppnar kopian i Passbyggaren, med Slice 63-erbjudandet som i dag.
4. **Footer:** `SLICE_NUMBER = '82'`.

## Ingår inte

- **S7** Rotationsklocka med grupper (nästa Approved-post).
- Ändring av «Ny vecka» i Passbyggaren, av bekräftelsetexten eller av Slice 63-erbjudandet.
- «Ny vecka» från mallar, historik eller flera sparade pass. Bara det aktuella utkastet.
- Ny skärm, inloggning, SQL.

## Filer i packen

- `README.md`: mål, Slice 46-lösningen, omfattning och avgränsning.
- `decisions.md`: val A–E med ★.
- `HANDOFF.md`: verifierade filer och rader, byggplan, `SLICE_NUMBER`-literaler, budget.
- `verification-checklist.md`: numrerade kontroller.
