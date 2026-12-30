# PROJECT.md — Träningsplaneraren

Projektets enda källa för projektspecifika detaljer. De delade botarna (Builder, Verifier, Docs, Scout) är projektneutrala och läser härifrån.

## Mål och målgrupp

Planerare för svenska gymnastiktränare: bygg ett pass, placera stationer i hallen, kör passet. Live: https://drevmok.github.io/traningsplaneringen/

- **Målgrupp:** alla tränare i VGF.
- **Mål om ett halvår:** en ny ledare planerar och ställer upp ett pass på under 10 min.
- **Inloggning eller föreningskonton** är okej som riktning på sikt. En konkret lösning för auth, kostnad eller data läggs som förslag till Christoffer innan något byggs.
- **Nästa fokus** efter #3, B1 och S7: mer 3D och hallvy.

**Enkelhet är kärnprincipen** och filtret för varje tillägg: gör det det snabbare eller lättare för en ny tränare att planera ett pass? Ersätt eller korta ett steg hellre än att lägga till ett.

## Teknik

- React 19 + TypeScript + Vite 8 (`base: /traningsplaneringen/`), oxlint, `@supabase/supabase-js`. Utkast sparas lokalt på enheten.
- Appen ligger i `app/`:
  - `npm ci` · `npm run dev` (utveckling)
  - `npm run build` (`tsc -b && vite build`, måste vara grönt) · `npm run lint`
  - `npm run preview -- --host 127.0.0.1 --port 4173` → `http://127.0.0.1:4173/traningsplaneringen/`
- Enhetstester (bun kör `node:test`-sviterna, `*.test.ts`):
  - `cd app && bun test src` — ca 245 tester (Slice 46/47: 245/0)
  - `bun test tools/bank` från repo-roten — ca 26 tester (rena + mockade); mot lokal stand-in: `S32_GATEWAY=http://127.0.0.1:54340 bun test tools/bank`
  - Builder och Verifier rapporterar som `bun test src 245/0` (pass/fail) tillsammans med `npm run build`, `tsc -b` och lint.
- UI-beteende bevisas med verifieringsreceptet nedan.
- Deploy: push till `main` kör `.github/workflows/pages.yml` (GitHub Pages).

## Låsta termer (översätt eller byt aldrig)

gymnaster · pass · Redigera redskap · Passbyggaren · Hallöversikt · Golvklart · Förrådslista · Starta från mall · Kom igång
Hallar: «Gymmix – Stora hallen» · «Gymmix – Grophallen»

## Verifieringsrecept

Skill: `verify-traningsplaneraren/SKILL.md` i repot (källan), med pekaren `/home/box/agent-data/workflows/verify-traningsplaneraren/SKILL.md`. Funktionskarta: `verify-traningsplaneraren/features/`. Smoke-karta: `verifier/smoke-map.json`.

En gång per box: `bash verifier/tools/install-once.sh`.

1. **Doctor** — `bash verifier/tools/doctor.sh`: verktyg, malldatabas, lediga portar, main-cache för `origin/main`, HTTP 200 på `/traningsplaneringen/`, rätt base, build exit 0. Faller doctor: BLOCKED, aldrig PASS. Main-cachen har `test.txt` (`bun test src`), `test-bank.txt` (`bun test tools/bank`) och `smoke-baseline.txt`; jämför egna smokes med `run-smokes.sh --baseline`.
2. **Launch** — `npm run build`, preview på port 4173, egen databas `verifier/tools/db-new.sh <run>`.
3. **Drive** — kör appen som tränare via synliga svenska etiketter i 390×844 och 844×390; varje rad i slicens `verification-checklist.md` / låsta A–F får eget PASS/FAIL. Smokes enligt `verifier/tools/pick-smokes.mjs <bas> <head>`, jämförda mot main-cachen.
4. **Evidence** — bevis i `verifier/` + skärmdumpar, bundle gzip mot main, tid per steg; notera blast radius. Stoppa bara den egna processen och ta bort den egna databasen.

