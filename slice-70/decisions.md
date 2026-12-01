# Slice 70 — beslut

**Status:** Docs ★ valda av PO i autonomt läge (inte ett lås av A–F från Christoffer). Bas: main @ `68a8fe2`. Gren: `slice-70-71-docs`. Detaljer i `README.md` och `HANDOFF.md`.

Docs förslag (★): **A1 B1 C1 D1 E1 F1**.

| Fråga | Förslag |
|---|---|
| A Media query | **A1 ★**: `(orientation: landscape) and (max-height: 500px)`. Samma brytpunkt som Slice 66. Träffar inte stående 390×844. |
| B Layout | **B1 ★**: två kolumner, bara CSS. Klocka/titel/nav till vänster, `.run-script` till höger och spänner höjden. Bara skriptet rullar (Slice 38). |
| C Klocka i liggande | **C1 ★**: mindre men läsbar, t.ex. `clamp(2.5rem, 12vw, 4.5rem)` inne i queryn. Inte C3 (dölj). |
| D Skiss / mini | **D1 ★**: höj taken i queryn (mini ~36svh, skiss ~40svh). Stående 16svh / 24svh orörda. |
| E Rubriker | **E1 ★**: alla rader syns, men kompaktare (tätare gap, mindre titel). Inte dölja Nästa/Kvar/titel. |
| F Bundle | **F1 ★**: `SLICE_NUMBER = '70'`. Inom +512 B gzip mot `68a8fe2`. Uppskattning +0,15–0,35 kB. Inte slå ihop med 71. |

Avvisat om ★ låses: A2, A3, B2, B3, C2, C3, D2, D3, E2, E3, F2, F3.

**Lås:**

> «PO valde Docs ★ i autonomt läge 2026-12-01; Christoffer godkände posten 06:14»
