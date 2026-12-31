# Slice 82 — HANDOFF (Byggare Bob)

**Status:** **UTKAST**. Börja inte bygga förrän PO skickar byggkort efter PO:s lås av A–E i `decisions.md`.  
**Bas:** main @ `4a285eb` (Slice 81, PR #100).  
**Antagna val nedan:** rekommendationerna **A1 B1 C1 D1 E1** (justera om PO låser annat).  
**SQL:** Ingen (0 SQL).

---

## 1. Mätt baslinje på `main @ 4a285eb`

Uppmätt i worktree `/workspace/gp-s82d` på `4a285eb`, efter `npm ci`:

- `cd app && bun test src`: **403 pass, 0 fail** (50 filer).
- `cd app && npm run build` (`tsc -b && vite build`): **grön**.
- `cd app && npm run lint` (`oxlint`): **0 fel**, 8 befintliga varningar.
- `bun test tools/bank` (repo-roten): **19 pass, 2 fail, 5 skip**. Se avvikelser.
- `npm test` finns inte som skript i `app/package.json`. Testerna körs med `bun test src`.
- Bundle:
  - Ingång JS `index-BEGbrRPe.js`: 480 096 B raw · 143,61 kB Vite gzip · **141 879 B** gz6.
  - Ingång CSS `index-SsoMCyzl.css`: 72 299 B raw · 14,35 kB Vite gzip · **14 304 B** gz6.
  - **Ingång totalt: 157,96 kB Vite gzip (156 183 B gz6).**
  - Lazy 3D-chunk `Station3DSheet-jj3db81f.js`: 694 006 B raw · 176,19 kB Vite gzip · 174 078 B gz6 (Slice 82 rör den inte).
  - `session-CSa4kWjD.js`: 1 146 B gz6. `dist-DvjAMUvs.js` (Supabase): 54 445 B gz6.

**Budget Slice 82:** ingång ≤ **+512 B gzip** mot `4a285eb`, alltså max **156 695 B gz6**.

---

## 2. Så fungerar det på `4a285eb` (verifierat)

### Startsidan
- `app/src/App.tsx:379` renderar `<Home onContinue={goContinue} onPlan={finishPlan} onReceive={receiveSession} foot={footerRows('home')} />`. `Home` importeras statiskt (rad 3).
- `app/src/components/Home.tsx`:
  - Rad 12–19: props `onContinue`, `onPlan`, `onReceive`, `foot`.
  - Rad 23: `const [draft, setDraft] = useState(() => loadDraft())`.
  - Rad 69–99: `.home-start`. Med utkast: «Fortsätt passet» `btn-primary home-start-primary` (rad 70–81, visar titel och minuter), «Planera pass» `btn-secondary home-start-secondary` (rad 82–89), «Rensa passet» `btn-text home-clear` (rad 90–98). Utan utkast: bara «Planera pass» som `btn-primary home-start-primary` (rad 85).
  - Rad 148–183: bekräftelsen för «Rensa passet».
- `goContinue` (`App.tsx:208–215`) läser utkastet, sätter `session` och `view = 'builder'`.
- CSS: `.home-start` är en kolumn med 12 px mellanrum (`export.css:1579–1584`). `.home-clear` har `min-height: 44px` och röd text (`export.css:1604–1607`). `.home-start-secondary` har `min-height: 48px` (`export.css:2064–2067`).
- Slice 46 A1: en «Planera pass»-knapp på startsidan. Med utkast: «Fortsätt passet» primär, «Planera pass» sekundär, sedan «Rensa passet» (`slice-46/README.md:34–40`). Slice 46 E1: startsidan ska rymmas på en skärm utan skroll på 390×844 (`slice-46/README.md`, «E — Start page»).

### «Ny vecka» i Passbyggaren
- Knappen: `app/src/components/SessionBuilder.tsx:439–448`, `btn-secondary`, `disabled={!hasItems}` (rad 443), `aria-label={UI.newWeekAria}`, text `UI.newWeek`. `hasItems = countSessionItems(session) >= 1` (rad 409).
- Bekräftelsen: rad 794–798, `<NewWeekConfirm onCancel={() => setShowNewWeek(false)} onConfirm={handleNewWeek} />`.
- `app/src/components/NewWeekConfirm.tsx:9–36`: rubrik `UI.newWeekTitle`, text `UI.newWeekBody`, «Avbryt» (`UI.wizardCancel`) och «Skapa kopia» (`UI.newWeekConfirm`). Tryck på bakgrunden avbryter.
- `handleNewWeek` (rad 312–317): `startNewWeek(session)`, `saveDraft(started.session)`, `stepWeekId = started.session.id`, stänger dialogen, `onChange(started.session)`.
- `startNewWeek` (`app/src/lib/savedTemplates.ts:129–132`): `archiveSessionIfNew` (rad 124–127) sparar passet som mall om det inte redan finns, och returnerar `duplicateSession(session)`.
- `duplicateSession` (`app/src/lib/session.ts:434–461`): nya id för pass, block och rader, hallplaceringarna följer de nya rad-id:na, titeln blir `newWeekTitle` («Ny vecka — …», rad 427–431), `date` och `basedOnTemplateId` tas bort.
- Slice 63: `stepWeekId` är en modulvariabel i `SessionBuilder.tsx:70`, inte exporterad. `stepOpen` startar som `stepWeekId === session.id` (rad 124). Erbjudandet «Gör Teknik ett steg svårare» visas på rad 596 när `stepOpen` och det finns Teknik med svårare variant.
- Texter: `blockMeta.ts:604` `newWeek: 'Ny vecka'`, `:605` `newWeekAria: 'Ny vecka från det här passet'`, `:606–609` bekräftelsens texter.

---

## 3. Byggplan (A1 B1 C1 D1 E1)

### 3.1 `Home.tsx` (A1, B1, C1)
- Importera `NewWeekConfirm`, `startNewWeek` och `countSessionItems`. Alla finns redan i ingången via `SessionBuilder`.
- Nytt state `confirmNewWeek`, start `false`.
- Visa knappen när `draft && countSessionItems(draft) >= 1` (B1), mellan «Planera pass» (slutar rad 89) och «Rensa passet» (börjar rad 90):
  - `<button type="button" className="btn-text home-new-week" aria-label={UI.newWeekAria} onClick={() => setConfirmNewWeek(true)}>{UI.newWeek}</button>`
  - Använd inte klassen `home-clear`, den ger röd text.
- `confirmNewWeek`: `<NewWeekConfirm onCancel={() => setConfirmNewWeek(false)} onConfirm={…} />`. Bekräfta: läs `loadDraft()` igen, kör `startNewWeek`, `saveDraft(started.session)`, markera kopian för Slice 63 (se 3.3), anropa en ny prop `onNewWeek(started.session)`.
- `useBodyScrollLock` (rad 25) låser i dag bara för «Rensa passet». Lägg till `confirmNewWeek`.

### 3.2 `App.tsx`
- Ny prop `onNewWeek: (session: Session) => void` på `Home`. Hanteraren gör som `goContinue` (rad 208–215) men med kopian: `patchTips(markChooseOrBuild)`, `setSession(withComputedTotal(next))`, `setHallStartFloor(false)`, `setView('builder')`.

### 3.3 Slice 63-erbjudandet (C1)
- `stepWeekId` är privat i `SessionBuilder.tsx:70`. Exportera en liten funktion, till exempel `markNewWeekCopy(id: string)`, som sätter `stepWeekId = id`. `Home` anropar den med kopians id före `onNewWeek`.
- `SessionBuilder` monteras med `key={session.id}` (`App.tsx:403`), så `stepOpen` läses vid montering och blir sant för kopian.
- «Ny vecka» i Passbyggaren använder samma variabel och ändras inte.

### 3.4 CSS
- `.home-new-week` i `export.css` bredvid `.home-clear` (rad 1604): `min-height: 44px`, vanlig textfärg. Bara om `btn-text` inte redan ger det.
- Med utkast blir startsidan en knapp högre (minst 44 px plus 12 px mellanrum). Kontrollera att startsidan på 390×844 fortfarande ryms utan skroll (Slice 46 E1). Om den inte gör det: rapportera mätningen till PO, minska inte knappar under 44 px.

### 3.5 `SLICE_NUMBER` och tester
Alla literaler 81 som hör till slice-numret på `4a285eb`:

| Fil:rad | Nu | Byt till |
|---|---|---|
| `app/src/data/blockMeta.ts:97` | `export const SLICE_NUMBER = '81'` | `'82'` |
| `app/src/lib/feedback.test.ts:25` | `'Version: Slice 81'` | `82` |
| `app/src/lib/feedback.test.ts:45` | `assert.equal(SLICE_NUMBER, '81')` | `'82'` |
| `app/src/lib/feedback.test.ts:46` | `'Träningsplaneraren · Slice 81'` | `82` |
| `app/src/lib/clubTemplates.test.ts:316` | `'Träningsplaneraren · Slice 81'` | `82` |
| `app/src/lib/station3d/station3d.test.ts:12` | `describe('station3d (Slice 81)'` | `Slice 82` |
| `app/src/lib/station3d/station3d.test.ts:14` | `'…/eq-plint.glb?v=81'` | `v=82` |
| `app/src/lib/station3d/station3d.test.ts:15` | `'/models/eq-madrass.glb?v=81'` | `v=82` |
| `app/src/lib/slice81.test.ts:139` | `assert.equal(SLICE_NUMBER, '81')` | `'82'` |

`app/src/lib/slice81.test.ts:66` och `:104` har «Slice 81» i `describe`-namn men kontrollerar inget slice-nummer. Lämna dem. Slice 81 lade till `slice81.test.ts:139`, som Slice 80 inte hade någon motsvarighet till.

Nytt test `app/src/lib/slice82.test.ts`, med `renderToStaticMarkup` och en `localStorage`-attrapp som i `slice80.test.ts`:
1. Utan utkast: startsidan har «Planera pass» och ingen «Ny vecka».
2. Med utkast som har övningar: knappordningen är «Fortsätt passet», «Planera pass», «Ny vecka», «Rensa passet». «Fortsätt passet» är `btn-primary`, «Planera pass» är `btn-secondary`.
3. Med tomt utkast: ingen «Ny vecka».
4. `startNewWeek` på utkastet ger en kopia med ny titel och nya id, och sparar originalet som mall bara en gång.

Låsta termer **Passbyggaren**, **Starta från mall** och **Kom igång** oförändrade. «Ny vecka», «Fortsätt passet», «Planera pass» och «Rensa passet» skrivs som i dag.

### 3.6 Smokes
Smokes som läser startsidan klickar på «Planera pass», «Fortsätt passet» eller «Rensa passet» med namn, till exempel `slice-39-builder-smoke.mjs:71–73`. En ny knapp med eget namn ändrar inte de klicken. Om någon smoke jämför hela knappordningen på startsidan och faller: rapportera det, ändra inte smoken utan PO.

---

## 4. Utanför slicen

- **S7** Rotationsklocka med grupper.
- Ändring av «Ny vecka» i Passbyggaren eller av bekräftelsen.
- «Ny vecka» från mallar eller flera sparade pass.

---

## 5. Avvikelser noterade på `main @ 4a285eb`

- `bun test tools/bank`: 2 fail i `export-seed --chunked`. Samma två som på `9d43450`. Utanför Slice 82.
- `slice-81/README.md`, `HANDOFF.md` och `verification-checklist.md` står kvar som **UTKAST** trots att Slice 81 är Shipped. `slice-81/decisions.md` är LÅST (PO-låst, Effort S). Lämnade orörda.
- Scout skrev att «Ny vecka» ska ligga «bredvid "Fortsätt passet"». A1 lägger den efter «Planera pass» för att behålla Slice 46:s ordning och vikt. Se `decisions.md` A.
