# Utvikling av naturfag.sandvold.as

> Korte, felles regler for AI-agenter (Claude Code, Antigravity m.fl.) står i `AGENTS.md`. Denne filen er den lengre forklaringen.

Nettstedet er statisk (GitHub Pages). Sidene bygges fra `src/` med ett script, og sjekkes med ett annet.

## Daglig arbeidsflyt
1. Rediger **kilden**, aldri de ferdige sidene (`index.html`, `8-trinn/index.html` … overskrives):
   - `src/pages/<side>.html` – innholdet på en side
   - `src/pages.json` – register over alle sider (adresse, tittel, beskrivelse, brødsmuler, sitemap)
   - `src/layout.html`, `src/header.html`, `src/footer.html` – felles for alle sider
   - `assets/site.css` (felles utseende), `assets/core.js` (XP, tema, HUD), `assets/kjemi.js` (kun kjemi-siden)
2. `python3 scripts/build.py` – bygger sider og `sitemap.xml`
3. `python3 scripts/check.py --browser` – må gi «OK – ingen feil» (kjør uten `--browser` hvis Chromium mangler)
4. Commit og push til `main`. GitHub Pages publiserer automatisk.

## Slik legger du til et nytt tema (f.eks. platetektonikk på 8. trinn)
1. Lag `src/pages/platetektonikk.html` (innhold) og eventuelt `assets/platetektonikk.js`.
2. Legg en ny post i `src/pages.json`: `path` `/8-trinn/platetektonikk/`, `body`, `scripts`, `title`, `description`, `crumbs`, `nav`.
3. På `/8-trinn/`: bytt «Kommer snart» med en knapp til den nye siden. På `/`: pek tankekart-noden til den nye adressen (`src/pages/home.html`).
4. Bygg og sjekk. Sitemap, brødsmuler og strukturerte data lages automatisk.

## Regler
- **Én side per tema.** Delemner får dyplenker (`/8-trinn/kjemi/#oktettregelen`), ikke egne sider, før `/stats/` viser at de trekker mange søk.
- **Ett eget spill én gang.** Samme spill skal ikke gjentas på flere steder. Det går fint at samme stoff finnes som spill, quiz og tekst.
- **Én `<h1>` per side.** Tittel 30–70 tegn og beskrivelse 60–170 tegn, unike per side.
- **Absolutte stier** til ressurser: `/kjemi/fil.mp3`, `/assets/site.css`. Aldri `https://sandvold.github.io/…`.
- **Statisk tekst først.** Alt viktig innhold skal også stå som vanlig HTML-tekst (for Google og uten JavaScript), ikke bare bygges av JS.
- **Gamle ankre:** endrer du en id som kan være delt, legg den i `legacy_hashes` i `src/pages.json`.
- **XP-id:** `<modul>_<aktivitet>_<tema>`, f.eks. `lab3c_spill_oktett`. Ny aktivitet = ny unik id (`awardTask(id, poeng)` gir poeng kun én gang per id).
- **Nullstilling:** ny modul med egen lagring registrerer seg i `window.naturfag.hooks.reset` (og `render`, `boot`) i stedet for å endre `core.js`.
- Ikke legg hemmeligheter i repoet. Søkestatistikk bruker GitHub-secret `GSC_SERVICE_ACCOUNT`.

## Mappekart
```
assets/        felles CSS og JS
src/           kilde (pages.json, layout, header, footer, pages/*.html)
scripts/       build.py, check.py, gsc.py (søkestatistikk)
kjemi/         lyd, PDF og tegneserier (adresse /kjemi/…)
stats/         intern statistikkside (noindex)
```