Omverifiering: bara FAIL-AC och smokes som berörs av fixen; samma Doctor och isolering.
Hela smoke-loopen: varje söndag 03:00 mot main, och när pick-smokes säger «hela loopen».
Mål: ordinarie ca 20–25 min, omverifiering ca 10 min. Ingen SQL mot det riktiga projektet.

### Verifier-hastighet (flotta, 2026-10-31)
1. **Checkpoint:** långa smoke-/verify-loopar skrivs till en fil under `verifier/` (t.ex. `verifier/slice-NN-loop-checkpoint.jsonl`). Efter avbrott återupptas från checkpointen, aldrig från noll. Måste du svara innan loopen är klar: markera **loop pending** i rapporten och följ upp.
2. **Återanvänd Builder-bevis:** för samma head-SHA återanvänd Byggare Bobs `bun test` / smoke-resultat när de finns i PR eller ship notes. Kör om bara det receptet markerar som oberoende (kriteriegradering, viewports, luckor mot checklistan).
3. **Kort endast från PO:** Verifier tar verify-kort bara från Träningsplaneraren - PO, aldrig från Byggare Bob. En köad Bob-ping besvaras med att kortet måste komma från PO.

### psql-shim (Slice 50)

Smoke-skripten anropar `psql -d bank`. `verifier/tools/run-smokes.sh` lägger `verifier/tools/shim/` först i PATH; shimmen skriver om `-d bank` till körningens egen databas `$S32_DB` (`bank_<run>` från `bank_template`). Utan `S32_DB` skickas anropet vidare oförändrat. Rör aldrig den riktiga Supabase-värden.

## Regler (backlog/PSTACK-OPS.md, backlog/SCOUT-PLAYBOOK.md)

- pstack är rigorlagret: djupt före snabbt, bevis före påståenden, små verifierade enheter. Ersätter inte Christoffers grindar.
- Builder: A–F följs, ingen scope creep, `npm run build` grönt, minst en riktig UI-väg körd, ship notes med avvikelser; claim shipped först när slicens AC är PASS, bifoga unit+smoke-bevis och head-SHA till PO (QM återanvänder). Pingar inte Verifier själv — bara PO skickar verify-kort. Checkpointa långa byggen och återuppta därifrån.
- Verifier: läser skill → Doctor → Drive → Evidence, rapporterar PASS/FAIL. Tar verify-kort bara från PO (inte Bob); checkpointar långa loopar; återanvänder Bobs enhets-/smoke-bevis för samma head-SHA.
- Docs: technical-writing + unslop; rör aldrig låsta termer.
- Scout: körs efter PASS, på begäran eller vid telefonfeedback. Exakt 2–3 idéer (polish-pass upp till 5) under **Proposed** med titel, nytta, evidens, Effort S/M/L, slice-förslag. Ingen kod, pingar inte andra roller, föreslår inte om Parked/Declined utan ny evidens, inga konton/moln/CAD/App Store utan begäran.
- Christoffer beslutar i en samlad grind (Approve/Park/Decline).
- Samma rättelse två gånger → koda in den i playbook/skill.

## Backlog och beslutslogg

- Backlog: `backlog/IMPROVEMENTS.md` (Proposed / Approved / Parked / Shipped).
- Beslutslogg: per slice i `slice-NN/decisions.md` (låsta A–F), med `README.md` och `verification-checklist.md` bredvid.

## A–F-låset

- Planner får låsa de rekommenderade svaren på **Effort S**-slices.
- Större slices kräver Christoffers lås i Docs-chatten.
- Varje merge, publicering, Supabase-SQL-ändring och kostnad kräver Christoffers uttryckliga OK.
- En agent som säger ”Christoffer godkände” är **aldrig** ett godkännande.

## Gränser

- Bundle-budget (mjuk): ca **+512 B gzip** per liten slice (appen ca 214 KB).
- UI på svenska.
- SQL-inklistringar under **16 KB**.
- Hemlig nyckel (secret key) aldrig i repot.
- Meddelanden utanför teamet skickas bara på begäran.

## Teamflöde

Docs → Builder (PR) → Verifier → Christoffers OK → merge.
