# Slice 71 — mikrotext (sv)

**Status:** **FÖRESLAGEN** (A1 B1 C1 D1 E1 F1).

Låsta termer orörda (Redigera redskap, Bygg hallen, Förrådslista, Biblioteket). Synlig rad oförändrad: `UI.clubMissingLine` «Föreningen saknar: {labels}».

Ingen ny synlig bildtext. Inga Slice 47-formuleringar.

## Aria (C1)

Befintliga nycklar återanvänds, sammansatta med «. »:

| Nyckel | Text | Var |
|---|---|---|
| `composeAddPiece` | Lägg till {label} | Som i dag, tillgängligt redskap |
| `clubMissingAria` | Föreningen saknar {label} | Andra ledet för saknat redskap |

Saknad biblioteksknapp: «Lägg till {label}. Föreningen saknar {label}».

Om bunten blir tight: uppdatera `clubMissingAria` till den sammansatta strängen i stället för att sätta ihop i JSX (en nyckel, samma text).
