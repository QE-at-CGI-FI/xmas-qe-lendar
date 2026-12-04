# no-door-content-published-before-unlock

## Todistepolku
- `Fn` (@435488): kaikki julkaistut luukut on upotettu bundleen merkkijonoina (`../content/days/01..04.{fi,fr,savo,sv,}.md`).
- HTTP-otsakkeet 2026-12-04: `index.html`, `assets/index-sO2DZt3o.js` ja `assets/CGI_logo-Dt_SX38-.png` → kaikilla `last-modified: Thu, 03 Dec 2026 21:48:13 GMT`.
- Luukun 4 avaus: 2026-12-04 00:00 EET = 2026-12-03 22:00:00Z. Ero 11 min 47 s.
- Tulevien luukkujen polut (`days/05/`, `days/24/`, `days/25/` + arvatut nimet) → 404. Tulevaa sisältöä ei siis näkynyt analyysihetkellä.

## Vikaskenaario
Kuka tahansa avaa DevToolsin tai lataa bundlen ja lukee luukun sisällön ennen keskiyötä. Tai siirtää kelloa eteenpäin, jolloin UI avaa luukun. Jos julkaisu tehtäisiin päiviä etuajassa, koko kalenteri paljastuisi.

## Havainnot
- Tämä on arkkitehtuurin seuraus (staattinen bundle), ei koodibugi. Ominaisuuden arvo riippuu tuotepäätöksestä.
- Workload-toteutus: custom fault "julkaise versio X ajassa T", jonka jälkeen workload hakee bundlen ja vertaa `content/days/NN`-avaimia testialustan aikaan.

## SUT-instrumentointi
- Ei SUT-puolella (julkaisuputken ominaisuus). Julkaisuskriptiin voisi lisätä `Always(maxDoor(bundle) <= doorForNow(helsinki))`. Black-box: ei tiedetä, onko skriptissä vastaavaa.

### Investigation Log

#### Onko ennen keskiyötä tapahtuva julkaisu hyväksytty?
- Examined: UI-tekstit (kaikki kielet), HTTP-otsakkeet, bundlen sisältöavaimet.
- Found: UI lupaa avauksen keskiyöllä, mutta ei lupaa, ettei sisältö olisi saatavilla. Julkaisu tapahtui 23:48 Suomen aikaa.
- Not found: julkaisupolitiikka (black-box, ei repo-dokumentaatiota).
- Conclusion: `(needs human input)`.

#### Kuvaako Last-Modified deployn hetkeä?
- Examined: kolmen eri resurssin otsakkeet.
- Found: identtinen Last-Modified, mikä sopii yhteen yhden atomisen deployn kanssa.
- Not found: GitHub Pagesin virallinen semantiikka.
- Conclusion: `(partial: …)`.
