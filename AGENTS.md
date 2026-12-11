# Agentinstruksjoner for naturfag.sandvold.as

Gjelder alle AI-agenter som jobber i dette repoet (Claude Code, Antigravity/Gemini, Codex m.fl.). `CLAUDE.md` og `GEMINI.md` peker hit, så reglene vedlikeholdes kun her. Lenger forklaring og oppskrifter: `UTVIKLING.md`.

## Hva dette er
Gratis nettsted for naturfag på ungdomsskolen (8.–10. trinn), laget av læreren Kristoffer. Statisk side på GitHub Pages, gren `main`, domene `https://naturfag.sandvold.as`. Elevene er 13–15 år: **norsk bokmål, korte setninger, enkelt språk.** Ingen innlogging, ingen backend. Fremdrift (XP) lagres i elevens nettleser (localStorage).

## Slik jobber du
1. `git pull --rebase` først. En nattlig GitHub Action committer `stats/gsc.json`, og flere agenter kan jobbe samtidig.
2. Rediger **kilden**, aldri ferdige sider (`index.html`, `8-trinn/index.html`, `sitemap.xml` osv. overskrives):
   - `src/pages/*.html` innhold per side · `src/pages.json` register over sider (adresse, tittel, beskrivelse, brødsmuler, meny)
   - `src/maps/*.json` tankekartene på trinn-sidene · `src/layout.html`, `header.html`, `footer.html`
   - `assets/site.css` (felles utseende), `assets/core.js` (XP, tema, HUD), `assets/<tema>.js` (kun for ett tema)
3. `python3 scripts/build.py` bygger sidene og sitemap.
4. `python3 scripts/check.py --browser` **må gi «OK – ingen feil»** før commit (uten `--browser` hvis Chromium mangler).
5. Commit og push til `main`. Pages publiserer selv på 1–2 minutter.

## Struktur
- `/` hovedside (tre-års tankekart) · `/8-trinn/`, `/9-trinn/`, `/10-trinn/` (tankekart rundt trinnet) · `/8-trinn/kjemi/` (hele kjemi-modulen på én side)
- Ett tema = én side. Delemner får dyplenker (`/8-trinn/kjemi/#oktettregelen`) og en kort statisk tekst, ikke egne sider, før `/stats/` viser at de trekker søk.
- Nytt tema: ny post i `src/pages.json` + `src/pages/<tema>.html` + eventuelt `assets/<tema>.js`, og oppdater tankekartet i `src/maps/`.
- `kjemi/` holder lyd, PDF og tegneserier (adresse `/kjemi/…`). `stats/` er intern statistikkside (noindex). `evolusjon-demo/` er en frittstående side som ikke bygges av `build.py`.

## Regler
- **Ikke endre utseendet** uten at Kristoffer ber om det. Rolig, mørkt tankekart, ingen glød eller flytende animasjoner, opake bokser, tynne linjer. Mindre tekst og færre knapper er bedre.
- Elever lærer på ulike måter (spørsmål, interaktivt, lesing). Samme stoff som tekst, quiz og spill er greit, men **samme spill skal ikke gjentas** på flere steder.
- Én `<h1>` per side. Unik tittel (30–70 tegn) og beskrivelse (60–170 tegn). Absolutte stier til ressurser (`/assets/…`, `/kjemi/…`), aldri `github.io`-adresser. Viktig innhold som statisk HTML, ikke bare bygget av JS.
- XP-id: `<modul>_<aktivitet>_<tema>`, for eksempel `lab3c_spill_oktett`. `awardTask(id, poeng)` gir poeng kun én gang per id. Moduler med egen lagring registrerer seg i `window.naturfag.hooks` (`boot`, `render`, `reset`).
- Endrer du en id som kan være delt, legg den gamle i `legacy_hashes` i `src/pages.json`.
- Sjekk alltid mobil (390 px). Elevene bruker PC/Chromebook og telefon.
- Ingen hemmeligheter i repoet. Search Console bruker GitHub-secret `GSC_SERVICE_ACCOUNT`; limes aldri inn i chat eller filer.
- Ikke gjør store endringer midt i en gjennomgang. Vis skjermbilder før store designendringer, og spør heller enn å gjette når oppgaven er uklar.
- Statistikk: GoatCounter (kakefri). `/stats/` har knapp som utelukker egne besøk. Ikke legg sporing på `/stats/`.
