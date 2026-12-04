# door-unlocks-live-at-midnight

## Todistepolku
- `Ln` (@436349): `setInterval(() => n(Date.now()+e), 1000)`.
- `Ar`: `x = te(now).length`. Kun `x` kasvaa, `b(new Set(e+1..x))` merkitsee uudet luukut `justUnlocked`-tilaan 6 s:ksi (`kr=6e3`).
- CSS: `door--just-unlocked`, keyframes `unwrap`/`pop`/`glow`. `prefers-reduced-motion` -lohkoja on 2.

## Vikaskenaario
Tick ei aja (välilehti taustalla, node hang), jolloin luukku avautuu vasta seuraavalla tickillä: OK, kunhan lopulta. Tai kello hyppää useamman luukun yli, jolloin animaation pitää koskea kaikkia. `Array.from({length:x-e},…)` kattaa sen.

## Havainnot
- Kellon taaksepäin hypätessä `x <= e` → ei animaatiota, mutta ref päivittyy, joten seuraava eteenpäin-hyppy animoi uudelleen. Tämä on harmitonta.
- Selaimet kuristavat taustavälilehtien ajastimia (≥1 s, Chromessa jopa 1/min), joten liveness-ikkuna vaatii väljyyttä.

## SUT-instrumentointi
- `Sometimes(newlyUnlocked.length > 0)` `Ar`:n effectissä antaisi hakuankkurin. **Puuttuu.** Workload-tarkistus on kuitenkin riittävä.
