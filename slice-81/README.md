# Slice 81 — Erfaren-varning + «Lättare» på Delat pass

**Status:** **UTKAST**, inte låst. Effort S: PO låser A–F innan Byggare Bob får byggkort. Inget val kräver Christoffer.  
**Bas:** `main @ 9d43450` (Slice 80, PR #98, live 2026-12-28, footer «Slice 80»). Gren: `slice-81-docs`.  
**Godkännande:** **#3** Erfaren-varning + «Lättare» på Delat pass (Effort S), Approved 2026-12-28 10:24 (Christoffer, via PO).  
**SQL:** Ingen (0 SQL). Flaggan `experiencedCoachOnly` och Lättare-länken finns redan i banken och följer med delningslänken.

---

## Mål

En vikarie som öppnar ett **Delat pass** ska se direkt, före «Kör passet», vilka Teknik-stationer som är märkta «Erfaren ledare». För varje sådan station som har en lättare variant ska ett tryck på **Lättare** byta till den lättare övningen.

Scout-förslaget #3 (outside sweep 2026-12): «Om passet har Teknik märkt "Erfaren ledare": tydlig lista på Delat pass (och före Kör). Finns Lättare-länk (Slice 62), ett tryck byter till den lägre övningen så vikarien inte kör spotting-tunga saker hen inte kan.» Utan länk: bara varning, inget chip.

## Varför det gör det lättare

- I dag står Erfaren-stationerna bara som en rad i kortet «Till vikarien», under knappraden. Vikarien kan trycka «Kör passet» innan hen ser den.
- Att sänka nivån kräver i dag att vikarien sparar passet på sin enhet och byter i Passbyggaren. Det kan ersätta ett eget utkast.
- Med slicen syns varningen före knapparna, och bytet är ett tryck utan att spara.

## Ingår

1. **Varning på Delat pass:** ett block direkt under rubriken och före knappraden, med rubriken «Erfaren ledare» och en rad per Erfaren-station (stationsnummer och titel). Blocket visas bara när passet har minst en Erfaren-station.
2. **Lättare per rad:** knappen **Lättare** på raden om övningen har en lättare variant (`easierOf`, Slice 62) som finns hos mottagaren. Saknas länk eller målövning visas bara raden.
3. **Byte som i Slice 62:** `swapSessionActivity` byter bara `activityId`. Minuter, ordning, anteckning, redskap och hallmärke behålls.
4. **Bara i minnet:** bytet gäller den öppnade länken. Inget sparas, inget utkast ändras, `#dela=` ändras inte. Tidslinjen, «Till vikarien», Golvklart, utskriften och «Kör passet» från Delat pass visar den bytta övningen.
5. **Footer:** `SLICE_NUMBER = '81'`.

## Ingår inte

- **B1** «Ny vecka» direkt på startsidan och **S7** Rotationsklocka med grupper (nästa Approved-poster).
- Erfaren-varning i Passbyggaren, Hallöversikt eller Kör passet för egna pass. Där finns märket redan.
- «Svårare» eller ångra på Delat pass. Ladda om länken ger originalet.
- Spara bytet i länken eller skicka det vidare.
- Ändring av kortet «Till vikarien» (Slice 73) eller av delningsformatet.
- SQL.

## Filer i packen

- `README.md`: mål, omfattning och avgränsning.
- `decisions.md`: val A–F med ★.
- `HANDOFF.md`: verifierade filer och rader, byggplan, `SLICE_NUMBER`-literaler, budget.
- `verification-checklist.md`: numrerade kontroller.
