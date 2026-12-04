# at-most-one-auto-reload-per-release

## Todistepolku
- `Wn` (@437097) palauttaa `true`, jos haetun HTML:n ensimmäinen module-script-src ≠ nykyinen. `Bn` (@436866) poimii sen regexillä.
- Ei reloadien laskuria, ei `sessionStorage`-merkkiä, ei backoffia. `n.current` estää vain toistuvat reloadit saman sivun elinaikana.

## Vikaskenaario
CDN-reuna A palvelee uutta `index.html`:ää (src=new), reuna B vanhaa (src=old). Sivu latautuu B:stä (old). Polli osuu A:han → new ≠ old → reload. Reload osuu B:hen → old. Seuraava polli osuu A:han → reload … Heiluntaa tulee niin kauan kuin reunat ovat epäjohdonmukaisia (≤ 600 s TTL). Eager-tilassa polli tehdään 2 min välein ja heti mountissa (`e && a()`), joten silmukka voi olla nopea: mount → heti polli → reload.

Toinen skenaario: uusi `index.html` viittaa bundleen, jota ei vielä ole reunalla (404) → reload → tyhjä sivu (moduuli ei lataudu, eikä mikään polli enää aja). Silmukkaa ei synny, mutta sivu on rikki, kunnes käyttäjä lataa sen uudelleen.

## Havainnot
- Mount-hetken välitön tarkistus eager-tilassa tekee heilunnasta nopean: jokainen lataus pollaa heti.

## SUT-instrumentointi
- `Always(reloadsThisSession <= 1)` `sessionStorage`-laskurilla ennen `Vn.reload`ia. **Puuttuu.** Workload: laske `performance.getEntriesByType('navigation')[0].type === 'reload'` -lataukset per julkaisu.

### Investigation Log

#### Voiko CDN palvella eri versioita peräkkäin samalle asiakkaalle?
- Examined: otsakkeet `x-served-by: cache-bma-essb1270071-BMA`, `x-cache: MISS`, `age: 0`, `max-age=600`.
- Found: yksittäinen POP. Fastly-POPien välinen johdonmukaisuus ei ole taattu purgen aikana.
- Not found: havaintoa eri POPeista, deploy-hetken purge-käytöstä.
- Conclusion: `(partial: …)`. Testialustassa tilanne voidaan rakentaa kahdella palvelimella.
