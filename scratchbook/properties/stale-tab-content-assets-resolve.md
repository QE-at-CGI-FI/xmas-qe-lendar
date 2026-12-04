# stale-tab-content-assets-resolve

## Todistepolku
- `jn` (bundlessa ennen `Mn`:ää): `a.replace(/(\]\(|src=["'])\.\//g, '$1' + r)`, kun `r = ./days/NN/`. Sisältökuvat ovat hashaamattomia ja suhteellisia.
- Kuvat ladataan vasta, kun dialogi renderöi `.prose`n (`dangerouslySetInnerHTML`).
- Hashattu logo (`CGI_logo-Dt_SX38-.png`) ladataan heti, joten se ei ole riski.

## Vikaskenaario
Julkaisu korvaa `days/03/goat-table-after.png`:n uudella nimellä. Vanha välilehti (busy-lykkäys tai taustavälilehti) avaa luukun 3 → 404 → rikkinäinen kuva ja alt-teksti.

## Havainnot
- Nykyiset 18 viitettä → 200 (2026-12-04).

## SUT-instrumentointi
- Ei tarvita. Workload tarkistaa `img.complete && img.naturalWidth > 0`.

### Investigation Log

#### Säilyttääkö julkaisuprosessi aiempien luukkujen tiedostot?
- Examined: julkaistut polut, Last-Modified-otsakkeet.
- Found: kaikki resurssit on julkaistu samassa deployssa (sama Last-Modified). Deploy korvaa koko sivuston.
- Not found: julkaisuskriptin käytöstä (black-box).
- Conclusion: `(needs human input)`.
