# Slice 82 — Beslut (A–E)

**Status:** **LÅST** `A1 B1 C1 D1 E1` (PO-låst, Effort S).  
**Bas:** main @ `4a285eb` (Slice 81).

## Vilka val behöver Christoffer?

Effort S: PO låser de rekommenderade svaren (PROJECT.md, «A–F-låset»). Inget val rör inloggning, kostnad, data eller SQL.

Scout flaggade att Slice 46 gjorde «Planera pass» till startsidans enda startknapp och skrev att Christoffer borde säga ja uttryckligen. B1 godkändes 2026-12-28 10:24 (Christoffer, via PO). A1 behåller Slice 46:s startsida utan utkast oförändrad, så placeringen är inget nytt större beslut. Om PO vill ha Christoffers uttryckliga ja till just placeringen går A till honom.

| Val | Fråga | Kräver Christoffer? | Rekommendation |
|---|---|---|---|
| **A** | Var «Ny vecka» sitter på startsidan | Nej (se ovan) | **A1 ★** Textknapp efter «Planera pass», bara med utkast |
| **B** | När knappen visas | Nej | **B1 ★** Bara när utkastet har minst en övning |
| **C** | Bekräftelse och resultat | Nej | **C1 ★** Samma bekräftelse och samma kopiering som i Passbyggaren |
| **D** | Storlek, texter och SQL | Nej | **D1 ★** 0 SQL, befintliga texter |
| **E** | Tester och footer | Nej | **E1 ★** |

---

## A. Placering på startsidan

- **A1 ★** **Textknapp efter «Planera pass» och före «Rensa passet», bara när ett utkast finns.** `btn-text`, minst 44 px hög som «Rensa passet» (`export.css:1604–1607`), men i vanlig textfärg, inte «Rensa passet»s röda. Utan utkast visas knappen inte, så «Planera pass» förblir enda startknapp. Med utkast är «Fortsätt passet» kvar som primärknapp och «Planera pass» som enda sekundärknapp.
- **A2** Sekundärknapp direkt under «Fortsätt passet», som Scout skrev («bredvid "Fortsätt passet"»). Då står två sekundärknappar i rad, och «Ny vecka» får samma vikt som «Planera pass». Det flyttar fokus från «Planera pass».
- **A3** «Ny vecka» bredvid «Fortsätt passet» på samma rad. På 390 px blir båda smalare, och primärknappen tappar bredd. Avråds.

## B. När knappen visas

- **B1 ★** **Bara när utkastet har minst en övning** (`countSessionItems(draft) >= 1`, `app/src/lib/hall.ts:226`). Samma villkor som i Passbyggaren, där «Ny vecka» är avstängd för ett tomt pass (`SessionBuilder.tsx:443`). Ett tomt utkast ger ingen kopia som är värd att göra.
- **B2** Visa knappen för varje utkast, avstängd när det är tomt. En avstängd knapp på startsidan förklarar inget. Avråds.

## C. Bekräftelse och resultat

- **C1 ★** **Samma flöde som i Passbyggaren.** «Ny vecka» öppnar `NewWeekConfirm` oförändrad. «Avbryt» eller tryck utanför stänger den, och startsidan och utkastet är oförändrade. «Skapa kopia» kör `startNewWeek(draft)`, sparar kopian som utkast och öppnar Passbyggaren med kopian. Förra passet sparas som mall om det inte redan finns. Slice 63-erbjudandet «Gör Teknik ett steg svårare» visas på kopian som när «Ny vecka» görs i Passbyggaren.
- **C2** Hoppa över bekräftelsen och skapa kopian direkt. Ett tryck mindre, men kopian ersätter utkastet, och texten som förklarar det försvinner. Avråds.

## D. Storlek, texter och SQL

- **D1 ★** **0 SQL, ingen ny skärm, inga nya UI-texter.** Knappen använder `UI.newWeek` och `UI.newWeekAria` (`blockMeta.ts:604–605`). `NewWeekConfirm`, `startNewWeek` och `SessionBuilder` ligger redan i ingången (`App.tsx:5` importerar `SessionBuilder` statiskt). Ny CSS bara om det behövs, i `export.css` bredvid `.home-clear`. Ingång (`index-*.js` + `index-*.css`) ≤ **+512 B gzip** mot `4a285eb` (156 183 B gz6, alltså max 156 695 B gz6).
- **D2** Egen bekräftelse för startsidan med ny text. Dubblerar `NewWeekConfirm`. Avråds.

## E. Tester och footer

- **E1 ★** `SLICE_NUMBER = '82'` i `app/src/data/blockMeta.ts:97`. Literalerna 81 → 82 i `feedback.test.ts:25, 45, 46`, `clubTemplates.test.ts:316`, `station3d.test.ts:12, 14, 15` och `slice81.test.ts:139`. Nytt rent test, `app/src/lib/slice82.test.ts`: startsidan utan utkast har ingen «Ny vecka», med utkast som har övningar står «Ny vecka» efter «Planera pass» och före «Rensa passet», och med tomt utkast visas den inte.
- **E2** Inga nya enhetstester. Avråds.

---

## Låsrad

Om alla ★: «Lås A1 B1 C1 D1 E1». PO låser.

Avvisas om ★ låses: A2, A3, B2, C2, D2, E2.
