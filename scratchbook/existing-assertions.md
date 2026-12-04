---
sut_path: /Users/maaretp/Documents/cgi-code/xmas-qe-lendar
commit: 83820f59d3a59d5eaf969f131c08f3b831671521
updated: 2026-12-04
analysis_mode: black-box
sut_url: https://qe-at-cgi-fi.github.io/xmas-qe-lendar/
deployed_bundle: assets/index-sO2DZt3o.js (sha256 96fc2749cd9716ccec107d48d84b70563b745a0ddcde25f5614d9b7afa60a59e)
external_references: []
---

# Olemassa olevat SDK-ominaisuusassertiot

## Yhteenveto

**Assertioita ei löytynyt.** Julkaistusta bundlesta (`assets/index-sO2DZt3o.js`)
haettiin testialustan SDK:n tunnisteita ja assertiofunktioita (`assert_always`,
`assert_sometimes`, `assert_reachable`, `assert_unreachable`, `Always`,
`Sometimes`, `Reachable`, `Unreachable`, `antithesis`) sekä yleisiä
`assert(`-kutsuja. Osumia: 0.

Black-box-rajauksen takia repon lähdekoodia ei skannattu. Lähdekoodissa voi olla
assertioita, jotka build poistaa (esim. dev-only), mutta ne eivät näy
tuotantoartefaktissa. Kaikki tämän katalogin instrumentointiehdotukset ovat
tilassa **puuttuu** tuotantobundlessa.

Ainoa testaamiseen liittyvä jälki tuotannossa on aikasiirtymäfunktio `In()`
(app.js @436326), joka palauttaa aina `0`. Se on luontevin kohta SUT-puolen
kellokoukulle (ks. `deployment-topology.md`).

## Assumptions

- Testialustan SDK tuotaisiin bundleen nimellä, joka säilyisi minifioinnissa (merkkijonot säilyvät).

## Open Questions

- Onko lähdekoodissa dev-only-assertioita tai testikoukkuja, jotka voisi ottaa käyttöön testibuildissa? Black-boxina ei voida tietää. `(needs human input)`
