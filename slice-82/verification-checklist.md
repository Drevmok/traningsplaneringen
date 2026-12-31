# Slice 82 — Verifieringschecklista

**Status:** **UTKAST** (uppdateras om PO ändrar något i A–E).  
**Viewports:** mobil stående `390×844`, mobil liggande `844×390`, desktop `1280×800`.  
**Inga console errors, inga uncaught page errors.**

Förbered tre lägen på startsidan: (a) inget utkast, (b) ett utkast med minst en Teknik-station, till exempel från «Planera pass», (c) ett tomt utkast. Anteckna utkastets titel och `localStorage`-nyckeln `gymnastics-planner-draft-v1` före varje prov.

---

## Del 1 — Startsidan och Slice 46

1. **Utan utkast (A1):** I läge (a) på `390×844` visar startsidan «Planera pass» som enda startknapp och ingen «Ny vecka». Startsidan ser ut som på `4a285eb`.
2. **Med utkast (A1):** I läge (b) på `390×844` är ordningen uppifrån: «Fortsätt passet» (primär), «Planera pass» (sekundär), «Ny vecka» (textknapp), «Rensa passet». «Ny vecka» har vanlig textfärg, inte «Rensa passet»s röda, och är minst 44 px hög.
3. **Tomt utkast (B1):** I läge (c) visas ingen «Ny vecka».
4. **Ingen skroll:** I läge (b) på `390×844` ryms startsidan utan skroll, som Slice 46 E1 kräver. Ingen sidledsskroll på `390×844`, `844×390` eller `1280×800`.
5. **Samma i andra vyer:** Samma ordning och vikt på `844×390` och `1280×800`.

## Del 2 — «Ny vecka» från startsidan

6. **Bekräftelsen (C1):** Tryck «Ny vecka». Samma dialog som i Passbyggaren visas: «Ny vecka från det här passet?», samma text, «Avbryt» och «Skapa kopia».
7. **Avbryt:** Tryck «Avbryt». Startsidan visas igen, och utkastet i `localStorage` är identiskt med före. Tryck utanför dialogen ger samma resultat.
8. **Skapa kopia:** Tryck «Ny vecka» och sedan «Skapa kopia». Passbyggaren öppnas med kopian: titeln börjar med «Ny vecka — », och övningar, minuter, hall och placeringar är samma som i förra passet.
9. **Förra passet som mall:** Efter «Skapa kopia» finns förra passet i «Mina mallar», om det inte redan fanns där. Gör «Ny vecka» en gång till: ingen dubblett läggs till.
10. **Slice 63:** Om kopian har Teknik med en svårare variant visas «Gör Teknik ett steg svårare» i Passbyggaren, som när «Ny vecka» görs i Passbyggaren.
11. **Två tryck:** Från startsidan i läge (b) når ledaren kopian i Passbyggaren med två tryck: «Ny vecka» och «Skapa kopia».
12. **Omladdning:** Ladda om efter «Skapa kopia». Startsidan visar «Fortsätt passet» med kopians titel.

## Del 3 — Befintliga vägar orörda

13. **«Fortsätt passet», «Planera pass», «Rensa passet»:** Alla tre fungerar som på `4a285eb`, både med och utan utkast.
14. **«Ny vecka» i Passbyggaren:** Öppna Passbyggaren och tryck «Ny vecka». Bekräftelsen, kopian och Slice 63-erbjudandet fungerar som på `4a285eb`. Knappen är fortfarande avstängd för ett tomt pass.

## Del 4 — Budget och kvalitet

15. **Ingångsbudget:** `npm run build` grön. `index-*.js` + `index-*.css` ≤ **+512 B gzip** mot `4a285eb` (156 183 B gz6, alltså max 156 695 B gz6).
16. **Enhetstester och lint:** `cd app && bun test src` alla gröna, inklusive nytt `slice82.test.ts`. `npm run lint` 0 fel.
17. **Footer och SQL:** `SLICE_NUMBER === '82'`, footer visar «Träningsplaneraren · Slice 82», 0 SQL-filer tillagda.
18. **Smokes för startsidan:** Smokes som startar från «Planera pass», «Fortsätt passet» eller «Rensa passet» är PASS, till exempel `slice-39`, `slice-45` och `slice-46`.
