# Slice 80 — Beslut (A–F)

**Status:** **LÅST** `A1 B1 C1 D1 E1 F1` — A1 och B1 låsta av Christoffer 2026-12-28 10:36 (via PO); C1, D1, E1 och F1 låsta av PO.  
**Bas:** main @ `c787532` (Slice 79).

## Vilka val behöver Christoffer?

| Val | Fråga | Behöver Christoffer? | Rekommendation |
|---|---|---|---|
| **A** | Var knapparna sitter på Delat pass | **Ja** (synlighet för vikarien) | **A1 ★** Båda knapparna i knappraden |
| **B** | «Bygg hallen» i Golvklart från Delat pass | **Ja** (ingår i Scout-förslaget) | **B1 ★** Visa som i vanliga Golvklart |
| **C** | Tillbakaväg och webbläsarens bakåtknapp | Nej — teknisk rekommendation | **C1 ★** |
| **D** | Bara läsning, inget sparas | Nej — teknisk rekommendation (krav i kortet) | **D1 ★** |
| **E** | Storlek och SQL | Nej — teknisk rekommendation | **E1 ★** |
| **F** | Tester, smoke-map och footer | Nej — teknisk rekommendation | **F1 ★** |

---

## A. Knappar på Delat pass *(behöver Christoffer)*

- **A1 ★** **Båda knapparna i knappraden på Delat pass.** **Golvklart** och **Förrådslista** läggs i `.share-actions` efter «Skriv ut passet» och före «Till planeringen», som vanliga sekundärknappar. «Kör passet» förblir primärknapp. Samma etiketter som i Hallöversikt.
- **A2** **Bara Golvklart på Delat pass.** Förrådslista nås inifrån Golvklart, där knappen redan finns. Ett tryck mindre på Delat pass, men två tryck för att se redskapen.
- **A3** **Gör hallkartan på Delat pass tryckbar** så att den öppnar Golvklart. Ingen synlig knapp; svårt att upptäcka. Avråds.

## B. «Bygg hallen» *(behöver Christoffer)*

- **B1 ★** **Visa «Bygg hallen» i Golvklart från Delat pass, precis som i vanliga Golvklart.** Vikarien går station för station i nummerordning och bockar «Byggd». Bockarna ligger bara i minnet och försvinner när Golvklart stängs. Scout-förslaget #2 nämner uttryckligen «Golvklart (med Bygg hallen)».
- **B2** **Dölj «Bygg hallen» på Delat pass.** Färre knappar, men vikarien får inte steg-för-steg-hjälpen som förslaget bygger på.

## C. Tillbaka till Delat pass *(teknisk rekommendation)*

- **C1 ★** **Vy i komponentstate, `#dela=` orörd.** Golvklart och Förrådslista öppnas som state i `SharePass`. «Avsluta golvklart» och «Stäng» går tillbaka till samma Delat pass. Webbläsarens bakåtknapp beter sig som i dag på Delat pass (lämnar länken). Ingen ny hash, så delningslänken ändras aldrig.
- **C2** Lägg Golvklart i hashen eller i historiken så att bakåtknappen stänger Golvklart. Kräver ändring i `App.tsx` hash-läsning och riskerar att tappa delningstoken. Avråds för Effort S.

## D. Bara läsning *(teknisk rekommendation)*

- **D1 ★** **Gästläge i `HallBoard`.** Ny valfri prop `sharedGuest`:
  - Effekten som städar och föreslår placeringar (rad 199–214) körs inte alls, så `saveDraft` aldrig anropas och Delat pass visas exakt som länken beskriver.
  - Stationsdetaljen får inga `onEditEquipment` / `onUseSuggestedEquipment`, och `StationComposeSheet` renderas inte.
  - `ForradslistaSheet` får valfri prop `readOnly`: tomt läge visar bara «Inga redskap summerade ännu.» utan hinten som pekar på «Redigera redskap» (rad 409–411) och utan «Använd alla förslag på hallen». Ingen ny text.
  - Inga tipsspår: `tips` skickas inte vidare till `ActivityDetail`, så ingen tips-dismiss skriver till `localStorage`.
  - «Byggd»-bockar och zoom ligger i minnet som i dag.
- **D2** Egen ny Golvklart-komponent för Delat pass. Dubblerar golvläget och kostar mer i ingången. Avråds.

## E. Storlek och SQL *(teknisk rekommendation)*

- **E1 ★** **0 SQL, inga nya filer, allt i befintlig ingång.** `HallBoard`, `ForradslistaSheet` och `SharePass` ligger redan i ingången (`App.tsx` rad 2 och 6, `HallBoard.tsx` rad 66), så ingen lazy-laddning behövs. Inga nya `UI`-texter om A1 används (befintliga `hallFloorReady`, `forradslistaOpen`, `forradslistaOpenAria`). Ingång (`index-*.js` + `index-*.css`) ≤ **+512 B gzip** mot `c787532` (155 697 B gz6 → max 156 209 B gz6). `export.css` ändras bara om knapparna inte bryts snyggt; `App.css` rörs inte (delad kärna).
- **E2** Lazy-ladda `HallBoard` från `SharePass`. `HallBoard` finns redan i ingången, så det sparar inget. Avråds.

## F. Tester, smoke-map och footer *(teknisk rekommendation)*

- **F1 ★** `SLICE_NUMBER = '80'` i `app/src/data/blockMeta.ts` rad 97; literaler 79 → 80 i `feedback.test.ts` rad 25, 45, 46, `clubTemplates.test.ts` rad 316 och `station3d.test.ts` rad 12, 14, 15. Nytt rent enhetstest som avkodar en delad länk och visar att `hallPlacements` och `stationEquipment` finns kvar för Golvklart och Förrådslista. QM:s L4: lägg `app/src/components/Hall3DView.tsx`, `app/src/lib/station3d/contextGuard.ts` och `app/src/lib/station3d/hall3dMath.ts` i `verifier/smoke-map.json`.
- **F2** Inga nya enhetstester, ingen smoke-map-ändring. Avråds.

---

## Låsrad

Om alla ★: «Ja, lås A1 B1 C1 D1 E1 F1».

Avvisas om ★ låses: A2, A3, B2, C2, D2, E2, F2.
