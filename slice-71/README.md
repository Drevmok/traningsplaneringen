# Slice 71 — QM-anmärkningar Slice 68

**App:** Träningsplaneraren
**Status:** **SHIPPED** (PR #80, merge `74d4cf7`, 2026-12-01). A–F = Docs ★, valda av PO i autonomt läge; inte ett lås av A–F från Christoffer. Posten godkänd av Christoffer 2026-12-01 06:14. Bas: Slice 70:s head (70 byggs först från main @ `68a8fe2`). Gren: `slice-70-71-docs`.
**Uppdrag:** De två Low-fynden från QM i Slice 68. Godkänd av Christoffer 1 dec 2026 06:14 (Europe/Stockholm), via PO: «Godkänn QM-anmärkningarna från Slice 68». Inte S5, S7 eller S8 (S5 är Approved, pack senare).
**Effort:** **S**. Ingen SQL. Inte en ny katalog, inte filter i biblioteket, inte ersättningsförslag.
**Källa:** QM-rapport `/workspace/s68-verify/verifier/slice-68-verify-report.md` (25 nov). Inget AC i Slice 68 bröts; det här är puts. Fynden finns kvar på main `68a8fe2` (hotfix #77 rörde dem inte).

Slice 70 och 71 är **två separata slicar**, byggda i ordning (71 ovanpå 70). De slås inte ihop. Varje slice har eget `SLICE_NUMBER`.

## Varför

«Föreningen saknar» ska se likadan ut i Redigera redskap som i Bygg hallen, och en skärmläsare ska höra att biblioteksknappen fortfarande lägger till redskapet.

## QM, ordagrant (Low)

> Saknade bibliotekknappar byter aria-label från «Lägg till …» till «Föreningen saknar {label}» (a11y-nit; knappen är fortfarande klickbar)

> Rad-texten «Föreningen saknar» i redigeringsbladet renderas mörk, medan Bygg hallen visar orange — kosmetiskt

## Kod i dag (main @ `68a8fe2`, läst — ingenting byggt)

- Synlig rad: `UI.clubMissingLine` = «Föreningen saknar: {labels}», via `clubMissingCopy`, i tre ytor:
  - Redigera redskap: `StationComposeSheet.tsx` rad 245, `<p className="club-missing" role="status">` inne i `<div className="modal station-compose-sheet">`.
  - Bygg hallen: `HallBoard.tsx` rad 734, `<p className="club-missing">` i stegpanelen (inte i `.modal`).
  - Utskrift: `PassPrint.tsx` rad 135, samma klass.
- Färg: `App.css` rad 3171, `.club-missing{color:#a50}` (orange). I bladet vinner `.modal p { color: #44403c; }` (rad 1004–1008, specificitet 0,1,1 mot 0,1,0) — därför blir just *raden* mörk. Bygg hallen och utskriften ligger inte i `.modal` och förblir `#a50`.
- Receptraden sätter också `club-missing` på `<li>`, men etikettsbarnen har `.station-compose-recipe-label { color: #292524 }`. Det är inte QM:s fynd (fyndet är rad-texten «Föreningen saknar»).
- Aria: saknad biblioteksknapp (rad 266–269) byter `aria-label` från `UI.composeAddPiece` («Lägg till {label}») till `UI.clubMissingAria` («Föreningen saknar {label}», utan kolon). Knappen anropar fortfarande `addPiece` och är klickbar (Slice 68 E1).

## Scope (★)

- Samma orange `#a50` på statusraden i Redigera redskap som i Bygg hallen.
- Biblioteksknappens aria behåller handlingen «Lägg till …» och nämner att föreningen saknar redskapet.
- `SLICE_NUMBER = '71'`. Ingen SQL.

## Ej scope (står tills Christoffer säger annat i A–F)

- Inte S5, S7 eller S8. Inte Slice 70 (liggande Kör passet).
- Inte att återuppliva «Vad finns i hallen ikväll?» / filtret «Visa bara övningar vi kan köra ikväll».
- Inte den parkerade egna redskapskatalogen. Inte ersättningsförslag. Inte Förrådslista. Inte att filtrera biblioteket.
- Inte att byta färg i Bygg hallen eller utskriften (de är redan `#a50`).

## A–F (★ = Docs förslag; låses av Christoffer)

### A. Kanonic färg
- **A1 ★** `#a50` (redan på `.club-missing`, som i Bygg hallen och utskriften) är kanonisk. Höj specificiteten så att statusraden i bladet vinner över `.modal p` (t.ex. `.modal p.club-missing { color: #a50; }`). Ingen ny färg.
- A2 Inför `#9a3412` (befintlig saknar-familj) överallt, även i Bygg hallen. Ändrar en yta som redan är rätt. Avråds.
- A3 Lämna bladet mörkt. Ignorerar fyndet. Avråds.

### B. Vad som färgas i bladet
- **B1 ★** Bara statusraden «Föreningen saknar: …» (`p.club-missing`). Det är QM:s fynd. Receptradens etikett och biblioteksknapparna lämnas som i dag.
- B2 Färga även receptradens etikett orange när redskapet saknas. Fint men inte efterfrågat; mer CSS.
- B3 Ny ram eller bakgrund på biblioteksknapparna. Utanför fyndet. Avråds.

### C. Aria
- **C1 ★** Handling först: `aria-label` på saknad biblioteksknapp blir «Lägg till {label}. Föreningen saknar {label}» (sätt ihop befintliga `UI.composeAddPiece` och `UI.clubMissingAria`, eller uppdatera `clubMissingAria` till den sammansatta strängen). Knappen förblir klickbar.
- C2 Lämna `aria-label` som bara «Föreningen saknar {label}». Ignorerar fyndet. Avråds.
- C3 `aria-label` förblir «Lägg till {label}», saknas-status bara som `aria-description`. Renare semantik, men sämre stöd i en del hjälpmedel.

### D. Omfång
- **D1 ★** Bara de två Low-fynden. Biblioteket filtreras inte, inga ersättningsförslag, Förrådslista orörd, Slice 47-formuleringar återupplivas inte. Bygg hallen och utskriften får samma färg som i dag.
- D2 Bredare ommärkning av saknade redskap. Avråds.
- D3 Bara ett av fynden. Avråds.

### E. Footer, bundle, relation till 70
- **E1 ★** Egen slice, `SLICE_NUMBER = '71'`, byggs ovanpå Slice 70. Inom +512 B gzip mot 70:s head (`build-dists.sh`, `gzip -9`, js+css TOTAL). Uppskattning före bantning **+0,02–0,10 kB** gzip (en mer specifik CSS-regel + ev. något längre aria). Går det över: korta CSS, inte släppa ett fynd, och rapportera — inget undantag utan Christoffers ja.
- E2 Slå ihop 70 och 71 till ett `SLICE_NUMBER`. Olika ytor och skilda budgetar. Avråds.
- E3 Höj +512 B-taket. Kräver hans ja. Inte förstaval.

### F. Tester
- **F1 ★** Enhetstest: saknad biblioteksknapps `aria-label` börjar med «Lägg till» och innehåller «Föreningen saknar». Befintliga `clubEquipment`- och PassPrint-68-tester gröna. Färg: i checklistan, computed color på bladets `p.club-missing` är `#a50` (samma som Bygg hallen). `pick-smokes` mot 70:s head (eller `68a8fe2` om 70 redan är main). En mening i `hall-redigera-redskap.md`. `SLICE71-SHIPPED.md`.
- F2 Ny egen smoke. Onödigt.
- F3 Bara checklistan, inget aria-test. Avråds.

## Öppna frågor (besvaras vid lås)

1. **Aria:** C1 (sammansatt etikett, ★) eller C3 (`aria-description`)?
2. **Omfång på färg:** B1 (bara statusraden, ★) eller B2 (även receptradens etikett)?

## Låsrad

Om alla ★: «Ja, lås A1 B1 C1 D1 E1 F1».
