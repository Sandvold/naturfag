# Hamsterøya — Plan for evolusjonsspill (8. trinn, NAT01-05)

Interaktiv simulering av variasjon, arv, bæreevne, seleksjonspress og naturlig utvalg for ungdomsskolen. Kjører 100 % i nettleseren (HTML/CSS/JS, uten server eller innlogging) og er tilpasset skole-Chromebooks og iPad.

## Pedagogiske prinsipper
- **Ekte evolusjon uten mål (anti-Lamarck):** Egenskaper settes kun ved fødsel (arv 50/50 fra mor eller far + lav tilfeldig mutasjonsrate i fase 3) og endres aldri i løpet av livet. Ingen målrettet vandring mot «beste» biom.
- **8.-trinns begrepsnivå:** Bruker *variasjon, arv, tilpasning, bæreevne, seleksjonspress, naturlig utvalg* (uten DNA/alleler).
- **Forbudte ord i auto-tekster og refleksjon:** Aldri *«trengte»*, *«ville»* eller *«lærte»*.

## De 4 fasene (= 4 skoletimer)
1. **Fase 1 · Design øya (Time 1):**
   - `32 × 22` rutenett med 4 hovedbiomer + elv/vannkilde + hav:
     - **Gresslette:** Mye lett tilgjengelig mat, men helt åpent (rovfugl-felle i fase 4).
     - **Tett skog:** Godt skjul fra lufta, ekstra mat i trærne (fordel for *Klatrepoter*).
     - **Fjell / steinrøys:** Kaldt og karrig, men sprekker gir skjul (fordel for *Tykk pels*).
     - **Sandstrand:** Varmt og tørt, åpent (fordel for *Vannsparer*, *Graveklør* og *Kamuflasje*).
     - **Elv / vannkilde:** Gir vann og frodighet i ruter rundt seg.
   - **Paradisøy-sperre:** Øya må ha minst 3 ulike landbiomer og minst 30 % krevende terreng (skog/fjell/sand).
   - **Øykode i URL (`#o=...`):** RLE + 3-bit fallback + sjekksum i base64url (typisk 70–170 tegn), slik at elever kan fortsette på sin øy på delte Chromebooks.
2. **Fase 2 · 1000 vanlige hamstere (Time 2, år 0–100):**
   - 1000 like, gyllenoransje hamstere uten spesielle egenskaper.
   - På krevende øyer synker bestanden jevnt mot øyas bæreevne (eller dør ut på svært karrige øyer). Kurven lagres som stiplet referanselinje.
3. **Fase 3 · Variasjon og naturlig utvalg (Time 3, nullstilt til 1000 hamstere, år 0–100):**
   - Kontrollert eksperiment på samme øy med samme PRNG-seed.
   - Standard: **1 % per egenskap** (10 bærere hver, stratifisert utsetting over landbiomene; justerbart til f.eks. 0,5 %–5 % eller 1 % totalt).
   - **6 egenskaper (6-bits bitmask, komboer oppstår naturlig ved arv):**
     1. `Klatrepoter` — ekstra mat i skog/trær, liten ulempe på slette.
     2. `Tykk pels` — beskytter mot kulde i fjell, ulempe (overoppheting) på sand.
     3. `Graveklør` — huler gir skjul mot rovfugl og varme på slette/sand, nytteløs i fjell.
     4. `Vannsparer` — tåler tørre områder (sand), liten kostnad ellers.
     5. `Kamuflasjepels` — nøytral i fase 3 (sammenlignet med synlig gyllenoransje), svært sterk mot rovfugl i fase 4.
     6. `Dårlig syn` — ugunstig overalt (viser at tilfeldige mutasjoner også kan være skadelige).
   - **Energikostnad per egenskap:** Hindrer at én «superhamster» med alle 6 egenskaper vinner overalt.
4. **Fase 4 · Rovfuglene ankommer (Time 4, år 100–200):**
   - **Variant A (standard):** Fortsetter direkte fra bestanden i fase 3, **uten nye mutasjoner ved start**. Rovfugltrykket trappes opp over 10 år med metningsfunksjon (`W / (W + W0)`). Gyllenoransje hamstere i åpne biomer blir spist, mens undergrupper med kamuflasje, graveklør eller skjul i skog (og komboer) tar over.
   - **Variant B («Parallell verden / Hva hvis?»):** Hvis bestanden manglet forsvar og kollapser, kan eleven spole tilbake til år 100 og teste 1 % tilfeldig variasjon for å se hvorfor genetisk mangfold hindrer utryddelse.

## Teknisk arkitektur
- **Simuleringsmotor ([assets/evolusjon_sim.js](file:///home/antigravity/Sandvold/naturfag/assets/evolusjon_sim.js)):** Klassisk IIFE med `module.exports`-vakt (fungerer både i nettleser og Node). `TypedArrays` (SoA), deterministisk `Mulberry32` PRNG, simulerer hele 100-årsperioden på få millisekunder og lagrer kompakte års-snapshots for øyeblikkelig avspilling og tidslinje-spoling.
- **Balansetest ([scripts/evolusjon_balance.js](file:///home/antigravity/Sandvold/naturfag/scripts/evolusjon_balance.js)):** Automatisk Monte Carlo-test i Node (4 standardøyer × 30–50 seeds) som verifiserer invarianter og kurveformer for fase 2, 3, 4A og 4B.
- **Demo ([evolusjon-demo/index.html](file:///home/antigravity/Sandvold/naturfag/evolusjon-demo/index.html)):** Tidlig spillbar prototype (`noindex, nofollow`) før full integrering på `/8-trinn/evolusjon/`.
