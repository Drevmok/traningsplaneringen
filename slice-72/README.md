# Slice 72 — Ovanifrån-mini vid märket

**App:** Träningsplaneraren
**Status:** **LÅST + SHIPPED**. Låst 2026-12-03 21:23 (Christoffer, «Ja, lås A1 B1 C1 D1 E1 F1»). Shipped PR #81, merge `5f02ecc`, live 2026-12-04. QM PASS @ `31ba9b1`. Bas vid bygge: main @ `74d4cf7`. Gren: `slice-72-docs`.
**Uppdrag:** Backlog S5 «Ovanifrån-mini vid märket». Godkänd av Christoffer 1 dec 2026 06:14 (Europe/Stockholm), via PO: «Godkänn S5 Ovanifrån-mini». Inte S7 eller S8.
**Effort:** **M**. Ingen SQL. Ett märke per station förblir låst. Hall-CAD förblir parkerad. Håll slicen smal.

## Varför

På hallplanen gruppen tittar på ska varje märke visa hur stationen är byggd, inte bara nummer och namn.

## Kod i dag (main @ `74d4cf7`, läst — ingenting byggt)

- Märket är `HallChip` (`variant="canvas"`) i `HallCanvas`. `hallMode="floor"` (klass `.is-floor`) används i Golvklart, SharePass och `PassPrint`. Hallöversikt i redigeringsläge är inte `.is-floor`. Kör passets minikarta (Slice 69) är också `hallMode="floor"`; `.run-hall-mini` döljer redan `.hall-chip-equipment`.
- Märket är 52 px (48 px i utskrift): rang, övningsikon, kort titel under (Slice 17) och ev. redskapsrader med typikon (Slice 14/64). Inget ovanifrån-miniatyr finns på märket.
- `StationSketch` + `layoutForStation` ritar redan uppställningen i Kör passet (Slice 64, `runStationSketch`), Bygg hallen, stationskortet i utskriften och ActivityDetail. Ingen andra layoutmodell. `StationSketch` ligger redan i huvudbunten.
- `layoutForStation` lämnar aktivitetens `defaultStationLayout` bara när stationen använder förslagsreceptet. Annars ritar `StationSketch` den heuristiska raden. `SessionItem` har ingen egen sparad pose — bara ev. `stationEquipment`.
- Redskapsraderna under märket ritas bara när `item.stationEquipment` är satt och inte tom. `Starta från mall` utan senare tillägg lämnar fältet osatt, så märket har nummer, ikon och titel men inga rader — medan `StationSketch` redan visar förslaget (`stationEquipment ?? defaultStationEquipment`).
- `SLICE_NUMBER = '71'`.

## Avvikelse mot S5-texten

1. S5 säger «sparad uppställning». I koden finns ingen pass-sparad pose. ★ återanvänd hela `StationSketch` (admin-layout när den finns, annars heuristisk rad) — inget andra format, inget krav på sparad pose.
2. S5 nämner bara Golvklart och utskrift. Samma golvmärken sitter även på SharePass och i Kör-minikartan. ★ visa på alla `.is-floor`-ytor utom `.run-hall-mini` (oläsligt; full skiss finns redan i `.run-script`). Hallöversikt i redigeringsläge förblir utan miniatyr.
3. S5 bygger «efter S2» (ikon+text under märket). De raderna syns inte på osatt förslag. ★ miniatyren följer `StationSketch`-regeln, annars missar S5 den vanliga mallvägen.

## Scope (★)

- En tight ovanifrån-miniatyr vid det befintliga märket på hallplanen, återanvänd `StationSketch` / `layoutForStation`.
- Ett märke per station. Inga extra redskapsstift. Hall-CAD parkerad.
- `SLICE_NUMBER = '72'`. Ingen SQL. Ingen ny copy.

## Ej scope (står tills Christoffer säger annat i A–F)

- Inte S7 eller S8. Inte hall-CAD. Inte ett andra märke eller stift per station.
- Inte en ny layoutmodell. Inte att ta bort skissen i Kör passet, Bygg hallen eller utskriftens stationskort.
- Inte den parkerade redskapsraden i Kör passet, inte count-badge, inte att ändra Hallöversikt i redigeringsläge eller Slice 70:s liggande layout.

