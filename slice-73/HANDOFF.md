# Slice 73 — HANDOFF till Builder (FÖRESLAGEN: A1 B1 C1 D1 E1 F1)

**Status:** **FÖRESLAGEN**. Builder bygger när PO skickat byggkortet efter lås (Docs pingar inte Bob). Bas main @ `a505c9c`, docs-gren `slice-73-docs`. **Ingen merge utan Christoffers OK.**
**SQL:** ingen. Delningsformatet är oförändrat (`notes` följer redan med).
**Bundle:** inom +512 B gzip mot `a505c9c` (`verifier/tools/build-dists.sh`, `gzip -9`, js+css TOTAL). Uppskattning före bantning +0,35–0,70 kB. Går det över: korta den nya CSS:en och återanvänd befintliga klasser först, inte ta bort fältet eller kortet, och rapportera — inget undantag utan Christoffers ja.
**Egen worktree från `a505c9c`.** Huvudklonen `/workspace/gymnastics-planner` lämnas som den är. Städa den inte, och kör inte Doctor eller smokes därifrån.
Inte idé 2, idé 3 eller B1. Inga konton. Ingen ändring av delningsformatet, Förrådslistans regler, Kör passet eller Hallöversikt.

## 1. Hjälp (B1, C1, D1)

Ny ren fil `app/src/lib/handoverCard.ts`:

```ts
handoverCard(session): { hall: string; minutes: number; stations: number;
  gear?: string; experienced: string[]; note?: string } | null
```

- `hall` = `getPreset(session.hallTemplateId).label`. `minutes` = `session.totalMinutes`.
- `stations` = antal Teknik-poster (`placeableItems(session).length`).
- `gear` = `aggregateStationEquipment(listSessionItems(session))` → `stationEquipmentLabelText(labelSv, count)` med ` · ` emellan. Tom → `undefined` (B1: bara sparade listor, ingen förslagsräkning).
- `experienced` = titlar ur `stationCards(session)` där `experienced`, i passordning. Tom lista → inte visad.
- `note` = `session.notes.trim()`, tom → `undefined`. Visas som text, aldrig som HTML.
- Returnerar `null` när `stations === 0` och ingen `note` (C1: inget kort).

## 2. Kort (C1, E1)

- Ny `app/src/components/HandoverCard.tsx` (props: `session`). Rubrik `UI.handoverTitle`, rader med etiketterna Hall, Tid, Stationer, `UI.stationEquipmentHeading`, `UI.experiencedCoach`, anteckningen som egen rad. Tomma rader renderas inte.
- `SharePass.tsx`: kortet **mellan `.share-actions` och tidslinjen**. Kör passet förblir ovanför vikningen i 390×844.
- `PassPrint.tsx`: kortet efter `.pass-sheet-head`, före tidslinjen.
- CSS i `export.css` (samma mönster som `.share-banner` / `.pass-station`). Kort, ingen ny layoutmodell, ingen ikon.

## 3. Fält i Dela (A1, D1)

- `ExportSheet.tsx`: ny prop `onChange(session)`. Ny sektion `.export-block` **ovanför** Kopiera länk: `h3` `UI.handoverTitle`, hint `UI.handoverNoteHint`, `textarea` (ca 3 rader, `maxLength={200}`, placeholder `UI.handoverNotePlaceholder`, `aria-label` = rubriken) som skriver `{ ...session, notes }`.
- `SessionBuilder.tsx` (rad ca 821): skicka `onChange` till `ExportSheet` på samma sätt som `handleTitle` (`withComputedTotal({ ...session, notes })`). Autosave tar hand om resten.
- Länken byggs om live (effekten finns redan). Inget extra Kopiera-steg.
- Rör inte `Session`-typen, `sharePass.ts`, `freshPass.ts`, `duplicateSession` eller `createSession`.

## 4. Footer och bantning (F1)

- `SLICE_NUMBER = '73'` i `blockMeta.ts`. Footer-literaler: `feedback.test.ts` (rad 25 `Version: Slice 72`, 45, 46) och `clubTemplates.test.ts` (rad 316): 72 → 73.
- Nya `UI`-nycklar i `blockMeta.ts` enligt README (`handoverTitle`, `handoverHall`, `handoverTime`, `handoverStations`, `handoverNoteHint`, `handoverNotePlaceholder`). Återanvänd `stationEquipmentHeading` och `experiencedCoach`.
- Rapportera exakta gzip-byte mot `a505c9c` och vad som bantades.

## 5. Tester (`bun test src`)

- Nytt `app/src/lib/handoverCard.test.ts`: (a) `null` utan Teknik och utan anteckning; (b) bara anteckning → kort med `note`; (c) Teknik med sparad lista → `gear` som Förrådslistan; (d) bara osatta förslag → ingen `gear`; (e) Erfaren-station → titeln i `experienced`; (f) anteckning med bara mellanslag → ingen `note`; (g) Grophallen → `hall` «Gymmix – Grophallen».
- Befintliga `sharePass.test.ts` och `PassPrint.test.ts` gröna; lägg till ett `sharePass`-test om `notes` överlever rundturen bara om det saknas.
- Ingen ny egen smoke. `pick-smokes a505c9c <head>` styr.
- Feature-karta: en mening i `verify-traningsplaneraren/features/passbyggaren.md` (Dela: fältet «Till vikarien»; Delat pass och utskrift: kortet).
- `SLICE73-SHIPPED.md`: urval (A–F), bantning, bundle-byte, head-SHA.

## 6. Bygg och PR

- `npm run build`, `npm run lint`, `bun test src` gröna.
- Bundle gz mot main @ `a505c9c` i PR; gå inte över +512 B (F1).
- Gren `slice-73-code` från `a505c9c`, PR mot main med `SLICE73-SHIPPED.md`. Ingen merge. Head-SHA och bevis till PO, inte till Verifier direkt.

## Avvisat (byggs inte, om ★ låses)

A2, A3, B2, B3, C2, C3, D2, D3, E2, E3, F2 och F3.

## Filer som rörs (förväntat)

- `app/src/lib/handoverCard.ts` + `handoverCard.test.ts` (nya)
- `app/src/components/HandoverCard.tsx` (ny)
- `app/src/components/SharePass.tsx`, `PassPrint.tsx`, `ExportSheet.tsx`, `SessionBuilder.tsx` (bara `ExportSheet`-raden)
- `app/src/export.css`
- `app/src/data/blockMeta.ts`, `app/src/lib/feedback.test.ts`, `app/src/lib/clubTemplates.test.ts`
- ev. en mening i `verify-traningsplaneraren/features/passbyggaren.md`
- `SLICE73-SHIPPED.md`

Rör inte `app/` utanför listan, inte `HallBoard.tsx`, `RunPass.tsx`, `HallChip.tsx`, `StationSketch.tsx`, `sharePass.ts` eller `session.ts`.
