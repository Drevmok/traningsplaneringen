# Slice 71 — beslut

**Status:** Docs ★ valda av PO i autonomt läge (inte ett lås av A–F från Christoffer). Bas: Slice 70:s head (70 först från main @ `68a8fe2`). Gren: `slice-70-71-docs`. Detaljer i `README.md` och `HANDOFF.md`.

Docs förslag (★): **A1 B1 C1 D1 E1 F1**.

| Fråga | Förslag |
|---|---|
| A Färg | **A1 ★**: `#a50` är kanonisk (som Bygg hallen). Höj specificiteten så `.modal p.club-missing` vinner över `.modal p`. |
| B Vad färgas | **B1 ★**: bara statusraden «Föreningen saknar: …» i Redigera redskap. Inte receptrad eller ny knappstil. |
| C Aria | **C1 ★**: «Lägg till {label}. Föreningen saknar {label}». Knappen förblir klickbar. Inte C2. |
| D Omfång | **D1 ★**: bara de två QM-fynden. Inget filter, inga förslag, ingen Slice 47-återkomst. |
| E Bundle | **E1 ★**: `SLICE_NUMBER = '71'`, ovanpå 70. Inom +512 B gzip mot 70:s head. Uppskattning +0,02–0,10 kB. Inte slå ihop med 70. |
| F Tester | **F1 ★**: aria-test på biblioteksknappen. Färg i checklistan. |

Avvisat om ★ låses: A2, A3, B2, B3, C2, C3, D2, D3, E2, E3, F2, F3.

**Lås:**

> «PO valde Docs ★ i autonomt läge 2026-12-01; Christoffer godkände posten 06:14»