## A–F (★ = Docs förslag; låses av Christoffer)

### A. Yta
- **A1 ★** Samma `HallChip`, synlig bara där titeln redan visas: `.hall-canvas.is-floor` (Golvklart, SharePass) och utskrifts-CSS. Dold i Hallöversikt-redigering och i `.run-hall-mini`. Inget extra märke. SharePass kommer på köpet (samma golvyta; S5 nämner den inte).
- A2 Golvklart och utskrift bara, dölj uttryckligen på SharePass. Extra CSS, ojämn hallplan. Avråds.
- A3 Visa även i Hallöversikt-redigering. Skymmer märken under placering. Avråds.

### B. Redskapsraderna (Slice 14/64)
- **B1 ★** Miniatyr i stället för redskapsraderna under märket när skissen finns. Listan finns kvar i stationskort, Bygg hallen och Förrådslista. Mindre skräp på trång hall.
- B2 Miniatyr *och* redskapsraderna. S5 varnar för skräp. Avråds som förstaval.
- B3 Bara utskriften, inte Golvklart. Mot «hallplanen gruppen tittar på». Avråds.

### C. När miniatyren visas
- **C1 ★** Samma regel som `runStationSketch` / `stationCards`: slots = `stationEquipment ?? defaultStationEquipment`. Finns slots → `StationSketch` med `layoutForStation`. Osatt förslag räknas. Tom lista `[]` eller inga redskap → ingen miniatyr, märket som i dag.
- C2 Bara när `layoutForStation` ger en layout. Missar egen lista och övningar utan admin-layout. Mot «återanvänd StationSketch».
- C3 Samma grind som dagens redskapsrader (bara explicit `stationEquipment`). Missar `Starta från mall`. Avråds.

### D. Storlek och lås
- **D1 ★** Kompakt miniatyr under märket (ca 56–72 px bredd, contain). Dölj `figcaption` med CSS; ingen ny bildtext. Rang, ikon och kort titel kvar. `pointer-events: none` på miniatyren. Ett märke per station, inga stift, ingen CAD.
- D2 Större (~96 px). Läsbarare, men mer överlapp på trång hall.
- D3 Ersätt övningsikonen i 52 px-märket med skissen. Sparar yta men tar bort stationsikonen. Avråds.

### E. Tryck och text
- **E1 ★** Visning bara. Tryck på märket öppnar detalj som i dag. Miniatyn är inte en egen träffyta. Återanvänd `UI.stationSketchCaption` som aria på svg. Ingen ny copy.
- E2 Tryck på miniatyren öppnar en större skiss. Extra interaktion, utanför smalt scope.
- E3 Synlig bildtext under varje märke. Skräp och onödig copy. Avråds.

### F. Footer, tester, bundle
- **F1 ★** `SLICE_NUMBER = '72'` (samma längd som 71). Enhetstester för hjälpen (namnet fritt, t.ex. `markerSketch(item)`): samma fall som `runStationSketch`. `feedback.test.ts` 71→72. `pick-smokes 74d4cf7 <head>` styr — troligen hela loopen p.g.a. `blockMeta.ts` och `App.css`. Bundle +512 B gzip mot `74d4cf7` (`build-dists.sh`, `gzip -9`, js+css TOTAL). Uppskattning före bantning **+0,20–0,45 kB** gzip: `StationSketch` finns redan i bunten; tillägget är koppling i `HallChip` och CSS. Går det över: korta den *nya* CSS:en (inte D2), inte ta bort miniatyren, och rapportera — inget undantag utan Christoffers ja.
- F2 Höj det stående +512 B-taket. Kräver hans ja. Inte förstaval.
- F3 Lämna `SLICE_NUMBER` på 71, eller inga nya enhetstester. Avråds.

## Öppna frågor (besvaras vid lås)

1. **Redskapsrader:** B1 (miniatyr ersätter raderna, ★) eller B2 (båda)?
2. **Storlek:** D1 (56–72 px, ★) eller D2 (~96 px)?

## Låsrad

Om alla ★: «Ja, lås A1 B1 C1 D1 E1 F1».
