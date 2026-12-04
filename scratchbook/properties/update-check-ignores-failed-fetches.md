# update-check-ignores-failed-fetches

## Todistepolku
- `Wn` (@437097): `try { fetch(...); if (!n.ok) return false; r = Bn(await n.text()); return r !== null && r !== e } catch { return false }`.
- `Bn` (@436866): jos module-scriptiä ei löydy → `null` → `false`.

## Vikaskenaario
Katkaistu vastaus, joka sisältää module-script-rivin **puolittain** (esim. `src="./assets/index-sO2` + katkaisu) → regex vaatii sulkevan lainausmerkin, joten se ei osu → null → OK. Captive portal palauttaa 200 ja HTML:n, jossa on module-script → reload portaalin sivulle?! Ei: reload lataa `location.href`:n, jonka portaali kaappaa. Tämä on käyttäjälle "sivu katosi". Tällainen HTML palautuu kuitenkin `origin+pathname`-pyynnöstä vain, jos portaali kaappaa HTTPS:n (epätodennäköistä, koska HSTS on käytössä).

## Havainnot
- Virheet niellään hiljaisesti. Hyvä käyttäjälle, mutta ei telemetriaa.

## SUT-instrumentointi
- `Reachable("update check failed")` catch-haaraan auttaisi hakua. **Puuttuu.**
