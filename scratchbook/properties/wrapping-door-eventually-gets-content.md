# wrapping-door-eventually-gets-content

## Todistepolku
- `sr` (@443401): jos `content` puuttuu → `wrappingTitle` ("Elves are still wrapping this one") + `wrappingBody` ("…Check back in a moment!").
- `Gn(eager, busy)` (@437294): `eager = te(now).some(e => !o[e]) && !c`. Eager → `setInterval(a, 12e4)` + heti `a()`. Muuten `18e5` (30 min). Lisäksi `visibilitychange`.
- `Wn` (@437097): `fetch(origin+pathname, {cache:'no-store'})` → `Bn(html)` → eroaako script-src.
- CDN: `cache-control: max-age=600`. `no-store` ohittaa selaimen välimuistin, ei Fastlya.

## Vikaskenaario
Julkaisu myöhästyy keskiyöstä. Käyttäjä avaa luukun ja näkee wrapping-tilan. Julkaisu tulee, mutta CDN palvelee vanhaa `index.html`:ää 10 min, ja pollaus jatkuu 2 min välein → enintään noin 12 min viive. Jos verkko-osio kestää pidempään, tarkistus palaa `false` hiljaisesti ja yrittää uudelleen. Tämä on OK.

## Havainnot
- `o` (sisältö) on `useState(Fn)` eikä muutu ajossa. Ainoa tapa saada uusi sisältö on reload.
- Jos dialogi on auki, reload lykätään (ks. `auto-reload-never-interrupts-reader`).

## SUT-instrumentointi
- `Reachable("update detected while eager")` `Gn`:ssä ja `Sometimes(reloadPerformedAfterEager)`. **Puuttuu.**

### Investigation Log

#### Mikä on hyväksyttävä yläraja?
- Examined: `Gn`-vakiot `Hn=12e4`, `Un=18e5`, CDN-otsakkeet.
- Found: teoreettinen yläraja on noin 120 s + 600 s + verkkoviive.
- Not found: tuotteen tavoite.
- Conclusion: `(partial: …)`.
