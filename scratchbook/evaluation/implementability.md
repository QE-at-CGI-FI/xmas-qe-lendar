---
sut_path: /Users/maaretp/Documents/cgi-code/xmas-qe-lendar
commit: 83820f59d3a59d5eaf969f131c08f3b831671521
updated: 2026-12-04
analysis_mode: black-box
sut_url: https://qe-at-cgi-fi.github.io/xmas-qe-lendar/
external_references: []
---

# Linssi 3: Implementability

## Löydökset

1. **Versio B puuttuu black-boxina** (catalog-wide). Ryhmän B ominaisuudet ja kielifallback/draft-polut vaativat toisen julkaisuversion. Ilman lähdekoodibuildia versioita saa vain (a) mirroroimalla sivuston eri päivinä tai (b) muokkaamalla mirroroitua bundlea käsin (esim. poistamalla luukun 4 sisällön → wrapping-tila, tai vaihtamalla script-src). (b) on toteutettavissa, mutta vain osittain black-box. Tarvitaan ihmisen päätös (ks. `deployment-topology.md` Open Questions).
2. **Ajan ohjaus selaimessa** (catalog-wide, liittyy Platform Fit #1). Playwrightin `page.clock` korvaa `Date`:n ja ajastimet sivun kontekstissa. `Intl.DateTimeFormat.formatToParts(timestamp)` saa aikaleiman argumenttina, joten se toimii oikein valekellon kanssa. Selaimen `timezoneId` asetetaan per konteksti. Toteutettavissa.
3. **`auto-reload-never-interrupts-reader`**: reload havaitaan `beforeunload`-kuuntelijalla, joka kirjoittaa `sessionStorage`en dialogin tilan. `location.reload()` laukaisee `beforeunload`in. Toteutettavissa.
4. **`opened-marks-not-lost-across-tabs`**: kaksi `Page`-oliota samassa `BrowserContext`issa jakavat `localStorage`n. Toteutettavissa.
5. **`at-most-one-auto-reload-per-release`** vaatii kaksi palvelinta tai proxyn, joka vuorottelee versioita. Topologiassa se on valinnaisena. Toteutettavissa, mutta lisää kontin.
6. **`no-door-content-published-before-unlock`**: testialustassa toteutus on kehämäinen (ks. Platform Fit #3).
7. **SUT-puolen instrumentointi** on mahdotonta ilman buildia. Kaikki ehdotukset on merkitty tilaan "puuttuu", ja jokaiselle on workload-vaihtoehto. OK.

## Passes
- Jokaisella ominaisuudella on DOM- tai storage-tason havaintotapa.

## Uncertainties
- Chromium-taustavälilehden ajastinkuristus valekellon kanssa.
