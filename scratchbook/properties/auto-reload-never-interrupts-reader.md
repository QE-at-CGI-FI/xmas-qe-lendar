# auto-reload-never-interrupts-reader

## Todistepolku
- `Ar` (@450965): `Gn(eager, d !== null || h || re.playing)`, eli busy = luukkudialogi auki (`d`), tekijät-dialogi auki (`h`) tai jingle soi.
- `Gn` (@437294): `r.current = busy` päivitetään joka renderissä. `a = async () => { n.current || visibilityState !== 'visible' || await Wn(t) && !i && (n.current = true, r.current || Vn.reload()) }`. Erillinen effect: `!busy && n.current && Vn.reload()`, eli lykätty reload laukeaa, kun busy päättyy.
- `Vn.reload = () => window.location.reload()`.

## Vikaskenaario
1. Fetch lähtee, käyttäjä avaa dialogin, ja fetch palaa: `r.current` on jo true → lykkäys. Toimii, jos render ehti ennen promise-jatkoa.
2. Käyttäjä sulkee dialogin ja avaa heti toisen: sulku → render (busy false) → effect → reload ennen toista avausta. Käyttäjä näkee latauksen klikatessaan. Tätä ei pidetä keskeytyksenä, mutta se on reunatapaus.
3. Käyttäjä lukee etusivua tai vierittää: busy false → reload kesken. Onko tämä "keskeytys"? Avoin kysymys.

## Havainnot
- `visibilityState !== 'visible'` → taustavälilehti ei tarkista eikä reloadaa, vaan reload tapahtuu, kun käyttäjä palaa välilehdelle (`visibilitychange` → tarkistus → reload heti, kun käyttäjä katsoo). Tämä on mahdollinen "keskeytys palatessa".

## SUT-instrumentointi
- `Always(!busy)` juuri ennen `Vn.reload()`-kutsua `a`:ssa ja `Reachable("reload deferred because busy")`. **Puuttuu.** Workload pystyy havaitsemaan tämän `beforeunload` + `sessionStorage`-tekniikalla.

### Investigation Log

#### Onko reload hyväksyttävä etusivulla ilman dialogia?
- Examined: `Gn`, `Ar` busy-ehto.
- Found: busy-ehto kattaa vain dialogit ja jinglen. Etusivun lukeminen tai vieritys ei estä reloadia.
- Not found: tuotteen linjaus.
- Conclusion: `(needs human input)`.

#### Voiko fetchin palautuminen osua dialogin avauksen ja refin päivityksen väliin?
- Examined: `Gn` (ref-asetus render-vaiheessa `r.current = t`), `or`-luukun onClick → `p(e)` (setState).
- Found: React 19 käsittelee klikkauksen diskreettinä tapahtumana (SyncLane) ja renderöi ennen kuin selain ajaa seuraavan makrotehtävän tai fetchin jatkon, joten ikkuna on käytännössä suljettu.
- Not found: ajoa, jossa lomitus olisi pakotettu.
- Conclusion: `(partial: …)`.
