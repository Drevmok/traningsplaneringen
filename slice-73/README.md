# Slice 73 — Till vikarien (överlämningskort)

**App:** Träningsplaneraren
**Status:** **LÅST** A1 B1 C1 D1 E1 F1 (Christoffer 2026-12-07 19:14). Bas: main @ `a505c9c` (Slice 72 live, PR #81 + docs #82; footer «Slice 72»). Gren: `slice-73-docs`.
**Uppdrag:** Scout outside sweep 2026-12, idé 1 «Överlämningskort Till vikarien». Godkänd av Christoffer 2026-12-07 19:07, via PO: «Ja, godkänn idé 1 Till vikarien som nästa slice och merga PR #82». Inte idé 2, idé 3 eller B1 (de står kvar som Proposed).
**Effort:** **S**. Ingen SQL. Ingen ny skärm, inga konton. Håll slicen smal.

## Varför

Den som hoppar in på ett pass öppnar länken och måste läsa hela tidslinjen för att veta vad som gäller. Ett kort överst ger det viktigaste på några sekunder: hall, tid, hur många stationer, vilka redskap, vilka stationer som kräver erfaren ledare, och en rad från ordinarie ledare.

## Kod i dag (main @ `a505c9c`, läst — ingenting byggt)

- Delat pass är `SharePass.tsx`: banner, titel + minuter, knapparna (Kör passet, Spara, Skriv ut, Till planeringen), tidslinje med bara namn och tid, hallkarta. Ingen Förrådslista, ingen Erfaren-markering.
- Utskriften `PassPrint.tsx` har rubrik + minuter, tidslinje med stationskort (rang, `Erfaren ledare`, skiss, Se upp för, Säkerhet, Redskap), hallkarta, `Förrådslista` och `Bygg hallen`. Inget samlat överlämningsblock.
- `Session.notes` finns, följer med delningslänken (`sharePass.ts`: `notes: session.notes ?? ''`, läses tillbaka) och sparas i utkastet. **Inget UI skriver eller visar det.** Nytt pass och `Starta från mall` sätter `''`. `duplicateSession` (Ny vecka) behåller det. `freshPass` räknar ett ifyllt `notes` som «inte nytt».
- `Dela` är `ExportSheet.tsx` (Kopiera länk + Skriv ut passet, Slice 44 E1). Den tar bara `session` och `onClose`; länken byggs om när `session` ändras. `SessionBuilder` har `onChange`.
- Data finns redan: hall = `getPreset(session.hallTemplateId).label` («Gymmix – Stora hallen» / «Gymmix – Grophallen»), tid = `session.totalMinutes`, stationer = Teknik-poster (`placeableItems`), Erfaren = `stationCards(session)[i].experienced`, redskap = `aggregateStationEquipment(listSessionItems(session))`.
- `aggregateStationEquipment` räknar bara **sparade** listor (Slice 15: förslag och `[]` ingår inte). Ett pass rakt från `Starta från mall` har därför ofta tom redskapsrad, fast skisserna visar förslaget.
- `SLICE_NUMBER = '72'`.

## Avvikelse mot Scout-texten

1. Scouten säger «Passbyggaren (Mer eller under titeln)». ★ i stället `Dela`-bladet: fältet visas bara när man faktiskt ska lämna över, och Passbyggarens huvud (titel, passlängd, Kör passet) förblir orört. Se A.
2. Scouten räknar «förrådssammanfattning». ★ samma siffror som `Förrådslista` i utskriften (bara sparade listor), inget nytt räknesätt. Se B.
3. Scouten säger «överst». ★ kortet sitter **under knapparna** på Delat pass så att Kör passet förblir ovanför vikningen i 390×844. I utskriften sitter det efter rubrik + tid. Se C.

## Scope (★)

- Kort «Till vikarien» med auto-rader + valfri anteckning på Delat pass och i Skriv ut passet.
- Ett fält «Till vikarien» i `Dela`-bladet som skriver `session.notes` (max 200 tecken, ren text).
- Ny ren hjälp `handoverCard(session)` + liten komponent som både `SharePass` och `PassPrint` använder.
- `SLICE_NUMBER = '73'`. Ingen SQL. Ingen ändring av delningsformatet.

## Ej scope

- Inte idé 2 (Golvklart/Förrådslista från Delat pass), idé 3 (Erfaren-varning + Lättare) eller B1.
- Inte Golvklart, Bygg hallen, Förrådslista eller Erfaren-lista som egna delar på Delat pass.
- Inga konton, ingen kontaktlista, inga uppgifter om barn, ingen kryptering av länken.
- Ingen ändring av Kör passet, Hallöversikt, Passbyggarens huvud, tidslinjen eller stationskorten i utskriften.
- Ingen ändring av `aggregateStationEquipment` eller Förrådslistans regler.

## Mikrotext (sv)

Låsta termer orörda. Återanvänd `UI.stationEquipmentHeading` («Redskap») och `UI.experiencedCoach` («Erfaren ledare»).

| Nyckel (förslag) | Text |
|---|---|
| `handoverTitle` | Till vikarien |
| `handoverHall` | Hall |
| `handoverTime` | Tid |
| `handoverStations` | Stationer |
| `handoverNoteHint` | Följer med länken och utskriften. Skriv inga namn på barn. |
| `handoverNotePlaceholder` | T.ex. var nyckeln finns, vem du ringer |

Kortets rader: `Hall: Gymmix – Stora hallen` · `Tid: 60 min` · `Stationer: 3` · `Redskap: Bänk ×2 · Matta ×4` · `Erfaren ledare: <stationstitlar>` · anteckningen som egen rad. Tomma rader visas inte. `×n` följer `stationEquipmentLabelText`.

## A–F (★ = Docs förslag; låses av Christoffer)

### A. Var skriver man anteckningen?
- **A1 ★** I `Dela`-bladet: ny sektion «Till vikarien» ovanför Kopiera länk (skriv, kopiera sedan). Skriver `session.notes` via ny `onChange` på `ExportSheet`. Passbyggarens huvud orört.
- A2 Under titeln i Passbyggaren. Alltid synligt, men fler saker i huvudet som redan bär titel, passlängd och Kör passet. Mot «ersätt eller korta ett steg».
- A3 Eget ark under Mer. Ny skärm för ett valfritt fält. Avråds.

### B. Vad visar kortet automatiskt?
- **B1 ★** Hall · Tid · Stationer (antal Teknik) · Redskap (som Förrådslista: bara sparade listor, summerat) · Erfaren ledare (stationstitlar). Tomma rader döljs.
- B2 Som B1 men Redskap räknar även förslag. Mer rätt för mall-pass, men nytt räknesätt som skiljer sig från Förrådslistan på samma utskrift. Avråds i den här slicen.
- B3 Bara Hall · Tid · Stationer. Smalare, men tappar det vikarien behöver mest (redskap, erfaren).

### C. Var visas kortet?
- **C1 ★** Delat pass (under knapparna, före tidslinjen) och Skriv ut passet (efter rubrik + tid, före tidslinjen). Dolt när passet har 0 Teknik och ingen anteckning.
- C2 Bara Delat pass. Utskriften är det vikarien ofta får i handen. Avråds.
- C3 Även i Kör passet före start. Rör låsta ytor. Avråds.

### D. Anteckningens regler
- **D1 ★** Ren text, `textarea` ca 3 rader, `maxLength` 200, tom eller bara mellanslag visas inte. Visas som text (ingen HTML). Följer med Ny vecka som i dag; nytt pass och Starta från mall börjar tomt. Hint: «Följer med länken och utskriften. Skriv inga namn på barn.»
- D2 Som D1 men max 500 tecken. Längre delningslänk och mer än en vikarie läser.
- D3 Utan gräns och utan hint. Länken kan växa, och inget säger att den inte är privat.

### E. Text och form
- **E1 ★** Rubrik «Till vikarien». Etiketterna Hall, Tid, Stationer, Redskap, Erfaren ledare. Ingen ny knapp, ingen ny yta utöver kortet och fältet.
- E2 Rubrik «Överlämningskort». Längre ord på en liten yta, och ordet finns inte i appen i dag.
- E3 Ingen rubrik, löpande mening. Svårare att skumma.

### F. Footer, tester, bundle
- **F1 ★** `SLICE_NUMBER = '73'` (samma längd som 72). Enhetstester för `handoverCard`. `feedback.test.ts` och `clubTemplates.test.ts`: 72 → 73. `pick-smokes a505c9c <head>` styr (troligen hela loopen, `blockMeta.ts` + CSS). Bundle +512 B gzip mot `a505c9c` (`build-dists.sh`, `gzip -9`, js+css TOTAL). Uppskattning före bantning **+0,35–0,70 kB**: ny hjälp, komponent, ca sex strängar och lite CSS; `StationSketch` och `stationEquipmentLabelText` finns redan. Går det över: korta den nya CSS:en och återanvänd befintliga klasser (`pass-station`, `share-banner`-mönster) först. Hjälper det inte: rapportera, inget undantag utan Christoffers ja.
- F2 Höj det stående +512 B-taket. Kräver hans ja. Inte förstaval.
- F3 Dela slicen: kortet med auto-rader först (utan fält), anteckningsfältet i nästa. Reserv om bundlen spricker. Mer än en slice för en idé.

## Öppna frågor (besvaras vid lås)

1. **Plats för fältet:** A1 (Dela-bladet, ★) eller A2 (under titeln)?
2. **Redskap:** B1 (bara sparade listor, ★) eller B2 (även förslag)?

## Låsrad

Om alla ★: «Ja, lås A1 B1 C1 D1 E1 F1».
