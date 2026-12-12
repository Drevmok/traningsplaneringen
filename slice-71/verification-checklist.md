# Slice 71 — verifieringschecklista (SHIPPED: A1 B1 C1 D1 E1 F1)

Shipped PR #80, merge `74d4cf7`. A1 B1 C1 D1 E1 F1 = Docs ★ (PO, autonomt läge; inte Christoffers A–F-lås). Ingen SQL. **8 kontroller.**

| # | Kontroll | Förväntat |
|---|---|---|
| 1 | Footer | «Slice 71». `SLICE_NUMBER = '71'` |
| 2 | Redigera redskap, föreningen saknar t.ex. Trampett | Statusraden «Föreningen saknar: Trampett» har samma computed färg som Bygg hallens rad, `#a50` (inte `.modal p`:s `#44403c`) |
| 3 | Bygg hallen och utskriftens «Bygg hallen» | Raden är fortfarande `#a50`, samma text «Föreningen saknar: …». Ingen visuell regression |
| 4 | Biblioteksknapp för saknat redskap | Synlig text oförändrad. `aria-label` är «Lägg till Trampett. Föreningen saknar Trampett» (eller motsvarande etikett). Knappen är klickbar och lägger till redskapet |
| 5 | Biblioteksknapp för redskap föreningen har | `aria-label` förblir «Lägg till {label}». Ingen saknas-markering |
| 6 | C1 från Slice 68 | Tom / ej ifylld lista: ingen saknas-rad, inget fel-UI. Biblioteket filtreras inte. Ingen «Förslag:»-rad. Inga Slice 47-formuleringar |
| 7 | 390×844 och 844×390 | Båda fynden håller i båda lägena. Slice 70:s liggande Kör passet oförändrat |
| 8 | `bun test src` | Grön, inkl. nytt aria-test (F1) och befintliga 68-tester. Bundle inom +512 B gzip mot Slice 70:s head |
