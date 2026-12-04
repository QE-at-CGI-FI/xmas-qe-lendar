# locked-door-never-shows-content

## Todistepolku
- Bundle `or` (app.js @442112): luukun `onClick` → `t ? o() : (wiggle, s?.())`. Lukittu (`t=false`) ei kutsu `onOpen`ia. `aria-disabled` = `!t`.
- `ae(e)` `Ar`:ssa (@450965): `unlocked: ee(e, r)`, kun `ee = now >= b(e)`.
- `sr` (@443401): dialogi avautuu, kun `door !== null`. Sisältö `Nn(o[d], lang)`.
- Lukitus lasketaan joka renderissä nykyisestä `now`:sta, mutta auki olevaa dialogia **ei suljeta**, jos `now` siirtyy taaksepäin.

## Vikaskenaario
Kello hyppää taaksepäin (clock jitter), kun luukun N dialogi on auki → luukku näkyy ruudukossa lukittuna, mutta sen sisältö on yhä esillä. Tai: klikkaus osuu samaan renderiin, jossa kello hyppää eteenpäin ja takaisin.

## Havainnot
- Lukitus on UI-tason. Sisältö on bundlessa joka tapauksessa (ks. `no-door-content-published-before-unlock`).
- Workload-tarkistus: DOM-tila klikkausten jälkeen ja `<dialog open>`-otsikko verrattuna testialustan omaan aikaan.

## SUT-instrumentointi
- Ehdotus: `Always(unlocked(door, now))` `sr`-komponentin renderissä, kun `door !== null`. **Puuttuu** (ks. `existing-assertions.md`: ei assertioita).

## Avoimet kysymykset
- Pitääkö dialogin sulkeutua kellon hypätessä taaksepäin? Vastaus määrää, onko nykyinen käytös rike vai hyväksytty. Jos dialogi saa jäädä auki, invariantti rajataan avaushetkeen.

### Investigation Log

#### Pitääkö dialogin sulkeutua, kun kello hyppää taaksepäin?
- Examined: `sr` (@443401) effect-synkronointi (`door !== null && !open → showModal`), `Ar`:n `ae(e)`-props, `or`:n klikkauskäsittelijä.
- Found: dialogin tila (`d`) ei riipu `now`:sta avaamisen jälkeen. Mikään effect ei sulje dialogia lukituksen palatessa. Käytös on siis "lukitus tarkistetaan avaushetkellä".
- Not found: tuotteen tarkoitus. Kumpikin tulkinta on puolustettavissa.
- Conclusion: `(needs human input)`. Jos avaushetken tarkistus riittää, invariantti rajataan muotoon "dialogi avautuu vain, kun now >= unlock".
