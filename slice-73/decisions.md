# Slice 73 — beslut

**Status:** **LÅST** A1 B1 C1 D1 E1 F1. Bas: main @ `a505c9c`. Gren: `slice-73-docs`. Detaljer i `README.md` och `HANDOFF.md`.

Docs förslag (★): **A1 B1 C1 D1 E1 F1** — låst som föreslaget.

| Fråga | Låst |
|---|---|
| A Plats | **A1 ★**: fältet «Till vikarien» i `Dela`-bladet, ovanför Kopiera länk. Skriver `session.notes`. Passbyggarens huvud orört. |
| B Auto-rader | **B1 ★**: Hall · Tid · Stationer · Redskap (som Förrådslista, bara sparade listor) · Erfaren ledare. Tomma rader döljs. |
| C Var | **C1 ★**: Delat pass (under knapparna) och Skriv ut passet (efter rubrik + tid). Dolt när 0 Teknik och ingen anteckning. |
| D Anteckning | **D1 ★**: ren text, max 200 tecken, tom visas inte, hint «Skriv inga namn på barn.» Följer med Ny vecka som i dag. |
| E Text | **E1 ★**: rubrik «Till vikarien», etiketterna Hall, Tid, Stationer, Redskap, Erfaren ledare. Ingen ny knapp. |
| F Bundle | **F1 ★**: `SLICE_NUMBER = '73'`. Inom +512 B gzip mot `a505c9c`. Uppskattning +0,35–0,70 kB. |

Avvisat: A2, A3, B2, B3, C2, C3, D2, D3, E2, E3, F2, F3.

**Lås:** Christoffer 2026-12-07 19:14, vidarebefordrat av Träningsplaneraren - PO: «Ja, lås A1 B1 C1 D1 E1 F1».

**Uppföljning 2026-12-12 (Christoffer 18:09, via PO):** «Ja, behåll A1 och godkänn 673 px, låt Bob uppdatera de 4 gamla testerna i PR #84 innan Quality Master granskar». A1 behålls; Dela-bladet får vara 673 px i 390×844 (ersätter Slice 45:s ≤ 480 px) och 611 px centrerat på desktop. De gamla kontrollerna `slice-44` AC2/AC3 och `slice-45` AC19/AC21-desktop är uppdaterade efter A1.
