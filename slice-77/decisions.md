# Slice 77 — beslut

**Status:** **LÅST** A1 B1 C1 D1 E1 F1. Bas: main @ `d341384`. Gren: `slice-77-docs`. Detaljer i `README.md` och `HANDOFF.md`.

Godkänd som nästa slice 2026-12-15 06:29 (Christoffer, via PO; citat i `README.md`). A–F låsta 2026-12-15, se «Lås» nedan.

**De riktiga valen:** A och B. C, D, E och F: ta ★ om inget talar emot.

## A. Var 3D-bilden per redskap visas (riktigt val)
- **A1 ★** Stationsbygget `StationComposeSheet`: rutnätet «Lägg till» (alla 15) och listan «Dina redskap». Samma blad är «Välj redskap» i Admin och eget formulär, så de får det också. Här väljer ledaren enskilda redskap, och ikonen finns redan (64×44 px), så layouten ändras inte.
- A2 A1 + sektionen «Redskap» i stationsdetaljen (`ActivityDetail`). Där finns redan 3D-rutan av hela stationen ovanför; dubbelt.
- A3 A1 + Förrådslista (`ForradslistaSheet`). Listan är bara text i dag; bilder gör raderna högre. Förrådslista från Delat pass är dessutom Proposed (#2).
- A4 Alla listor med redskap, även Admin «Föreningens redskap» och chip i formulären (28×22 px, för små för 3D). Störst och mest kod i ingången.

## B. Hur bilden visas (riktigt val)
- **B1 ★** Statisk miniatyr. Ritas en gång per id i ett delat sammanhang utanför skärmen och visas som `<img>`. Tryck gör som i dag: i «Lägg till» läggs redskapet till, i «Dina redskap» händer inget på bilden. Ingen ny gest, inget extra tryck.
- B2 B1 + tryck på miniatyren öppnar en roterbar vy av det enskilda redskapet i det befintliga bladet «3D-vy». I «Lägg till» är hela rutan en knapp som lägger till, så det krävs en egen liten knapp eller ett långt tryck per redskap. Fler kontroller i ett blad som ska vara enkelt. Kan bli ett senare steg.
- B3 En levande, roterbar 3D-vy per redskap i listan. Upp till 15 sammanhang samtidigt. Avråds (mobilgräns för WebGL-kontexter).

## C. Reserv
- **C1 ★** Ingen WebGL, eller chunken kan inte hämtas: dagens `EquipmentIcon`, ingen extra rad. WebGL finns men en `.glb` saknas eller är felaktig: miniatyren visar den grå lådan (samma `PLACEHOLDER_COLOR` och `pieceSize` som i stationsvyn). Kontexten tappas: redan ritade bilder står kvar, resten visar ikonen.
- C2 Alltid grå låda som reserv, även utan WebGL. Sämre än ikonen, som redan visar vilket redskap det är.
- C3 Ingen bild alls vid fel. Rutnätet hoppar i höjd.

## D. Prestanda och ett sammanhang
- **D1 ★** Aldrig mer än ett WebGL-sammanhang. Medan `StationComposeSheet` är öppet ovanpå detaljen avmonteras detaljens inbäddade 3D-ruta (den syns ändå inte); den mountas igen när bygget stängs. Miniatyrerna ritas en i taget, bara för redskap som syns eller snart syns (IntersectionObserver), och sammanhanget släpps när kön är tom och när bladet stängs. Cachade bilder ritas inte om. Ingenting 3D laddas på startsidan, i passlistan, Golvklart, Delat pass eller utskrift.
- D2 Rita alla 15 direkt när bladet öppnas, utan observatör. Enklare, men mer arbete på en gång på svaga telefoner.
- D3 Låt detaljens ruta leva under bygget. Två sammanhang. Avråds.

## E. Laddning och storlek
- **E1 ★** Miniatyrkoden ligger i den befintliga lazy 3D-chunken (`Station3DSheet`), som hämtas först när stationsbygget öppnas med WebGL. Ingången (index-js + css) växer ≤ **+512 B gzip** mot `d341384` (i dag 154 124 B). 3D-chunken ≤ **220 KB gzip** (i dag 158 170 B). Mäts var för sig.
- E2 Egen chunk för miniatyrer. En chunk till att ladda och hålla ihop. Avråds.
- E3 Högre tak. Kräver Christoffers ja på ny siffra.

## F. Verifiering och footer
- **F1 ★** `SLICE_NUMBER = '77'` (`blockMeta.ts` rad 97). Footer-literaler 76 → 77: `feedback.test.ts` rad 25, 45, 46; `clubTemplates.test.ts` rad 316; `station3d.test.ts` rad 12, 14, 15 (`?v=77`). Ett nytt rent test för kön (ordning, en i taget, cache). Ingen WebGL i `bun test`. Verifier kör headless Chromium i 390×844, 844×390 och 1280×800.
- F2 Bara Verifier, inga nya enhetstester. Avråds.

## Låsrad

Om alla ★: «Ja, lås A1 B1 C1 D1 E1 F1».

Avvisas om ★ låses: A2, A3, A4, B2, B3, C2, C3, D2, D3, E2, E3, F2.

## Lås

Låst **A1 B1 C1 D1 E1 F1** enligt PO:s byggkort 2026-12-15. Christoffer valde själv **A1** och **B1** 2026-12-15 (via PO). **C1 D1 E1 F1** är rekommendationen (★), valda av PO. Byggkortet återger valen i sak; inget ordagrant låscitat följde med. Avvisat: A2, A3, A4, B2, B3, C2, C3, D2, D3, E2, E3, F2. Push och PR: Christoffer 2026-12-15 06:53 (via PO), ordagrant: «Ja, Byggare Bob får pusha slice-77-code och öppna en PR mot main för Slice 77. Ingen merge.»
