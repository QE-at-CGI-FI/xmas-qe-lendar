---
sut_path: /Users/maaretp/Documents/cgi-code/xmas-qe-lendar
commit: 83820f59d3a59d5eaf969f131c08f3b831671521
updated: 2026-12-04
analysis_mode: black-box
sut_url: https://qe-at-cgi-fi.github.io/xmas-qe-lendar/
external_references: []
---

# Evaluoinnin synteesi

Evaluointi tehtiin single-agent-tilassa neljällä linssillä (`platform-fit.md`,
`coverage-balance.md`, `implementability.md`, `wildcard.md`).

## Refinements (sovellettu katalogiin)

| # | Löydös | Lähde | Toimenpide |
|---|---|---|---|
| R1 | Ryhmän A ominaisuudet vaativat, että workload ohjaa selaimen kellon rajan lähelle. Muuten Sometimes-avaus on epätodennäköinen ja Always-tarkistukset deterministisiä | PF#1, IMP#2 | Katalogiin lisätty osio "Ajan ohjaus". `door-unlocks-live-at-midnight`-ominaisuuden Exploration Angle täsmennetty |
| R2 | Reachable-ankkureita puuttuu harvinaisilta poluilta | CB#1 | Lisätty `Reachable`-markkerit ominaisuuksiin `auto-reload-never-interrupts-reader` ("reload deferred while busy"), `wrapping-door-eventually-gets-content` ("wrapping dialog shown") ja `update-check-ignores-failed-fetches` ("update check failed") |
| R3 | `no-door-content-published-before-unlock` on julkaisuprosessin ominaisuus. Testialustassa toteutus olisi kehämäinen | PF#3, IMP#6, WC#5 | Invariantin toteutustapa muutettu: ensisijaisesti tuotannon synteettinen monitori, testialustassa vain julkaisu-faultin oikeellisuustarkistus. Prioriteetti pysyy P1:nä liiketoimintasyistä (ks. Bias B1) |
| R4 | Kolme ominaisuutta on yksikkö- tai smoke-testialuetta | PF#2 | Merkitty katalogiin "(unit/smoke-alue)", P3 säilyy |
| R5 | Reload välilehdelle palatessa (`visibilitychange`) on oma polkunsa | WC#2 | Lisätty exploration-kulma ominaisuuteen `auto-reload-never-interrupts-reader` |

## Gaps (täytetty)

| # | Aukko | Lähde | Uusi ominaisuus |
|---|---|---|---|
| G1 | Dialogin sulkeutuvuus, inert-tila ja upotusten latausvirheet | CB#2 | `dialog-always-closable` (Safety, Always, P2) |
| G2 | `prefers-reduced-motion` | CB#3 | `reduced-motion-disables-animations` (Safety, Always, P3) |

Kaksi uutta ominaisuutta olemassa oleviin kategorioihin, eli toista evaluointikierrosta ei tarvita (skillin raja: 1–3 ominaisuutta, ei uutta kategoriaa).

## Biases (ihmisen päätettäväksi)

| # | Bias | Todisteet | Tarvittava päätös |
|---|---|---|---|
| B1 | Katalogi painottuu selainlogiikan lomituksiin, mutta black-box-havaintojen mukaan suurin käyttäjälle näkyvä riski on julkaisun ajoitus (luukku 4 julkaistiin 11 min 47 s etuajassa, ja myöhässä julkaisu tuottaa wrapping-tilan) | WC#1, `no-door-content-published-before-unlock`-todiste (Last-Modified 21:48:13Z) | Painotetaanko julkaisuputken monitorointia (cron-tarkistus bundle vs. Suomen aika) vai selainkäytöksen fault-testausta? Onko etuajassa julkaisu ylipäätään ongelma? |
| B2 | Puhdas black-box estää version B tuottamisen ja SUT-instrumentoinnin. Ryhmä B voidaan ajaa vain mirroreilla tai käsin muokatuilla bundleilla | IMP#1, IMP#7 | Sallitaanko testibuild repon lähdekoodista (rikkoo black-box-rajauksen) vai kerätäänkö päivittäiset mirrorit? |

## Passes (yhteenveto)

- Jokainen ominaisuus on havaittavissa workloadista ilman SUT-muutoksia.
- Lomitus- ja ajoitusominaisuudet (`opened-marks-not-lost-across-tabs`, `at-most-one-auto-reload-per-release`, `auto-reload-never-interrupts-reader`) ovat testialustan ydinaluetta ja P1.

## Assumptions

- Single-agent-evaluointi. Fresh-context-arvio tehdään self-review-vaiheessa.

## Open Questions

- B1 ja B2 yllä. `(needs human input)`
