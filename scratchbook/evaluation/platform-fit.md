---
sut_path: /Users/maaretp/Documents/cgi-code/xmas-qe-lendar
commit: 83820f59d3a59d5eaf969f131c08f3b831671521
updated: 2026-12-04
analysis_mode: black-box
sut_url: https://qe-at-cgi-fi.github.io/xmas-qe-lendar/
external_references: []
---

# Linssi 1: Platform Fit

## Löydökset

1. **Ajan ohjaus ratkaisee koko ryhmän A sopivuuden** (catalog-wide). Kalenterin rajat ovat tunnin tai vuorokauden päässä toisistaan. Testialustan satunnainen clock jitter ei osu keskiyön ±1 s -ikkunaan järkevällä todennäköisyydellä timeline-ajan puitteissa. Siksi `Sometimes(doorTransitionedLockedToReady…)` (`door-unlocks-live-at-midnight`) on nykymuodossaan "astronomisen epätodennäköinen". Ehdotus: workload asettaa selaimen kellon rajan lähelle (Playwright `page.clock.install({time})` / `setSystemTime`) ja testialustan jitter ja lomitus tuovat kohinan. Ilman tätä ryhmän A ominaisuudet ovat käytännössä deterministisiä testejä.
2. **Yksikkö- tai smoke-testialuetta** (property-specific): `language-resolution-precedence`, `campaign-window-edges`, `released-content-assets-resolve`. Kiinteät syötteet riittävät, eikä vikainjektio tuo lisäarvoa. Ne kannattaa pitää P3:na tai siirtää tiimin omiin testeihin.
3. **`no-door-content-published-before-unlock` ei ole testialustan ominaisuus**: oikea vika on julkaisuprosessissa (ihminen tai ajastus suhteessa todelliseen kelloon), eikä prosessi ole topologiassa. Testialustassa julkaisuhetken valitsee custom fault itse, joten testi mittaa omaa faultiaan. Parempi toteutus: tuotannon synteettinen monitori (cron), joka vertaa bundlen `content/days/NN`-avaimia Suomen aikaan.
4. **Aliarvioitu**: `opened-marks-not-lost-across-tabs`, `at-most-one-auto-reload-per-release` ja `auto-reload-never-interrupts-reader` ovat puhtaita lomitus- ja ajoitusominaisuuksia, joissa testialusta on vahvimmillaan. P1 on oikein.

## Passes
- Liveness-ominaisuudet (`wrapping…`) käyttävät `STOP_FAULTS`- tai `eventually_`-mallia oikein.
- `Unreachable`-käyttö (`draft-banner…`) on semanttisesti oikea.

## Uncertainties
- Testialustan selaintuki (Chromium kontissa, jaettu muisti) on varmistamatta.
