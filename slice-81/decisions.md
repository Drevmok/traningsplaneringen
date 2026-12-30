# Slice 81 — Beslut (A–F)

**Status:** **LÅST** `A1 B1 C1 D1 E1 F1` (PO-låst, Effort S).  
**Bas:** main @ `9d43450` (Slice 80).

## Vilka val behöver Christoffer?

Effort S: PO låser de rekommenderade svaren (PROJECT.md, «A–F-låset»). Inget val rör inloggning, kostnad, data eller SQL.

| Val | Fråga | Kräver Christoffer? | Rekommendation |
|---|---|---|---|
| **A** | Var varningen sitter på Delat pass | Nej | **A1 ★** Under rubriken, före knappraden |
| **B** | Vad Lättare gör på Delat pass | Nej | **B1 ★** Byte bara i minnet |
| **C** | Vilka vyer som visar bytet, och spara efter byte | Nej | **C1 ★** Alla gästvyer och spara visar bytet |
| **D** | Ångra och saknad länk | Nej | **D1 ★** Ingen ångra, omladdning ger originalet |
| **E** | Storlek, texter och SQL | Nej | **E1 ★** 0 SQL, befintliga texter |
| **F** | Tester och footer | Nej | **F1 ★** |

---

## A. Placering av varningen

- **A1 ★** **Eget block under rubriken och före knappraden.** Rubrik «Erfaren ledare» (`UI.experiencedCoach`) och en rad per Erfaren-station: stationsnummer och titel. Blocket syns före «Kör passet» på 390×844. Visas bara när minst en Teknik-station är märkt `experiencedCoachOnly`. Raden i «Till vikarien» lämnas som i Slice 73.
- **A2** Lägg Lättare-knapparna i den befintliga Erfaren-raden i «Till vikarien». Kortet ligger under knappraden (`SharePass.tsx:115`), så vikarien ser det efter «Kör passet».
- **A3** Fråga före «Kör passet» i en dialog. Ett extra steg varje gång passet har en Erfaren-station. Avråds.

## B. Vad Lättare gör på Delat pass

- **B1 ★** **Byte bara i minnet.** `SharePass` håller en lokal kopia av det delade passet. Lättare kör `swapSessionActivity(session, itemId, nextId)` (`variantLinks.ts:22–32`) på kopian. Inget `saveDraft`, ingen skrivning till `localStorage`, `#dela=` oförändrad. Samma byte som Slice 62: bara `activityId` ändras, så minuter, ordning, anteckning, sparade redskap och hallmärke behålls.
- **B2** Lättare sparar först passet på enheten och öppnar Passbyggaren, där Lättare redan finns. Fler steg, och sparandet kan ersätta ett eget utkast. Går emot Slice 80, som tog bort sparsteget för vikarien.

## C. Vilka vyer som visar bytet

- **C1 ★** **Alla vyer från Delat pass läser den lokala kopian.** Tidslinjen, «Till vikarien», Golvklart, Förrådslista, «Skriv ut passet» och «Kör passet» visar den bytta övningen. «Kör passet» och de två sparknapparna skickar kopian till `App.tsx`, så «Kör passet» kör bytet och «Spara på den här enheten» och «Spara och kör» sparar det vikarien ser. Utan byte är kopian lika med länken, och allt fungerar som på `9d43450`.
- **C2** Bara listan och tidslinjen visar bytet. «Kör passet» kör originalet från länken. Vikarien tror att nivån är sänkt men kör Erfaren-övningen. Avråds.

## D. Ångra och saknad länk

- **D1 ★** **Ingen ångra-knapp.** Efter bytet är stationen inte längre Erfaren, så raden försvinner. Finns inga Erfaren-stationer kvar försvinner blocket. Ladda om länken ger originalet. Saknar övningen lättare variant, eller finns målövningen inte hos mottagaren, visas raden utan Lättare.
- **D2** Visa «Svårare» på den bytta stationen för att gå tillbaka. Kräver att den bytta raden står kvar i blocket och en extra knapp. Avråds för Effort S.

## E. Storlek, texter och SQL

- **E1 ★** **0 SQL, inga nya filer, inga nya UI-texter.** Blocket återanvänder «Erfaren ledare» och «Lättare» (`blockMeta.ts:193`, `678`). `SharePass`, `HandoverCard` och `variantLinks` ligger redan i ingången. All CSS för blocket läggs i `export.css`. `App.css` rörs inte. Ingång (`index-*.js` + `index-*.css`) ≤ **+512 B gzip** mot `9d43450` (155 895 B gz6, alltså max 156 407 B gz6).
- **E2** Ny varningstext. `UI.experiencedCoachWarning` slutar «Du kan ändå lägga till övningen.» och passar inte en vikarie. En ny text kostar byte och behövs inte när rubriken och listan räcker. Avråds.

## F. Tester och footer

- **F1 ★** `SLICE_NUMBER = '81'` i `app/src/data/blockMeta.ts:97`. Literalerna 80 → 81 i `feedback.test.ts:25, 45, 46`, `clubTemplates.test.ts:316` och `station3d.test.ts:12, 14, 15`. Nytt rent test, `app/src/lib/slice81.test.ts`: ett delat pass med Rondat–flickis och Salto från höjd ger två rader med Lättare, ett pass utan Erfaren-station ger inget block, och Lättare byter bara `activityId` på rätt rad utan skrivning till `localStorage`.
- **F2** Inga nya enhetstester. Avråds.

---

## Låsrad

Om alla ★: «Lås A1 B1 C1 D1 E1 F1». PO låser.

Avvisas om ★ låses: A2, A3, B2, C2, D2, E2, F2.
