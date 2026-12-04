# released-content-assets-resolve

## Todistepolku
- Bundlesta poimitut suhteelliset viitteet per luukku/kieli (scratchpad-skripti): luukku 02 `broken-clock.png`, luukku 03 7 kuvaa (osa kielikohtaisia: `barbqe-*.{fi,fr,savo,sv}.png`), luukku 04 2 SVG:tä.
- HEAD/GET-probe `https://qe-at-cgi-fi.github.io/xmas-qe-lendar/days/NN/<file>` → 18/18 × 200, oikeat content-typet.
- Alt-tekstit: 46 `<img>`-tagia, joista 0 ilman `alt`ia. 5 markdown-kuvaa, joista 0 tyhjällä altilla. 5 iframea, joista 0 ilman `title`a.

## Vikaskenaario
Uusi luukku viittaa kuvaan, jota ei kopioitu (kirjoitusvirhe, kielikohtainen versio puuttuu).

## Havainnot
- Deterministinen tarkistus, joka sopii paremmin julkaisuputken smoke-testiksi kuin fault-injektioon. Pidetään katalogissa P3:na regressioankkurina.

## SUT-instrumentointi
- Tila: **puuttuu** (tuotantobundlessa ei assertioita, ks. `existing-assertions.md`). Ei tarvita: workload-tason DOM- ja storage-havainnointi riittää.
