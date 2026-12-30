# Slice 81 — HANDOFF (Byggare Bob)

**Status:** **UTKAST**. Börja inte bygga förrän PO skickar byggkort efter PO:s lås av A–F i `decisions.md`.  
**Bas:** main @ `9d43450` (Slice 80, PR #98).  
**Antagna val nedan:** rekommendationerna **A1 B1 C1 D1 E1 F1** (justera om PO låser annat).  
**SQL:** Ingen (0 SQL).

---

## 1. Mätt baslinje på `main @ 9d43450`

Uppmätt i worktree `/workspace/gp-s81d` på `9d43450`, efter `npm ci`:

- `cd app && bun test src`: **396 pass, 0 fail** (49 filer).
- `cd app && npm run build` (`tsc -b && vite build`): **grön**.
- `cd app && npm run lint` (`oxlint`): **0 fel**, 8 befintliga varningar.
- `bun test tools/bank` (repo-roten): **19 pass, 2 fail, 5 skip**. Se avvikelser.
- `npm test` finns inte som skript i `app/package.json`. Testerna körs med `bun test src`, som i PROJECT.md.
- Bundle:
  - Ingång JS `index-CF8b1Jne.js`: 479 348 B raw · 143,38 kB Vite gzip · **141 645 B** gz6.
  - Ingång CSS `index-DNuQYTHa.css`: 71 961 B raw · 14,30 kB Vite gzip · **14 250 B** gz6.
  - **Ingång totalt: 157,68 kB Vite gzip (155 895 B gz6).**
  - Lazy 3D-chunk `Station3DSheet-277S14DL.js`: 694 006 B raw · 176,19 kB Vite gzip · 174 077 B gz6 (Slice 81 rör den inte).
  - `session-D9X2EZD5.js`: 1 145 B gz6. `dist-DvjAMUvs.js` (Supabase): 54 445 B gz6.

**Budget Slice 81:** ingång ≤ **+512 B gzip** mot `9d43450`, alltså max **156 407 B gz6**.

---

## 2. Så fungerar det på `9d43450` (verifierat)

### Delat pass
- `app/src/App.tsx:101–125` läser `#dela=` och sätter `shared`. `App.tsx:370–371` renderar `<SharePass session={shared} onSave={saveShared} onRun={openRunFromShare} />`. Ingen inloggning krävs.
- `app/src/components/SharePass.tsx`:
  - Rad 22–26: props `session`, `onSave: (run: boolean) => void`, `onRun: () => void`. Varken `onSave` eller `onRun` tar emot ett pass.
  - Rad 29: `const cards = stationCards(session)`, används bara för att visa «Spara och kör» (rad 83).
  - Rad 32: `guestView` (Slice 80 C1). Rad 46–58: `guestView === 'floor'` renderar `<HallBoard sharedGuest initialFloor session={session} … />`.
  - Rad 65–68: rubrik med titel och minuter.
  - Rad 69–113: knappraden `.share-actions`. «Kör passet» rad 70–82 anropar `onRun()` (rad 78). «Spara och kör» rad 83–87 och «Spara på den här enheten» rad 88–94 går via `askSave` (rad 41–44). Golvklart rad 99–101, Förrådslista rad 102–109, «Till planeringen» rad 110–112.
  - Rad 115: `<HandoverCard session={session} />`, under knappraden.
  - Rad 117–142: tidslinjen, titel per rad på rad 133.
  - Rad 146–155: `HallCanvas` med `session`.
  - Rad 168–175: `ForradslistaSheet readOnly` med `listSessionItems(session)`.
  - Rad 177: `PassPrint session={session}`. `PassPrint.tsx:35` renderar `HandoverCard`.
- `openRunFromShare` (`App.tsx:223–226`) sätter `runSession` till `shared`. `RunPass` renderas på `App.tsx:431–433`, och `onClose` sätter bara `runSession = null`, så `SharePass` står kvar monterad med sitt state.
- `saveShared` (`App.tsx:271–283`) gör `adoptAsDraft(shared)` på `shared` i `App`, inte på något i `SharePass`.

### Erfaren ledare
- `app/src/types.ts:78`: `experiencedCoachOnly?: boolean`.
- I seed-banken är två övningar märkta: `tech-rondat-flickis` «Rondat–flickis» och `tech-salto-fran-hojd` «Salto från höjd». Båda har `progressionOf`: `tech-flickis-kudde` «Flickis med flickiskudde» respektive `tech-falla-bakat-hojd` «Falla bakåt från höjd till rygg».
- Egna övningar kan också vara märkta. `ShareOwn` bär `experiencedCoachOnly`, `progressionOf` och `regressionOf` i länken (`app/src/lib/ownActivities.ts:65–67`, `379–381`).
- `app/src/lib/stationCards.ts:44–61`: `stationCards(session)` ger Teknik-stationerna i passordning med `rank` och `experienced` (rad 59), men utan `item.id`.
- `app/src/lib/hall.ts:128–131`: `isPlaceableItem` är sant när övningen är Teknik. `placeableItems` (rad 137–139) ger samma ordning som `stationCards`.
- `app/src/components/HandoverCard.tsx:14`: raden «Erfaren ledare: …» i «Till vikarien», från `handoverCard` (`app/src/lib/handoverCard.ts:27`). Den har inga knappar.
- `app/src/components/RunPass.tsx:184`: «Erfaren ledare» visas på steget under körningen.
- Texter: `UI.experiencedCoach` = «Erfaren ledare» (`blockMeta.ts:193`), `UI.experiencedCoachWarning` (`blockMeta.ts:194–195`) slutar «Du kan ändå lägga till övningen.» och passar inte här.

### Lättare
- `app/src/lib/variantLinks.ts:14–15`: `easierOf(a, getById)` ger `progressionOf`, annars en övning vars `regressionOf` pekar hit. Saknas målet blir svaret `undefined`.
- `app/src/lib/variantLinks.ts:22–32`: `swapSessionActivity(session, itemId, nextActivityId)` byter bara `activityId`. Id, minuter, anteckning, ordning och `stationEquipment` behålls. `hallPlacements` pekar på `item.id` och ändras inte.
- `app/src/components/BlockCard.tsx:88–92` och `:113–128`: Lättare/Svårare i Passbyggaren, bara för Teknik, anropar `onSwapActivity(item.id, a.id)`. `SessionBuilder.tsx:627` skickar bytet till `onChange`, som sparar utkastet.
- `getActivityById` (`seedActivities.ts:1157–1159`) hittar egna övningar från länken, banken och seed.

---

## 3. Byggplan (A1 B1 C1 D1 E1 F1)

### 3.1 `SharePass.tsx`: lokal kopia (B1, C1)
- Nytt state `guestSession`, start `session`. Om `session` byts (ny `#dela=`-länk) sätts `guestSession` om till `session`.
- Ersätt `session` med `guestSession` i rad 29, 51, 66–67, 73, 115, 121–133, 147, 171 och 177. Utan byte är de lika.
- Lättare: `setGuestSession((s) => swapSessionActivity(s, itemId, nextId))`.

### 3.2 Nytt block «Erfaren ledare» (A1, D1)
- Placering: mellan `</header>` (rad 68) och `<div className="share-actions">` (rad 69).
- Rader: `placeableItems(guestSession)` med index + 1 som stationsnummer, filtrerat på `getActivityById(item.activityId)?.experiencedCoachOnly`. Samma nummer som i «Till vikarien» och utskriften.
- Varje rad: «N. Titel». Knappen **Lättare** (`UI.easier`) bara om `easierOf(activity, getActivityById)` ger en övning. `aria-label` kan vara «Lättare: titel» med befintliga ord. Ingen ny UI-text.
- Inga rader: rendera inget.
- Blocket kan ligga i `SharePass.tsx` eller i en liten komponent bredvid `HandoverCard`. Ingen ny fil krävs.
- CSS i `app/src/export.css`, bredvid `.handover` (rad 37–52). Ingen sidledsskroll på 390 px.

### 3.3 `App.tsx`: kör och spara det som visas (C1)
- `SharePass` props: `onRun: (session: Session) => void` och `onSave: (run: boolean, session: Session) => void`.
- «Kör passet» skickar `guestSession`. `openRunFromShare` använder det passet i stället för `shared`.
- `askSave` och `ReplaceDraftConfirm` (rad 158–167) skickar `guestSession` till `onSave`. `saveShared` gör `adoptAsDraft` på det passet.
- `shared` i `App` ändras inte, så `#dela=` och omladdning ger originalet (D1).

### 3.4 `SLICE_NUMBER` och tester
Alla literaler 80 som hör till slice-numret på `9d43450`:

| Fil:rad | Nu | Byt till |
|---|---|---|
| `app/src/data/blockMeta.ts:97` | `export const SLICE_NUMBER = '80'` | `'81'` |
| `app/src/lib/feedback.test.ts:25` | `'Version: Slice 80'` | `81` |
| `app/src/lib/feedback.test.ts:45` | `assert.equal(SLICE_NUMBER, '80')` | `'81'` |
| `app/src/lib/feedback.test.ts:46` | `'Träningsplaneraren · Slice 80'` | `81` |
| `app/src/lib/clubTemplates.test.ts:316` | `'Träningsplaneraren · Slice 80'` | `81` |
| `app/src/lib/station3d/station3d.test.ts:12` | `describe('station3d (Slice 80)'` | `Slice 81` |
| `app/src/lib/station3d/station3d.test.ts:14` | `'…/eq-plint.glb?v=80'` | `v=81` |
| `app/src/lib/station3d/station3d.test.ts:15` | `'/models/eq-madrass.glb?v=80'` | `v=81` |

`app/src/lib/slice80.test.ts:79` och `:107` har «Slice 80» i `describe`-namn men kontrollerar inget slice-nummer. Lämna dem.

Nytt test `app/src/lib/slice81.test.ts`, i samma stil som `slice80.test.ts` (`renderToStaticMarkup`):
1. Delat pass med Rondat–flickis och Salto från höjd: blocket finns, står före `share-actions` i markupen, har två rader och två Lättare-knappar.
2. Delat pass utan Erfaren-station: inget block.
3. `swapSessionActivity` på Erfaren-raden: bara `activityId` ändras, minuter, `stationEquipment` och `hallPlacements` är lika, och raden försvinner ur listan.
4. Rendering skriver inget till `localStorage`.

Låsta termer **Delat pass**, **Golvklart**, **Förrådslista** och **Passbyggaren** oförändrade.

### 3.5 Smoke slice-44
`verifier/slice-44-builder-smoke.mjs:141` (AC10) jämför knapparna i `.share-actions`. Blocket ligger utanför knappraden och lägger inga knappar där, så AC10 påverkas inte.

---

## 4. Utanför slicen

- **B1** «Ny vecka» direkt på startsidan och **S7** Rotationsklocka med grupper.
- Erfaren-varning för egna pass i Passbyggaren eller Kör passet.
- Ångra eller «Svårare» på Delat pass (D2).
- Ändring av «Till vikarien» eller delningsformatet.

---

## 5. Avvikelser noterade på `main @ 9d43450`

- `bun test tools/bank`: 2 fail i `export-seed --chunked` («committed parts equal a fresh run…» och «single-file output is unchanged…»). Samma två som på `c787532`. Utanför Slice 81.
- `slice-80/README.md`, `HANDOFF.md` och `verification-checklist.md` står kvar som **UTKAST** trots att Slice 80 är Shipped. `slice-80/decisions.md` är LÅST. Lämnade orörda.
- `PROJECT.md` hade redan avsnittet «Mål och målgrupp». Slice 81-docs lägger till fyra punkter där och ändrar inget annat.
